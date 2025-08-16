"use client"

import { useState } from "react"
import { Send, Mic, Smile, Paperclip } from "lucide-react"
import { cn } from "@/lib/utils"

interface ActionBarProps {
  onSendMessage: (text: string) => void
  className?: string
}

export function ActionBar({ onSendMessage, className }: ActionBarProps) {
  const [message, setMessage] = useState("")

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage(message.trim())
      setMessage("")
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const quickActions = [
    { label: "I'm feeling anxious", action: () => onSendMessage("I'm feeling anxious") },
    { label: "Help me relax", action: () => onSendMessage("Help me relax") },
    { label: "I need support", action: () => onSendMessage("I need support") },
  ]

  return (
    <div className={cn("space-y-4", className)}>
      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={action.action}
            className={cn(
              "tap-target focus-visible-ring",
              "px-3 py-2 text-sm rounded-full",
              "bg-muted text-muted-foreground hover:text-foreground",
              "border border-border hover:border-primary/50",
              "transition-colors"
            )}
          >
            {action.label}
          </button>
        ))}
      </div>

      {/* Message Input */}
      <div className="flex items-end gap-2">
        <button className="tap-target focus-visible-ring p-2 rounded-lg hover:bg-muted transition-colors">
          <Paperclip className="h-5 w-5 text-muted-foreground" />
        </button>
        
        <div className="flex-1 relative">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className={cn(
              "w-full min-h-[44px] max-h-32 p-3 pr-12 rounded-lg",
              "border border-input bg-background text-foreground",
              "placeholder:text-muted-foreground resize-none",
              "focus-visible-ring"
            )}
          />
          <button className="absolute right-2 bottom-2 tap-target focus-visible-ring p-1 rounded hover:bg-muted transition-colors">
            <Smile className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>

        <button
          onClick={handleSend}
          disabled={!message.trim()}
          className={cn(
            "tap-target focus-visible-ring",
            "flex items-center justify-center",
            "w-10 h-10 rounded-lg",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            message.trim()
              ? "bg-primary text-primary-foreground hover:bg-primary/90"
              : "bg-muted text-muted-foreground",
            "transition-colors"
          )}
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
} 