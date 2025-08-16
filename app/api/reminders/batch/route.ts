import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { requireAuth } from '@/lib/auth'
import { createServiceClient } from '@/lib/supabase/server'

const reminderSchema = z.object({
  user_id: z.string().uuid(),
  plan_id: z.string().uuid(),
  title: z.string().min(1),
  fire_at: z.string().datetime(),
  channel: z.enum(['push', 'email']),
  status: z.enum(['queued', 'sent', 'error']).default('queued')
})

const batchRemindersSchema = z.object({
  reminders: z.array(reminderSchema).min(1).max(100)
})

export async function POST(request: NextRequest) {
  try {
    const userId = requireAuth()
    const body = await request.json()
    const validatedData = batchRemindersSchema.parse(body)
    
    const supabase = createServiceClient()
    
    // Validate that all reminders belong to the current user
    const userReminders = validatedData.reminders.map(reminder => ({
      ...reminder,
      user_id: userId // Ensure user_id matches authenticated user
    }))
    
    // Insert all reminders in a batch
    const { data, error } = await supabase
      .from('reminders')
      .insert(userReminders)
      .select()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        createErrorResponse(new Error('Failed to create reminders')),
        { status: 500 }
      )
    }

    return NextResponse.json(createSuccessResponse({
      reminders: data,
      count: data?.length || 0
    }), { status: 201 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Batch reminders error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 