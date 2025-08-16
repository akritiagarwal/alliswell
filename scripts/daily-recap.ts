import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import OpenAI from 'openai'
import * as dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '.env.local' })

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

async function sendDailyRecap() {
  console.log('Starting daily recap process...')
  
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
  
  try {
    // Get all users who have consented to email digest
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, email, email_digest_consent')
      .eq('email_digest_consent', true)
    
    if (usersError) {
      console.error('Failed to fetch users:', usersError)
      return
    }
    
    if (!users || users.length === 0) {
      console.log('No users with email digest consent found')
      return
    }
    
    console.log(`Found ${users.length} users for daily recap`)
    
    // Calculate yesterday's date
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const startOfDay = new Date(yesterday)
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay = new Date(yesterday)
    endOfDay.setHours(23, 59, 59, 999)
    
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })
    
    // Process each user
    for (const user of users) {
      try {
        console.log(`Processing daily recap for user: ${user.email}`)
        
        // Get yesterday's journal entries for this user
        const { data: journalEntries, error: journalError } = await supabase
          .from('journal')
          .select('*')
          .eq('user_id', user.id)
          .gte('created_at', startOfDay.toISOString())
          .lte('created_at', endOfDay.toISOString())
          .order('created_at', { ascending: true })
        
        if (journalError) {
          console.error(`Failed to fetch journal entries for user ${user.id}:`, journalError)
          continue
        }
        
        // Generate recap using AI
        let moodTrend = 'Yesterday was a day of reflection and growth.'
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
            console.error(`Failed to generate recap for user ${user.id}:`, error)
          }
        }
        
        // Send email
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
        
        const emailPayload: any = {
          from: 'notes@alliswell.app',
          to: [user.email],
          subject: 'Your Daily Recap',
          html: emailHtml
        }
        
        if (!resend) {
          console.error('Resend not configured')
          continue
        }
        
        const { data: emailData, error: emailError } = await resend.emails.send(emailPayload)
        
        if (emailError) {
          console.error(`Failed to send email to ${user.email}:`, emailError)
        } else {
          console.log(`Daily recap sent successfully to ${user.email} (${journalEntries?.length || 0} entries)`)
        }
        
        // Add a small delay between users to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000))
        
      } catch (error) {
        console.error(`Error processing user ${user.id}:`, error)
      }
    }
    
    console.log('Daily recap process completed')
    
  } catch (error) {
    console.error('Daily recap process failed:', error)
  }
}

// Run the function if this script is executed directly
if (require.main === module) {
  sendDailyRecap()
    .then(() => {
      console.log('Daily recap script completed')
      process.exit(0)
    })
    .catch((error) => {
      console.error('Daily recap script failed:', error)
      process.exit(1)
    })
}

export { sendDailyRecap } 