import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '.env.local' })

async function createDemoUser() {
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
  
  try {
    // Create a demo user with proper UUID
    const demoUser = {
      id: '123e4567-e89b-12d3-a456-426614174000', // Valid UUID
      email: 'akriti01agarwal@gmail.com',
      name: 'Akriti',
      email_digest_consent: true,
      created_at: new Date().toISOString()
    }
    
    const { data, error } = await supabase
      .from('users')
      .upsert(demoUser, { onConflict: 'id' })
      .select()
      .single()
    
    if (error) {
      console.error('Failed to create demo user:', error)
      return
    }
    
    console.log('Demo user created/updated successfully:', data)
    
  } catch (error) {
    console.error('Error creating demo user:', error)
  }
}

// Run the function if this script is executed directly
if (require.main === module) {
  createDemoUser()
    .then(() => {
      console.log('Demo user script completed')
      process.exit(0)
    })
    .catch((error) => {
      console.error('Demo user script failed:', error)
      process.exit(1)
    })
}

export { createDemoUser } 