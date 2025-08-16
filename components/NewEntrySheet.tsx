"use client"

import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"

export function NewEntrySheet() {
  return (
    <button className={cn(
      "tap-target focus-visible-ring",
      "flex items-center gap-2 px-4 py-2 rounded-lg",
      "bg-primary text-primary-foreground hover:bg-primary/90",
      "transition-colors"
    )}>
      <Plus className="h-4 w-4" />
      <span>New Entry</span>
    </button>
  )
} 