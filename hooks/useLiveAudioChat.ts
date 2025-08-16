"use client"

import { useState, useEffect, useCallback } from 'react'
import { EmotionType } from '@/lib/tone'

export interface TranscriptEntry {
  id: string
  text: string
  speaker: 'user' | 'assistant'
  timestamp: Date
  emotion?: EmotionType
}

export interface LiveAudioChatState {
  isListening: boolean
  isProcessing: boolean
  currentEmotion: EmotionType
  transcript: TranscriptEntry[]
  currentUserInput: string
}

export function useLiveAudioChat() {
  const [state, setState] = useState<LiveAudioChatState>({
    isListening: false,
    isProcessing: false,
    currentEmotion: 'neutral',
    transcript: [],
    currentUserInput: ''
  })

  const emotions: EmotionType[] = ['calm', 'anxious', 'excited', 'sad', 'angry', 'neutral']

  // Cycle emotions every 5-10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setState(prev => ({
        ...prev,
        currentEmotion: emotions[Math.floor(Math.random() * emotions.length)]
      }))
    }, Math.random() * 5000 + 5000) // 5-10 seconds

    return () => clearInterval(interval)
  }, [])

  const startListening = useCallback(() => {
    setState(prev => ({ ...prev, isListening: true }))
    
    // Simulate user input after 2 seconds
    setTimeout(() => {
      const userInput = "I've been feeling a bit overwhelmed lately with work and everything."
      setState(prev => ({
        ...prev,
        isListening: false,
        isProcessing: true,
        currentUserInput: userInput,
        transcript: [...prev.transcript, {
          id: Date.now().toString(),
          text: userInput,
          speaker: 'user',
          timestamp: new Date()
        }]
      }))

      // Simulate AI response after 1 second
      setTimeout(() => {
        const aiResponse = "I understand that feeling of being overwhelmed. It's completely normal to feel that way when juggling multiple responsibilities. What specific aspects of work are causing you the most stress?"
        setState(prev => ({
          ...prev,
          isProcessing: false,
                  transcript: [...prev.transcript, {
          id: (Date.now() + 1).toString(),
          text: aiResponse,
          speaker: 'assistant',
          timestamp: new Date(),
          emotion: prev.currentEmotion
        }]
        }))
      }, 1000)
    }, 2000)
  }, [])

  const stopListening = useCallback(() => {
    setState(prev => ({ ...prev, isListening: false }))
  }, [])

  const sendMessage = useCallback((text: string) => {
    setState(prev => ({
      ...prev,
      transcript: [...prev.transcript, {
        id: Date.now().toString(),
        text,
        speaker: 'user',
        timestamp: new Date()
      }],
      isProcessing: true
    }))

    // Simulate AI response
    setTimeout(() => {
      const responses = [
        "That's really insightful. How does that make you feel?",
        "I appreciate you sharing that with me. What would be most helpful for you right now?",
        "That sounds challenging. Have you tried any coping strategies that work for you?",
        "I hear you. It sounds like you're going through a lot. What support do you have around you?"
      ]
      const aiResponse = responses[Math.floor(Math.random() * responses.length)]
      
      setState(prev => ({
        ...prev,
        isProcessing: false,
        transcript: [...prev.transcript, {
          id: (Date.now() + 1).toString(),
          text: aiResponse,
          speaker: 'assistant',
          timestamp: new Date(),
          emotion: prev.currentEmotion
        }]
      }))
    }, 1000)
  }, [])

  return {
    ...state,
    startListening,
    stopListening,
    sendMessage
  }
} 