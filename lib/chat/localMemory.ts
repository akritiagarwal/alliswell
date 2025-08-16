import { useSettingsStore } from '@/lib/ui.store'

export interface LocalMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  resource?: {
    id: string
    title: string
    type: string
    snippet: string
    url?: string
  }
}

const LOCAL_STORAGE_KEY = 'alliswell-local-messages'
const MAX_LOCAL_MESSAGES = 100 // Keep last 100 messages

export class LocalMemory {
  private static instance: LocalMemory
  private messages: Map<string, LocalMessage[]> = new Map()

  static getInstance(): LocalMemory {
    if (!LocalMemory.instance) {
      LocalMemory.instance = new LocalMemory()
    }
    return LocalMemory.instance
  }

  private constructor() {
    this.loadFromStorage()
  }

  private loadFromStorage() {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        this.messages = new Map(Object.entries(parsed))
      }
    } catch (error) {
      console.error('Failed to load local messages:', error)
    }
  }

  private saveToStorage() {
    try {
      const obj = Object.fromEntries(this.messages)
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(obj))
    } catch (error) {
      console.error('Failed to save local messages:', error)
    }
  }

  async loadRecentMessages(sessionId: string, limit: number = 20): Promise<LocalMessage[]> {
    const sessionMessages = this.messages.get(sessionId) || []
    return sessionMessages.slice(-limit)
  }

  async appendMessage(sessionId: string, message: Omit<LocalMessage, 'id' | 'timestamp'>): Promise<void> {
    const sessionMessages = this.messages.get(sessionId) || []
    
    const newMessage: LocalMessage = {
      ...message,
      id: `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString()
    }

    sessionMessages.push(newMessage)

    // Keep only the last MAX_LOCAL_MESSAGES
    if (sessionMessages.length > MAX_LOCAL_MESSAGES) {
      sessionMessages.splice(0, sessionMessages.length - MAX_LOCAL_MESSAGES)
    }

    this.messages.set(sessionId, sessionMessages)
    this.saveToStorage()
  }

  async clearSession(sessionId: string): Promise<void> {
    this.messages.delete(sessionId)
    this.saveToStorage()
  }

  async clearAll(): Promise<void> {
    this.messages.clear()
    localStorage.removeItem(LOCAL_STORAGE_KEY)
  }

  getSessionCount(sessionId: string): number {
    return this.messages.get(sessionId)?.length || 0
  }

  getAllSessions(): string[] {
    return Array.from(this.messages.keys())
  }
}

// Hook for using local memory
export function useLocalMemory() {
  const { localMode } = useSettingsStore()
  const memory = LocalMemory.getInstance()

  return {
    isLocalMode: localMode,
    loadRecentMessages: localMode ? memory.loadRecentMessages.bind(memory) : null,
    appendMessage: localMode ? memory.appendMessage.bind(memory) : null,
    clearSession: localMode ? memory.clearSession.bind(memory) : null,
    clearAll: localMode ? memory.clearAll.bind(memory) : null,
    getSessionCount: localMode ? memory.getSessionCount.bind(memory) : null,
    getAllSessions: localMode ? memory.getAllSessions.bind(memory) : null,
  }
}

// Utility function to check if local mode is enabled
export function isLocalModeEnabled(): boolean {
  try {
    const stored = localStorage.getItem('ui-store')
    if (stored) {
      const parsed = JSON.parse(stored)
      return parsed.state?.privacySettings?.localMode || false
    }
  } catch (error) {
    console.error('Failed to check local mode:', error)
  }
  return false
} 