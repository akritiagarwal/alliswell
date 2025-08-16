"use client"

import { Mic, MicOff, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface LiveMicProps {
  isListening: boolean
  isProcessing: boolean
  onStart: () => void
  onStop: () => void
  className?: string
}

export function LiveMic({ isListening, isProcessing, onStart, onStop, className }: LiveMicProps) {
  const handleClick = () => {
    if (isListening) {
      onStop()
    } else {
      onStart()
    }
  }

  return (
    <div className={cn("flex flex-col items-center space-y-4", className)}>
      <button
        onClick={handleClick}
        disabled={isProcessing}
        className={cn(
          "tap-target focus-visible-ring",
          "flex items-center justify-center",
          "w-16 h-16 rounded-full transition-all duration-200",
          "hover:scale-105 active:scale-95",
          isListening
            ? "bg-red-500 text-white shadow-lg"
            : isProcessing
            ? "bg-muted text-muted-foreground cursor-not-allowed"
            : "bg-primary text-primary-foreground shadow-lg hover:shadow-xl"
        )}
      >
        {isProcessing ? (
          <Loader2 className="h-6 w-6 animate-spin" />
        ) : isListening ? (
          <MicOff className="h-6 w-6" />
        ) : (
          <Mic className="h-6 w-6" />
        )}
      </button>
      
      <div className="text-center">
        {isProcessing ? (
          <p className="text-sm text-muted-foreground">Processing...</p>
        ) : isListening ? (
          <p className="text-sm text-red-600 font-medium">Listening...</p>
        ) : (
          <p className="text-sm text-muted-foreground">Tap to start recording</p>
        )}
      </div>
    </div>
  )
} 