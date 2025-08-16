"use client"

import { ScreenCard } from '@/components/ui/ScreenCard'
import { FadeIn, SlideUp } from '@/components/motion'
import { ResourceList } from '@/components/ResourceList'
import { SearchBar } from '@/components/SearchBar'

export default function ToolkitPage() {
  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <FadeIn>
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-foreground">Toolkit</h1>
          <p className="text-muted-foreground">Resources and tools for your wellness</p>
        </div>
      </FadeIn>

      <SlideUp delay={0.1}>
        <ScreenCard>
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Search Resources</h2>
            <SearchBar />
          </div>
        </ScreenCard>
      </SlideUp>

      <SlideUp delay={0.2}>
        <ScreenCard>
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Available Resources</h2>
            <ResourceList />
          </div>
        </ScreenCard>
      </SlideUp>
    </div>
  )
} 