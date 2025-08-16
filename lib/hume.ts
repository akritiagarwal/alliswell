// Hume.AI integration for emotion and prosody analysis

export interface HumeProsodyData {
  emotions: Array<{
    name: string
    score: number
  }>
  arousal: number
  valence: number
  dominance: number
  confidence: number
}

export interface HumeAnalysis {
  prosody: HumeProsodyData
  timestamp: string
  sessionId: string
}

// Analyze audio with Hume.AI Prosody
export async function analyzeProsody(audioData: ArrayBuffer, sessionId: string): Promise<HumeAnalysis> {
  try {
    const apiKey = process.env.NEXT_PUBLIC_HUME_API_KEY
    if (!apiKey) {
      throw new Error('HUME_API_KEY environment variable is required')
    }

    // Convert audio to base64
    const audioBase64 = Buffer.from(audioData).toString('base64')

    const response = await fetch('https://api.hume.ai/v0/batch/jobs', {
      method: 'POST',
      headers: {
        'X-Hume-Api-Key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        models: {
          prosody: {}
        },
        urls: [],
        data: [{
          mime_type: 'audio/webm',
          data: audioBase64
        }]
      })
    })

    if (!response.ok) {
      throw new Error(`Hume API error: ${response.status}`)
    }

    const result = await response.json()
    
    // Extract prosody data from Hume response
    const prosodyData = result.prosody?.predictions?.[0]?.emotions || []
    
    const analysis: HumeAnalysis = {
      prosody: {
        emotions: prosodyData.map((emotion: any) => ({
          name: emotion.name,
          score: emotion.score
        })),
        arousal: result.prosody?.predictions?.[0]?.arousal || 0,
        valence: result.prosody?.predictions?.[0]?.valence || 0,
        dominance: result.prosody?.predictions?.[0]?.dominance || 0,
        confidence: result.prosody?.predictions?.[0]?.confidence || 0
      },
      timestamp: new Date().toISOString(),
      sessionId
    }

    return analysis
  } catch (error) {
    console.error('Hume prosody analysis error:', error)
    throw error
  }
}

// Get dominant emotion from prosody data
export function getDominantEmotion(prosodyData: HumeProsodyData): string {
  if (!prosodyData.emotions || prosodyData.emotions.length === 0) {
    return 'neutral'
  }

  const dominant = prosodyData.emotions.reduce((prev, current) => 
    prev.score > current.score ? prev : current
  )

  return dominant.name.toLowerCase()
}

// Get emotional intensity level
export function getEmotionalIntensity(prosodyData: HumeProsodyData): 'low' | 'medium' | 'high' {
  const maxScore = Math.max(...prosodyData.emotions.map(e => e.score))
  
  if (maxScore > 0.7) return 'high'
  if (maxScore > 0.4) return 'medium'
  return 'low'
}

// Determine if user needs crisis support
export function needsCrisisSupport(prosodyData: HumeProsodyData): boolean {
  const crisisEmotions = ['sadness', 'anger', 'fear', 'disgust']
  const dominantEmotion = getDominantEmotion(prosodyData)
  const intensity = getEmotionalIntensity(prosodyData)
  
  return crisisEmotions.includes(dominantEmotion) && intensity === 'high'
}

// Adapt tone based on emotional state
export function adaptToneToEmotion(prosodyData: HumeProsodyData): 'warm' | 'calm' | 'coachy' {
  const dominantEmotion = getDominantEmotion(prosodyData)
  const intensity = getEmotionalIntensity(prosodyData)
  
  // High intensity negative emotions -> warm, supportive
  if (intensity === 'high' && ['sadness', 'anger', 'fear'].includes(dominantEmotion)) {
    return 'warm'
  }
  
  // Medium intensity or mixed emotions -> calm, structured
  if (intensity === 'medium' || dominantEmotion === 'neutral') {
    return 'calm'
  }
  
  // Positive emotions or low intensity -> coachy, action-oriented
  return 'coachy'
}

// Save Hume analysis to database
export async function saveHumeAnalysis(analysis: HumeAnalysis): Promise<void> {
  try {
    const response = await fetch('/api/hume/prosody', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(analysis)
    })

    if (!response.ok) {
      console.error('Failed to save Hume analysis')
    }
  } catch (error) {
    console.error('Error saving Hume analysis:', error)
  }
} 