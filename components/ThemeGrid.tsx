'use client'

import { useUIStore } from '@/lib/ui.store'
import { FadeIn, SlideUp } from '@/components/motion'
import { cn } from '@/lib/utils'

interface ThemeCard {
  id: string
  title: string
  emoji: string
  description: string
  color: string
}

const themes: ThemeCard[] = [
  {
    id: 'life-advice',
    title: 'Life Advice',
    emoji: '☀️',
    description: 'Practical guidance for daily challenges',
    color: 'from-yellow-400 to-orange-400'
  },
  {
    id: 'emotional-reflection',
    title: 'Emotional Reflection',
    emoji: '🍂',
    description: 'Explore and understand your feelings',
    color: 'from-amber-500 to-red-500'
  },
  {
    id: 'storytelling',
    title: 'Storytelling',
    emoji: '🌈',
    description: 'Share experiences and find meaning',
    color: 'from-purple-400 to-pink-400'
  },
  {
    id: 'deeper-questions',
    title: 'Deeper Questions',
    emoji: '❓',
    description: 'Philosophical exploration and self-discovery',
    color: 'from-blue-400 to-indigo-400'
  },
  {
    id: 'spirituality',
    title: 'Spirituality',
    emoji: '🌸',
    description: 'Mindfulness and inner peace',
    color: 'from-pink-300 to-rose-300'
  },
  {
    id: 'quick-answers',
    title: 'Quick Answers',
    emoji: '☁️',
    description: 'Fast, actionable insights',
    color: 'from-gray-300 to-slate-300'
  }
]

interface ThemeGridProps {
  onThemeSelect?: (themeId: string) => void
  className?: string
}

export function ThemeGrid({ onThemeSelect, className }: ThemeGridProps) {
  const { setSelectedTheme } = useUIStore()

  const handleThemeSelect = (themeId: string) => {
    setSelectedTheme(themeId)
    onThemeSelect?.(themeId)
  }

  return (
    <div className={cn("space-y-6", className)}>
      <FadeIn>
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-gray-900">What brings you here today?</h2>
          <p className="text-gray-600">Choose a theme to guide our conversation</p>
        </div>
      </FadeIn>

      <SlideUp delay={0.1}>
        <div className="grid grid-cols-2 gap-4">
          {themes.map((theme, index) => (
            <FadeIn key={theme.id} delay={0.1 + index * 0.05}>
              <button
                onClick={() => handleThemeSelect(theme.id)}
                className={cn(
                  "group relative w-full aspect-square rounded-2xl p-6",
                  "bg-gradient-to-br transition-all duration-300",
                  "hover:scale-105 hover:shadow-lg",
                  "focus-visible-ring",
                  "border border-white/20",
                  theme.color
                )}
              >
                <div className="flex flex-col items-center justify-center h-full space-y-3">
                  <div className="text-4xl group-hover:scale-110 transition-transform duration-300">
                    {theme.emoji}
                  </div>
                  <div className="text-center space-y-1">
                    <h3 className="font-semibold text-white text-sm leading-tight">
                      {theme.title}
                    </h3>
                    <p className="text-white/80 text-xs leading-tight">
                      {theme.description}
                    </p>
                  </div>
                </div>
                
                {/* Subtle overlay for better text readability */}
                <div className="absolute inset-0 bg-black/10 rounded-2xl" />
              </button>
            </FadeIn>
          ))}
        </div>
      </SlideUp>
    </div>
  )
} 