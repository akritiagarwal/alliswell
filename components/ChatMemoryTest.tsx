'use client'

import { useState } from 'react'

interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp?: string
}

export default function ChatMemoryTest() {
  const [sessionId, setSessionId] = useState('test-session-123')
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [context, setContext] = useState<any>(null)
  const [systemPrompt, setSystemPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [tonePreset, setTonePreset] = useState<'warm' | 'calm' | 'coachy'>('warm')
  const [resourceTitle, setResourceTitle] = useState('4-7-8 Breathing')
  const [resourceSnippet, setResourceSnippet] = useState('Inhale 4, hold 7, exhale 8. Repeat 4 rounds.')

  const testLoadMessages = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`/api/chat/messages?sessionId=${sessionId}&limit=20`)
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to load messages')
      }
      
      setMessages(data.data.messages)
      console.log('Loaded messages:', data.data.messages)
    } catch (err: any) {
      setError(err.message)
      console.error('Error loading messages:', err)
    } finally {
      setLoading(false)
    }
  }

  const testAppendMessage = async () => {
    if (!message.trim()) return
    
    setLoading(true)
    setError('')
    try {
      // Add user message
      const userResponse = await fetch('/api/chat/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          role: 'user',
          text: message,
          hume: '{"emotion": "neutral", "confidence": 0.8}'
        })
      })
      
      if (!userResponse.ok) {
        const data = await userResponse.json()
        throw new Error(data.error || 'Failed to append user message')
      }
      
      // Add assistant response
      const assistantResponse = await fetch('/api/chat/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          role: 'assistant',
          text: `I understand you said: "${message}". How can I help you with that?`,
          resourceId: 'c01'
        })
      })
      
      if (!assistantResponse.ok) {
        const data = await assistantResponse.json()
        throw new Error(data.error || 'Failed to append assistant message')
      }
      
      setMessage('')
      await testLoadMessages() // Refresh messages
      console.log('Messages appended successfully')
    } catch (err: any) {
      setError(err.message)
      console.error('Error appending message:', err)
    } finally {
      setLoading(false)
    }
  }

  const testGetContext = async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({
        sessionId,
        limit: '20',
        tonePreset,
        resourceTitle,
        resourceSnippet
      })
      
      const response = await fetch(`/api/chat/context?${params}`)
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to get context')
      }
      
      setContext(data.data)
      setSystemPrompt(data.data.systemPrompt)
      console.log('Conversation context:', data.data)
    } catch (err: any) {
      setError(err.message)
      console.error('Error getting context:', err)
    } finally {
      setLoading(false)
    }
  }

  const testSystemPrompt = () => {
    // System prompt is now created automatically in getContext
    if (context?.systemPrompt) {
      setSystemPrompt(context.systemPrompt)
      console.log('System prompt:', context.systemPrompt)
    }
  }

  const addLongConversation = async () => {
    setLoading(true)
    setError('')
    try {
      // Add a long conversation to test summarization
      const longMessages = [
        "I've been feeling really anxious lately about my job. The deadlines are overwhelming and I can't seem to focus.",
        "I understand that work stress can be really challenging. Let's talk about what specific aspects are causing the most anxiety.",
        "Well, my boss keeps changing the requirements at the last minute, and I feel like I'm always behind. I'm worried about getting fired.",
        "That sounds incredibly frustrating and stressful. It's natural to feel anxious when you feel like you're not meeting expectations.",
        "I know, but I don't know how to handle it. I've tried talking to my boss but she just says 'that's how it is'.",
        "That's a really difficult situation. Have you considered setting clearer boundaries or documenting the changes?",
        "I guess I could try that, but I'm afraid it will make things worse. What if she gets angry?",
        "Your concern is valid. Sometimes setting boundaries can feel risky, but it's often necessary for your mental health.",
        "You're right. I think I need to be more assertive. But I'm not sure how to do that without being confrontational.",
        "Assertiveness is a skill that takes practice. Would you like to role-play some responses together?",
        "That would be really helpful. I'm just so tired of feeling this way all the time.",
        "I hear you, and it's completely understandable. Let's work on some strategies together.",
        "Thank you for listening. I feel a bit better just talking about it.",
        "I'm glad I could help. Remember, you're not alone in this, and it's okay to ask for support.",
        "I know, but sometimes it's hard to believe that when I'm in the middle of it all.",
        "That's a very human feeling. The good news is that with practice, these skills get easier.",
        "I hope so. I really want to feel more in control of my life.",
        "That's a great goal, and you're already taking steps toward it by having this conversation.",
        "You're right. I think I need to start small and build from there.",
        "Exactly. Small, consistent steps often lead to the biggest changes over time."
      ]

      for (let i = 0; i < longMessages.length; i++) {
        const role = i % 2 === 0 ? 'user' : 'assistant'
        const response = await fetch('/api/chat/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            role,
            text: longMessages[i]
          })
        })
        
        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.error || `Failed to add message ${i + 1}`)
        }
      }

      await testLoadMessages()
      console.log('Long conversation added')
    } catch (err: any) {
      setError(err.message)
      console.error('Error adding long conversation:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 p-6 bg-white rounded-lg shadow">
      <h3 className="text-lg font-semibold">Chat Memory Test</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Session ID</label>
          <input
            type="text"
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
            className="w-full p-2 border rounded"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Message</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter a message..."
              className="flex-1 p-2 border rounded"
            />
            <button
              onClick={testAppendMessage}
              disabled={loading || !message.trim()}
              className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
            >
              Add Message
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            <label className="block text-sm font-medium mb-2">Resource Title</label>
            <input
              type="text"
              value={resourceTitle}
              onChange={(e) => setResourceTitle(e.target.value)}
              className="w-full p-2 border rounded"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Resource Snippet</label>
          <textarea
            value={resourceSnippet}
            onChange={(e) => setResourceSnippet(e.target.value)}
            rows={2}
            className="w-full p-2 border rounded"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={testLoadMessages}
            disabled={loading}
            className="px-4 py-2 bg-green-500 text-white rounded disabled:opacity-50"
          >
            Load Messages
          </button>
          
          <button
            onClick={testGetContext}
            disabled={loading}
            className="px-4 py-2 bg-purple-500 text-white rounded disabled:opacity-50"
          >
            Get Context
          </button>
          
          <button
            onClick={testSystemPrompt}
            disabled={loading}
            className="px-4 py-2 bg-orange-500 text-white rounded disabled:opacity-50"
          >
            Create Prompt
          </button>
          
          <button
            onClick={addLongConversation}
            disabled={loading}
            className="px-4 py-2 bg-red-500 text-white rounded disabled:opacity-50"
          >
            Add Long Conv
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
          Loading...
        </div>
      )}

      {messages.length > 0 && (
        <div>
          <h4 className="font-medium mb-2">Recent Messages ({messages.length})</h4>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {messages.map((msg, index) => (
              <div key={index} className="p-2 bg-gray-50 rounded text-sm">
                <span className="font-medium">{msg.role}:</span> {msg.content}
              </div>
            ))}
          </div>
        </div>
      )}

      {context && (
        <div>
          <h4 className="font-medium mb-2">Conversation Context</h4>
          <div className="p-3 bg-gray-50 rounded text-sm">
            <p><strong>Total Messages:</strong> {context.totalMessages}</p>
            {context.summary && (
              <div>
                <p><strong>Summary:</strong></p>
                <p className="mt-1 italic">{context.summary}</p>
              </div>
            )}
            <p><strong>Recent Messages:</strong> {context.messages.length}</p>
          </div>
        </div>
      )}

      {systemPrompt && (
        <div>
          <h4 className="font-medium mb-2">System Prompt</h4>
          <div className="p-3 bg-gray-50 rounded text-sm whitespace-pre-wrap max-h-60 overflow-y-auto">
            {systemPrompt}
          </div>
        </div>
      )}
    </div>
  )
} 