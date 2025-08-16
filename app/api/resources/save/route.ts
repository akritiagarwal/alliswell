import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { createServiceClient } from '@/lib/supabase/server'

// Validation schema for saving resources
const saveResourceSchema = z.object({
  resourceId: z.string().min(1, 'Resource ID is required'),
  userId: z.string().uuid('Invalid user ID format')
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = saveResourceSchema.parse(body)
    
    const supabase = createServiceClient()
    
    // Check if resource exists
    const { data: resource, error: resourceError } = await supabase
      .from('resources')
      .select('id, title, type, body, url')
      .eq('id', validatedData.resourceId)
      .single()
    
    if (resourceError || !resource) {
      throw new Error('Resource not found')
    }
    
    // Check if already saved (we could add a user_resources table later)
    // For now, just return success
    console.log(`Resource ${validatedData.resourceId} saved to toolkit for user ${validatedData.userId}`)
    
    return NextResponse.json(createSuccessResponse({
      message: 'Resource saved to toolkit',
      resourceId: validatedData.resourceId
    }), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Save resource error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 