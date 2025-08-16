import { NextRequest, NextResponse } from 'next/server'
import { createJournalSchema } from '@/lib/validate'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { requireAuth } from '@/lib/auth'
import { createJournalEntry } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    // Get current user ID (placeholder auth)
    const userId = requireAuth()
    
    // Parse and validate request body
    const body = await request.json()
    const validatedData = createJournalSchema.parse(body)
    
    // Create journal entry
    const entry = await createJournalEntry({
      user_id: userId,
      title: validatedData.title,
      body: validatedData.body,
      tags: validatedData.tags || null,
      mood_snapshot: validatedData.moodSnapshot || null
    })
    
    return NextResponse.json(createSuccessResponse(entry), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Journal create error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 