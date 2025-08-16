import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createErrorResponse, createSuccessResponse } from '@/lib/errors'
import { createServiceClient } from '@/lib/supabase/server'
import OpenAI from 'openai'

// Schema for inbound email data (Resend/SendGrid format)
const inboundEmailSchema = z.object({
  from: z.string().email(),
  to: z.string().email(),
  subject: z.string(),
  text: z.string().optional(),
  html: z.string().optional(),
  headers: z.record(z.string(), z.string()).optional(),
  attachments: z.array(z.any()).optional()
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = inboundEmailSchema.parse(body)
    
    const { from, to, subject, text, html } = validatedData
    
    // Extract content (prefer text over HTML)
    const content = text || html || ''
    
    // Clean up HTML if present
    const cleanContent = html ? 
      content.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim() : 
      content
    
    // Generate summary and tags using AI
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })
    
    const analysisPrompt = `Analyze this email and provide:
1. A 2-sentence summary focusing on key insights or emotions
2. 3-5 relevant tags (e.g., work, relationships, anxiety, gratitude)
3. Primary feeling (anxious, stressed, sad, angry, overwhelmed, tired, lonely, grateful, hopeful)

Email subject: "${subject}"
Email content: "${cleanContent.substring(0, 1000)}"

Format as JSON:
{
  "summary": "2-sentence summary here",
  "tags": ["tag1", "tag2", "tag3"],
  "primaryFeeling": "feeling"
}`

    let summary = 'Email journal entry'
    let tags: string[] = []
    let primaryFeeling = 'neutral'
    
    try {
      const analysisCompletion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: analysisPrompt }],
        max_tokens: 200,
        temperature: 0.3
      })
      
      const analysisResponse = analysisCompletion.choices[0]?.message?.content || ''
      
      // Clean up markdown formatting if present
      let jsonString = analysisResponse
      if (jsonString.includes('```json')) {
        jsonString = jsonString.split('```json')[1].split('```')[0]
      } else if (jsonString.includes('```')) {
        jsonString = jsonString.split('```')[1]
      }
      
      const parsed = JSON.parse(jsonString.trim())
      summary = parsed.summary || summary
      tags = parsed.tags || []
      primaryFeeling = parsed.primaryFeeling || primaryFeeling
    } catch (error) {
      console.error('Failed to analyze email:', error)
    }
    
    // Save to database
    const supabase = createServiceClient()
    
    const journalEntry = {
      user_id: '123e4567-e89b-12d3-a456-426614174000', // Demo user ID
      session_id: null,
      content: cleanContent,
      summary,
      tags,
      feelings: {
        primaryFeelings: [primaryFeeling],
        energy: 5, // Default
        tags: tags
      },
      entry_type: 'email',
      email_from: from,
      email_subject: subject,
      created_at: new Date().toISOString()
    }
    
    const { data, error } = await supabase
      .from('journal')
      .insert(journalEntry)
      .select()
      .single()
    
    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        createErrorResponse(new Error('Failed to save email journal entry')),
        { status: 500 }
      )
    }
    
    // Send confirmation email
    try {
      const confirmationResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/email/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: from,
          subject: 'Journal Entry Received',
          text: `Thank you for your journal entry: "${subject}"\n\nI've saved it and will include it in your daily recap. Take care!`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #e11d48;">Journal Entry Received</h2>
              <p>Thank you for your journal entry: <strong>"${subject}"</strong></p>
              <p>I've saved it and will include it in your daily recap.</p>
              <p>Take care!</p>
            </div>
          `
        })
      })
      
      if (!confirmationResponse.ok) {
        console.error('Failed to send confirmation email')
      }
    } catch (error) {
      console.error('Error sending confirmation email:', error)
    }
    
    return NextResponse.json(createSuccessResponse({
      id: data.id,
      summary,
      tags,
      primaryFeeling
    }), { status: 200 })
    
  } catch (error: any) {
    console.error('Email inbound error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 