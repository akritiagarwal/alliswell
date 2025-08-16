import { NextRequest, NextResponse } from 'next/server'
import { createPlanSchema } from '@/lib/validate'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { requireAuth } from '@/lib/auth'
import { createPlan } from '@/lib/db'
import { createServiceClient } from '@/lib/supabase/server'
import { google } from 'googleapis'
import { PlanDraft, DailyPlan } from '@/lib/types'
import { 
  generatePlanOccurrences, 
  occurrenceToCalendarEvent, 
  createGoogleCalendarEvent,
  createReminderEntries,
  hasGoogleCalendarAccess,
  PlanOccurrence
} from '@/lib/planUtils'

// Initialize Google Calendar API
const calendar = google.calendar('v3')

async function getGoogleAuthClient() {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/calendar'],
  })
  return auth
}

async function createCalendarEvent(title: string, description: string, startTime: string, endTime: string) {
  try {
    const auth = await getGoogleAuthClient()
    const calendarId = 'primary'

    const event = {
      summary: title,
      description,
      start: {
        dateTime: new Date(startTime).toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
      end: {
        dateTime: new Date(endTime).toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
      reminders: {
        useDefault: false,
        overrides: [
          {
            method: 'popup',
            minutes: 15,
          },
        ],
      },
    }

    const response = await calendar.events.insert({
      auth,
      calendarId,
      requestBody: event,
    })

    return response.data.id
  } catch (error) {
    console.error('Failed to create calendar event:', error)
    return null
  }
}

async function createReminders(planId: string, dailyPlan: DailyPlan, userId: string) {
  try {
    const supabase = createServiceClient()
    
    // Create a reminder for the daily plan
    const reminder = {
      user_id: userId,
      plan_id: planId,
      title: `Daily Plan: ${dailyPlan.title}`,
      fire_at: new Date(`${dailyPlan.date}T${dailyPlan.time_of_day}`).toISOString(),
      channel: 'push' as 'push' | 'email',
      status: 'queued' as 'queued' | 'sent' | 'error'
    }

    const { error } = await supabase
      .from('reminders')
      .insert(reminder)

    if (error) {
      console.error('Failed to create reminder:', error)
    }
  } catch (error) {
    console.error('Failed to create reminder:', error)
  }
}

async function createDailyPlanWithRecurringEvents(
  userId: string, 
  goal: string, 
  dailyPlan: DailyPlan, 
  planIndex: number,
  timezone: string,
  startDate: string
) {
  try {
    const supabase = createServiceClient()
    
    // Create individual plan for this day
    const planData = {
      user_id: userId,
      goal: `${goal} - Day ${planIndex + 1}: ${dailyPlan.title}`,
      actions: [dailyPlan.description],
      calendar_event_ids: null,
      metadata: {
        original_goal: goal,
        day_name: dailyPlan.day_name,
        date: dailyPlan.date,
        duration_minutes: dailyPlan.duration_minutes,
        time_of_day: dailyPlan.time_of_day,
        priority: dailyPlan.priority,
        plan_index: planIndex
      }
    }

    const { data: plan, error } = await supabase
      .from('plans')
      .insert(planData)
      .select()
      .single()

    if (error) {
      console.error('Failed to create daily plan:', error)
      return null
    }

    // Generate recurring occurrences for the next 2 weeks
    const occurrences = generatePlanOccurrences(dailyPlan, startDate, timezone, 2)
    const calendarEventIds: string[] = []
    
    // Check if user has Google Calendar access
    const hasGoogleAccess = await hasGoogleCalendarAccess(userId)
    
    // Get user's email preferences
    const { data: emailPrefs } = await supabase
      .from('email_prefs')
      .select('plan_reminders')
      .eq('user_id', userId)
      .single()
    
    const hasEmailConsent = emailPrefs?.plan_reminders ?? true

    // Create calendar events and reminders for each occurrence
    for (const occurrence of occurrences) {
      // Create Google Calendar event if user has access
      if (hasGoogleAccess) {
        const eventData = occurrenceToCalendarEvent(occurrence, goal, timezone)
        const eventId = await createGoogleCalendarEvent(eventData)
        if (eventId) {
          calendarEventIds.push(eventId)
        }
      }

      // Create reminder entries
      await createReminderEntries(userId, plan.id, occurrence, hasEmailConsent)
    }

    // Update plan with calendar event IDs
    if (calendarEventIds.length > 0) {
      await supabase
        .from('plans')
        .update({ calendar_event_ids: calendarEventIds })
        .eq('id', plan.id)
    }

    return {
      planId: plan.id,
      calendarEventIds,
      occurrences: occurrences.length
    }
  } catch (error) {
    console.error('Failed to create daily plan with recurring events:', error)
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get current user ID (placeholder auth)
    const userId = requireAuth()
    
    // Parse and validate request body
    const body = await request.json()
    
    // Check if this is a plan draft (daily plans) or regular plan creation
    if (body.daily_plans && Array.isArray(body.daily_plans)) {
      // Handle plan draft with daily plans
      const planDraft: PlanDraft = body
      
      const createdPlans: Array<{
        planId: string
        calendarEventIds: string[]
        occurrences: number
      }> = []
      
      // Create individual plans for each day with recurring events
      for (let i = 0; i < planDraft.daily_plans.length; i++) {
        const dailyPlan = planDraft.daily_plans[i]
        const result = await createDailyPlanWithRecurringEvents(
          userId, 
          planDraft.goal, 
          dailyPlan, 
          i,
          planDraft.timezone,
          planDraft.start_date
        )
        
        if (result) {
          createdPlans.push(result)
        }
      }
      
      const totalCalendarEvents = createdPlans.reduce((sum, plan) => sum + plan.calendarEventIds.length, 0)
      const totalOccurrences = createdPlans.reduce((sum, plan) => sum + plan.occurrences, 0)
      const totalReminders = totalOccurrences * 2 // Push + email reminders per occurrence
      
      return NextResponse.json(createSuccessResponse({
        planIds: createdPlans.map(p => p.planId),
        totalPlans: createdPlans.length,
        calendarEvents: totalCalendarEvents,
        occurrences: totalOccurrences,
        reminders: totalReminders
      }), { status: 200 })
      
    } else {
      // Handle regular plan creation (backward compatibility)
      const validatedData = createPlanSchema.parse(body)
      
      // Create plan
      const plan = await createPlan({
        user_id: userId,
        goal: validatedData.goal,
        actions: validatedData.actions,
        calendar_event_ids: null
      })

      // Create calendar event for the plan goal
      const calendarEventIds: string[] = []
      const startTime = new Date(Date.now() + 60 * 60 * 1000) // 1 hour from now
      const endTime = new Date(startTime.getTime() + 60 * 60 * 1000) // 1 hour duration
      
      const eventId = await createCalendarEvent(
        `Plan: ${validatedData.goal.substring(0, 50)}...`,
        `${validatedData.goal}\n\nActions:\n${validatedData.actions.map((action, i) => `${i + 1}. ${action}`).join('\n')}`,
        startTime.toISOString(),
        endTime.toISOString()
      )
      
      if (eventId) {
        calendarEventIds.push(eventId)
      }

      // Update plan with calendar event IDs
      if (calendarEventIds.length > 0) {
        const supabase = createServiceClient()
        await supabase
          .from('plans')
          .update({ calendar_event_ids: calendarEventIds })
          .eq('id', plan.id)
      }

      // Create reminder for the plan
      const reminder = {
        user_id: userId,
        plan_id: plan.id,
        title: `Plan: ${validatedData.actions[0]?.substring(0, 50)}...`,
        fire_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours from now
        channel: 'push' as 'push' | 'email',
        status: 'queued' as 'queued' | 'sent' | 'error'
      }

      const supabase = createServiceClient()
      await supabase.from('reminders').insert(reminder)
      
      return NextResponse.json(createSuccessResponse({
        planId: plan.id,
        calendarEvents: calendarEventIds.length,
        reminders: 1
      }), { status: 200 })
    }
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Plan create error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 