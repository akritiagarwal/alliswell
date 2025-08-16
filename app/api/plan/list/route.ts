import { NextRequest, NextResponse } from 'next/server'
import { createErrorResponse, createSuccessResponse } from '@/lib/errors'
import { requireAuth } from '@/lib/auth'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    // Get current user ID (placeholder auth)
    const userId = requireAuth()
    
    const supabase = createServiceClient()
    
    // Fetch user's plans
    const { data: plans, error } = await supabase
      .from('plans')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        createErrorResponse(new Error('Failed to fetch plans')),
        { status: 500 }
      )
    }

    return NextResponse.json(createSuccessResponse({
      plans: plans || []
    }), { status: 200 })
    
  } catch (error: any) {
    console.error('Plan list error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 