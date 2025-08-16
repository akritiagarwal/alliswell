"use client"

import { cn } from "@/lib/utils"

export function DataControls() {
  return (
    <div className={cn("space-y-4")}>
      <button className="w-full text-left p-3 rounded-lg border border-border hover:bg-muted transition-colors">
        <div className="font-medium">Export Data</div>
        <div className="text-sm text-muted-foreground">Download your data</div>
      </button>
      <button className="w-full text-left p-3 rounded-lg border border-border hover:bg-muted transition-colors">
        <div className="font-medium">Delete Data</div>
        <div className="text-sm text-muted-foreground">Permanently remove your data</div>
      </button>
    </div>
  )
} 