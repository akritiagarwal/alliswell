"use client"

import { ScreenCard } from '@/components/ui/ScreenCard'
import { FadeIn, SlideUp } from '@/components/motion'
import { NewEntrySheet } from '@/components/NewEntrySheet'
import { EntryList } from '@/components/EntryList'
import { Filters } from '@/components/Filters'

export default function JournalPage() {
  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <FadeIn>
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-foreground">Journal</h1>
          <p className="text-muted-foreground">Reflect on your thoughts and feelings</p>
        </div>
      </FadeIn>

      <SlideUp delay={0.1}>
        <ScreenCard>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Your Entries</h2>
            <NewEntrySheet />
          </div>
        </ScreenCard>
      </SlideUp>

      <SlideUp delay={0.2}>
        <ScreenCard>
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Filter Entries</h2>
            <Filters />
          </div>
        </ScreenCard>
      </SlideUp>

      <SlideUp delay={0.3}>
        <ScreenCard>
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Recent Entries</h2>
            <EntryList />
          </div>
        </ScreenCard>
      </SlideUp>
    </div>
  )
} 