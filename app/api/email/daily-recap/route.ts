import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { createServiceClient } from '@/lib/supabase/server'
import { Resend } from 'resend'
import OpenAI from 'openai'

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

const dailyRecapSchema = z.object({
  userId: z.string().default('123e4567-e89b-12d3-a456-426614174000'), // Demo user ID
  userEmail: z.string().email(),
  date: z.string().optional() // YYYY-MM-DD format, defaults to yesterday
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = dailyRecapSchema.parse(body)
    
    const { userId, userEmail, date } = validatedData
    
    // Calculate target date (yesterday by default)
    const targetDate = date ? new Date(date) : new Date(Date.now() - 24 * 60 * 60 * 1000)
    const startOfDay = new Date(targetDate)
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay = new Date(targetDate)
    endOfDay.setHours(23, 59, 59, 999)
    
    const supabase = createServiceClient()
    
    // Get yesterday's journal entries
    const { data: journalEntries, error: journalError } = await supabase
      .from('journal')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', startOfDay.toISOString())
      .lte('created_at', endOfDay.toISOString())
      .order('created_at', { ascending: true })
    
    if (journalError) {
      console.error('Database error:', journalError)
      return NextResponse.json(
        createErrorResponse(new Error('Failed to fetch journal entries')),
        { status: 500 }
      )
    }
    
    // Get user's email digest preference
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('email_digest_consent')
      .eq('id', userId)
      .single()
    
    if (userError || !user?.email_digest_consent) {
      return NextResponse.json(
        createErrorResponse(new Error('Email digest not consented')),
        { status: 403 }
      )
    }
    
    // Generate recap using AI
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })
    
    let recapContent = ''
    let moodTrend = 'neutral'
    let quote = 'Every day is a new beginning.'
    let todaysPlan = 'Take a moment to reflect on what matters most to you today.'
    
    if (journalEntries && journalEntries.length > 0) {
      const entriesText = journalEntries
        .map(entry => `${entry.entry_type}: ${entry.summary || entry.content.substring(0, 100)}`)
        .join('\n')
      
      const recapPrompt = `Based on these journal entries from yesterday, create a daily recap:

${entriesText}

Provide:
1. A 3-sentence mood trend analysis
2. An inspiring quote that relates to the day's themes
3. A gentle suggestion for today's focus

Format as JSON:
{
  "moodTrend": "3-sentence mood trend analysis",
  "quote": "Inspiring quote with author",
  "todaysPlan": "Gentle suggestion for today's focus"
}`

      try {
        const recapCompletion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: recapPrompt }],
          max_tokens: 300,
          temperature: 0.7
        })
        
        const recapResponse = recapCompletion.choices[0]?.message?.content || ''
        
        // Clean up markdown formatting if present
        let jsonString = recapResponse
        if (jsonString.includes('```json')) {
          jsonString = jsonString.split('```json')[1].split('```')[0]
        } else if (jsonString.includes('```')) {
          jsonString = jsonString.split('```')[1]
        }
        
        const parsed = JSON.parse(jsonString.trim())
        moodTrend = parsed.moodTrend || moodTrend
        quote = parsed.quote || quote
        todaysPlan = parsed.todaysPlan || todaysPlan
      } catch (error) {
        console.error('Failed to generate recap:', error)
      }
    }
    
    // Send email
    if (!resend) {
      return NextResponse.json(
        createErrorResponse(new Error('Email service not configured')),
        { status: 500 }
      )
    }
    
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fdfcf9;">
        <div style="background-color: white; padding: 30px; border-radius: 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <h1 style="color: #e11d48; margin-bottom: 20px; text-align: center;">Daily Recap</h1>
          
          <div style="margin-bottom: 30px;">
            <h2 style="color: #374151; font-size: 18px; margin-bottom: 10px;">Mood Trend</h2>
            <p style="color: #6b7280; line-height: 1.6;">${moodTrend}</p>
          </div>
          
          <div style="margin-bottom: 30px; padding: 20px; background-color: #fef3f2; border-left: 4px solid #e11d48; border-radius: 8px;">
            <h2 style="color: #374151; font-size: 18px; margin-bottom: 10px;">Today's Quote</h2>
            <p style="color: #6b7280; font-style: italic; line-height: 1.6;">"${quote}"</p>
          </div>
          
          <div style="margin-bottom: 30px;">
            <h2 style="color: #374151; font-size: 18px; margin-bottom: 10px;">Today's Focus</h2>
            <p style="color: #6b7280; line-height: 1.6;">${todaysPlan}</p>
          </div>
          
          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
            <p style="color: #9ca3af; font-size: 14px;">Take care of yourself today. 💙</p>
          </div>
        </div>
      </div>
    `
    
    const { data: emailData, error: emailError } = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: [userEmail],
      subject: 'Your Daily Recap',
      html: emailHtml
    })
    
    if (emailError) {
      console.error('Email send error:', emailError)
      return NextResponse.json(
        createErrorResponse(new Error('Failed to send daily recap')),
        { status: 500 }
      )
    }
    
    return NextResponse.json(createSuccessResponse({
      id: emailData?.id,
      entriesCount: journalEntries?.length || 0,
      message: 'Daily recap sent successfully'
    }), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Daily recap error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 