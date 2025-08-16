'use client'

import { useState } from 'react'

interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp?: string
}

interface ChatResponse {
  text: string
  candidate: {
    id: string
    title: string
    type: string
    snippet: string
  } | null
  sessionId: string
  messageCount: number
  hasSummary: boolean
}

export default function ChatCompletionTest() {
  const [sessionId, setSessionId] = useState('123e4567-e89b-12d3-a456-426614174000')
  const [userText, setUserText] = useState('')
  const [tonePreset, setTonePreset] = useState<'warm' | 'calm' | 'coachy'>('warm')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [response, setResponse] = useState<ChatResponse | null>(null)
  const [conversation, setConversation] = useState<ChatMessage[]>([])

  const testChatCompletion = async () => {
    if (!userText.trim()) return
    
    setLoading(true)
    setError('')
    setResponse(null)
    
    try {
      const response = await fetch('/api/chat/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          userText,
          tonePreset
        })
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Chat completion failed')
      }
      
      setResponse(data.data)
      
      // Add to conversation
      const newMessages = [
        ...conversation,
        { role: 'user' as const, content: userText },
        { role: 'assistant' as const, content: data.data.text }
      ]
      setConversation(newMessages)
      
      setUserText('')
      console.log('Chat completion successful:', data.data)
      
    } catch (err: any) {
      setError(err.message)
      console.error('Chat completion error:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadConversation = async () => {
    setLoading(true)
    setError('')
    
    try {
      const response = await fetch(`/api/chat/messages?sessionId=${sessionId}&limit=20`)
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to load conversation')
      }
      
      setConversation(data.data.messages)
      console.log('Conversation loaded:', data.data.messages)
      
    } catch (err: any) {
      setError(err.message)
      console.error('Error loading conversation:', err)
    } finally {
      setLoading(false)
    }
  }

  const clearConversation = () => {
    setConversation([])
    setResponse(null)
  }

  const addSampleMessage = () => {
    setUserText("I've been feeling really anxious about my job lately. The deadlines are overwhelming and I can't seem to focus.")
  }

  return (
    <div className="space-y-6 p-6 bg-white rounded-lg shadow">
      <h3 className="text-lg font-semibold">Chat Completion Test</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Session ID</label>
          <input
            type="text"
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="Enter UUID session ID"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Tone Preset</label>
          <select
            value={tonePreset}
            onChange={(e) => setTonePreset(e.target.value as 'warm' | 'calm' | 'coachy')}
            className="w-full p-2 border rounded"
          >
            <option value="warm">Warm</option>
            <option value="calm">Calm</option>
            <option value="coachy">Coachy</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">User Message</label>
          <div className="flex gap-2">
            <textarea
              value={userText}
              onChange={(e) => setUserText(e.target.value)}
              placeholder="Enter your message..."
              rows={3}
              className="flex-1 p-2 border rounded"
            />
            <button
              onClick={addSampleMessage}
              className="px-4 py-2 bg-gray-500 text-white rounded"
            >
              Sample
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={testChatCompletion}
            disabled={loading || !userText.trim()}
            className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
          >
            Send Message
          </button>
          
          <button
            onClick={loadConversation}
            disabled={loading}
            className="px-4 py-2 bg-green-500 text-white rounded disabled:opacity-50"
          >
            Load History
          </button>
          
          <button
            onClick={clearConversation}
            disabled={loading}
            className="px-4 py-2 bg-red-500 text-white rounded disabled:opacity-50"
          >
            Clear
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-100 text-red-700 rounded">
          Error: {error}
        </div>
      )}

      {loading && (
        <div className="p-3 bg-blue-100 text-blue-700 rounded">
          Processing...
        </div>
      )}

      {response && (
        <div>
          <h4 className="font-medium mb-2">Latest Response</h4>
          <div className="p-3 bg-green-50 rounded text-sm">
            <p><strong>Assistant:</strong> {response.text}</p>
            <p><strong>Message Count:</strong> {response.messageCount}</p>
            <p><strong>Has Summary:</strong> {response.hasSummary ? 'Yes' : 'No'}</p>
            {response.candidate && (
              <div className="mt-2 p-2 bg-blue-50 rounded">
                <p><strong>Resource:</strong> {response.candidate.title}</p>
                <p><strong>Type:</strong> {response.candidate.type}</p>
                <p><strong>Snippet:</strong> {response.candidate.snippet}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {conversation.length > 0 && (
        <div>
          <h4 className="font-medium mb-2">Conversation History ({conversation.length} messages)</h4>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {conversation.map((msg, index) => (
              <div key={index} className={`p-2 rounded text-sm ${
                msg.role === 'user' ? 'bg-blue-50' : 
                msg.role === 'assistant' ? 'bg-green-50' : 'bg-gray-50'
              }`}>
                <span className="font-medium">{msg.role}:</span> {msg.content}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
} 