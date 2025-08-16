#!/usr/bin/env tsx

import { createClient } from '@supabase/supabase-js'
import OpenAI from 'openai'
import fs from 'fs'
import path from 'path'

// Load environment variables
const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY
const OPENAI_API_KEY = process.env.OPENAI_API_KEY

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE || !OPENAI_API_KEY) {
  console.error('❌ Missing required environment variables:')
  console.error('   SUPABASE_URL:', SUPABASE_URL ? '✅' : '❌')
  console.error('   SUPABASE_SERVICE_ROLE_KEY:', SUPABASE_SERVICE_ROLE ? '✅' : '❌')
  console.error('   OPENAI_API_KEY:', OPENAI_API_KEY ? '✅' : '❌')
  process.exit(1)
}

// Initialize clients
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE)
const openai = new OpenAI({ apiKey: OPENAI_API_KEY })

interface Resource {
  id: string
  type: 'quote' | 'cbt' | 'video' | 'article'
  title: string
  body?: string
  source?: string
  url: string
  tags: string[]
}

async function loadResources(): Promise<Resource[]> {
  const resourcesPath = path.join(process.cwd(), 'data', 'resources.json')
  
  if (!fs.existsSync(resourcesPath)) {
    throw new Error(`Resources file not found: ${resourcesPath}`)
  }
  
  const data = fs.readFileSync(resourcesPath, 'utf-8')
  return JSON.parse(data) as Resource[]
}

async function upsertResources(resources: Resource[]): Promise<void> {
  console.log('📝 Upserting resources into database...')
  
  const { error } = await supabase
    .from('resources')
    .upsert(resources, { onConflict: 'id' })
  
  if (error) {
    throw new Error(`Failed to upsert resources: ${error.message}`)
  }
  
  console.log(`✅ Upserted ${resources.length} resources`)
}

async function createEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text,
    dimensions: 1536
  })
  
  return response.data[0].embedding
}

async function createResourceEmbedding(resource: Resource): Promise<{ id: string; embedding: number[] }> {
  // Create embedding text from resource content
  const embeddingText = [
    resource.title,
    resource.body || '',
    resource.source || '',
    resource.tags.join(' ')
  ].filter(Boolean).join(' ')
  
  const embedding = await createEmbedding(embeddingText)
  
  return {
    id: resource.id,
    embedding
  }
}

async function upsertEmbeddings(embeddings: { id: string; embedding: number[] }[]): Promise<void> {
  console.log('🧠 Upserting embeddings into resource_vectors...')
  
  const { error } = await supabase
    .from('resource_vectors')
    .upsert(embeddings, { onConflict: 'id' })
  
  if (error) {
    throw new Error(`Failed to upsert embeddings: ${error.message}`)
  }
  
  console.log(`✅ Upserted ${embeddings.length} embeddings`)
}

async function getCounts(): Promise<{ resources: number; vectors: number }> {
  const [resourcesResult, vectorsResult] = await Promise.all([
    supabase.from('resources').select('id', { count: 'exact' }),
    supabase.from('resource_vectors').select('id', { count: 'exact' })
  ])
  
  return {
    resources: resourcesResult.count || 0,
    vectors: vectorsResult.count || 0
  }
}

async function main() {
  try {
    console.log('🚀 Starting embedding process...')
    
    // Load resources from JSON
    console.log('📖 Loading resources from data/resources.json...')
    const resources = await loadResources()
    console.log(`✅ Loaded ${resources.length} resources`)
    
    // Upsert resources into database
    await upsertResources(resources)
    
    // Create embeddings
    console.log('🧠 Creating embeddings with OpenAI...')
    const embeddings: { id: string; embedding: number[] }[] = []
    
    for (let i = 0; i < resources.length; i++) {
      const resource = resources[i]
      console.log(`   Creating embedding ${i + 1}/${resources.length}: ${resource.title}`)
      
      try {
        const embedding = await createResourceEmbedding(resource)
        embeddings.push(embedding)
      } catch (error) {
        console.error(`   ❌ Failed to create embedding for ${resource.id}:`, error)
        // Continue with other resources
      }
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    
    // Upsert embeddings
    await upsertEmbeddings(embeddings)
    
    // Get final counts
    const counts = await getCounts()
    
    console.log('\n📊 Final counts:')
    console.log(`   Resources: ${counts.resources}`)
    console.log(`   Vectors: ${counts.vectors}`)
    
    console.log('\n🎉 Embedding process completed successfully!')
    
  } catch (error) {
    console.error('💥 Error during embedding process:', error)
    process.exit(1)
  }
}

// Run the script
main() 