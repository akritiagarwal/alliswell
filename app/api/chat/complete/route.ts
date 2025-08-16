import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createErrorResponse, createSuccessResponse, handleZodError } from '@/lib/errors'
import { 
  loadRecentMessages, 
  appendMessage, 
  summarizeIfLong,
  getConversationContextWithMemory,
  storeUserTrait,
  storeMemoryNote
} from '@/lib/chat/memory'
import { 
  selectCharacter, 
  getCharacter, 
  createCharacterContext,
  type HumeEmotion 
} from '@/lib/characters'
import { createCompanionPrompt } from '@/lib/systemPrompt'
import { ragQuery } from '@/lib/rag'
import { getPlaybook, getPreferredTags, getThemeOpening } from '@/lib/themes'
import { createServiceClient } from '@/lib/supabase/server'
import { PlanDraft } from '@/lib/types'
import { geminiChatCompletion } from '@/lib/gemini'

// Validation schema for chat completion
const chatCompleteSchema = z.object({
  sessionId: z.string().uuid('Invalid session ID format'),
  userText: z.string().min(1, 'User text is required').max(2000, 'User text too long'),
  tonePreset: z.enum(['warm', 'calm', 'coachy']).optional(),
  hume: z.union([
    z.string(),
    z.object({
      emotion: z.string(),
      confidence: z.number().min(0).max(1)
    })
  ]).optional()
})

// Function to parse plan proposal from AI response
function parsePlanProposal(text: string): PlanDraft | null {
  const planProposalRegex = /```plan_proposal\s*\n([\s\S]*?)\n```/
  const match = text.match(planProposalRegex)
  
  if (!match) return null
  
  try {
    const planData = JSON.parse(match[1])
    
    // Validate the structure
    if (!planData.goal || !planData.timezone || !planData.start_date || !Array.isArray(planData.actions)) {
      return null
    }
    
    return planData as PlanDraft
  } catch (error) {
    console.error('Failed to parse plan proposal:', error)
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json()
    const validatedData = chatCompleteSchema.parse(body)
    
    const { sessionId, userText, tonePreset } = validatedData
    
    // Get session context to determine theme and feelings
    let sessionTheme: string | undefined
    let sessionFeelings: string[] | undefined
    
    try {
      const supabase = createServiceClient()
      const { data: session } = await supabase
        .from('sessions')
        .select('theme, feelings')
        .eq('id', sessionId)
        .single()
      
      if (session) {
        sessionTheme = session.theme
        sessionFeelings = session.feelings?.primaryFeelings || []
      }
    } catch (error) {
      console.log('Could not load session context:', error)
    }
    
    // Get user ID from session
    let userId: string | undefined
    try {
      const supabase = createServiceClient()
      const { data: session } = await supabase
        .from('sessions')
        .select('user_id')
        .eq('id', sessionId)
        .single()
      
      if (session) {
        userId = session.user_id
      }
    } catch (error) {
      console.log('Could not get user ID from session:', error)
    }
    
    // Step 1: Parse Hume emotion data if provided
    let humeEmotion: HumeEmotion | undefined
    if (body.hume) {
      try {
        const humeData = typeof body.hume === 'string' ? JSON.parse(body.hume) : body.hume
        if (humeData.emotion && humeData.confidence) {
          humeEmotion = {
            emotion: humeData.emotion,
            confidence: humeData.confidence
          }
        }
      } catch (error) {
        console.log('Could not parse Hume data:', error)
      }
    }
    
    // Step 2: Save the user message first
    console.log(`Saving user message for session: ${sessionId}`)
    await appendMessage({
      sessionId,
      role: 'user',
      text: userText,
      hume: humeEmotion ? JSON.stringify(humeEmotion) : undefined
    })
    
    // Step 2: Get conversation context with memory (including the message we just saved)
    console.log(`Loading conversation context with memory for session: ${sessionId}`)
    let conversationContext: any = {
      messages: [],
      totalMessages: 0,
      userTraits: [],
      memoryNotes: []
    }
    
    if (userId) {
      try {
        conversationContext = await getConversationContextWithMemory(
          sessionId,
          userId,
          userText,
          20
        )
      } catch (error) {
        console.error('Error getting conversation context with memory:', error)
        // Fallback to basic context
        const recentMessages = await loadRecentMessages(sessionId, 20)
        const summaryResult = await summarizeIfLong(recentMessages)
        conversationContext = {
          messages: summaryResult ? summaryResult.recentMessages : recentMessages,
          summary: summaryResult?.summary,
          totalMessages: recentMessages.length,
          userTraits: [],
          memoryNotes: []
        }
      }
    } else {
      // Fallback for sessions without user ID
      const recentMessages = await loadRecentMessages(sessionId, 20)
      const summaryResult = await summarizeIfLong(recentMessages)
      conversationContext = {
        messages: summaryResult ? summaryResult.recentMessages : recentMessages,
        summary: summaryResult?.summary,
        totalMessages: recentMessages.length,
        userTraits: [],
        memoryNotes: []
      }
    }
    
    const { messages: messagesToUse, summary: conversationSummary } = conversationContext
    
    // Step 3: Select and load character based on user input and context
    console.log(`Selecting character for message: ${userText}`)
    const selectedCharacterId = selectCharacter(userText, messagesToUse, humeEmotion)
    const character = await getCharacter(selectedCharacterId)
    
    if (!character) {
      console.error('Failed to load character, using default')
    }
    
    // Create character context with Hume tuning
    const characterContext = character ? createCharacterContext(character, humeEmotion) : null
    
    // Update session with selected character
    if (character && userId) {
      try {
        const supabase = createServiceClient()
        await supabase
          .from('sessions')
          .update({ character_id: character.id })
          .eq('id', sessionId)
      } catch (error) {
        console.log('Could not update session character:', error)
      }
    }
    
    // Step 4: Get RAG candidate using recent conversation context and theme/feelings bias
    let resourceCandidate: any = null
    if (messagesToUse.length > 0) {
      try {
        // Create context from recent messages for RAG query
        const recentContext = messagesToUse
          .slice(-10) // Last 10 messages for context
          .map((msg: any) => `${msg.role}: ${msg.content}`)
          .join('\n')
        
        const query = `${recentContext}\n\nUser's current message: ${userText}`
        
        // Get preferred tags for RAG bias
        const preferredTags = getPreferredTags(sessionTheme, sessionFeelings)
        console.log(`RAG bias tags: ${preferredTags.join(', ')}`)
        
        const result = await ragQuery({ 
          query, 
          k: 1,
          topic: preferredTags.length > 0 ? preferredTags[0] : undefined
        })
        if (result && result.candidate) {
          resourceCandidate = result.candidate
          console.log(`RAG candidate found: ${resourceCandidate.title}`)
        } else {
          console.log(`RAG candidate found: undefined`)
        }
      } catch (error) {
        console.error('RAG query failed:', error)
      }
    }
    
    // Step 5: Prepare system prompt with context, memory, and character
    const systemPrompt = createCompanionPrompt({
      tonePreset: characterContext?.adjustedTone || tonePreset,
      resourceCandidate,
      conversationSummary,
      recentMessages: messagesToUse.slice(-6), // Last 6 messages for context
      userTraits: conversationContext.userTraits,
      memoryNotes: conversationContext.memoryNotes,
      character: characterContext ? {
        name: characterContext.character.name,
        emoji: characterContext.character.emoji,
        styleInstructions: characterContext.styleInstructions,
        adjustedTone: characterContext.adjustedTone
      } : undefined
    })
    
    // Add theme-specific opening for first turn
    const isFirstTurn = messagesToUse.length <= 2 // Just user + assistant messages
    let enhancedSystemPrompt = systemPrompt
    
    if (isFirstTurn && sessionTheme) {
      const themeOpening = getThemeOpening(sessionTheme)
      if (themeOpening) {
        enhancedSystemPrompt += `\n\nTheme-specific opening: ${themeOpening}`
      }
    }
    
    // Prepare messages for OpenAI
    const messages: any[] = [
      {
        role: 'system',
        content: enhancedSystemPrompt
      }
    ]
    
    // Add recent conversation messages
    messagesToUse.forEach((msg: any) => {
      messages.push({
        role: msg.role,
        content: msg.content
      })
    })
    
    // Add current user message
    messages.push({
      role: 'user',
      content: userText
    })
    
    console.log(`Sending ${messages.length} messages to Gemini`)
    
    // Step 5: Call Gemini for completion
    const assistantResponse = await geminiChatCompletion(
      messages,
      {
        maxTokens: 300,
        temperature: 0.7,
        topP: 0.9
      }
    )
    
    // Step 6: Parse plan proposal if present
    const planDraft = parsePlanProposal(assistantResponse)
    if (planDraft) {
      console.log('Plan proposal detected:', planDraft.goal)
    }
    
    // Step 7: Check if we should prompt for journal entry
    const shouldPromptJournal = messagesToUse.length >= 16 || // 8+ turns (16 messages)
                               userText.toLowerCase().includes('that helped') ||
                               userText.toLowerCase().includes('thank you') ||
                               userText.toLowerCase().includes('thanks')
    
    let journalPrompt = null
    if (shouldPromptJournal) {
              // Generate a 2-sentence summary
        const summaryPrompt = `Summarize this conversation in exactly 2 sentences, focusing on the key insights or progress made: ${messagesToUse.map((m: any) => `${m.role}: ${m.content}`).join('\n')}`
      
      try {
        const summary = await geminiChatCompletion(
          [{ role: 'user', content: summaryPrompt }],
          {
            maxTokens: 100,
            temperature: 0.3
          }
        )
        
        journalPrompt = {
          summary,
          lastUserMessage: userText,
          lastAssistantMessage: assistantResponse,
          sessionId,
          theme: sessionTheme,
          feelings: sessionFeelings
        }
      } catch (error) {
        console.error('Failed to generate summary:', error)
      }
    }
    
    // Step 8: Save the assistant reply
    await appendMessage({
      sessionId,
      role: 'assistant',
      text: assistantResponse,
      resourceId: resourceCandidate?.id
    })
    
    // Step 8.5: Extract and store user traits and memory notes if user ID is available
    if (userId) {
      try {
        // Extract potential user traits from the conversation
        const traitExtractionPrompt = `Extract key user facts and preferences from this conversation. Return as JSON array of objects with "key" and "value" fields. Focus on names, goals, preferences, important facts. Only return valid JSON: ${messagesToUse.map((msg: any) => `${msg.role}: ${msg.content}`).join('\n')}\n\nAssistant: ${assistantResponse}`
        
        const traitsResponse = await geminiChatCompletion(
          [{ role: 'user', content: traitExtractionPrompt }],
          {
            maxTokens: 200,
            temperature: 0.3
          }
        )
        
        // Try to parse traits JSON
        try {
          const traitsMatch = traitsResponse.match(/\[[\s\S]*\]/)
          if (traitsMatch) {
            const traits = JSON.parse(traitsMatch[0])
            for (const trait of traits) {
              if (trait.key && trait.value) {
                await storeUserTrait(userId, trait.key, trait.value)
              }
            }
          }
        } catch (parseError) {
          console.log('Could not parse traits JSON:', parseError)
        }
        
        // Store important information as memory notes
        const memoryExtractionPrompt = `Extract 1-2 key insights or important information from this conversation that should be remembered for future reference. Return as simple text, one insight per line. Focus on goals, achievements, important decisions, or key learnings: ${messagesToUse.map((msg: any) => `${msg.role}: ${msg.content}`).join('\n')}\n\nAssistant: ${assistantResponse}`
        
        const memoryResponse = await geminiChatCompletion(
          [{ role: 'user', content: memoryExtractionPrompt }],
          {
            maxTokens: 150,
            temperature: 0.3
          }
        )
        
        // Store each memory note
        const memoryLines = memoryResponse.split('\n').filter(line => line.trim().length > 10)
        for (const line of memoryLines.slice(0, 2)) { // Store max 2 notes
          if (line.trim()) {
            await storeMemoryNote(userId, line.trim())
          }
        }
        
      } catch (error) {
        console.error('Error extracting and storing memory:', error)
      }
    }
    
    // Step 9: Return response
    return NextResponse.json(createSuccessResponse({
      text: assistantResponse,
      candidate: resourceCandidate ? {
        id: resourceCandidate.id,
        title: resourceCandidate.title,
        type: resourceCandidate.type,
        snippet: resourceCandidate.snippet || resourceCandidate.body || ''
      } : null,
      planDraft,
      sessionId,
      messageCount: messagesToUse.length + 1, // +1 for the new message
      hasSummary: !!conversationSummary,
      journalPrompt,
      memory: {
        userTraits: conversationContext.userTraits.length,
        memoryNotes: conversationContext.memoryNotes.length
      },
      character: characterContext ? {
        id: characterContext.character.id,
        name: characterContext.character.name,
        emoji: characterContext.character.emoji,
        theme: characterContext.character.theme,
        tone: characterContext.adjustedTone
      } : null
    }), { status: 200 })
    
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const errorMessage = handleZodError(error)
      return NextResponse.json(
        createErrorResponse(new Error(errorMessage)),
        { status: 400 }
      )
    }
    
    console.error('Chat completion error:', error)
    return NextResponse.json(
      createErrorResponse(error),
      { status: 500 }
    )
  }
} 