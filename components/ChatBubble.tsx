"use client"

import { EmotionType } from "@/lib/tone"
import { SlideUp } from "@/components/motion"
import { cn } from "@/lib/utils"

interface ChatBubbleProps {
  text: string
  speaker: 'user' | 'assistant'
  emotion?: EmotionType
  timestamp: Date
  className?: string
}

export function ChatBubble({ text, speaker, emotion, timestamp, className }: ChatBubbleProps) {
  const isUser = speaker === 'user'
  
  return (
    <SlideUp>
      <div
        className={cn(
          "flex",
          isUser ? "justify-end" : "justify-start",
          className
        )}
      >
        <div
          className={cn(
            "max-w-[80%] rounded-2xl px-4 py-3",
            "shadow-sm",
            isUser
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-foreground"
          )}
        >
          <p className="text-sm leading-relaxed">{text}</p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs opacity-70">
              {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            {emotion && !isUser && (
              <span className="text-xs opacity-70 capitalize">{emotion}</span>
            )}
          </div>
        </div>
      </div>
    </SlideUp>
  )
} 