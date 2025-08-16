import { NextRequest, NextResponse } from 'next/server'
import { emailDigestSchema } from '@/lib/validate'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json()
    const validatedData = emailDigestSchema.parse(body)
    
    // Log the digest payload (stub implementation)
    console.log('📧 Email Digest Request:', {
      userId: validatedData.userId,
      type: validatedData.type,
      data: validatedData.data,
      timestamp: new Date().toISOString()
    })
    
    // TODO: Implement actual email digest logic
    // - Fetch user's recent activity
    // - Generate digest content
    // - Send email via email service
    
    return NextResponse.json(createSuccessResponse({
      message: 'Email digest request logged successfully',
      digestType: validatedData.type,
      userId: validatedData.userId,
      status: 'queued'
    }), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Email digest error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 