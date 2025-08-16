'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Calendar, Clock, Edit, Trash2, Save, X, Calendar as CalendarIcon } from 'lucide-react'
import { PlanList } from '@/components/PlanList'
import { CalendarEvents } from '@/components/CalendarEvents'
import { PlanStats } from '@/components/PlanStats'
import { ConfirmList } from '@/components/ConfirmList'
import { PlanDraft, DailyPlan } from '@/lib/types'
import { PlanOccurrence } from '@/lib/planUtils'

interface Plan {
  id: string
  user_id: string
  goal: string
  actions: string[]
  calendar_event_ids: string[] | null
  metadata?: {
    original_goal?: string
    day_name?: string
    date?: string
    duration_minutes?: number
    time_of_day?: string
    priority?: 'high' | 'medium' | 'low'
    plan_index?: number
    timezone?: string
    start_date?: string
  }
  created_at: string
  updated_at: string
}

interface PlanOccurrenceDisplay {
  date: string
  dayName: string
  time: string
  title: string
  description: string
  duration: number
  priority: 'high' | 'medium' | 'low'
  hasCalendarEvent: boolean
  calendarEventId?: string
}

export default function PlanPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'plans' | 'calendar' | 'stats'>('plans')
  const [highlightedPlanId, setHighlightedPlanId] = useState<string | null>(null)
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [editedPlan, setEditedPlan] = useState<PlanDraft | null>(null)
  const [occurrences, setOccurrences] = useState<PlanOccurrenceDisplay[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Load plan by ID from query parameters
  useEffect(() => {
    const planId = searchParams.get('plan')
    const highlight = searchParams.get('highlight')
    
    if (planId) {
      loadPlanById(planId)
    } else if (highlight) {
      setHighlightedPlanId(highlight)
      setActiveTab('plans')
      // Clear highlight after 3 seconds
      setTimeout(() => {
        setHighlightedPlanId(null)
        router.replace('/plan', { scroll: false })
      }, 3000)
    }
  }, [searchParams, router])

  const loadPlanById = async (planId: string) => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/plan/${planId}`)
      if (response.ok) {
        const data = await response.json()
        const plan = data.data
        setSelectedPlan(plan)
        
        // Convert to PlanDraft format for editing
        if (plan.metadata) {
          const planDraft: PlanDraft = {
            goal: plan.metadata.original_goal || plan.goal,
            timezone: plan.metadata.timezone || 'America/Los_Angeles',
            start_date: plan.metadata.start_date || new Date().toISOString().split('T')[0],
            daily_plans: [{
              date: plan.metadata.date || new Date().toISOString().split('T')[0],
              day_name: plan.metadata.day_name || 'Today',
              title: plan.actions[0] || 'Plan Action',
              description: plan.actions.join('\n'),
              duration_minutes: plan.metadata.duration_minutes || 30,
              time_of_day: plan.metadata.time_of_day || '09:00',
              priority: plan.metadata.priority || 'medium'
            }]
          }
          setEditedPlan(planDraft)
        }
        
        // Generate occurrences preview
        generateOccurrencesPreview(plan)
      }
    } catch (error) {
      console.error('Failed to load plan:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const generateOccurrencesPreview = (plan: Plan) => {
    if (!plan.metadata) return

    const occurrences: PlanOccurrenceDisplay[] = []
    const startDate = plan.metadata.start_date || new Date().toISOString().split('T')[0]
    const timezone = plan.metadata.timezone || 'America/Los_Angeles'
    
    // Generate next 2 weeks of occurrences
    for (let week = 0; week < 2; week++) {
      for (let day = 0; day < 7; day++) {
        const date = new Date(startDate)
        date.setDate(date.getDate() + week * 7 + day)
        
        const dateStr = date.toISOString().split('T')[0]
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
        const dayName = dayNames[date.getDay()]
        
        // Check if this occurrence has a calendar event
        const hasCalendarEvent = Boolean(plan.calendar_event_ids && plan.calendar_event_ids.length > 0)
        
        occurrences.push({
          date: dateStr,
          dayName,
          time: plan.metadata.time_of_day || '09:00',
          title: plan.actions[0] || 'Plan Action',
          description: plan.actions.join('\n'),
          duration: plan.metadata.duration_minutes || 30,
          priority: plan.metadata.priority || 'medium',
          hasCalendarEvent,
          calendarEventId: hasCalendarEvent ? plan.calendar_event_ids![0] : undefined
        })
      }
    }
    
    setOccurrences(occurrences)
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSave = async () => {
    if (!editedPlan || !selectedPlan) return
    
    setIsSaving(true)
    try {
      const response = await fetch(`/api/plan/${selectedPlan.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: editedPlan.goal,
          actions: editedPlan.daily_plans.map(dp => dp.description),
          metadata: {
            ...selectedPlan.metadata,
            original_goal: editedPlan.goal,
            timezone: editedPlan.timezone,
            start_date: editedPlan.start_date,
            duration_minutes: editedPlan.daily_plans[0]?.duration_minutes,
            time_of_day: editedPlan.daily_plans[0]?.time_of_day,
            priority: editedPlan.daily_plans[0]?.priority
          }
        })
      })
      
      if (response.ok) {
        // Reload the plan to get updated data
        await loadPlanById(selectedPlan.id)
        setIsEditing(false)
      }
    } catch (error) {
      console.error('Failed to save plan:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    // Reset edited plan to original
    if (selectedPlan) {
      loadPlanById(selectedPlan.id)
    }
  }

  const handleReschedule = async () => {
    if (!selectedPlan) return
    
    // TODO: Implement reschedule logic
    // This would involve updating all future occurrences and calendar events
    console.log('Reschedule functionality to be implemented')
  }

  const handleCancelPlan = async () => {
    if (!selectedPlan) return
    
    if (confirm('Are you sure you want to cancel this plan? This will remove all future occurrences and calendar events.')) {
      try {
        const response = await fetch(`/api/plan/${selectedPlan.id}`, {
          method: 'DELETE'
        })
        
        if (response.ok) {
          setSelectedPlan(null)
          setEditedPlan(null)
          setOccurrences([])
          router.push('/plan')
        }
      } catch (error) {
        console.error('Failed to cancel plan:', error)
      }
    }
  }

  const handlePlanCreated = (planIds: string[]) => {
    if (planIds.length > 0) {
      setHighlightedPlanId(planIds[0])
      setActiveTab('plans')
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-500'
      case 'medium': return 'text-yellow-500'
      case 'low': return 'text-green-500'
      default: return 'text-gray-500'
    }
  }

  const getPriorityBg = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-50 border-red-200'
      case 'medium': return 'bg-yellow-50 border-yellow-200'
      case 'low': return 'bg-green-50 border-green-200'
      default: return 'bg-gray-50 border-gray-200'
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-4"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (selectedPlan) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 p-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold text-gray-900">Plan Details</h1>
              <div className="flex gap-2">
                {!isEditing ? (
                  <>
                    <button
                      onClick={handleEdit}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={handleReschedule}
                      className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                    >
                      <Calendar className="w-4 h-4" />
                      Reschedule
                    </button>
                    <button
                      onClick={handleCancelPlan}
                      className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Cancel Plan
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={handleSave}
                      disabled={isSaving}
                      className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" />
                      {isSaving ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      onClick={handleCancel}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>

          {/* Plan Details */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid gap-6 md:grid-cols-2"
          >
            {/* Left Column - Plan Info */}
            <div className="space-y-6">
              {/* Goal */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-orange-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Goal</h3>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedPlan?.goal || ''}
                    onChange={(e) => setEditedPlan(prev => prev ? { ...prev, goal: e.target.value } : null)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Enter your goal..."
                  />
                ) : (
                  <p className="text-gray-700">{selectedPlan.goal}</p>
                )}
              </div>

              {/* Plan Details */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-orange-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Plan Details</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Start Date:</span>
                    <span className="text-sm font-medium">
                      {isEditing ? (
                        <input
                          type="date"
                          value={editedPlan?.start_date || ''}
                          onChange={(e) => setEditedPlan(prev => prev ? { ...prev, start_date: e.target.value } : null)}
                          className="border border-gray-300 rounded px-2 py-1"
                        />
                      ) : (
                        selectedPlan.metadata?.start_date || 'Not set'
                      )}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Timezone:</span>
                    <span className="text-sm font-medium">
                      {isEditing ? (
                        <select
                          value={editedPlan?.timezone || ''}
                          onChange={(e) => setEditedPlan(prev => prev ? { ...prev, timezone: e.target.value } : null)}
                          className="border border-gray-300 rounded px-2 py-1"
                        >
                          <option value="America/Los_Angeles">Pacific Time</option>
                          <option value="America/New_York">Eastern Time</option>
                          <option value="America/Chicago">Central Time</option>
                          <option value="America/Denver">Mountain Time</option>
                        </select>
                      ) : (
                        selectedPlan.metadata?.timezone || 'Not set'
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-orange-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
                {isEditing ? (
                  <div className="space-y-4">
                    {editedPlan?.daily_plans.map((dailyPlan, index) => (
                      <div key={index} className="space-y-3 p-4 border border-gray-200 rounded-lg">
                        <input
                          type="text"
                          value={dailyPlan.title}
                          onChange={(e) => {
                            const updated = [...(editedPlan?.daily_plans || [])]
                            updated[index] = { ...updated[index], title: e.target.value }
                            setEditedPlan(prev => prev ? { ...prev, daily_plans: updated } : null)
                          }}
                          className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-orange-500"
                          placeholder="Action title"
                        />
                        <textarea
                          value={dailyPlan.description}
                          onChange={(e) => {
                            const updated = [...(editedPlan?.daily_plans || [])]
                            updated[index] = { ...updated[index], description: e.target.value }
                            setEditedPlan(prev => prev ? { ...prev, daily_plans: updated } : null)
                          }}
                          className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-orange-500"
                          placeholder="Action description"
                          rows={3}
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            value={dailyPlan.duration_minutes}
                            onChange={(e) => {
                              const updated = [...(editedPlan?.daily_plans || [])]
                              updated[index] = { ...updated[index], duration_minutes: parseInt(e.target.value) }
                              setEditedPlan(prev => prev ? { ...prev, daily_plans: updated } : null)
                            }}
                            className="p-2 border border-gray-300 rounded focus:ring-2 focus:ring-orange-500"
                            placeholder="Minutes"
                          />
                          <input
                            type="time"
                            value={dailyPlan.time_of_day}
                            onChange={(e) => {
                              const updated = [...(editedPlan?.daily_plans || [])]
                              updated[index] = { ...updated[index], time_of_day: e.target.value }
                              setEditedPlan(prev => prev ? { ...prev, daily_plans: updated } : null)
                            }}
                            className="p-2 border border-gray-300 rounded focus:ring-2 focus:ring-orange-500"
                          />
                        </div>
                        <select
                          value={dailyPlan.priority}
                          onChange={(e) => {
                            const updated = [...(editedPlan?.daily_plans || [])]
                            updated[index] = { ...updated[index], priority: e.target.value as 'high' | 'medium' | 'low' }
                            setEditedPlan(prev => prev ? { ...prev, daily_plans: updated } : null)
                          }}
                          className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-orange-500"
                        >
                          <option value="low">Low Priority</option>
                          <option value="medium">Medium Priority</option>
                          <option value="high">High Priority</option>
                        </select>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedPlan.actions.map((action, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <p className="text-gray-900">{action}</p>
                          {selectedPlan.metadata && (
                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                              <span>{selectedPlan.metadata.duration_minutes} min</span>
                              <span>{selectedPlan.metadata.time_of_day}</span>
                              <span className={getPriorityColor(selectedPlan.metadata.priority || 'medium')}>
                                {selectedPlan.metadata.priority || 'medium'} priority
                              </span>
                            </div>
                          )}
                        </div>
                        {selectedPlan.calendar_event_ids && selectedPlan.calendar_event_ids.length > 0 && (
                          <CalendarIcon className="w-4 h-4 text-green-500" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Occurrences Preview */}
            <div className="space-y-6">
              <div className="bg-white rounded-xl p-6 shadow-sm border border-orange-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Next 2 Weeks Preview</h3>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {occurrences.map((occurrence, index) => (
                    <div 
                      key={index}
                      className={`p-3 rounded-lg border ${getPriorityBg(occurrence.priority)}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">{occurrence.dayName}</span>
                            <span className="text-sm text-gray-500">{occurrence.date}</span>
                            <span className="text-sm text-gray-500">{occurrence.time}</span>
                          </div>
                          <p className="text-sm text-gray-700 mt-1">{occurrence.title}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs text-gray-500">{occurrence.duration} min</span>
                            <span className={`text-xs ${getPriorityColor(occurrence.priority)}`}>
                              {occurrence.priority} priority
                            </span>
                            {occurrence.hasCalendarEvent && (
                              <CalendarIcon className="w-3 h-3 text-green-500" />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    )
  }

  // Default plan list view
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Plans</h1>
          <p className="text-gray-600">Manage your goals and track your progress</p>
        </motion.div>

        {/* Tabs */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex space-x-1 bg-white p-1 rounded-lg shadow-sm border border-orange-100">
            <button
              onClick={() => setActiveTab('plans')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'plans'
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Plans
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'calendar'
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Calendar
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'stats'
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Stats
            </button>
          </div>
        </motion.div>

        {/* Content */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {activeTab === 'plans' && (
            <PlanList 
              highlightedPlanId={highlightedPlanId}
              onPlanCreated={handlePlanCreated}
            />
          )}
          {activeTab === 'calendar' && <CalendarEvents />}
          {activeTab === 'stats' && <PlanStats />}
        </motion.div>
      </div>
    </div>
  )
} 