import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { createServiceClient } from '@/lib/supabase/server'
import { google } from 'googleapis'

const calendarEventSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  location: z.string().optional(),
  reminderMinutes: z.number().min(0).max(1440).default(15)
})

const getEventSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  maxResults: z.number().min(1).max(100).default(10)
})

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

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const validatedData = getEventSchema.parse({
      startDate: searchParams.get('startDate'),
      endDate: searchParams.get('endDate'),
      maxResults: searchParams.get('maxResults') ? parseInt(searchParams.get('maxResults')!) : 10
    })

    const { startDate, endDate, maxResults } = validatedData

    // Get user's calendar ID from settings (default to primary)
    const supabase = createServiceClient()
    const userId = '123e4567-e89b-12d3-a456-426614174000' // Demo user ID
    
    // TODO: Get user's calendar settings from database
    const calendarId = 'primary' // Default to primary calendar

    const auth = await getGoogleAuthClient()
    
    const response = await calendar.events.list({
      auth,
      calendarId,
      timeMin: startDate ? new Date(startDate).toISOString() : new Date().toISOString(),
      timeMax: endDate ? new Date(endDate).toISOString() : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      maxResults,
      singleEvents: true,
      orderBy: 'startTime'
    })

    const events = response.data.items?.map((event: any) => ({
      id: event.id,
      title: event.summary,
      description: event.description,
      startTime: event.start?.dateTime || event.start?.date,
      endTime: event.end?.dateTime || event.end?.date,
      location: event.location,
      attendees: event.attendees?.map((a: any) => ({ email: a.email, name: a.displayName })),
      isAllDay: !event.start?.dateTime
    })) || []

    return NextResponse.json(createSuccessResponse({ events }), { status: 200 })

  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }

    console.error('Calendar events error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = calendarEventSchema.parse(body)
    
    const { title, description, startTime, endTime, location, reminderMinutes } = validatedData

    const auth = await getGoogleAuthClient()
    const calendarId = 'primary' // Default to primary calendar

    const event = {
      summary: title,
      description,
      location,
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
            minutes: reminderMinutes,
          },
        ],
      },
    }

    const response = await calendar.events.insert({
      auth,
      calendarId,
      requestBody: event,
    })

    const createdEvent = response.data

    return NextResponse.json(createSuccessResponse({
      id: createdEvent.id,
      title: createdEvent.summary,
      description: createdEvent.description,
      startTime: createdEvent.start?.dateTime,
      endTime: createdEvent.end?.dateTime,
      location: createdEvent.location,
      htmlLink: createdEvent.htmlLink
    }), { status: 201 })

  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }

    console.error('Create calendar event error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 