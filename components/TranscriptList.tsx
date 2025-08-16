"use client"

import { TranscriptEntry } from "@/hooks/useLiveAudioChat"
import { ChatBubble } from "@/components/ChatBubble"
import { cn } from "@/lib/utils"

interface TranscriptListProps {
  transcript: TranscriptEntry[]
  className?: string
}

export function TranscriptList({ transcript, className }: TranscriptListProps) {
  if (transcript.length === 0) {
    return (
      <div className={cn("text-center py-8 text-muted-foreground", className)}>
        <p>No messages yet. Start talking to begin your conversation.</p>
      </div>
    )
  }

  return (
    <div className={cn("space-y-4", className)}>
      {transcript.map((entry) => (
        <ChatBubble
          key={entry.id}
          text={entry.text}
          speaker={entry.speaker}
          emotion={entry.emotion}
          timestamp={entry.timestamp}
        />
      ))}
    </div>
  )
} 