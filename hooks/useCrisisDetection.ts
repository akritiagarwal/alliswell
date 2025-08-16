import { useState, useEffect, useCallback } from 'react'

interface CrisisState {
  isActive: boolean
  isCooldownActive: boolean
  lastTriggered: number | null
  cooldownEndTime: number | null
}

const CRISIS_KEYWORDS = [
  'suicide', 'kill myself', 'want to die', 'end it all', 'no reason to live',
  'better off dead', 'hurt myself', 'self harm', 'cut myself', 'overdose',
  'jump off', 'drive into', 'shoot myself', 'hang myself', 'end my life',
  'don\'t want to live', 'can\'t take it anymore', 'give up', 'hopeless',
  'worthless', 'burden', 'everyone would be better off'
]

const COOLDOWN_DURATION = 5 * 60 * 1000 // 5 minutes in milliseconds
const CRISIS_DURATION = 10 * 60 * 1000 // 10 minutes in milliseconds

export function useCrisisDetection() {
  const [crisisState, setCrisisState] = useState<CrisisState>({
    isActive: false,
    isCooldownActive: false,
    lastTriggered: null,
    cooldownEndTime: null
  })

  const [isDismissed, setIsDismissed] = useState(false)

  // Check for crisis keywords in text
  const detectCrisisKeywords = useCallback((text: string): boolean => {
    const lowerText = text.toLowerCase()
    return CRISIS_KEYWORDS.some(keyword => lowerText.includes(keyword))
  }, [])

  // Trigger crisis detection
  const triggerCrisis = useCallback(() => {
    const now = Date.now()
    
    setCrisisState(prev => {
      // If already in crisis, extend the duration
      if (prev.isActive) {
        return {
          ...prev,
          lastTriggered: now
        }
      }
      
      // If in cooldown, don't trigger again
      if (prev.isCooldownActive && prev.cooldownEndTime && now < prev.cooldownEndTime) {
        return prev
      }
      
      // Trigger new crisis
      return {
        isActive: true,
        isCooldownActive: false,
        lastTriggered: now,
        cooldownEndTime: null
      }
    })
    
    setIsDismissed(false)
  }, [])

  // End crisis and start cooldown
  const endCrisis = useCallback(() => {
    const now = Date.now()
    
    setCrisisState(prev => ({
      isActive: false,
      isCooldownActive: true,
      lastTriggered: prev.lastTriggered,
      cooldownEndTime: now + COOLDOWN_DURATION
    }))
  }, [])

  // Dismiss the crisis card
  const dismissCrisis = useCallback(() => {
    setIsDismissed(true)
  }, [])

  // Reset cooldown
  const resetCooldown = useCallback(() => {
    setCrisisState(prev => ({
      ...prev,
      isCooldownActive: false,
      cooldownEndTime: null
    }))
  }, [])

  // Auto-manage crisis duration and cooldown
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now()
      
      setCrisisState(prev => {
        // End crisis after duration
        if (prev.isActive && prev.lastTriggered && (now - prev.lastTriggered) > CRISIS_DURATION) {
          return {
            ...prev,
            isActive: false,
            isCooldownActive: true,
            cooldownEndTime: now + COOLDOWN_DURATION
          }
        }
        
        // End cooldown after duration
        if (prev.isCooldownActive && prev.cooldownEndTime && now > prev.cooldownEndTime) {
          return {
            ...prev,
            isCooldownActive: false,
            cooldownEndTime: null
          }
        }
        
        return prev
      })
    }, 1000) // Check every second

    return () => clearInterval(interval)
  }, [])

  // Analyze text for crisis keywords
  const analyzeText = useCallback((text: string) => {
    if (detectCrisisKeywords(text)) {
      triggerCrisis()
      return true
    }
    return false
  }, [detectCrisisKeywords, triggerCrisis])

  return {
    // State
    isCrisisActive: crisisState.isActive && !isDismissed,
    isCooldownActive: crisisState.isCooldownActive && !isDismissed,
    isDismissed,
    
    // Actions
    triggerCrisis,
    endCrisis,
    dismissCrisis,
    resetCooldown,
    analyzeText,
    
    // Utility
    detectCrisisKeywords,
    timeRemaining: crisisState.cooldownEndTime ? Math.max(0, crisisState.cooldownEndTime - Date.now()) : 0
  }
} 