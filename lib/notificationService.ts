import { createServiceClient } from '@/lib/supabase/server'

export interface ReminderData {
  id: string
  user_id: string
  plan_id: string
  title: string
  fire_at: string
  channel: 'push' | 'email'
  status: 'queued' | 'sent' | 'error'
}

/**
 * Send push notification to user
 */
export async function sendPushNotification(userId: string, title: string, body: string): Promise<boolean> {
  try {
    const supabase = createServiceClient()
    
    // Get user's push subscriptions
    const { data: subscriptions, error } = await supabase
      .from('push_subscriptions')
      .select('endpoint, p256dh, auth')
      .eq('user_id', userId)

    if (error || !subscriptions || subscriptions.length === 0) {
      console.log('No push subscriptions found for user:', userId)
      return false
    }

    // Send notification to all user's subscriptions
    const results = await Promise.allSettled(
      subscriptions.map(async (subscription) => {
        const response = await fetch('/api/notifications/push', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            body,
            data: { type: 'plan_reminder' }
          })
        })
        return response.ok
      })
    )

    const successful = results.filter(result => result.status === 'fulfilled' && result.value).length
    return successful > 0
  } catch (error) {
    console.error('Failed to send push notification:', error)
    return false
  }
}

/**
 * Send email notification to user
 */
export async function sendEmailNotification(userId: string, subject: string, body: string): Promise<boolean> {
  try {
    const supabase = createServiceClient()
    
    // Get user's email
    const { data: user, error } = await supabase
      .from('users')
      .select('email')
      .eq('id', userId)
      .single()

    if (error || !user?.email) {
      console.log('No email found for user:', userId)
      return false
    }

    // Send email
    const response = await fetch('/api/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: user.email,
        subject,
        text: body,
        html: body.replace(/\n/g, '<br>')
      })
    })

    return response.ok
  } catch (error) {
    console.error('Failed to send email notification:', error)
    return false
  }
}

/**
 * Process a single reminder
 */
export async function processReminder(reminder: ReminderData): Promise<boolean> {
  try {
    let success = false

    if (reminder.channel === 'push') {
      success = await sendPushNotification(
        reminder.user_id,
        reminder.title,
        'Time for your scheduled activity!'
      )
    } else if (reminder.channel === 'email') {
      success = await sendEmailNotification(
        reminder.user_id,
        reminder.title,
        'This is a reminder for your scheduled activity. Please check your plan for details.'
      )
    }

    // Update reminder status
    const supabase = createServiceClient()
    await supabase
      .from('reminders')
      .update({ status: success ? 'sent' : 'error' })
      .eq('id', reminder.id)

    return success
  } catch (error) {
    console.error('Failed to process reminder:', error)
    
    // Mark as error
    const supabase = createServiceClient()
    await supabase
      .from('reminders')
      .update({ status: 'error' })
      .eq('id', reminder.id)
    
    return false
  }
}

/**
 * Process all due reminders
 */
export async function processDueReminders(): Promise<{
  processed: number
  successful: number
  failed: number
}> {
  try {
    const supabase = createServiceClient()
    
    // Get all queued reminders that are due
    const now = new Date().toISOString()
    const { data: reminders, error } = await supabase
      .from('reminders')
      .select('*')
      .eq('status', 'queued')
      .lte('fire_at', now)
      .order('fire_at', { ascending: true })

    if (error || !reminders) {
      console.error('Failed to fetch due reminders:', error)
      return { processed: 0, successful: 0, failed: 0 }
    }

    let successful = 0
    let failed = 0

    // Process each reminder
    for (const reminder of reminders) {
      const success = await processReminder(reminder)
      if (success) {
        successful++
      } else {
        failed++
      }
    }

    return {
      processed: reminders.length,
      successful,
      failed
    }
  } catch (error) {
    console.error('Failed to process due reminders:', error)
    return { processed: 0, successful: 0, failed: 0 }
  }
} 