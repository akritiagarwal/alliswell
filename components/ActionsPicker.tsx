"use client"

import { cn } from "@/lib/utils"

export function ActionsPicker() {
  const actions = [
    "Daily meditation",
    "Exercise routine",
    "Journal writing",
    "Social connection",
    "Sleep hygiene",
    "Mindful eating"
  ]

  return (
    <div className={cn("space-y-2")}>
      {actions.map((action, index) => (
        <button
          key={index}
          className={cn(
            "w-full text-left p-3 rounded-lg border border-border",
            "hover:bg-muted transition-colors"
          )}
        >
          {action}
        </button>
      ))}
    </div>
  )
} 