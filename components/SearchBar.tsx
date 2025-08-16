"use client"

import { Search } from "lucide-react"
import { cn } from "@/lib/utils"

export function SearchBar() {
  return (
    <div className={cn("relative")}>
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <input
        type="text"
        placeholder="Search resources..."
        className={cn(
          "w-full pl-10 pr-4 py-2 rounded-lg border border-input",
          "bg-background text-foreground placeholder:text-muted-foreground",
          "focus-visible-ring"
        )}
      />
    </div>
  )
} 