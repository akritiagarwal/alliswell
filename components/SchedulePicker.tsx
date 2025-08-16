"use client"

import { cn } from "@/lib/utils"

export function SchedulePicker() {
  return (
    <div className={cn("space-y-4")}>
      <div className="flex items-center justify-between">
        <span className="text-sm">Daily reminders</span>
        <div className="w-12 h-6 bg-primary rounded-full relative">
          <div className="w-5 h-5 bg-primary-foreground rounded-full absolute top-0.5 right-0.5"></div>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-sm">Weekly check-ins</span>
        <div className="w-12 h-6 bg-muted rounded-full relative">
          <div className="w-5 h-5 bg-muted-foreground rounded-full absolute top-0.5 left-0.5"></div>
        </div>
      </div>
    </div>
  )
} 