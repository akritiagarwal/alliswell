#!/usr/bin/env tsx

import { 
  selectCharacter, 
  adjustToneForHume,
  getCharacterStyleInstructions,
  type HumeEmotion 
} from '../lib/characters'

// Mock character data for offline testing
const mockCharacters = [
  {
    id: 'coach_leo',
    theme: 'life_advice',
    name: 'Coach Leo',
    emoji: '🦁',
    styleHint: 'direct, motivating, concrete; one tiny action and one crisp question.',
    baselineTone: 'coachy' as const
  },
  {
    id: 'mira_owl',
    theme: 'reflection',
    name: 'Mira the Owl',
    emoji: '🦉',
    styleHint: 'soft, validating, reflective; name feeling + one grounding cue + one question.',
    baselineTone: 'warm' as const
  },
  {
    id: 'ren_fox',
    theme: 'storytelling',
    name: 'Ren the Fox',
    emoji: '🦊',
    styleHint: '3–5 sentence parable; tie-back line; one bridging question.',
    baselineTone: 'calm' as const
  },
  {
    id: 'kaya_sphinx',
    theme: 'deep_questions',
    name: 'Kaya the Sphinx',
    emoji: '🧩',
    styleHint: 'one deep, perspective-opening question; no advice; minimal.',
    baselineTone: 'calm' as const
  },
  {
    id: 'ash_crane',
    theme: 'spirituality',
    name: 'Ash the Crane',
    emoji: '🕊️',
    styleHint: 'serene, contemplative; 30–60s practice; gentle check-in.',
    baselineTone: 'calm' as const
  },
  {
    id: 'zip_hummingbird',
    theme: 'quick_answers',
    name: 'Zip the Hummingbird',
    emoji: '🐦',
    styleHint: 'concise, practical; <=2 bullets; one vetted link.',
    baselineTone: 'coachy' as const
  }
]

async function testCharacterSystemOffline() {
  console.log('🎭 Testing Character System (Offline)...\n')
  
  try {
    // Test 1: Character selection logic
    console.log('🎯 Testing character selection...')
    
    const testMessages = [
      'How do I meditate?',
      'I feel really sad today',
      'Can you tell me a story about perseverance?',
      'What is the meaning of life?',
      'I need help with anxiety',
      'Give me some tips for better sleep',
      'I wonder about the universe',
      'Help me create a workout plan'
    ]
    
    testMessages.forEach(message => {
      const selectedId = selectCharacter(message, [])
      const character = mockCharacters.find(c => c.id === selectedId)
      console.log(`"${message}" → ${character?.emoji} ${character?.name}`)
    })
    
    // Test 2: Hume tuning
    console.log('\n😊 Testing Hume tuning...')
    
    const testEmotions: Array<{ emotion: string; confidence: number }> = [
      { emotion: 'sadness', confidence: 0.9 },
      { emotion: 'anxiety', confidence: 0.8 },
      { emotion: 'anger', confidence: 0.7 },
      { emotion: 'joy', confidence: 0.6 },
      { emotion: 'fear', confidence: 0.5 }
    ]
    
    mockCharacters.forEach(character => {
      console.log(`\n${character.emoji} ${character.name}:`)
      testEmotions.forEach(emotion => {
        const adjustedTone = adjustToneForHume(character, emotion)
        console.log(`  ${emotion.emotion} (${emotion.confidence}) → ${adjustedTone}`)
      })
    })
    
    // Test 3: Style instructions
    console.log('\n🎨 Testing style instructions...')
    
    mockCharacters.forEach(character => {
      const humeData: HumeEmotion = { emotion: 'sadness', confidence: 0.8 }
      const adjustedTone = adjustToneForHume(character, humeData)
      const styleInstructions = getCharacterStyleInstructions(character, adjustedTone)
      
      console.log(`\n${character.emoji} ${character.name} (${adjustedTone}):`)
      console.log(`  ${styleInstructions}`)
    })
    
    console.log('\n🎉 Character system offline test completed successfully!')
    
  } catch (error) {
    console.error('❌ Character system test failed:', error)
  }
}

// Run the test
testCharacterSystemOffline().catch(console.error) 