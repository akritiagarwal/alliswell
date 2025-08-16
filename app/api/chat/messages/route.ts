import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { 
  loadRecentMessages, 
  appendMessage, 
  getConversationContext,
  createSystemPrompt 
} from '@/lib/chat/memory'

// Schema for loading messages
const loadMessagesSchema = z.object({
  sessionId: z.string().min(1, 'Session ID is required'),
  limit: z.number().min(1).max(50).optional().default(20)
})

// Schema for appending messages
const appendMessageSchema = z.object({
  sessionId: z.string().min(1, 'Session ID is required'),
  role: z.enum(['user', 'assistant', 'system']),
  text: z.string().min(1, 'Message text is required'),
  hume: z.string().optional(),
  resourceId: z.string().optional()
})

// Schema for getting conversation context
const getContextSchema = z.object({
  sessionId: z.string().min(1, 'Session ID is required'),
  limit: z.number().min(1).max(50).optional().default(20)
})

// GET - Load recent messages
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get('sessionId')
    const limit = searchParams.get('limit')
    
    const validatedData = loadMessagesSchema.parse({
      sessionId,
      limit: limit ? parseInt(limit) : 20
    })
    
    const messages = await loadRecentMessages(
      validatedData.sessionId, 
      validatedData.limit
    )
    
    return NextResponse.json(createSuccessResponse({
      messages,
      sessionId: validatedData.sessionId,
      count: messages.length
    }), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Load messages error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
}

// POST - Append a message
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = appendMessageSchema.parse(body)
    
    await appendMessage(validatedData)
    
    return NextResponse.json(createSuccessResponse({
      message: 'Message appended successfully',
      sessionId: validatedData.sessionId
    }), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Append message error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 