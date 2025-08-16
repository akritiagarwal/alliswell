import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { requireAuth } from '@/lib/auth'
import { createServiceClient } from '@/lib/supabase/server'

const emailPrefsSchema = z.object({
  daily_recap: z.boolean().default(true),
  plan_reminders: z.boolean().default(true),
  journal_weekly: z.boolean().default(false),
  marketing: z.boolean().default(false)
})

export async function GET(request: NextRequest) {
  try {
    const userId = requireAuth()
    const supabase = createServiceClient()
    
    // Get user's email preferences
    const { data: prefs, error } = await supabase
      .from('email_prefs')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (error && error.code !== 'PGRST116') { // PGRST116 = not found
      console.error('Database error:', error)
      return NextResponse.json(
        createErrorResponse(new Error('Failed to fetch email preferences')),
        { status: 500 }
      )
    }

    // Return default preferences if none exist
    const defaultPrefs = {
      daily_recap: true,
      plan_reminders: true,
      journal_weekly: false,
      marketing: false
    }

    return NextResponse.json(createSuccessResponse({
      preferences: prefs || defaultPrefs
    }), { status: 200 })
    
  } catch (error: any) {
    console.error('Email preferences GET error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = requireAuth()
    const body = await request.json()
    const validatedData = emailPrefsSchema.parse(body)
    
    const supabase = createServiceClient()
    
    // Upsert email preferences
    const { data, error } = await supabase
      .from('email_prefs')
      .upsert({
        user_id: userId,
        ...validatedData,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      })
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        createErrorResponse(new Error('Failed to update email preferences')),
        { status: 500 }
      )
    }

    return NextResponse.json(createSuccessResponse({
      message: 'Email preferences updated successfully',
      preferences: data
    }), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Email preferences POST error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 