"use client"

import { useState } from "react"
import { addJournalEntry, fetchJournalEntries, addResource, fetchResources } from "@/app/actions"
import { ScreenCard } from "@/components/ui/ScreenCard"
import { cn } from "@/lib/utils"

export function DatabaseDemo() {
  const [journalResult, setJournalResult] = useState<string>("")
  const [resourceResult, setResourceResult] = useState<string>("")
  const [loading, setLoading] = useState(false)

  const testJournalEntry = async () => {
    setLoading(true)
    try {
      const result = await addJournalEntry({
        user_id: "demo-user-123",
        title: "Test Journal Entry",
        body: "This is a test journal entry to verify database connectivity.",
        tags: ["test", "demo"],
        mood_snapshot: { emotion: "calm", intensity: 0.3 }
      })

      if (result.success) {
        setJournalResult(`✅ Journal entry created: ${result.data.id}`)
      } else {
        setJournalResult(`❌ Error: ${result.error}`)
      }
    } catch (error) {
      setJournalResult(`❌ Exception: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }

  const testResource = async () => {
    setLoading(true)
    try {
      const result = await addResource({
        id: `resource-${Date.now()}`,
        type: "article",
        title: "Test Resource",
        body: "This is a test resource to verify database connectivity.",
        url: "https://example.com",
        tags: ["test", "demo"],
        source: "demo"
      })

      if (result.success) {
        setResourceResult(`✅ Resource created: ${result.data.id}`)
      } else {
        setResourceResult(`❌ Error: ${result.error}`)
      }
    } catch (error) {
      setResourceResult(`❌ Exception: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <ScreenCard>
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Database Test</h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-medium mb-2">Journal Entry Test</h3>
              <button
                onClick={testJournalEntry}
                disabled={loading}
                className={cn(
                  "px-4 py-2 rounded-lg bg-primary text-primary-foreground",
                  "hover:bg-primary/90 disabled:opacity-50",
                  "transition-colors"
                )}
              >
                {loading ? "Testing..." : "Create Test Journal Entry"}
              </button>
              {journalResult && (
                <p className="mt-2 text-sm">{journalResult}</p>
              )}
            </div>

            <div>
              <h3 className="font-medium mb-2">Resource Test</h3>
              <button
                onClick={testResource}
                disabled={loading}
                className={cn(
                  "px-4 py-2 rounded-lg bg-primary text-primary-foreground",
                  "hover:bg-primary/90 disabled:opacity-50",
                  "transition-colors"
                )}
              >
                {loading ? "Testing..." : "Create Test Resource"}
              </button>
              {resourceResult && (
                <p className="mt-2 text-sm">{resourceResult}</p>
              )}
            </div>
          </div>
        </div>
      </ScreenCard>
    </div>
  )
} 