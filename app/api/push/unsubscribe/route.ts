import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { requireAuth } from '@/lib/auth'
import { createServiceClient } from '@/lib/supabase/server'

const unsubscribeSchema = z.object({
  endpoint: z.string().url()
})

export async function POST(request: NextRequest) {
  try {
    const userId = requireAuth()
    const body = await request.json()
    const validatedData = unsubscribeSchema.parse(body)
    
    const supabase = createServiceClient()
    
    // Remove subscription from database
    const { error } = await supabase
      .from('push_subscriptions')
      .delete()
      .eq('user_id', userId)
      .eq('endpoint', validatedData.endpoint)

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        createErrorResponse(new Error('Failed to remove subscription')),
        { status: 500 }
      )
    }

    return NextResponse.json(createSuccessResponse({
      message: 'Subscription removed successfully'
    }), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Push unsubscription error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 