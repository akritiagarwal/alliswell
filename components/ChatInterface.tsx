"use client"

import { useState, useRef, useEffect } from "react"
import { TypeBox } from "@/components/TypeBox"
import { ChatBubble } from "@/components/ChatBubble"
import { ResourceChip } from "@/components/ResourceChip"
import { CrisisCard } from "@/components/CrisisCard"
import JournalPrompt from "@/components/JournalPrompt"
import { VoiceRecorder } from "@/components/VoiceRecorder"
import { FadeIn } from "@/components/motion"
import { cn } from "@/lib/utils"
import { useUIStore, useSettingsStore } from "@/lib/ui.store"
import { useHumeProsody } from "@/hooks/useHumeProsody"
import { useCrisisDetection } from "@/hooks/useCrisisDetection"
import { useLocalMemory } from "@/lib/chat/localMemory"
import { getCachedTone } from "@/lib/tone"
import { PlanDraft } from "@/lib/types"

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  resource?: {
    id: string
    title: string
    type: string
    snippet: string
    url?: string
  }
}

interface ChatInterfaceProps {
  sessionId: string
  tonePreset?: 'warm' | 'calm' | 'coachy'
  className?: string
  onPlanProposal?: (planDraft: PlanDraft | null) => void
}

export function ChatInterface({ sessionId, tonePreset = 'warm', className, onPlanProposal }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [showJournalPrompt, setShowJournalPrompt] = useState(false)
  const [journalPromptData, setJournalPromptData] = useState<any>(null)
  const [isVoiceRecording, setIsVoiceRecording] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  
  const { feelingsData, selectedThemeId } = useUIStore()
  const { crisisDetection, localMode } = useSettingsStore()

  // Crisis detection
  const {
    isCrisisActive,
    isCooldownActive,
    dismissCrisis,
    analyzeText
  } = useCrisisDetection()

  // Local memory for local mode
  const localMemory = useLocalMemory()

  // Hume prosody integration
  const { isRecording, isProcessing, currentTone, startRecording, stopRecording } = useHumeProsody({
    onToneChange: (tone) => {
      // Tone will be passed to parent component
      console.log('Tone changed from prosody:', tone)
    },
    onTranscript: (text) => {
      // Auto-send transcript when voice processing is complete
      if (text.trim()) {
        handleSendMessage(text)
      }
    }
  })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Load recent messages on mount
  useEffect(() => {
    const loadRecentMessages = async () => {
      if (!sessionId) return
      
      try {
        if (localMode && localMemory.loadRecentMessages) {
          // Use local memory in local mode
          const localMessages = await localMemory.loadRecentMessages(sessionId, 20)
          const formattedMessages: ChatMessage[] = localMessages.map((msg: any) => ({
            id: msg.id,
            role: msg.role,
            content: msg.content,
            timestamp: new Date(msg.timestamp),
            resource: msg.resource
          }))
          setMessages(formattedMessages)
        } else {
          // Use server API in server mode
          const response = await fetch(`/api/chat/messages?sessionId=${sessionId}&limit=20`)
          if (response.ok) {
            const data = await response.json()
            if (data.success && data.data.messages) {
              const formattedMessages: ChatMessage[] = data.data.messages.map((msg: any) => ({
                id: msg.id,
                role: msg.role,
                content: msg.content,
                timestamp: new Date(msg.created_at),
                resource: msg.resource_id ? {
                  id: msg.resource_id,
                  title: msg.resource_title || 'Resource',
                  type: msg.resource_type || 'article',
                  snippet: msg.resource_snippet || '',
                  url: msg.resource_url
                } : undefined
              }))
              setMessages(formattedMessages)
            }
          }
        }
      } catch (error) {
        console.error('Failed to load recent messages:', error)
      }
    }

    loadRecentMessages()
  }, [sessionId, localMode, localMemory])

  const getRAGTopic = () => {
    // Priority: feelings tags > theme > default
    if (feelingsData?.tags && feelingsData.tags.length > 0) {
      return feelingsData.tags[0] // Use first tag as topic
    }
    if (selectedThemeId) {
      return selectedThemeId
    }
    return undefined
  }

  const saveResourceToToolkit = async (resource: any) => {
    try {
      const response = await fetch('/api/resources/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resourceId: resource.id,
          userId: '123e4567-e89b-12d3-a456-426614174000' // Demo user ID
        })
      })
      
      if (response.ok) {
        console.log('Resource saved to toolkit')
      }
    } catch (error) {
      console.error('Failed to save resource to toolkit:', error)
    }
  }

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return

    // Crisis detection (if enabled)
    if (crisisDetection) {
      analyzeText(text)
    }

    // Get tone for this message (cached from voice or current)
    const messageTone = getCachedTone() || tonePreset

    // Optimistically add user message
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date()
    }
    
    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)

    // Save user message to local memory if in local mode
    if (localMode && localMemory.appendMessage) {
      await localMemory.appendMessage(sessionId, {
        role: 'user',
        content: text
      })
    }

    try {
      // Get recent conversation context for RAG
      const recentContext = messages.slice(-10).map(msg => `${msg.role}: ${msg.content}`).join('\n')
      const ragQuery = `${recentContext}\n\nUser's current message: ${text}`
      
      // Call RAG with context and topic
      const ragResponse = await fetch('/api/rag/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: ragQuery,
          topic: getRAGTopic(),
          k: 1
        })
      })

      let resourceCandidate = null
      if (ragResponse.ok) {
        const ragData = await ragResponse.json()
        if (ragData.success && ragData.data.candidate) {
          resourceCandidate = ragData.data.candidate
        }
      }

      // Call chat completion
      const response = await fetch('/api/chat/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          userText: text,
          tonePreset: messageTone
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send message')
      }

      // Add assistant message
      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.data.text,
        timestamp: new Date(),
        resource: data.data.candidate ? {
          id: data.data.candidate.id,
          title: data.data.candidate.title,
          type: data.data.candidate.type,
          snippet: data.data.candidate.snippet,
          url: data.data.candidate.url
        } : undefined
      }

      setMessages(prev => [...prev, assistantMessage])

      // Save assistant message to local memory if in local mode
      if (localMode && localMemory.appendMessage) {
        await localMemory.appendMessage(sessionId, {
          role: 'assistant',
          content: data.data.text,
          resource: assistantMessage.resource
        })
      }

      // Save resource to toolkit if present (only in server mode)
      if (data.data.candidate && !localMode) {
        saveResourceToToolkit(data.data.candidate)
      }

      // Show journal prompt if provided (only in server mode)
      if (data.data.journalPrompt && !localMode) {
        setJournalPromptData(data.data.journalPrompt)
        setShowJournalPrompt(true)
      }

      // Handle plan proposal if present
      if (data.data.planDraft && onPlanProposal) {
        onPlanProposal(data.data.planDraft)
      }

    } catch (error) {
      console.error('Error sending message:', error)
      // Remove the optimistic message on error
      setMessages(prev => prev.slice(0, -1))
    } finally {
      setIsLoading(false)
      // Keep input focused
      setTimeout(() => {
        textareaRef.current?.focus()
      }, 100)
    }
  }

  const handleVoiceStart = () => {
    setIsListening(true)
    startRecording()
  }

  const handleVoiceStop = () => {
    setIsListening(false)
    stopRecording()
  }

  const handleVoiceRecordingComplete = async (text: string, audio?: ArrayBuffer) => {
    setIsVoiceRecording(false)
    
    try {
      // If we have audio data, send it to voice journal API
      if (audio) {
        // Convert ArrayBuffer to base64
        const uint8Array = new Uint8Array(audio)
        const base64 = btoa(String.fromCharCode.apply(null, Array.from(uint8Array)))
        
        // Send to voice journal API
        const response = await fetch('/api/journal/voice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioData: base64,
            sessionId,
            feelings: feelingsData,
            humeSnapshot: currentTone
          })
        })
        
        const data = await response.json()
        
        if (response.ok) {
          console.log('Voice journal saved:', data.data)
          // Optionally show a success message or add to messages
        } else {
          console.error('Failed to save voice journal:', data.error)
        }
      }
      
      // If we have transcribed text, send it as a message
      if (text.trim()) {
        handleSendMessage(text)
      }
    } catch (error) {
      console.error('Error processing voice recording:', error)
    }
  }

  const handleVoiceRecordingError = (error: string) => {
    setIsVoiceRecording(false)
    console.error('Voice recording error:', error)
    // Could show a toast notification here
  }

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto space-y-4 p-4">
        {messages.length === 0 ? (
          <FadeIn>
            <div className="text-center text-gray-500 py-8">
              <p>Start a conversation by typing or using voice...</p>
            </div>
          </FadeIn>
        ) : (
          messages.map((message, index) => (
            <div key={message.id || `message-${index}`} className="space-y-2">
              <ChatBubble
                text={message.content}
                speaker={message.role}
                timestamp={message.timestamp}
              />
              {message.resource && message.role === 'assistant' && (
                <div className="ml-4">
                  <ResourceChip resource={message.resource} />
                </div>
              )}
            </div>
          ))
        )}
        
        {isLoading && (
          <FadeIn>
            <div className="flex justify-start">
              <div className="bg-sand-100 text-gray-700 rounded-2xl px-4 py-3 shadow-sm">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-rose-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </FadeIn>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-sand-200 bg-white p-4">
        <TypeBox
          onSend={handleSendMessage}
          onVoiceStart={handleVoiceStart}
          onVoiceStop={handleVoiceStop}
          isListening={isRecording || isProcessing}
        />
      </div>

      {/* Journal Prompt */}
      <JournalPrompt
        isVisible={showJournalPrompt}
        onClose={() => setShowJournalPrompt(false)}
        data={journalPromptData}
      />
      
      {/* Crisis Card */}
      <CrisisCard 
        isVisible={isCrisisActive || isCooldownActive}
        onDismiss={dismissCrisis}
        cooldownActive={isCooldownActive}
      />

      {/* Voice Recorder (for long-press journaling) */}
      <div className="fixed bottom-20 right-4 z-40">
        <VoiceRecorder
          onRecordingComplete={handleVoiceRecordingComplete}
          onError={handleVoiceRecordingError}
          maxDuration={60}
        />
      </div>
    </div>
  )
} 