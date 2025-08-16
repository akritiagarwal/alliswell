import { GoogleGenAI } from '@google/genai'

// Initialize Gemini client
let geminiClient: GoogleGenAI | null = null

function getGeminiClient(): GoogleGenAI {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required')
    }
    geminiClient = new GoogleGenAI({ apiKey })
  }
  return geminiClient
}

// Text completion with Gemini Flash
export async function geminiTextCompletion(
  prompt: string,
  options: {
    maxTokens?: number
    temperature?: number
    topP?: number
    topK?: number
  } = {}
): Promise<string> {
  try {
    const client = getGeminiClient()
    const modelName = process.env.LLM_MODEL_TEXT || 'gemini-2.5-flash'
    console.log('Using Gemini model:', modelName)
    
    console.log('Sending prompt to Gemini:', prompt.substring(0, 100) + '...')
    
    const response = await client.models.generateContent({
      model: modelName,
      contents: prompt,
    })
    
    const text = response.text || ''
    console.log('Gemini response length:', text.length)
    
    // Fallback if response is empty
    if (!text || text.trim() === '') {
      console.log('Empty response from Gemini, using fallback')
      return "I'm here to help! How are you feeling today?"
    }
    
    return text
  } catch (error) {
    console.error('Gemini text completion error:', error)
    throw error
  }
}

// Audio completion with Gemini Flash Native Audio
export async function geminiAudioCompletion(
  audioData: ArrayBuffer,
  prompt: string,
  options: {
    maxTokens?: number
    temperature?: number
  } = {}
): Promise<{ text: string; audio?: ArrayBuffer }> {
  try {
    const client = getGeminiClient()
    const model = process.env.LLM_MODEL_AUDIO || 'gemini-2.5-flash-preview-native-audio-dialog'

    // Convert audio to base64
    const audioBase64 = Buffer.from(audioData).toString('base64')
    
    const response = await client.models.generateContent({
      model,
      contents: [
        prompt,
        {
          inlineData: {
            data: audioBase64,
            mimeType: 'audio/webm',
          },
        },
      ],
    })

    const text = response.text || ''
    
    // Check if response includes audio
    let audio: ArrayBuffer | undefined
    if (response.candidates?.[0]?.content?.parts?.[1]?.inlineData?.data) {
      const audioBase64 = response.candidates[0].content.parts[1].inlineData.data
      const buffer = Buffer.from(audioBase64, 'base64')
      audio = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
    }

    return { text, audio }
  } catch (error) {
    console.error('Gemini audio completion error:', error)
    throw error
  }
}

// Chat completion with conversation history
export async function geminiChatCompletion(
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>,
  options: {
    maxTokens?: number
    temperature?: number
    topP?: number
    topK?: number
  } = {}
): Promise<string> {
  try {
    const client = getGeminiClient()
    const modelName = process.env.LLM_MODEL_TEXT || 'gemini-2.5-flash'
    console.log('Using Gemini model for chat:', modelName)

    // Filter out system messages and prepare history
    const nonSystemMessages = messages.filter(msg => msg.role !== 'system')
    const systemMessages = messages.filter(msg => msg.role === 'system')
    
    // Combine system messages into a single instruction
    const systemInstruction = systemMessages.length > 0 
      ? systemMessages.map(msg => msg.content).join('\n\n')
      : ''

    // If we have a system instruction, prepend it to the first user message
    let processedMessages = nonSystemMessages
    if (systemInstruction && nonSystemMessages.length > 0 && nonSystemMessages[0].role === 'user') {
      processedMessages[0] = {
        role: 'user',
        content: `${systemInstruction}\n\nUser: ${nonSystemMessages[0].content}`
      }
    }

    // Convert messages to the new API format
    const contents = processedMessages.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : msg.role,
      parts: [{ text: msg.content }],
    }))

    console.log('Sending chat messages to Gemini:', contents.length, 'messages')
    
    const response = await client.models.generateContent({
      model: modelName,
      contents,
    })
    
    const text = response.text || ''
    
    // Fallback if response is empty
    if (!text || text.trim() === '') {
      console.log('Empty response from Gemini chat, using fallback')
      return "I'm here to help! How are you feeling today?"
    }
    
    return text
  } catch (error) {
    console.error('Gemini chat completion error:', error)
    throw error
  }
} 