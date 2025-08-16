"use client"

import { Mic } from "lucide-react"
import { cn } from "@/lib/utils"

interface TalkButtonProps {
  onClick: () => void
  className?: string
}

export function TalkButton({ onClick, className }: TalkButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "tap-target focus-visible-ring",
        "flex items-center justify-center",
        "w-20 h-20 rounded-full bg-primary text-primary-foreground",
        "shadow-lg hover:shadow-xl transition-all duration-200",
        "hover:scale-105 active:scale-95",
        className
      )}
    >
      <Mic className="h-8 w-8" />
    </button>
  )
} 