"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { ScreenCard } from '@/components/ui/ScreenCard'
import { FadeIn, SlideUp } from '@/components/motion'
import { EmotionPill } from '@/components/EmotionPill'
import { ChatInterface } from '@/components/ChatInterface'
import { PlanAcceptBar } from '@/components/PlanAcceptBar'
import { PlanReviewSheet } from '@/components/PlanReviewSheet'
import { useLiveAudioChat } from '@/hooks/useLiveAudioChat'
import { useUIStore } from '@/lib/ui.store'
import { PlanDraft } from '@/lib/types'

export default function ChatPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [sessionId, setSessionId] = useState<string>('')
  const [tonePreset, setTonePreset] = useState<'warm' | 'calm' | 'coachy'>('warm')
  const [isLoading, setIsLoading] = useState(true)
  const [sessionContext, setSessionContext] = useState<any>(null)
  const [planDraft, setPlanDraft] = useState<PlanDraft | null>(null)
  const [showPlanReview, setShowPlanReview] = useState(false)
  
  const {
    currentEmotion
  } = useLiveAudioChat()

  const { feelingsData, selectedThemeId } = useUIStore()

  // Initialize session and load context
  useEffect(() => {
    const initializeSession = async () => {
      try {
        // Check for session in URL params (from feelings sheet)
        const urlSessionId = searchParams.get('session')
        
        if (urlSessionId) {
          setSessionId(urlSessionId)
          localStorage.setItem('chatSessionId', urlSessionId)
          
          // Load session context
          try {
            const contextResponse = await fetch(`/api/chat/context?sessionId=${urlSessionId}`)
            if (contextResponse.ok) {
              const contextData = await contextResponse.json()
              setSessionContext(contextData.data)
            }
          } catch (error) {
            console.error('Failed to load session context:', error)
          }
        } else {
          // Try to get existing session from localStorage
          const existingSessionId = localStorage.getItem('chatSessionId')
          
          if (existingSessionId) {
            setSessionId(existingSessionId)
            
            // Load session context
            try {
              const contextResponse = await fetch(`/api/chat/context?sessionId=${existingSessionId}`)
              if (contextResponse.ok) {
                const contextData = await contextResponse.json()
                setSessionContext(contextData.data)
              }
            } catch (error) {
              console.error('Failed to load session context:', error)
            }
          } else {
            // Create new session with theme/feelings data if available
            const sessionData: any = {
              mode: 'text',
              tonePreset
            }
            
            if (selectedThemeId) {
              sessionData.theme = selectedThemeId
            }
            
            if (feelingsData) {
              sessionData.feelings = feelingsData
            }
            
            const response = await fetch('/api/chat/session', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(sessionData)
            })

            const data = await response.json()
            
            if (data.success) {
              const newSessionId = data.data.sessionId
              setSessionId(newSessionId)
              localStorage.setItem('chatSessionId', newSessionId)
              setSessionContext(data.data)
            }
          }
        }
      } catch (error) {
        console.error('Failed to initialize session:', error)
      } finally {
        setIsLoading(false)
      }
    }

    initializeSession()
  }, [searchParams, tonePreset, selectedThemeId, feelingsData])

  const handleToneChange = (newTone: 'warm' | 'calm' | 'coachy') => {
    setTonePreset(newTone)
  }

  const handlePlanProposal = (draft: PlanDraft | null) => {
    setPlanDraft(draft)
  }

  const handleReviewPlan = () => {
    setShowPlanReview(true)
  }

  const handleDismissPlan = () => {
    setPlanDraft(null)
  }

  const handlePlanCreated = (planIds: string[]) => {
    // Navigate to plan page and highlight the first plan
    if (planIds.length > 0) {
      router.push(`/plan?highlight=${planIds[0]}&weekly=true`)
    } else {
      router.push('/plan')
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Initializing chat...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <FadeIn>
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-gray-900">WellChat</h1>
          <p className="text-gray-600">Your mental wellness companion</p>
        </div>
      </FadeIn>

      {/* Session Context Display */}
      {sessionContext && (
        <SlideUp delay={0.05}>
          <ScreenCard className="p-4">
            <div className="space-y-3">
              {sessionContext.theme && (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700">Theme:</span>
                  <span className="text-sm text-gray-600 capitalize">
                    {sessionContext.theme.replace('-', ' ')}
                  </span>
                </div>
              )}
              {sessionContext.feelings && (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700">Feeling:</span>
                  <div className="flex flex-wrap gap-1">
                    {sessionContext.feelings.primaryFeelings?.slice(0, 3).map((feeling: string) => (
                      <span key={feeling} className="text-xs bg-rose-100 text-rose-700 px-2 py-1 rounded-full">
                        {feeling}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </ScreenCard>
        </SlideUp>
      )}

      <SlideUp delay={0.1}>
        <ScreenCard className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-semibold text-gray-900">Current Mood</h2>
              <EmotionPill emotion={currentEmotion} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Tone:</span>
              <select
                value={tonePreset}
                onChange={(e) => handleToneChange(e.target.value as 'warm' | 'calm' | 'coachy')}
                className="text-sm px-3 py-1 border border-sand-200 rounded-lg focus-visible-ring bg-sand-50"
              >
                <option value="warm">Warm</option>
                <option value="calm">Calm</option>
                <option value="coachy">Coachy</option>
              </select>
            </div>
          </div>
        </ScreenCard>
      </SlideUp>

      <SlideUp delay={0.2}>
        <ScreenCard className="h-[600px]">
          <ChatInterface 
            sessionId={sessionId} 
            tonePreset={tonePreset}
            className="h-full"
            onPlanProposal={handlePlanProposal}
          />
        </ScreenCard>
      </SlideUp>

      {/* Plan Accept Bar */}
      <PlanAcceptBar
        planDraft={planDraft}
        onReview={handleReviewPlan}
        onDismiss={handleDismissPlan}
      />

      {/* Plan Review Sheet */}
      <PlanReviewSheet
        isOpen={showPlanReview}
        onClose={() => setShowPlanReview(false)}
        planDraft={planDraft}
        onPlanCreated={handlePlanCreated}
      />
    </div>
  )
} 