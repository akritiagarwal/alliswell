import { createServiceClient } from './supabase/server'

export interface Character {
  id: string
  theme: string
  name: string
  emoji: string
  styleHint: string
  baselineTone: 'warm' | 'calm' | 'coachy'
}

export interface HumeEmotion {
  emotion: string
  confidence: number
}

export interface CharacterContext {
  character: Character
  adjustedTone: 'warm' | 'calm' | 'coachy'
  styleInstructions: string
}

// Character selection logic based on user input and context
export function selectCharacter(
  userMessage: string,
  recentMessages: Array<{ role: string; content: string }>,
  humeData?: HumeEmotion
): string {
  const message = userMessage.toLowerCase()
  const recentContext = recentMessages.map(m => m.content.toLowerCase()).join(' ')
  
  // Quick answers - specific questions or requests
  if (
    message.includes('how to') ||
    message.includes('what is') ||
    message.includes('where') ||
    message.includes('when') ||
    message.includes('tips') ||
    message.includes('advice') ||
    message.includes('help me') ||
    message.includes('can you tell me')
  ) {
    return 'zip_hummingbird'
  }
  
  // Deep questions - philosophical or introspective
  if (
    message.includes('meaning') ||
    message.includes('purpose') ||
    message.includes('why do i') ||
    message.includes('what if') ||
    message.includes('how do you') ||
    message.includes('think about') ||
    message.includes('wonder') ||
    message.includes('question') ||
    message.includes('universe')
  ) {
    return 'kaya_sphinx'
  }
  
  // Spirituality - spiritual or contemplative themes
  if (
    message.includes('spiritual') ||
    message.includes('meditation') ||
    message.includes('prayer') ||
    message.includes('faith') ||
    message.includes('peace') ||
    message.includes('inner') ||
    message.includes('soul') ||
    message.includes('universe') ||
    message.includes('gratitude') ||
    message.includes('blessed')
  ) {
    return 'ash_crane'
  }
  
  // Storytelling - narrative or metaphorical requests
  if (
    message.includes('story') ||
    message.includes('tell me a story') ||
    message.includes('example') ||
    message.includes('similar') ||
    message.includes('like when') ||
    message.includes('metaphor') ||
    message.includes('parable') ||
    message.includes('tale')
  ) {
    return 'ren_fox'
  }
  
  // Emotional reflection - feelings and emotions
  if (
    message.includes('feel') ||
    message.includes('emotion') ||
    message.includes('sad') ||
    message.includes('happy') ||
    message.includes('angry') ||
    message.includes('anxious') ||
    message.includes('overwhelmed') ||
    message.includes('confused') ||
    message.includes('lost') ||
    humeData?.emotion
  ) {
    return 'mira_owl'
  }
  
  // Life advice - action-oriented or problem-solving
  return 'coach_leo'
}

// Hume tuning logic to adjust character tone based on emotion
export function adjustToneForHume(
  character: Character,
  humeData?: HumeEmotion
): 'warm' | 'calm' | 'coachy' {
  if (!humeData) {
    return character.baselineTone
  }
  
  const { emotion, confidence } = humeData
  const highConfidence = confidence > 0.7
  
  switch (character.id) {
    case 'coach_leo':
      // High sadness/anxiety → shift to warm
      if (highConfidence && (emotion === 'sadness' || emotion === 'anxiety')) {
        return 'warm'
      }
      // Low affect → stay coachy
      if (confidence < 0.3) {
        return 'coachy'
      }
      return character.baselineTone
      
    case 'mira_owl':
      // High affect → slow cadence (stay warm but more grounding)
      if (highConfidence && (emotion === 'anger' || emotion === 'fear' || emotion === 'surprise')) {
        return 'warm'
      }
      // Low affect → invite feeling word (stay warm)
      return 'warm'
      
    case 'ren_fox':
      // Med/high affect → keep story short (stay calm)
      if (highConfidence && (emotion === 'anger' || emotion === 'fear' || emotion === 'surprise')) {
        return 'calm'
      }
      return character.baselineTone
      
    case 'kaya_sphinx':
      // High anxiety → ground first (stay calm)
      if (highConfidence && emotion === 'anxiety') {
        return 'calm'
      }
      return character.baselineTone
      
    case 'ash_crane':
      // High sadness → compassionate (shift to warm)
      if (highConfidence && emotion === 'sadness') {
        return 'warm'
      }
      return character.baselineTone
      
    case 'zip_hummingbird':
      // High affect → begin with supportive line (stay coachy but lighter)
      if (highConfidence && (emotion === 'sadness' || emotion === 'anxiety')) {
        return 'coachy'
      }
      return character.baselineTone
      
    default:
      return character.baselineTone
  }
}

// Get character-specific style instructions
export function getCharacterStyleInstructions(
  character: Character,
  adjustedTone: 'warm' | 'calm' | 'coachy'
): string {
  const baseInstructions = character.styleHint
  
  // Add tone-specific adjustments
  const toneInstructions = {
    warm: 'Use nurturing, validating language. Show empathy and understanding.',
    calm: 'Use structured, measured language. Maintain steady, grounding presence.',
    coachy: 'Use energizing, action-oriented language. Be optimistic and motivating.'
  }
  
  return `${baseInstructions} ${toneInstructions[adjustedTone]}`
}

// Load character from database
export async function getCharacter(characterId: string): Promise<Character | null> {
  try {
    const supabase = createServiceClient()
    
    const { data: character, error } = await supabase
      .from('characters')
      .select('*')
      .eq('id', characterId)
      .single()
    
    if (error || !character) {
      console.error('Error loading character:', error)
      return null
    }
    
    return {
      id: character.id,
      theme: character.theme,
      name: character.name,
      emoji: character.emoji,
      styleHint: character.style_hint,
      baselineTone: character.baseline_tone
    }
    
  } catch (error) {
    console.error('Error in getCharacter:', error)
    return null
  }
}

// Get all characters
export async function getAllCharacters(): Promise<Character[]> {
  try {
    const supabase = createServiceClient()
    
    const { data: characters, error } = await supabase
      .from('characters')
      .select('*')
      .order('name')
    
    if (error) {
      console.error('Error loading characters:', error)
      return []
    }
    
    return (characters || []).map(char => ({
      id: char.id,
      theme: char.theme,
      name: char.name,
      emoji: char.emoji,
      styleHint: char.style_hint,
      baselineTone: char.baseline_tone
    }))
    
  } catch (error) {
    console.error('Error in getAllCharacters:', error)
    return []
  }
}

// Create character context for AI prompts
export function createCharacterContext(
  character: Character,
  humeData?: HumeEmotion
): CharacterContext {
  const adjustedTone = adjustToneForHume(character, humeData)
  const styleInstructions = getCharacterStyleInstructions(character, adjustedTone)
  
  return {
    character,
    adjustedTone,
    styleInstructions
  }
} 