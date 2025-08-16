import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { requireAuth } from '@/lib/auth'
import { createServiceClient } from '@/lib/supabase/server'

const subscriptionSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string(),
    auth: z.string()
  })
})

export async function POST(request: NextRequest) {
  try {
    const userId = requireAuth()
    const body = await request.json()
    const validatedData = subscriptionSchema.parse(body)
    
    const supabase = createServiceClient()
    
    // Save subscription to database
    const { error } = await supabase
      .from('push_subscriptions')
      .upsert({
        user_id: userId,
        endpoint: validatedData.endpoint,
        p256dh: validatedData.keys.p256dh,
        auth: validatedData.keys.auth
      }, {
        onConflict: 'user_id,endpoint'
      })

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        createErrorResponse(new Error('Failed to save subscription')),
        { status: 500 }
      )
    }

    return NextResponse.json(createSuccessResponse({
      message: 'Subscription saved successfully'
    }), { status: 201 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Push subscription error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 