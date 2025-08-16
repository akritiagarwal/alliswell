'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { X, ChevronUp } from 'lucide-react'
import { FadeIn, SlideUp } from '@/components/motion'
import { cn } from '@/lib/utils'
import { useUIStore, FeelingsData } from '@/lib/ui.store'

const primaryFeelings = [
  'stressed', 'anxious', 'sad', 'angry', 'overwhelmed', 
  'tired', 'lonely', 'grateful', 'hopeful'
]

const optionalTags = [
  'sleep', 'work', 'relationships', 'health', 'family', 
  'money', 'creativity', 'growth', 'peace'
]

interface FeelingsSheetProps {
  isOpen: boolean
  onClose: () => void
  className?: string
}

export function FeelingsSheet({ isOpen, onClose, className }: FeelingsSheetProps) {
  const router = useRouter()
  const { selectedThemeId, setFeelingsData } = useUIStore()
  
  const [selectedFeelings, setSelectedFeelings] = useState<string[]>([])
  const [energy, setEnergy] = useState(5)
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleFeelingToggle = (feeling: string) => {
    setSelectedFeelings(prev => 
      prev.includes(feeling) 
        ? prev.filter(f => f !== feeling)
        : [...prev, feeling]
    )
  }

  const handleTagToggle = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    )
  }

  const handleSubmit = async () => {
    if (selectedFeelings.length === 0) return

    setIsSubmitting(true)

    try {
      // Create feelings data
      const feelingsData: FeelingsData = {
        primaryFeelings: selectedFeelings,
        energy,
        tags: selectedTags
      }

      // Store in Zustand
      setFeelingsData(feelingsData)

      // Create session with theme and feelings data
      const response = await fetch('/api/chat/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'text',
          tonePreset: 'warm',
          theme: selectedThemeId,
          feelings: feelingsData
        })
      })

      if (response.ok) {
        const data = await response.json()
        // Navigate to chat with session
        router.push(`/chat?session=${data.data.sessionId}`)
        onClose()
      } else {
        throw new Error('Failed to create session')
      }
    } catch (error) {
      console.error('Error creating session:', error)
      // Still navigate to chat even if session creation fails
      router.push('/chat')
      onClose()
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end">
      <FadeIn>
        <div className="w-full">
          <SlideUp>
            <div className={cn(
              "bg-white rounded-t-3xl shadow-2xl",
              "max-h-[90vh] overflow-hidden",
              className
            )}>
              {/* Handle */}
              <div className="flex justify-center pt-4 pb-2">
                <div className="w-12 h-1 bg-gray-300 rounded-full" />
              </div>

              {/* Header */}
              <div className="px-6 pb-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">
                    How are you feeling?
                  </h2>
                  <button
                    onClick={onClose}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="px-6 py-6 space-y-8 max-h-[70vh] overflow-y-auto">
                {/* Primary Feelings */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Primary feelings
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {primaryFeelings.map((feeling) => (
                      <button
                        key={feeling}
                        onClick={() => handleFeelingToggle(feeling)}
                        className={cn(
                          "px-4 py-2 rounded-full text-sm font-medium transition-all",
                          "min-h-[44px] focus-visible-ring",
                          selectedFeelings.includes(feeling)
                            ? "bg-rose-100 text-rose-700 border-2 border-rose-200"
                            : "bg-gray-100 text-gray-700 border-2 border-transparent hover:bg-gray-200"
                        )}
                      >
                        {feeling}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Energy Level */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Energy level
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Low</span>
                      <span>High</span>
                    </div>
                    <div className="relative">
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={energy}
                        onChange={(e) => setEnergy(Number(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                      />
                      <div className="flex justify-between text-xs text-gray-500 mt-2">
                        {[1, 3, 5, 7, 10].map((value) => (
                          <span key={value}>{value}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Optional Tags */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    What's on your mind? (optional)
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {optionalTags.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => handleTagToggle(tag)}
                        className={cn(
                          "px-3 py-2 rounded-full text-sm font-medium transition-all",
                          "min-h-[44px] focus-visible-ring",
                          selectedTags.includes(tag)
                            ? "bg-sand-100 text-sand-700 border-2 border-sand-200"
                            : "bg-gray-50 text-gray-600 border-2 border-transparent hover:bg-gray-100"
                        )}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
                <button
                  onClick={handleSubmit}
                  disabled={selectedFeelings.length === 0 || isSubmitting}
                  className={cn(
                    "w-full py-4 px-6 rounded-2xl font-medium transition-all",
                    "min-h-[44px] focus-visible-ring",
                    selectedFeelings.length === 0 || isSubmitting
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-rose-500 to-pink-500 text-white hover:from-rose-600 hover:to-pink-600 shadow-lg"
                  )}
                >
                  {isSubmitting ? 'Starting conversation...' : 'Start Conversation'}
                </button>
              </div>
            </div>
          </SlideUp>
        </div>
      </FadeIn>
    </div>
  )
} 