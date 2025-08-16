"use client"

import { cn } from "@/lib/utils"

export function GoalForm() {
  return (
    <div className={cn("space-y-4")}>
      <input
        type="text"
        placeholder="Enter your wellness goal..."
        className={cn(
          "w-full p-3 rounded-lg border border-input",
          "bg-background text-foreground placeholder:text-muted-foreground",
          "focus-visible-ring"
        )}
      />
      <textarea
        placeholder="Describe your goal in detail..."
        className={cn(
          "w-full p-3 rounded-lg border border-input min-h-[100px]",
          "bg-background text-foreground placeholder:text-muted-foreground",
          "resize-none focus-visible-ring"
        )}
      />
    </div>
  )
} 