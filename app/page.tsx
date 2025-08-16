"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ScreenCard } from '@/components/ui/ScreenCard'
import { FadeIn, SlideUp } from '@/components/motion'
import { ThemeGrid } from '@/components/ThemeGrid'
import { FeelingsSheet } from '@/components/FeelingsSheet'
import { useUIStore } from '@/lib/ui.store'

export default function HomePage() {
  const router = useRouter()
  const { selectedThemeId } = useUIStore()
  const [showFeelingsSheet, setShowFeelingsSheet] = useState(false)

  const handleThemeSelect = (themeId: string) => {
    setShowFeelingsSheet(true)
  }

  const handleFeelingsClose = () => {
    setShowFeelingsSheet(false)
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <FadeIn>
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-gray-900">WellChat</h1>
          <p className="text-gray-600">Your mental wellness companion</p>
        </div>
      </FadeIn>

      <SlideUp delay={0.1}>
        <ScreenCard className="p-6">
          <ThemeGrid onThemeSelect={handleThemeSelect} />
        </ScreenCard>
      </SlideUp>

      {/* Feelings Sheet */}
      <FeelingsSheet 
        isOpen={showFeelingsSheet} 
        onClose={handleFeelingsClose} 
      />
    </div>
  )
} 