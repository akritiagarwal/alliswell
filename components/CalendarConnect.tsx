"use client"

import { Calendar } from "lucide-react"
import { cn } from "@/lib/utils"

export function CalendarConnect() {
  return (
    <button className={cn(
      "w-full flex items-center gap-3 p-4 rounded-lg",
      "border border-border hover:bg-muted transition-colors"
    )}>
      <Calendar className="h-5 w-5 text-muted-foreground" />
      <div className="text-left">
        <div className="font-medium">Connect Calendar</div>
        <div className="text-sm text-muted-foreground">Sync your wellness activities</div>
      </div>
    </button>
  )
} 