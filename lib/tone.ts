export type EmotionType = 'happy' | 'sad' | 'angry' | 'anxious' | 'calm' | 'excited' | 'tired' | 'neutral'

export type TonePreset = 'warm' | 'calm' | 'coachy'

export interface AffectData {
  joy?: number
  sadness?: number
  anger?: number
  fear?: number
  surprise?: number
  disgust?: number
  neutral?: number
}

export interface ProsodyData {
  pitch?: number
  energy?: number
  speaking_rate?: number
  voice_quality?: string
}

// Derive tone preset from emotion (existing function)
export function deriveTonePreset(emotion: EmotionType): TonePreset {
  switch (emotion) {
    case 'happy':
    case 'excited':
      return 'warm'
    case 'sad':
    case 'tired':
      return 'calm'
    case 'angry':
    case 'anxious':
      return 'coachy'
    default:
      return 'warm'
  }
}

// Derive tone from affect data (Hume prosody)
export function toneFromAffect(affect: AffectData, prosody?: ProsodyData): TonePreset {
  // Calculate dominant emotion
  const emotions = Object.entries(affect).filter(([key, value]) => value && value > 0.3)
  
  if (emotions.length === 0) {
    return 'warm' // Default
  }
  
  // Sort by intensity
  emotions.sort(([, a], [, b]) => (b || 0) - (a || 0))
  const [dominantEmotion] = emotions[0]
  
  // Map emotions to tone presets
  switch (dominantEmotion) {
    case 'joy':
      return 'warm'
    case 'sadness':
    case 'neutral':
      return 'calm'
    case 'anger':
    case 'fear':
      return 'coachy'
    case 'surprise':
      return prosody?.energy && prosody.energy > 0.7 ? 'warm' : 'calm'
    case 'disgust':
      return 'coachy'
    default:
      return 'warm'
  }
}

// Get tone from prosody data (voice characteristics)
export function toneFromProsody(prosody: ProsodyData): TonePreset {
  const { pitch, energy, speaking_rate } = prosody
  
  // High energy + fast speech = warm/coachy
  if (energy && energy > 0.7) {
    return speaking_rate && speaking_rate > 0.8 ? 'coachy' : 'warm'
  }
  
  // Low energy + slow speech = calm
  if (energy && energy < 0.3) {
    return 'calm'
  }
  
  // High pitch = warm, low pitch = calm
  if (pitch) {
    return pitch > 0.6 ? 'warm' : 'calm'
  }
  
  return 'warm' // Default
}

// Combine affect and prosody for final tone
export function deriveToneFromVoice(affect: AffectData, prosody?: ProsodyData): TonePreset {
  const affectTone = toneFromAffect(affect, prosody)
  const prosodyTone = prosody ? toneFromProsody(prosody) : null
  
  // If both agree, use that tone
  if (prosodyTone && affectTone === prosodyTone) {
    return affectTone
  }
  
  // Otherwise, prioritize affect over prosody
  return affectTone
}

// Cache tone for ~2 minutes (for text sends)
let lastToneCache: { tone: TonePreset; timestamp: number } | null = null
const TONE_CACHE_DURATION = 2 * 60 * 1000 // 2 minutes

export function getCachedTone(): TonePreset | null {
  if (!lastToneCache) return null
  
  const now = Date.now()
  if (now - lastToneCache.timestamp > TONE_CACHE_DURATION) {
    lastToneCache = null
    return null
  }
  
  return lastToneCache.tone
}

export function setCachedTone(tone: TonePreset): void {
  lastToneCache = {
    tone,
    timestamp: Date.now()
  }
} 