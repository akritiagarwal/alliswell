"use client"

import { useState, useEffect } from 'react'
import { ScreenCard } from '@/components/ui/ScreenCard'
import { Target, CheckCircle, Clock, Calendar, TrendingUp, BarChart3 } from 'lucide-react'
import { motion } from 'framer-motion'

interface Plan {
  id: string
  goal: string
  actions: string[]
  created_at: string
  calendar_event_ids: string[] | null
  status: 'active' | 'completed' | 'paused'
}

export function PlanStats() {
  const [plans, setPlans] = useState<Plan[]>([])
  const [isLoading, setIsLoading] = useState(true)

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

  const totalPlans = plans.length
  const completedPlans = plans.filter(plan => plan.status === 'completed').length
  const activePlans = plans.filter(plan => plan.status === 'active').length
  const pausedPlans = plans.filter(plan => plan.status === 'paused').length
  const plansWithCalendar = plans.filter(plan => plan.calendar_event_ids && plan.calendar_event_ids.length > 0).length
  
  const completionRate = totalPlans > 0 ? Math.round((completedPlans / totalPlans) * 100) : 0
  const totalActions = plans.reduce((sum, plan) => sum + plan.actions.length, 0)

  const stats = [
    {
      label: 'Total Plans',
      value: totalPlans,
      icon: Target,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      label: 'Completed',
      value: completedPlans,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      label: 'Active',
      value: activePlans,
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      label: 'With Calendar',
      value: plansWithCalendar,
      icon: Calendar,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    }
  ]

  return (
    <ScreenCard>
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Plan Statistics</h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full ${stat.bgColor} mb-2`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        {totalPlans > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Completion Rate</span>
              <span className="text-sm font-medium text-gray-900">{completionRate}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${completionRate}%` }}
              ></div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
          <div className="text-center">
            <div className="text-lg font-bold text-gray-900">{totalActions}</div>
            <div className="text-sm text-gray-600">Total Actions</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-gray-900">
              {totalPlans > 0 ? Math.round(totalActions / totalPlans) : 0}
            </div>
            <div className="text-sm text-gray-600">Avg Actions/Plan</div>
          </div>
        </div>

        {totalPlans === 0 && (
          <div className="text-center py-4">
            <TrendingUp className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Create your first plan to see statistics</p>
          </div>
        )}
      </div>
    </ScreenCard>
  )
} 