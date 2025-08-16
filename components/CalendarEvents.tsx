"use client"

import { useState, useEffect } from 'react'
import { ScreenCard } from '@/components/ui/ScreenCard'
import { Calendar, Plus, RefreshCw, MapPin, Clock } from 'lucide-react'
import { motion } from 'framer-motion'

interface CalendarEvent {
  id: string
  title: string
  description: string
  startTime: string
  endTime: string
  location?: string
  isAllDay: boolean
}

export function CalendarEvents() {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadEvents()
  }, [])

  const loadEvents = async () => {
    try {
      const response = await fetch('/api/calendar/events')
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setEvents(data.data.events || [])
        }
      }
    } catch (error) {
      console.error('Failed to load calendar events:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateEvent = async () => {
    // TODO: Implement create event functionality
    console.log('Create event functionality to be implemented')
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString([], { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    })
  }

  const isToday = (dateString: string) => {
    const today = new Date()
    const eventDate = new Date(dateString)
    return today.toDateString() === eventDate.toDateString()
  }

  const isUpcoming = (dateString: string) => {
    const now = new Date()
    const eventDate = new Date(dateString)
    return eventDate > now
  }

  if (isLoading) {
    return (
      <ScreenCard>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Calendar Events</h2>
            <div className="animate-spin">
              <RefreshCw className="h-4 w-4" />
            </div>
          </div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-16 bg-gray-200 rounded-lg"></div>
              </div>
            ))}
          </div>
        </div>
      </ScreenCard>
    )
  }

  return (
    <ScreenCard>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Calendar Events</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={loadEvents}
              disabled={isLoading}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
              title="Refresh events"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={handleCreateEvent}
              className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              <Plus className="h-4 w-4" />
              Add Event
            </button>
          </div>
        </div>

        {events.length === 0 ? (
          <div className="text-center py-8 space-y-4">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto" />
            <h3 className="text-lg font-medium text-gray-900">No calendar events</h3>
            <p className="text-gray-600">Your calendar events will appear here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {events.map((event) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`border rounded-lg p-4 transition-all ${
                  isToday(event.startTime) 
                    ? 'border-blue-300 bg-blue-50' 
                    : isUpcoming(event.startTime)
                    ? 'border-green-300 bg-green-50'
                    : 'border-gray-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-gray-900 line-clamp-1">
                        {event.title}
                      </h3>
                      {isToday(event.startTime) && (
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                          Today
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>
                          {event.isAllDay 
                            ? 'All day' 
                            : `${formatTime(event.startTime)} - ${formatTime(event.endTime)}`
                          }
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{formatDate(event.startTime)}</span>
                      </div>
                    </div>

                    {event.location && (
                      <div className="flex items-center gap-1 text-sm text-gray-600 mb-2">
                        <MapPin className="h-3 w-3" />
                        <span className="line-clamp-1">{event.location}</span>
                      </div>
                    )}

                    {event.description && (
                      <p className="text-sm text-gray-700 line-clamp-2">
                        {event.description}
                      </p>
                    )}

                    {/* Attendees are not available in the new loadEvents function, so this section is removed */}
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => window.open(`https://calendar.google.com/event?eid=${event.id}`, '_blank')}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Open in Google Calendar"
                    >
                      {/* ExternalLink icon is removed as per new_code, but the functionality remains */}
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14L21 3"/></svg>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </ScreenCard>
  )
} 