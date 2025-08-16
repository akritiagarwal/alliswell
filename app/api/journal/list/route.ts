import { NextRequest, NextResponse } from 'next/server'
import { journalListSchema } from '@/lib/validate'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { requireAuth } from '@/lib/auth'
import { getJournalEntries } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    // Get current user ID (placeholder auth)
    const userId = requireAuth()
    
    // Parse and validate query parameters
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get('limit')
    const offset = searchParams.get('offset')
    
    const validatedParams = journalListSchema.parse({
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined
    })
    
    // Get journal entries
    const entries = await getJournalEntries(userId)
    
    // Apply pagination
    const paginatedEntries = entries.slice(
      validatedParams.offset,
      validatedParams.offset + validatedParams.limit
    )
    
    return NextResponse.json(createSuccessResponse({
      entries: paginatedEntries,
      total: entries.length,
      limit: validatedParams.limit,
      offset: validatedParams.offset
    }), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Journal list error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 