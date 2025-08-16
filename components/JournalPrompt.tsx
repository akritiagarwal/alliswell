'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, X, Check } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface JournalPromptProps {
  isVisible: boolean
  onClose: () => void
  data: {
    summary: string
    lastUserMessage: string
    lastAssistantMessage: string
    sessionId: string
    theme?: string
    feelings?: string[]
  } | null
}

export default function JournalPrompt({ isVisible, onClose, data }: JournalPromptProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [isSaved, setIsSaved] = useState(false)

  const handleSave = async () => {
    if (!data) return
    
    setIsSaving(true)
    
    try {
      const supabase = createClient()
      
      const journalEntry = {
        user_id: 'demo-user', // TODO: Get from auth
        session_id: data.sessionId,
        content: `${data.lastUserMessage}\n\n${data.lastAssistantMessage}`,
        summary: data.summary,
        tags: data.theme ? [data.theme] : [],
        feelings: data.feelings ? { primaryFeelings: data.feelings } : null,
        entry_type: 'chat',
        created_at: new Date().toISOString()
      }
      
      const { error } = await supabase
        .from('journal')
        .insert(journalEntry)
      
      if (error) {
        console.error('Failed to save journal entry:', error)
        return
      }
      
      setIsSaved(true)
      setTimeout(() => {
        onClose()
        setIsSaved(false)
      }, 2000)
      
    } catch (error) {
      console.error('Error saving journal entry:', error)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-20 left-4 right-4 z-50"
        >
          <div className="bg-white rounded-2xl shadow-soft border border-sand-200 p-4 max-w-sm mx-auto">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <BookOpen className="w-5 h-5 text-rose-500" />
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-gray-900 mb-1">
                  Save a quick journal?
                </h3>
                <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                  {data?.summary || 'Save this conversation for later reflection'}
                </p>
                
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    disabled={isSaving || isSaved}
                    className="flex-1 bg-rose-500 text-white text-xs font-medium px-3 py-2 rounded-xl hover:bg-rose-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isSaving ? (
                      <span className="flex items-center gap-1">
                        <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
                        Saving...
                      </span>
                    ) : isSaved ? (
                      <span className="flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        Saved!
                      </span>
                    ) : (
                      'Save'
                    )}
                  </button>
                  
                  <button
                    onClick={onClose}
                    className="px-3 py-2 text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
} 