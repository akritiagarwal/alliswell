import { DailyPlan } from '@/lib/types'

export interface PlanOccurrence {
  date: string
  time: string
  title: string
  description: string
  duration_minutes: number
  priority: 'high' | 'medium' | 'low'
}

export interface CalendarEventData {
  summary: string
  description: string
  startTime: string
  endTime: string
  timezone: string
}

/**
 * Generate recurring occurrences for the next 2 weeks based on plan preferences
 */
export function generatePlanOccurrences(
  dailyPlan: DailyPlan,
  startDate: string,
  timezone: string,
  weeks: number = 2
): PlanOccurrence[] {
  const occurrences: PlanOccurrence[] = []
  const start = new Date(startDate)
  
  // Generate occurrences for the specified number of weeks
  for (let week = 0; week < weeks; week++) {
    const weekStart = new Date(start.getTime() + week * 7 * 24 * 60 * 60 * 1000)
    
    // For daily plans, create one occurrence per day for the week
    const occurrenceDate = new Date(weekStart.getTime() + week * 24 * 60 * 60 * 1000)
    
    // Format date as YYYY-MM-DD
    const dateStr = occurrenceDate.toISOString().split('T')[0]
    
    // Create occurrence
    const occurrence: PlanOccurrence = {
      date: dateStr,
      time: dailyPlan.time_of_day,
      title: dailyPlan.title,
      description: dailyPlan.description,
      duration_minutes: dailyPlan.duration_minutes,
      priority: dailyPlan.priority
    }
    
    occurrences.push(occurrence)
  }
  
  return occurrences
}

/**
 * Convert plan occurrence to calendar event data
 */
export function occurrenceToCalendarEvent(
  occurrence: PlanOccurrence,
  goal: string,
  timezone: string
): CalendarEventData {
  const startTime = new Date(`${occurrence.date}T${occurrence.time}`)
  const endTime = new Date(startTime.getTime() + occurrence.duration_minutes * 60 * 1000)
  
  return {
    summary: occurrence.title,
    description: `${goal}\n\n${occurrence.description}`,
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString(),
    timezone
  }
}

/**
 * Generate reminder times for an occurrence
 */
export function generateReminderTimes(occurrence: PlanOccurrence): {
  pushReminder: string
  emailReminder: string
} {
  const occurrenceTime = new Date(`${occurrence.date}T${occurrence.time}`)
  
  // Push reminder: 10 minutes before
  const pushReminder = new Date(occurrenceTime.getTime() - 10 * 60 * 1000).toISOString()
  
  // Email reminder: 60 minutes before
  const emailReminder = new Date(occurrenceTime.getTime() - 60 * 60 * 1000).toISOString()
  
  return { pushReminder, emailReminder }
}

/**
 * Check if user has Google Calendar integration
 */
export async function hasGoogleCalendarAccess(userId: string): Promise<boolean> {
  // TODO: Check if user has valid Google tokens
  // For now, return true to enable calendar integration
  return true
}

/**
 * Create calendar event via Google Calendar API
 */
export async function createGoogleCalendarEvent(eventData: CalendarEventData): Promise<string | null> {
  try {
    const response = await fetch('/api/calendar/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(eventData)
    })
    
    if (response.ok) {
      const data = await response.json()
      return data.data.id
    }
    
    return null
  } catch (error) {
    console.error('Failed to create Google Calendar event:', error)
    return null
  }
}

/**
 * Create reminder entries in database
 */
export async function createReminderEntries(
  userId: string,
  planId: string,
  occurrence: PlanOccurrence,
  hasEmailConsent: boolean = true
): Promise<void> {
  try {
    const { pushReminder, emailReminder } = generateReminderTimes(occurrence)
    
    const reminders = [
      {
        user_id: userId,
        plan_id: planId,
        title: `Plan Reminder: ${occurrence.title}`,
        fire_at: pushReminder,
        channel: 'push' as 'push' | 'email',
        status: 'queued' as 'queued' | 'sent' | 'error'
      }
    ]
    
    // Add email reminder if user has consented
    if (hasEmailConsent) {
      reminders.push({
        user_id: userId,
        plan_id: planId,
        title: `Plan Reminder: ${occurrence.title}`,
        fire_at: emailReminder,
        channel: 'email' as 'push' | 'email',
        status: 'queued' as 'queued' | 'sent' | 'error'
      })
    }
    
    const response = await fetch('/api/reminders/batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reminders })
    })
    
    if (!response.ok) {
      console.error('Failed to create reminder entries')
    }
  } catch (error) {
    console.error('Error creating reminder entries:', error)
  }
} 