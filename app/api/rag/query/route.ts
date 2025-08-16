import { NextRequest, NextResponse } from 'next/server'
import { ragQuerySchema } from '@/lib/validate'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { ragQuery, createSnippet } from '@/lib/rag'

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json()
    const validatedData = ragQuerySchema.parse(body)
    
    // Perform RAG query
    const result = await ragQuery({
      query: validatedData.query,
      k: validatedData.k,
      topic: validatedData.topic
    })
    
    // Create response with candidate and snippet
    const response: any = {
      query: result.query,
      topic: result.topic,
      method: result.method,
      totalCandidates: result.candidates.length
    }
    
    // Add candidate with snippet if available
    if (result.candidate) {
      response.candidate = {
        ...result.candidate,
        snippet: createSnippet(result.candidate, 160)
      }
    }
    
    return NextResponse.json(createSuccessResponse(response), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('RAG query error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 