"use client"

import { EmotionType, TonePreset } from "@/lib/tone"
import { cn } from "@/lib/utils"

interface EmotionPillProps {
  emotion: EmotionType
  className?: string
}

// Map emotions to display styles
const emotionStyles: Record<EmotionType, { name: string; bgColor: string; color: string }> = {
  happy: {
    name: 'Happy',
    bgColor: 'bg-yellow-100',
    color: 'text-yellow-700'
  },
  sad: {
    name: 'Sad',
    bgColor: 'bg-blue-100',
    color: 'text-blue-700'
  },
  angry: {
    name: 'Angry',
    bgColor: 'bg-red-100',
    color: 'text-red-700'
  },
  anxious: {
    name: 'Anxious',
    bgColor: 'bg-orange-100',
    color: 'text-orange-700'
  },
  calm: {
    name: 'Calm',
    bgColor: 'bg-green-100',
    color: 'text-green-700'
  },
  excited: {
    name: 'Excited',
    bgColor: 'bg-purple-100',
    color: 'text-purple-700'
  },
  tired: {
    name: 'Tired',
    bgColor: 'bg-gray-100',
    color: 'text-gray-700'
  },
  neutral: {
    name: 'Neutral',
    bgColor: 'bg-sand-100',
    color: 'text-sand-700'
  }
}

export function EmotionPill({ emotion, className }: EmotionPillProps) {
  const style = emotionStyles[emotion]

  return (
    <div
      className={cn(
        "flex items-center gap-2 px-3 py-1 rounded-full",
        style.bgColor,
        style.color,
        "text-sm font-medium",
        className
      )}
    >
      <span>{style.name}</span>
    </div>
  )
} 