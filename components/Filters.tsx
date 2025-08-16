"use client"

import { cn } from "@/lib/utils"

export function Filters() {
  return (
    <div className={cn("flex flex-wrap gap-2")}>
      <button className="px-3 py-1 rounded-full bg-primary text-primary-foreground text-sm">
        All
      </button>
      <button className="px-3 py-1 rounded-full bg-muted text-muted-foreground text-sm">
        This Week
      </button>
      <button className="px-3 py-1 rounded-full bg-muted text-muted-foreground text-sm">
        This Month
      </button>
    </div>
  )
} 