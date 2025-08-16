"use client"

import { BookOpen, ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"

interface Resource {
  id: string
  title: string
  snippet?: string
  description?: string
  type: string
  url?: string
  duration?: string
}

interface ResourceChipProps {
  resource?: Resource
  className?: string
}

export function ResourceChip({ resource, className }: ResourceChipProps) {
  if (!resource) {
    return null
  }

  const description = resource.snippet || resource.description || ""

  return (
    <div
      className={cn(
        "flex items-center gap-3 p-4 rounded-xl",
        "bg-blue-50 border border-blue-200",
        "hover:bg-blue-100 transition-colors cursor-pointer",
        "focus-visible-ring",
        className
      )}
      onClick={() => {
        if (resource.url) {
          window.open(resource.url, '_blank')
        }
      }}
    >
      <div className="flex-shrink-0">
        <BookOpen className="h-6 w-6 text-blue-600" />
      </div>
      
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-blue-900 truncate">{resource.title}</h3>
        <p className="text-sm text-blue-700 line-clamp-2">{description}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
            {resource.type}
          </span>
          {resource.duration && (
            <span className="text-xs text-blue-600">{resource.duration}</span>
          )}
        </div>
      </div>
      
      {resource.url && (
        <div className="flex-shrink-0">
          <ExternalLink className="h-4 w-4 text-blue-600" />
        </div>
      )}
    </div>
  )
} 