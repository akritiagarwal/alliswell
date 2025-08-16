import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { createServiceClient } from '@/lib/supabase/server'

// Validation schema for session creation
const createSessionSchema = z.object({
  userId: z.string().uuid('Invalid user ID format').optional(),
  mode: z.enum(['voice', 'text']).optional().default('text'),
  tonePreset: z.enum(['warm', 'calm', 'coachy']).optional(),
  theme: z.string().optional(),
  feelings: z.object({
    primaryFeelings: z.array(z.string()),
    energy: z.number().min(1).max(10),
    tags: z.array(z.string())
  }).optional()
})

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json()
    const validatedData = createSessionSchema.parse(body)
    
    const supabase = createServiceClient()
    
    // Create session
    const { data: session, error } = await supabase
      .from('sessions')
      .insert({
        user_id: validatedData.userId || null,
        mode: validatedData.mode,
        tone_preset: validatedData.tonePreset,
        theme: validatedData.theme || null,
        feelings: validatedData.feelings || null
      })
      .select()
      .single()
    
    if (error) {
      console.error('Session creation error:', error)
      throw new Error(`Failed to create session: ${error.message}`)
    }
    
    return NextResponse.json(createSuccessResponse({
      sessionId: session.id,
      mode: session.mode,
      tonePreset: session.tone_preset,
      startedAt: session.started_at
    }), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Session creation error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 