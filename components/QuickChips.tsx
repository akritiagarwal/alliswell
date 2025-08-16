"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"

const emotions = [
  { id: "happy", label: "Happy", emoji: "😊" },
  { id: "calm", label: "Calm", emoji: "😌" },
  { id: "anxious", label: "Anxious", emoji: "😰" },
  { id: "sad", label: "Sad", emoji: "😔" },
  { id: "excited", label: "Excited", emoji: "🤩" },
  { id: "tired", label: "Tired", emoji: "😴" },
]

interface QuickChipsProps {
  onSelect?: (emotion: string) => void
  className?: string
}

export function QuickChips({ onSelect, className }: QuickChipsProps) {
  const [selected, setSelected] = useState<string | null>(null)

  const handleSelect = (emotionId: string) => {
    setSelected(emotionId)
    onSelect?.(emotionId)
  }

  return (
    <div className={cn("flex flex-wrap gap-2 justify-center", className)}>
      {emotions.map((emotion) => (
        <button
          key={emotion.id}
          onClick={() => handleSelect(emotion.id)}
          className={cn(
            "tap-target focus-visible-ring",
            "flex items-center gap-2 px-4 py-2 rounded-full",
            "border border-border transition-all duration-200",
            "hover:border-primary hover:bg-primary/5",
            selected === emotion.id
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-background text-foreground"
          )}
        >
          <span className="text-lg">{emotion.emoji}</span>
          <span className="font-medium">{emotion.label}</span>
        </button>
      ))}
    </div>
  )
} 