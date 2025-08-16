import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import webpush from 'web-push'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { requireAuth } from '@/lib/auth'
import { createServiceClient } from '@/lib/supabase/server'

// Configure web-push with VAPID keys
webpush.setVapidDetails(
  `mailto:${process.env.VAPID_EMAIL}`,
  process.env.VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
)

const subscriptionSchema = z.object({
  endpoint: z.string().url(),
  p256dh: z.string(),
  auth: z.string()
})

const notificationSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
  data: z.record(z.string(), z.any()).optional()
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
        p256dh: validatedData.p256dh,
        auth: validatedData.auth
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

export async function DELETE(request: NextRequest) {
  try {
    const userId = requireAuth()
    const body = await request.json()
    const { endpoint } = body
    
    if (!endpoint) {
      return NextResponse.json(
        createErrorResponse(new Error('Endpoint is required')),
        { status: 400 }
      )
    }
    
    const supabase = createServiceClient()
    
    // Remove subscription from database
    const { error } = await supabase
      .from('push_subscriptions')
      .delete()
      .eq('user_id', userId)
      .eq('endpoint', endpoint)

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
    console.error('Push subscription removal error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const userId = requireAuth()
    const body = await request.json()
    const validatedData = notificationSchema.parse(body)
    
    const supabase = createServiceClient()
    
    // Get user's push subscriptions
    const { data: subscriptions, error } = await supabase
      .from('push_subscriptions')
      .select('endpoint, p256dh, auth')
      .eq('user_id', userId)

    if (error || !subscriptions || subscriptions.length === 0) {
      return NextResponse.json(
        createErrorResponse(new Error('No push subscriptions found')),
        { status: 404 }
      )
    }

    // Send notification to all user's subscriptions
    const results = await Promise.allSettled(
      subscriptions.map(async (subscription) => {
        try {
          const pushSubscription = {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.p256dh,
              auth: subscription.auth
            }
          }

          const payload = JSON.stringify({
            title: validatedData.title,
            body: validatedData.body,
            data: validatedData.data || {},
            icon: '/icons/icon-192.png',
            badge: '/icons/icon-192.png'
          })

          await webpush.sendNotification(pushSubscription, payload)
          return { success: true, endpoint: subscription.endpoint }
        } catch (error) {
          console.error('Failed to send notification to endpoint:', subscription.endpoint, error)
          return { success: false, endpoint: subscription.endpoint, error }
        }
      })
    )

    const successful = results.filter(result => 
      result.status === 'fulfilled' && result.value.success
    ).length

    const failed = results.length - successful

    return NextResponse.json(createSuccessResponse({
      message: 'Notifications sent',
      sent: successful,
      failed,
      total: results.length
    }), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Push notification error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 