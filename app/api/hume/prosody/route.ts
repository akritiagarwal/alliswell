import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { requireAuth } from '@/lib/auth'
import { createServiceClient } from '@/lib/supabase/server'

const prosodySchema = z.object({
  prosody: z.object({
    emotions: z.array(z.object({
      name: z.string(),
      score: z.number()
    })),
    arousal: z.number(),
    valence: z.number(),
    dominance: z.number(),
    confidence: z.number()
  }),
  timestamp: z.string(),
  sessionId: z.string().uuid()
})

export async function POST(request: NextRequest) {
  try {
    const userId = requireAuth()
    const body = await request.json()
    const validatedData = prosodySchema.parse(body)
    
    const supabase = createServiceClient()
    
    // Save prosody analysis to database
    const { error } = await supabase
      .from('hume_analyses')
      .insert({
        user_id: userId,
        session_id: validatedData.sessionId,
        prosody_data: validatedData.prosody,
        timestamp: validatedData.timestamp
      })

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        createErrorResponse(new Error('Failed to save prosody analysis')),
        { status: 500 }
      )
    }

    return NextResponse.json(createSuccessResponse({
      message: 'Prosody analysis saved successfully'
    }), { status: 201 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Hume prosody error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 