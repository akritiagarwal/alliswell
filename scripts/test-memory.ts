#!/usr/bin/env tsx

import { createServiceClient } from '../lib/supabase/server'
import { 
  storeUserTrait, 
  getUserTraits, 
  storeMemoryNote, 
  getRelevantMemoryNotes 
} from '../lib/chat/memory'

async function testMemorySystem() {
  console.log('🧠 Testing Memory System...\n')
  
  const supabase = createServiceClient()
  
  // Create a test user
  const { data: user, error: userError } = await supabase
    .from('users')
    .insert({
      email: 'test-memory@example.com',
      name: 'Memory Test User'
    })
    .select()
    .single()
  
  if (userError) {
    console.error('Error creating test user:', userError)
    return
  }
  
  const userId = user.id
  console.log(`✅ Created test user: ${userId}`)
  
  try {
    // Test 1: Store user traits
    console.log('\n📝 Testing user traits...')
    await storeUserTrait(userId, 'name', 'Alex')
    await storeUserTrait(userId, 'goal', 'Improve sleep quality')
    await storeUserTrait(userId, 'preference', 'Prefers morning workouts')
    
    const traits = await getUserTraits(userId)
    console.log(`✅ Stored ${traits.length} user traits:`, traits)
    
    // Test 2: Store memory notes
    console.log('\n🧠 Testing memory notes...')
    await storeMemoryNote(userId, 'User struggles with falling asleep before midnight')
    await storeMemoryNote(userId, 'User prefers gentle, calming approaches to stress management')
    await storeMemoryNote(userId, 'User has a goal to exercise 3 times per week')
    
    // Test 3: Query relevant memory notes
    console.log('\n🔍 Testing memory retrieval...')
    const relevantNotes = await getRelevantMemoryNotes(userId, 'I can\'t sleep well', 3)
    console.log(`✅ Retrieved ${relevantNotes.length} relevant memory notes:`, relevantNotes)
    
    // Test 4: Query with different context
    const exerciseNotes = await getRelevantMemoryNotes(userId, 'I want to start exercising', 2)
    console.log(`✅ Retrieved ${exerciseNotes.length} exercise-related notes:`, exerciseNotes)
    
    console.log('\n🎉 Memory system test completed successfully!')
    
  } catch (error) {
    console.error('❌ Memory system test failed:', error)
  } finally {
    // Clean up test user
    await supabase.from('users').delete().eq('id', userId)
    console.log('\n🧹 Cleaned up test user')
  }
}

// Run the test
testMemorySystem().catch(console.error) 