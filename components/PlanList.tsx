"use client"

import { useState, useEffect } from 'react'
import { ScreenCard } from '@/components/ui/ScreenCard'
import { CheckCircle, Clock, Pause, Play, Trash2, Calendar, Target } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Plan {
  id: string
  goal: string
  actions: string[]
  created_at: string
  calendar_event_ids: string[] | null
  status: 'active' | 'completed' | 'paused'
}

interface PlanListProps {
  highlightedPlanId?: string | null
  onPlanCreated?: (planIds: string[]) => void
}

export function PlanList({ highlightedPlanId, onPlanCreated }: PlanListProps) {
  const [plans, setPlans] = useState<Plan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null)

  useEffect(() => {
    loadPlans()
  }, [])

  const loadPlans = async () => {
    try {
      const response = await fetch('/api/plan/list')
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setPlans(data.data.plans || [])
        }
      }
    } catch (error) {
      console.error('Failed to load plans:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStatusChange = async (planId: string, newStatus: Plan['status']) => {
    try {
      const response = await fetch(`/api/plan/${planId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })

      if (response.ok) {
        loadPlans()
      }
    } catch (error) {
      console.error('Failed to update plan status:', error)
    }
  }

  const handleDeletePlan = async (planId: string) => {
    if (!confirm('Are you sure you want to delete this plan?')) return

    try {
      const response = await fetch(`/api/plan/${planId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        loadPlans()
      }
    } catch (error) {
      console.error('Failed to delete plan:', error)
    }
  }

  const getStatusIcon = (status: Plan['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case 'paused':
        return <Pause className="h-5 w-5 text-yellow-600" />
      case 'active':
        return <Play className="h-5 w-5 text-blue-600" />
      default:
        return <Clock className="h-5 w-5 text-gray-600" />
    }
  }

  const getStatusColor = (status: Plan['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'paused':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'active':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  if (isLoading) {
    return (
      <ScreenCard>
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">My Plans</h2>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-20 bg-gray-200 rounded-lg"></div>
              </div>
            ))}
          </div>
        </div>
      </ScreenCard>
    )
  }

  if (plans.length === 0) {
    return (
      <ScreenCard>
        <div className="text-center py-8 space-y-4">
          <Target className="h-12 w-12 text-gray-400 mx-auto" />
          <h3 className="text-lg font-medium text-gray-900">No plans yet</h3>
          <p className="text-gray-600">Create your first wellness plan to get started</p>
        </div>
      </ScreenCard>
    )
  }

  return (
    <ScreenCard>
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">My Plans</h2>
        <div className="space-y-3">
          <AnimatePresence>
            {plans.map((plan) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`border rounded-lg p-4 hover:shadow-sm transition-all ${
                  highlightedPlanId === plan.id 
                    ? 'border-blue-400 bg-blue-50 shadow-md' 
                    : 'border-gray-200'
                }`}
              >
                {highlightedPlanId === plan.id && (
                  <div className="mb-3 p-2 bg-blue-100 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800 font-medium">
                      ✨ New plan created! This plan was just added to your calendar.
                    </p>
                  </div>
                )}
                
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      {getStatusIcon(plan.status)}
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(plan.status)}`}>
                        {plan.status}
                      </span>
                      {plan.calendar_event_ids && plan.calendar_event_ids.length > 0 && (
                        <Calendar className="h-4 w-4 text-blue-600" />
                      )}
                    </div>
                    
                    <h3 className="font-medium text-gray-900 mb-1 line-clamp-2">
                      {plan.goal}
                    </h3>
                    
                    <p className="text-sm text-gray-600 mb-2">
                      {plan.actions.length} action{plan.actions.length !== 1 ? 's' : ''} • Created {new Date(plan.created_at).toLocaleDateString()}
                    </p>

                    <button
                      onClick={() => setExpandedPlan(expandedPlan === plan.id ? null : plan.id)}
                      className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
                    >
                      {expandedPlan === plan.id ? 'Hide actions' : 'Show actions'}
                    </button>

                    <AnimatePresence>
                      {expandedPlan === plan.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-3 space-y-2"
                        >
                          {plan.actions.map((action, index) => (
                            <div key={index} className="flex items-center gap-2 text-sm text-gray-700">
                              <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                              <span>{action}</span>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    {plan.status === 'active' && (
                      <>
                        <button
                          onClick={() => handleStatusChange(plan.id, 'paused')}
                          className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                          title="Pause plan"
                        >
                          <Pause className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleStatusChange(plan.id, 'completed')}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Mark as completed"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </button>
                      </>
                    )}
                    
                    {plan.status === 'paused' && (
                      <button
                        onClick={() => handleStatusChange(plan.id, 'active')}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Resume plan"
                      >
                        <Play className="h-4 w-4" />
                      </button>
                    )}

                    <button
                      onClick={() => handleDeletePlan(plan.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete plan"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </ScreenCard>
  )
} 