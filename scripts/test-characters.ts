#!/usr/bin/env tsx

import { 
  selectCharacter, 
  getAllCharacters, 
  createCharacterContext,
  type HumeEmotion 
} from '../lib/characters'

async function testCharacterSystem() {
  console.log('🎭 Testing Character System...\n')
  
  try {
    // Test 1: Load all characters
    console.log('📋 Loading all characters...')
    const characters = await getAllCharacters()
    console.log(`✅ Loaded ${characters.length} characters:`)
    characters.forEach(char => {
      console.log(`  ${char.emoji} ${char.name} (${char.theme}) - ${char.baselineTone}`)
    })
    
    // Test 2: Character selection logic
    console.log('\n🎯 Testing character selection...')
    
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
      const character = characters.find(c => c.id === selectedId)
      console.log(`"${message}" → ${character?.emoji} ${character?.name}`)
    })
    
    // Test 3: Hume tuning
    console.log('\n😊 Testing Hume tuning...')
    
    const testEmotions: Array<{ emotion: string; confidence: number }> = [
      { emotion: 'sadness', confidence: 0.9 },
      { emotion: 'anxiety', confidence: 0.8 },
      { emotion: 'anger', confidence: 0.7 },
      { emotion: 'joy', confidence: 0.6 },
      { emotion: 'fear', confidence: 0.5 }
    ]
    
    characters.forEach(character => {
      console.log(`\n${character.emoji} ${character.name}:`)
      testEmotions.forEach(emotion => {
        const context = createCharacterContext(character, emotion)
        console.log(`  ${emotion.emotion} (${emotion.confidence}) → ${context.adjustedTone}`)
      })
    })
    
    // Test 4: Character context creation
    console.log('\n🎨 Testing character context creation...')
    
    const testCharacter = characters[0]
    if (testCharacter) {
      const humeData: HumeEmotion = { emotion: 'sadness', confidence: 0.8 }
      const context = createCharacterContext(testCharacter, humeData)
      
      console.log(`Character: ${context.character.name}`)
      console.log(`Baseline tone: ${context.character.baselineTone}`)
      console.log(`Adjusted tone: ${context.adjustedTone}`)
      console.log(`Style instructions: ${context.styleInstructions}`)
    }
    
    console.log('\n🎉 Character system test completed successfully!')
    
  } catch (error) {
    console.error('❌ Character system test failed:', error)
  }
}

// Run the test
testCharacterSystem().catch(console.error) 