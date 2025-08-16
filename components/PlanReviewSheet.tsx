"use client"

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Calendar, Clock, Target, Plus, Trash2, Check, Star } from 'lucide-react'
import { PlanDraft, DailyPlan } from '@/lib/types'

interface PlanReviewSheetProps {
  isOpen: boolean
  onClose: () => void
  planDraft: PlanDraft | null
  onPlanCreated: (planIds: string[]) => void
}

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const TIME_SLOTS = [
  '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00',
  '20:00', '21:00', '22:00'
]

const PRIORITY_COLORS = {
  high: 'bg-red-100 text-red-800 border-red-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  low: 'bg-green-100 text-green-800 border-green-200'
}

export function PlanReviewSheet({ isOpen, onClose, planDraft, onPlanCreated }: PlanReviewSheetProps) {
  const [isCreating, setIsCreating] = useState(false)
  const [plan, setPlan] = useState<PlanDraft | null>(planDraft)

  // Update plan when planDraft prop changes
  useState(() => {
    if (planDraft) {
      setPlan(planDraft)
    }
  })

  if (!plan) return null

  const handleGoalChange = (goal: string) => {
    setPlan(prev => prev ? { ...prev, goal } : null)
  }

  const handleTimezoneChange = (timezone: string) => {
    setPlan(prev => prev ? { ...prev, timezone } : null)
  }

  const handleStartDateChange = (start_date: string) => {
    setPlan(prev => prev ? { ...prev, start_date } : null)
  }

  const handleDailyPlanChange = (index: number, field: keyof DailyPlan, value: any) => {
    setPlan(prev => {
      if (!prev) return null
      const newDailyPlans = [...prev.daily_plans]
      newDailyPlans[index] = { ...newDailyPlans[index], [field]: value }
      return { ...prev, daily_plans: newDailyPlans }
    })
  }

  const addDailyPlan = () => {
    setPlan(prev => {
      if (!prev) return null
      const newDailyPlan: DailyPlan = {
        date: new Date(Date.now() + prev.daily_plans.length * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        day_name: 'New Day',
        title: '',
        description: '',
        duration_minutes: 30,
        time_of_day: '19:00',
        priority: 'medium'
      }
      return { ...prev, daily_plans: [...prev.daily_plans, newDailyPlan] }
    })
  }

  const removeDailyPlan = (index: number) => {
    setPlan(prev => {
      if (!prev) return null
      const newDailyPlans = prev.daily_plans.filter((_, i) => i !== index)
      return { ...prev, daily_plans: newDailyPlans }
    })
  }

  const handleCreatePlan = async () => {
    if (!plan || plan.daily_plans.length === 0) return

    setIsCreating(true)

    try {
      const response = await fetch('/api/plan/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(plan)
      })

      if (response.ok) {
        const data = await response.json()
        onPlanCreated(data.data.planIds || [])
        onClose()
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

  const isValid = plan.goal.trim() && plan.daily_plans.every(dailyPlan => 
    dailyPlan.title.trim() && dailyPlan.description.trim()
  )

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end justify-center sm:items-center"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <Target className="h-6 w-6 text-blue-600" />
                <h2 className="text-xl font-semibold">Review Your Weekly Plan</h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="overflow-y-auto max-h-[calc(90vh-140px)] p-6 space-y-6">
              {/* Goal Section */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                  Overall Goal
                </label>
                <input
                  type="text"
                  value={plan.goal}
                  onChange={(e) => handleGoalChange(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="What do you want to achieve this week?"
                />
              </div>

              {/* Plan Settings */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Timezone
                  </label>
                  <select
                    value={plan.timezone}
                    onChange={(e) => handleTimezoneChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="America/New_York">Eastern Time</option>
                    <option value="America/Chicago">Central Time</option>
                    <option value="America/Denver">Mountain Time</option>
                    <option value="America/Los_Angeles">Pacific Time</option>
                    <option value="Europe/London">London</option>
                    <option value="Europe/Paris">Paris</option>
                    <option value="Asia/Tokyo">Tokyo</option>
                    <option value="Australia/Sydney">Sydney</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={plan.start_date}
                    onChange={(e) => handleStartDateChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Daily Plans Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">Daily Plans ({plan.daily_plans.length} days)</h3>
                  <button
                    onClick={addDailyPlan}
                    className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    <Plus className="h-4 w-4" />
                    Add Day
                  </button>
                </div>

                <div className="space-y-4">
                  {plan.daily_plans.map((dailyPlan, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="border border-gray-200 rounded-lg p-4 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium">Day {index + 1}: {dailyPlan.day_name}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${PRIORITY_COLORS[dailyPlan.priority]}`}>
                            {dailyPlan.priority} priority
                          </span>
                        </div>
                        <button
                          onClick={() => removeDailyPlan(index)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Date
                          </label>
                          <input
                            type="date"
                            value={dailyPlan.date}
                            onChange={(e) => handleDailyPlanChange(index, 'date', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Day Name
                          </label>
                          <input
                            type="text"
                            value={dailyPlan.day_name}
                            onChange={(e) => handleDailyPlanChange(index, 'day_name', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., Monday"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Title
                        </label>
                        <input
                          type="text"
                          value={dailyPlan.title}
                          onChange={(e) => handleDailyPlanChange(index, 'title', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="What will you do today?"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Description
                        </label>
                        <textarea
                          value={dailyPlan.description}
                          onChange={(e) => handleDailyPlanChange(index, 'description', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          rows={3}
                          placeholder="Detailed description of what you'll do..."
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Duration (minutes)
                          </label>
                          <input
                            type="number"
                            min="5"
                            max="240"
                            value={dailyPlan.duration_minutes}
                            onChange={(e) => handleDailyPlanChange(index, 'duration_minutes', parseInt(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Time of Day
                          </label>
                          <select
                            value={dailyPlan.time_of_day}
                            onChange={(e) => handleDailyPlanChange(index, 'time_of_day', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            {TIME_SLOTS.map(time => (
                              <option key={time} value={time}>
                                {time}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Priority
                          </label>
                          <select
                            value={dailyPlan.priority}
                            onChange={(e) => handleDailyPlanChange(index, 'priority', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                          </select>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 p-6">
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreatePlan}
                  disabled={!isValid || isCreating}
                  className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                  {isCreating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Creating {plan.daily_plans.length} Plans...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      Create {plan.daily_plans.length} Daily Plans
                    </>
                  )}
                </button>
              </div>

              {(!isValid) && (
                <p className="text-sm text-gray-600 text-center mt-2">
                  Please fill in all required fields for each daily plan.
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
} 