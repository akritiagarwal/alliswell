import dotenv from 'dotenv'
import { processDueReminders } from '@/lib/notificationService'

// Load environment variables
dotenv.config({ path: '.env.local' })

async function main() {
  console.log('Starting reminder processing...')
  
  try {
    const result = await processDueReminders()
    
    console.log(`Reminder processing complete:`)
    console.log(`- Processed: ${result.processed}`)
    console.log(`- Successful: ${result.successful}`)
    console.log(`- Failed: ${result.failed}`)
    
    if (result.failed > 0) {
      console.warn(`Warning: ${result.failed} reminders failed to send`)
    }
    
  } catch (error) {
    console.error('Error processing reminders:', error)
    process.exit(1)
  }
}

// Run the script
main().then(() => {
  console.log('Reminder processing script completed')
  process.exit(0)
}).catch((error) => {
  console.error('Script failed:', error)
  process.exit(1)
}) 