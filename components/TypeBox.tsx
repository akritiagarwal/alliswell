"use client"

import { useState } from "react"
import { Send, Mic, MicOff } from "lucide-react"
import { cn } from "@/lib/utils"

interface TypeBoxProps {
  onSend?: (text: string) => void
  onVoiceStart?: () => void
  onVoiceStop?: () => void
  isListening?: boolean
  className?: string
}

export function TypeBox({ 
  onSend, 
  onVoiceStart, 
  onVoiceStop, 
  isListening = false, 
  className 
}: TypeBoxProps) {
  const [text, setText] = useState("")

  const handleSend = () => {
    if (text.trim() && onSend) {
      onSend(text.trim())
      setText("")
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleVoiceToggle = () => {
    if (isListening) {
      onVoiceStop?.()
    } else {
      onVoiceStart?.()
    }
  }

  return (
    <div className={cn("flex items-end gap-2", className)}>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder="You can either text or send voice to me..."
        className={cn(
          "flex-1 min-h-[80px] p-3 rounded-lg border border-input",
          "bg-background text-foreground placeholder:text-muted-foreground",
          "resize-none focus-visible-ring",
          "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        )}
      />
      <div className="flex flex-col gap-2">
        <button
          onClick={handleVoiceToggle}
          className={cn(
            "tap-target focus-visible-ring",
            "flex items-center justify-center",
            "w-10 h-10 rounded-lg",
            isListening 
              ? "bg-red-500 text-white hover:bg-red-600" 
              : "bg-secondary text-secondary-foreground hover:bg-secondary/80",
            "transition-colors"
          )}
        >
          {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>
        <button
          onClick={handleSend}
          disabled={!text.trim()}
          className={cn(
            "tap-target focus-visible-ring",
            "flex items-center justify-center",
            "w-10 h-10 rounded-lg bg-primary text-primary-foreground",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            "hover:bg-primary/90 transition-colors"
          )}
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
} 