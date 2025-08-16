import { NextRequest, NextResponse } from 'next/server'
import { createErrorResponse, createSuccessResponse } from '@/lib/errors'
import { processDueReminders } from '@/lib/notificationService'

export async function POST(request: NextRequest) {
  try {
    console.log('Manual reminder processing triggered')
    
    const result = await processDueReminders()
    
    return NextResponse.json(createSuccessResponse({
      message: 'Reminder processing completed',
      ...result
    }), { status: 200 })
    
  } catch (error: any) {
    console.error('Manual reminder processing error:', error)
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
      message: 'Reminder processing endpoint is available',
      endpoint: '/api/reminders/process',
      method: 'POST'
    }), { status: 200 })
    
  } catch (error: any) {
    console.error('Reminder processing status error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 