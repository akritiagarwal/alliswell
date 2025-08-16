import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import webpush from 'web-push'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { createServiceClient } from '@/lib/supabase/server'

// Configure web-push with VAPID keys
webpush.setVapidDetails(
  `mailto:${process.env.VAPID_EMAIL}`,
  process.env.VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
)

const sendNotificationSchema = z.object({
  userId: z.string().uuid(),
  title: z.string().min(1),
  body: z.string().min(1),
  url: z.string().optional(),
  data: z.record(z.string(), z.any()).optional()
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = sendNotificationSchema.parse(body)
    
    const supabase = createServiceClient()
    
    // Get user's push subscriptions
    const { data: subscriptions, error } = await supabase
      .from('push_subscriptions')
      .select('endpoint, p256dh, auth')
      .eq('user_id', validatedData.userId)

    if (error || !subscriptions || subscriptions.length === 0) {
      return NextResponse.json(
        createErrorResponse(new Error('No push subscriptions found for user')),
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
            data: {
              url: validatedData.url || '/',
              ...validatedData.data
            },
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
    
    console.error('Push send error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 