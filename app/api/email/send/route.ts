import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { Resend } from 'resend'

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

const emailSchema = z.object({
  to: z.string().email(),
  subject: z.string(),
  text: z.string().optional(),
  html: z.string().optional(),
  from: z.string().email().optional()
})

export async function POST(request: NextRequest) {
  try {
    if (!resend) {
      return NextResponse.json(
        createErrorResponse(new Error('Email service not configured')),
        { status: 500 }
      )
    }
    
    const body = await request.json()
    const validatedData = emailSchema.parse(body)
    
    const { to, subject, text, html, from } = validatedData
    
    const emailData: any = {
      from: from || 'onboarding@resend.dev',
      to: [to],
      subject
    }
    
    // Only include text/html if provided
    if (text) emailData.text = text
    if (html) emailData.html = html
    
    const { data, error } = await resend.emails.send(emailData)
    
    if (error) {
      console.error('Resend error:', error)
      return NextResponse.json(
        createErrorResponse(new Error('Failed to send email')),
        { status: 500 }
      )
    }
    
    return NextResponse.json(createSuccessResponse({
      id: data?.id,
      message: 'Email sent successfully'
    }), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Email send error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 