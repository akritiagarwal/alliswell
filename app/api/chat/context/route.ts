import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { getConversationContext, createSystemPrompt } from '@/lib/chat/memory'

// Schema for getting conversation context
const getContextSchema = z.object({
  sessionId: z.string().min(1, 'Session ID is required'),
  limit: z.number().min(1).max(50).optional().default(20),
  tonePreset: z.enum(['warm', 'calm', 'coachy']).optional(),
  resourceCandidate: z.object({
    title: z.string(),
    snippet: z.string(),
    url: z.string().optional()
  }).optional()
})



// GET - Get conversation context
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get('sessionId')
    const limit = searchParams.get('limit')
    const tonePreset = searchParams.get('tonePreset') as 'warm' | 'calm' | 'coachy' | null
    const resourceTitle = searchParams.get('resourceTitle')
    const resourceSnippet = searchParams.get('resourceSnippet')
    const resourceUrl = searchParams.get('resourceUrl')
    
    const validatedData = getContextSchema.parse({
      sessionId,
      limit: limit ? parseInt(limit) : 20,
      tonePreset: tonePreset || undefined,
      resourceCandidate: resourceTitle && resourceSnippet ? {
        title: resourceTitle,
        snippet: resourceSnippet,
        url: resourceUrl || undefined
      } : undefined
    })
    
    const context = await getConversationContext(
      validatedData.sessionId, 
      validatedData.limit
    )
    
    // Create system prompt with enhanced context
    const systemPrompt = createSystemPrompt(
      context.summary,
      context.messages,
      validatedData.tonePreset,
      validatedData.resourceCandidate
    )
    
    return NextResponse.json(createSuccessResponse({
      ...context,
      systemPrompt
    }), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Get context error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 