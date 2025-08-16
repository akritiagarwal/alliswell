import { NextRequest, NextResponse } from 'next/server'
import { createErrorResponse, createSuccessResponse } from '@/lib/errors'
import { createServiceClient } from '@/lib/supabase/server'
import { processDueReminders } from '@/lib/notificationService'

export async function POST(request: NextRequest) {
  try {
    console.log('Processing due reminders...')
    
    const result = await processDueReminders()
    
    console.log(`Reminder processing complete:`, result)
    
    return NextResponse.json(createSuccessResponse({
      message: 'Reminders processed',
      ...result
    }), { status: 200 })
    
  } catch (error: any) {
    console.error('Cron reminder processing error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // Return reminder processing status without actually processing
    return NextResponse.json(createSuccessResponse({
      message: 'Reminder cron endpoint is available',
      endpoint: '/api/cron/reminders',
      method: 'POST'
    }), { status: 200 })
    
  } catch (error: any) {
    console.error('Cron reminder status error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 