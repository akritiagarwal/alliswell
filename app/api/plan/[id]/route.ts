import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { requireAuth } from '@/lib/auth'
import { createServiceClient } from '@/lib/supabase/server'

const updatePlanSchema = z.object({
  status: z.enum(['active', 'completed', 'paused']).optional(),
  goal: z.string().min(1).max(500).optional(),
  actions: z.array(z.string()).optional()
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = requireAuth()
    const planId = params.id
    
    const body = await request.json()
    const validatedData = updatePlanSchema.parse(body)
    
    const supabase = createServiceClient()
    
    // Update plan
    const { data, error } = await supabase
      .from('plans')
      .update(validatedData)
      .eq('id', planId)
      .eq('user_id', userId)
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        createErrorResponse(new Error('Failed to update plan')),
        { status: 500 }
      )
    }

    return NextResponse.json(createSuccessResponse({
      plan: data
    }), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Plan update error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = requireAuth()
    const planId = params.id
    
    const supabase = createServiceClient()
    
    // Delete plan
    const { error } = await supabase
      .from('plans')
      .delete()
      .eq('id', planId)
      .eq('user_id', userId)

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        createErrorResponse(new Error('Failed to delete plan')),
        { status: 500 }
      )
    }

    return NextResponse.json(createSuccessResponse({
      message: 'Plan deleted successfully'
    }), { status: 200 })
    
  } catch (error: any) {
    console.error('Plan delete error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 