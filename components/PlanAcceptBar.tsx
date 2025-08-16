"use client"

import { motion, AnimatePresence } from 'framer-motion'
import { Target, Clock, Calendar, X, Eye, CalendarDays } from 'lucide-react'
import { PlanDraft } from '@/lib/types'

interface PlanAcceptBarProps {
  planDraft: PlanDraft | null
  onReview: () => void
  onDismiss: () => void
}

export function PlanAcceptBar({ planDraft, onReview, onDismiss }: PlanAcceptBarProps) {
  if (!planDraft) return null

  const firstPlan = planDraft.daily_plans[0]
  const totalDuration = planDraft.daily_plans.reduce((sum, plan) => sum + plan.duration_minutes, 0)

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="fixed bottom-20 left-4 right-4 z-40 bg-white border border-gray-200 rounded-xl shadow-lg p-4"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Target className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-gray-900 truncate">
                {planDraft.goal}
              </h3>
              
              <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                <div className="flex items-center gap-1">
                  <CalendarDays className="h-3 w-3" />
                  <span>{planDraft.daily_plans.length} days</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>{totalDuration} min total</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span>Starts {new Date(planDraft.start_date).toLocaleDateString()}</span>
                </div>
              </div>

              {firstPlan && (
                <div className="mt-2 p-2 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600 mb-1">First day:</p>
                  <p className="text-sm font-medium text-gray-900">{firstPlan.title}</p>
                  <p className="text-xs text-gray-600">{firstPlan.duration_minutes} min at {firstPlan.time_of_day}</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 ml-4">
            <button
              onClick={onReview}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              <Eye className="h-4 w-4" />
              Review Plan
            </button>
            
            <button
              onClick={onDismiss}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Progress indicator */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            <span>Weekly plan ready to create</span>
            <span>100%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1">
            <div className="bg-green-500 h-1 rounded-full w-full"></div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
} 