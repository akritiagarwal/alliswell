import { createClient } from './supabase/server'
import OpenAI from 'openai'

// Initialize OpenAI client (lazy initialization)
let openai: OpenAI | null = null

function getOpenAIClient(): OpenAI {
  if (!openai) {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY environment variable is required')
    }
    openai = new OpenAI({ apiKey })
  }
  return openai
}

// In-memory cache for last 5 query embeddings
interface CachedEmbedding {
  query: string
  embedding: number[]
  timestamp: number
}

const embeddingCache: CachedEmbedding[] = []
const MAX_CACHE_SIZE = 5
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

interface RagQueryOptions {
  query: string
  k?: number
  topic?: string
}

interface ResourceMatch {
  id: string
  type: string
  title: string
  body?: string
  source?: string
  url: string
  tags: string[]
  similarity: number
  keywordScore: number
  blendedScore: number
}

interface RagResult {
  candidate?: ResourceMatch
  candidates: ResourceMatch[]
  query: string
  topic?: string
  method: 'vector-search'
}

// Create embedding for text
async function createEmbedding(text: string): Promise<number[]> {
  const client = getOpenAIClient()
  const response = await client.embeddings.create({
    model: 'text-embedding-3-small',
    input: text,
    dimensions: 1536
  })
  
  return response.data[0].embedding
}

// Get cached embedding or create new one
async function getQueryEmbedding(query: string): Promise<number[]> {
  const now = Date.now()
  
  // Check cache for exact match
  const cached = embeddingCache.find(item => item.query === query)
  if (cached && (now - cached.timestamp) < CACHE_TTL) {
    return cached.embedding
  }
  
  // Create new embedding
  const embedding = await createEmbedding(query)
  
  // Update cache
  embeddingCache.push({
    query,
    embedding,
    timestamp: now
  })
  
  // Remove oldest entries if cache is full
  if (embeddingCache.length > MAX_CACHE_SIZE) {
    embeddingCache.shift()
  }
  
  return embedding
}

// Calculate keyword overlap score
function calculateKeywordScore(query: string, resource: any): number {
  const queryWords = query.toLowerCase().split(/\s+/).filter(word => word.length > 2)
  const resourceText = [
    resource.title?.toLowerCase() || '',
    resource.body?.toLowerCase() || '',
    resource.source?.toLowerCase() || '',
    (resource.tags || []).join(' ').toLowerCase()
  ].join(' ')
  
  if (!queryWords.length) return 0
  
  const matches = queryWords.filter(word => resourceText.includes(word))
  return matches.length / queryWords.length
}

// Re-rank results with blended scoring
function reRankResults(results: any[], query: string): ResourceMatch[] {
  return results.map(result => {
    const keywordScore = calculateKeywordScore(query, result)
    const vectorScore = result.similarity || 0
    
    // Blend scores: 85% vector + 15% keyword
    const blendedScore = (vectorScore * 0.85) + (keywordScore * 0.15)
    
    return {
      id: result.id,
      type: result.type,
      title: result.title,
      body: result.body,
      source: result.source,
      url: result.url,
      tags: result.tags || [],
      similarity: vectorScore,
      keywordScore,
      blendedScore
    }
  }).sort((a, b) => b.blendedScore - a.blendedScore)
}

// Main RAG query function
export async function ragQuery({ query, k = 5, topic }: RagQueryOptions): Promise<RagResult> {
  try {
    // Truncate query to 700 characters
    const truncatedQuery = query.slice(0, 700)
    
    // Get query embedding
    const queryEmbedding = await getQueryEmbedding(truncatedQuery)
    
    // Call Supabase RPC function for vector search
    const supabase = createClient()
    const { data: vectorResults, error } = await supabase.rpc('match_resources', {
      query_embedding: queryEmbedding,
      match_count: k,
      topic: topic || null
    })
    
    if (error) {
      console.error('Vector search error:', error)
      throw new Error(`Vector search failed: ${error.message}`)
    }
    
    if (!vectorResults || vectorResults.length === 0) {
      return {
        candidates: [],
        query: truncatedQuery,
        topic,
        method: 'vector-search'
      }
    }
    
    // Re-rank results with blended scoring
    const rankedResults = reRankResults(vectorResults, truncatedQuery)
    
    // Check if top result meets quality threshold
    const topResult = rankedResults[0]
    const hasHighQualityCandidate = topResult && topResult.blendedScore >= 0.80
    
    return {
      candidate: hasHighQualityCandidate ? topResult : undefined,
      candidates: rankedResults,
      query: truncatedQuery,
      topic,
      method: 'vector-search'
    }
    
  } catch (error) {
    console.error('RAG query error:', error)
    throw error
  }
}

// Create snippet from resource content
export function createSnippet(resource: ResourceMatch, maxLength: number = 160): string {
  const content = [
    resource.title,
    resource.body,
    resource.source
  ].filter(Boolean).join(' ')
  
  if (content.length <= maxLength) {
    return content
  }
  
  // Try to break at word boundary
  const truncated = content.slice(0, maxLength)
  const lastSpace = truncated.lastIndexOf(' ')
  
  if (lastSpace > maxLength * 0.8) {
    return truncated.slice(0, lastSpace) + '...'
  }
  
  return truncated + '...'
} 