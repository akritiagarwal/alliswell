"use client"

import { cn } from "@/lib/utils"

export function EntryList() {
  return (
    <div className={cn("space-y-4")}>
      <div className="text-center py-8 text-muted-foreground">
        <p>No journal entries yet. Create your first entry to get started.</p>
      </div>
    </div>
  )
} 