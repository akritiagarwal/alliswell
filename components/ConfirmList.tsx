"use client"

import { useState } from 'react'
import { cn } from "@/lib/utils"
import { useUIStore } from '@/lib/ui.store'
import { CheckCircle, Loader2 } from 'lucide-react'

interface ConfirmListProps {
  onPlanCreated?: () => void
}

export function ConfirmList({ onPlanCreated }: ConfirmListProps) {
  const { selectedThemeId, feelingsData } = useUIStore()
  const [isCreating, setIsCreating] = useState(false)
  const [isCreated, setIsCreated] = useState(false)

  const handleCreatePlan = async () => {
    if (!selectedThemeId || !feelingsData) {
      alert('Please complete the theme and feelings selection first.')
      return
    }

    setIsCreating(true)

    try {
      // This would normally come from the form components
      const planData = {
        goal: `Improve my ${selectedThemeId.replace('-', ' ')}`,
        actions: [
          'Take time to reflect on my feelings',
          'Practice self-care activities',
          'Connect with supportive people'
        ]
      }

      const response = await fetch('/api/plan/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(planData)
      })

      if (response.ok) {
        const data = await response.json()
        setIsCreated(true)
        
        // Call the callback to refresh the plan list
        if (onPlanCreated) {
          onPlanCreated()
        }
      } else {
        throw new Error('Failed to create plan')
      }
    } catch (error) {
      console.error('Error creating plan:', error)
      alert('Failed to create plan. Please try again.')
    } finally {
      setIsCreating(false)
    }
  }

  if (isCreated) {
    return (
      <div className={cn("space-y-4")}>
        <div className="text-center py-8 space-y-4">
          <CheckCircle className="h-12 w-12 text-green-600 mx-auto" />
          <h3 className="text-lg font-medium text-gray-900">Plan Created Successfully!</h3>
          <p className="text-gray-600">Your wellness plan has been created and added to your calendar.</p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("space-y-4")}>
      <div className="space-y-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-medium text-blue-900 mb-2">Plan Summary</h3>
          <div className="space-y-2 text-sm text-blue-800">
            <p><strong>Theme:</strong> {selectedThemeId ? selectedThemeId.replace('-', ' ') : 'Not selected'}</p>
            <p><strong>Feelings:</strong> {feelingsData?.primaryFeelings?.join(', ') || 'Not selected'}</p>
            <p><strong>Energy Level:</strong> {feelingsData?.energy || 'Not set'}/10</p>
          </div>
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h3 className="font-medium text-gray-900 mb-2">What happens next?</h3>
          <ul className="space-y-1 text-sm text-gray-700">
            <li>• Your plan will be saved to your account</li>
            <li>• Calendar events will be created automatically</li>
            <li>• You'll receive reminders and notifications</li>
            <li>• Track your progress in the Plans tab</li>
          </ul>
        </div>

        <button
          onClick={handleCreatePlan}
          disabled={isCreating || !selectedThemeId || !feelingsData}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isCreating ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin inline" />
              Creating Plan...
            </>
          ) : (
            'Create My Plan'
          )}
        </button>

        {(!selectedThemeId || !feelingsData) && (
          <p className="text-sm text-gray-600 text-center">
            Please complete the theme and feelings selection above to create your plan.
          </p>
        )}
      </div>
    </div>
  )
} 