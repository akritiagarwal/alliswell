import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { createServiceClient } from '@/lib/supabase/server'
import OpenAI from 'openai'

const voiceJournalSchema = z.object({
  audioData: z.string(), // Base64 encoded audio
  sessionId: z.string().optional(),
  feelings: z.object({
    primaryFeelings: z.array(z.string()).optional(),
    energy: z.number().optional(),
    tags: z.array(z.string()).optional()
  }).optional(),
  humeSnapshot: z.any().optional()
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = voiceJournalSchema.parse(body)
    
    const { audioData, sessionId, feelings, humeSnapshot } = validatedData
    
    // Step 1: Transcribe audio using OpenAI Whisper
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })
    
    // Convert base64 to buffer
    const audioBuffer = Buffer.from(audioData, 'base64')
    
    // Create a File object for OpenAI
    const file = new File([audioBuffer], 'audio.webm', { type: 'audio/webm' })
    
    const transcription = await openai.audio.transcriptions.create({
      file: file,
      model: 'whisper-1',
      language: 'en'
    })
    
    const transcribedText = transcription.text
    
    // Step 2: Generate summary and tags
    const summaryPrompt = `Analyze this voice journal entry and provide:
1. A 2-sentence summary focusing on key insights or emotions
2. 3-5 relevant tags (e.g., work, relationships, anxiety, gratitude)

Voice entry: "${transcribedText}"

Format as JSON:
{
  "summary": "2-sentence summary here",
  "tags": ["tag1", "tag2", "tag3"]
}`

    const summaryCompletion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: summaryPrompt }],
      max_tokens: 200,
      temperature: 0.3
    })
    
    let summary = 'Voice journal entry'
    let tags: string[] = []
    
    try {
      const summaryResponse = summaryCompletion.choices[0]?.message?.content || ''
      
      // Clean up markdown formatting if present
      let jsonString = summaryResponse
      if (jsonString.includes('```json')) {
        jsonString = jsonString.split('```json')[1].split('```')[0]
      } else if (jsonString.includes('```')) {
        jsonString = jsonString.split('```')[1]
      }
      
      const parsed = JSON.parse(jsonString.trim())
      summary = parsed.summary || summary
      tags = parsed.tags || []
    } catch (error) {
      console.error('Failed to parse summary response:', error)
    }
    
    // Step 3: Save to database
    const supabase = createServiceClient()
    
    const journalEntry = {
      user_id: '123e4567-e89b-12d3-a456-426614174000', // Demo user ID
      session_id: sessionId,
      content: transcribedText,
      summary,
      tags: [...(tags || []), ...(feelings?.tags || [])],
      feelings: feelings,
      hume_snapshot: humeSnapshot,
      entry_type: 'voice',
      created_at: new Date().toISOString()
    }
    
    const { data, error } = await supabase
      .from('journal')
      .insert(journalEntry)
      .select()
      .single()
    
    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        createErrorResponse(new Error('Failed to save voice journal entry')),
        { status: 500 }
      )
    }
    
    return NextResponse.json(createSuccessResponse({
      id: data.id,
      summary,
      tags,
      transcribedText
    }), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Voice journal error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 