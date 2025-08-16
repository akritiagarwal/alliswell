import { createServiceClient } from '../supabase/server'
import OpenAI from 'openai'
import { createCompanionPrompt, SystemPromptContext } from '../systemPrompt'

// Lazy OpenAI client initialization
let openai: OpenAI | null = null

function getOpenAIClient(): OpenAI {
  if (!openai) {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY environment variable is required for summarization')
    }
    openai = new OpenAI({ apiKey })
  }
  return openai
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp?: string
}

export interface MessageInput {
  sessionId: string
  role: 'user' | 'assistant' | 'system'
  text: string
  hume?: string // Emotion data from Hume
  resourceId?: string // Reference to a resource
}

export interface ConversationSummary {
  summary: string
  recentMessages: ChatMessage[]
  totalMessages: number
}

// Load recent messages for a session
export async function loadRecentMessages(
  sessionId: string, 
  limit: number = 20
): Promise<ChatMessage[]> {
  try {
    const supabase = createServiceClient()
    
    const { data: messages, error } = await supabase
      .from('messages')
      .select('role, text, created_at')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })
      .limit(limit)
    
    if (error) {
      console.error('Error loading messages:', error)
      throw new Error(`Failed to load messages: ${error.message}`)
    }
    
    return (messages || []).map(msg => ({
      role: msg.role as 'user' | 'assistant' | 'system',
      content: msg.text,
      timestamp: msg.created_at
    }))
    
  } catch (error) {
    console.error('Error in loadRecentMessages:', error)
    throw error
  }
}

// Append a new message to the conversation
export async function appendMessage({
  sessionId,
  role,
  text,
  hume,
  resourceId
}: MessageInput): Promise<void> {
  try {
    const supabase = createServiceClient()
    
    const messageData: any = {
      session_id: sessionId,
      role,
      text: text
    }
    
    // Add optional fields if provided
    if (hume) {
      messageData.hume = hume
    }
    
    if (resourceId) {
      messageData.resource_id = resourceId
    }
    
    const { error } = await supabase
      .from('messages')
      .insert(messageData)
    
    if (error) {
      console.error('Error appending message:', error)
      throw new Error(`Failed to append message: ${error.message}`)
    }
    
  } catch (error) {
    console.error('Error in appendMessage:', error)
    throw error
  }
}

// Estimate token count (rough approximation)
function estimateTokenCount(text: string): number {
  // Rough approximation: 1 token ≈ 4 characters for English text
  return Math.ceil(text.length / 4)
}

// Summarize conversation if it's getting too long
export async function summarizeIfLong(
  messages: ChatMessage[],
  maxTokens: number = 2500
): Promise<ConversationSummary | null> {
  try {
    // Calculate total token count
    const totalTokens = messages.reduce((sum, msg) => {
      return sum + estimateTokenCount(msg.content)
    }, 0)
    
    // If under threshold, return null (no summarization needed)
    if (totalTokens <= maxTokens) {
      return null
    }
    
    console.log(`Conversation too long (${totalTokens} tokens), summarizing...`)
    
    // Keep last 10 messages for recent context
    const recentMessages = messages.slice(-10)
    const messagesToSummarize = messages.slice(0, -10)
    
    if (messagesToSummarize.length === 0) {
      return {
        summary: '',
        recentMessages,
        totalMessages: messages.length
      }
    }
    
    // Create conversation text for summarization
    const conversationText = messagesToSummarize
      .map(msg => `${msg.role}: ${msg.content}`)
      .join('\n')
    
    // Generate summary using OpenAI
    const client = getOpenAIClient()
    const response = await client.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are a helpful assistant that summarizes conversations. Create a concise summary of the key points, user concerns, and context from this conversation. Focus on the most important information that would be useful for continuing the conversation. Keep the summary under 200 words.`
        },
        {
          role: 'user',
          content: `Please summarize this conversation:\n\n${conversationText}`
        }
      ],
      max_tokens: 300,
      temperature: 0.3
    })
    
    const summary = response.choices[0]?.message?.content || ''
    
    return {
      summary,
      recentMessages,
      totalMessages: messages.length
    }
    
  } catch (error) {
    console.error('Error in summarizeIfLong:', error)
    // If summarization fails, return null to continue without summary
    return null
  }
}

// Get conversation context (messages + optional summary)
export async function getConversationContext(
  sessionId: string,
  limit: number = 20
): Promise<{
  messages: ChatMessage[]
  summary?: string
  totalMessages: number
}> {
  try {
    // Load recent messages
    const messages = await loadRecentMessages(sessionId, limit)
    
    // Check if summarization is needed
    const summaryResult = await summarizeIfLong(messages)
    
    if (summaryResult) {
      return {
        messages: summaryResult.recentMessages,
        summary: summaryResult.summary,
        totalMessages: summaryResult.totalMessages
      }
    }
    
    return {
      messages,
      totalMessages: messages.length
    }
    
  } catch (error) {
    console.error('Error in getConversationContext:', error)
    throw error
  }
}

// Create system prompt with context
export function createSystemPrompt(
  summary?: string,
  recentMessages: ChatMessage[] = [],
  tonePreset?: 'warm' | 'calm' | 'coachy',
  resourceCandidate?: {
    title: string
    snippet: string
    url?: string
  }
): string {
  const context: SystemPromptContext = {
    conversationSummary: summary,
    recentMessages: recentMessages,
    tonePreset,
    resourceCandidate
  }
  
  return createCompanionPrompt(context)
}

// Create embedding for text (copied from rag.ts)
async function createEmbedding(text: string): Promise<number[]> {
  const client = getOpenAIClient()
  const response = await client.embeddings.create({
    model: 'text-embedding-3-small',
    input: text,
    dimensions: 1536
  })
  
  return response.data[0].embedding
}

// User traits management
export interface UserTrait {
  key: string
  value: string
  updatedAt?: string
}

// Store or update a user trait
export async function storeUserTrait(
  userId: string,
  key: string,
  value: string
): Promise<void> {
  try {
    const supabase = createServiceClient()
    
    const { error } = await supabase
      .from('user_traits')
      .upsert({
        user_id: userId,
        key,
        value
      }, {
        onConflict: 'user_id,key'
      })
    
    if (error) {
      console.error('Error storing user trait:', error)
      throw new Error(`Failed to store user trait: ${error.message}`)
    }
    
  } catch (error) {
    console.error('Error in storeUserTrait:', error)
    throw error
  }
}

// Get user traits
export async function getUserTraits(userId: string): Promise<UserTrait[]> {
  try {
    const supabase = createServiceClient()
    
    const { data: traits, error } = await supabase
      .from('user_traits')
      .select('key, value, updated_at')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
    
    if (error) {
      console.error('Error getting user traits:', error)
      throw new Error(`Failed to get user traits: ${error.message}`)
    }
    
    return (traits || []).map(trait => ({
      key: trait.key,
      value: trait.value,
      updatedAt: trait.updated_at
    }))
    
  } catch (error) {
    console.error('Error in getUserTraits:', error)
    throw error
  }
}

// Memory vectors management
export interface MemoryNote {
  id: string
  note: string
  createdAt: string
}

// Store a memory note with embedding
export async function storeMemoryNote(
  userId: string,
  note: string
): Promise<void> {
  try {
    const supabase = createServiceClient()
    
    // Create embedding for the note
    const embedding = await createEmbedding(note)
    
    const { error } = await supabase
      .from('memory_vectors')
      .insert({
        user_id: userId,
        embedding,
        note
      })
    
    if (error) {
      console.error('Error storing memory note:', error)
      throw new Error(`Failed to store memory note: ${error.message}`)
    }
    
  } catch (error) {
    console.error('Error in storeMemoryNote:', error)
    throw error
  }
}

// Get relevant memory notes by cosine similarity
export async function getRelevantMemoryNotes(
  userId: string,
  query: string,
  limit: number = 5
): Promise<MemoryNote[]> {
  try {
    const supabase = createServiceClient()
    
    // Create embedding for the query
    const queryEmbedding = await createEmbedding(query)
    
    // Query memory vectors using cosine similarity
    const { data: notes, error } = await supabase.rpc('match_memory_vectors', {
      user_id: userId,
      query_embedding: queryEmbedding,
      match_count: limit
    })
    
    if (error) {
      console.error('Error querying memory vectors:', error)
      throw new Error(`Failed to query memory vectors: ${error.message}`)
    }
    
    return (notes || []).map((note: any) => ({
      id: note.id,
      note: note.note,
      createdAt: note.created_at
    }))
    
  } catch (error) {
    console.error('Error in getRelevantMemoryNotes:', error)
    throw error
  }
}

// Get conversation context with memory
export async function getConversationContextWithMemory(
  sessionId: string,
  userId: string,
  currentMessage: string,
  limit: number = 20
): Promise<{
  messages: ChatMessage[]
  summary?: string
  totalMessages: number
  userTraits: UserTrait[]
  memoryNotes: MemoryNote[]
}> {
  try {
    // Get basic conversation context
    const context = await getConversationContext(sessionId, limit)
    
    // Get user traits
    const userTraits = await getUserTraits(userId)
    
    // Get relevant memory notes
    const memoryNotes = await getRelevantMemoryNotes(userId, currentMessage, 5)
    
    return {
      ...context,
      userTraits,
      memoryNotes
    }
    
  } catch (error) {
    console.error('Error in getConversationContextWithMemory:', error)
    throw error
  }
} 