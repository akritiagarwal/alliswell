"use client"

import { useState } from "react"
import { ScreenCard } from "@/components/ui/ScreenCard"
import { cn } from "@/lib/utils"

interface TestResult {
  endpoint: string
  success: boolean
  data?: any
  error?: string
}

export function ApiTest() {
  const [results, setResults] = useState<TestResult[]>([])
  const [loading, setLoading] = useState(false)

  const testEndpoint = async (endpoint: string, method: 'GET' | 'POST', body?: any): Promise<TestResult> => {
    try {
      const response = await fetch(`/api${endpoint}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
      })
      
      const data = await response.json()
      
      return {
        endpoint,
        success: response.ok && data.success,
        data: data.data,
        error: data.error
      }
    } catch (error) {
      return {
        endpoint,
        success: false,
        error: error instanceof Error ? error.message : 'Network error'
      }
    }
  }

  const runAllTests = async () => {
    setLoading(true)
    setResults([])
    
    const tests = [
      // Test journal creation
      () => testEndpoint('/journal/create', 'POST', {
        title: 'Test Journal Entry',
        body: 'This is a test journal entry for API testing.',
        tags: ['test', 'api'],
        moodSnapshot: { emotion: 'calm', intensity: 0.5 }
      }),
      
      // Test journal listing
      () => testEndpoint('/journal/list', 'GET'),
      
      // Test plan creation
      () => testEndpoint('/plan/create', 'POST', {
        goal: 'Improve mental wellness',
        actions: ['Daily meditation', 'Exercise routine', 'Journal writing']
      }),
      
      // Test RAG query
      () => testEndpoint('/rag/query', 'POST', {
        query: 'anxiety management techniques',
        topic: 'anxiety',
        k: 3
      }),
      
      // Test email digest
      () => testEndpoint('/email/digest', 'POST', {
        userId: 'demo-user-123',
        type: 'daily',
        data: { activities: ['meditation', 'journaling'] }
      }),
      
      // Test Gemini token
      () => testEndpoint('/gemini/live-token', 'GET'),
      
      // Test RAG query with different topic
      () => testEndpoint('/rag/query', 'POST', {
        query: 'meditation and mindfulness',
        topic: 'mindfulness',
        k: 2
      }),
    ]
    
    const testResults = await Promise.all(tests.map(test => test()))
    setResults(testResults)
    setLoading(false)
  }

  return (
    <div className="space-y-6">
      <ScreenCard>
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">API Endpoints Test</h2>
          
          <button
            onClick={runAllTests}
            disabled={loading}
            className={cn(
              "px-4 py-2 rounded-lg bg-primary text-primary-foreground",
              "hover:bg-primary/90 disabled:opacity-50",
              "transition-colors"
            )}
          >
            {loading ? "Testing..." : "Run All API Tests"}
          </button>
          
          {results.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-medium">Test Results:</h3>
              {results.map((result, index) => (
                <div
                  key={index}
                  className={cn(
                    "p-3 rounded-lg border",
                    result.success
                      ? "bg-green-50 border-green-200"
                      : "bg-red-50 border-red-200"
                  )}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className={cn(
                      "text-sm font-medium",
                      result.success ? "text-green-800" : "text-red-800"
                    )}>
                      {result.endpoint}
                    </span>
                    <span className={cn(
                      "text-xs px-2 py-1 rounded",
                      result.success ? "bg-green-200 text-green-800" : "bg-red-200 text-red-800"
                    )}>
                      {result.success ? "PASS" : "FAIL"}
                    </span>
                  </div>
                  
                  {result.success && result.data && (
                    <div className="text-sm text-green-700">
                      <pre className="whitespace-pre-wrap text-xs">
                        {JSON.stringify(result.data, null, 2)}
                      </pre>
                    </div>
                  )}
                  
                  {!result.success && result.error && (
                    <div className="text-sm text-red-700">
                      Error: {result.error}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </ScreenCard>
    </div>
  )
} 