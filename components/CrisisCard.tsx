"use client"

import { useState, useEffect } from "react"
import { AlertTriangle, Phone, X, Heart, Shield } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

interface CrisisCardProps {
  isVisible: boolean
  onDismiss: () => void
  cooldownActive?: boolean
  className?: string
}

export function CrisisCard({ isVisible, onDismiss, cooldownActive = false, className }: CrisisCardProps) {
  const [isDismissed, setIsDismissed] = useState(false)

  const handleDismiss = () => {
    setIsDismissed(true)
    onDismiss()
  }

  // Reset dismissed state when visibility changes
  useEffect(() => {
    if (isVisible) {
      setIsDismissed(false)
    }
  }, [isVisible])

  if (!isVisible || isDismissed) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.95 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className={cn(
          "fixed bottom-20 left-4 right-4 z-50",
          "p-6 rounded-2xl bg-red-50 border-2 border-red-200 shadow-lg",
          "space-y-4 max-w-sm mx-auto",
          className
        )}
        role="alert"
        aria-labelledby="crisis-title"
        aria-describedby="crisis-description"
      >
        {/* Dismiss button */}
        <button
          onClick={handleDismiss}
          className="absolute top-3 right-3 p-1 rounded-full hover:bg-red-100 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          aria-label="Dismiss crisis support card"
        >
          <X className="h-4 w-4 text-red-600" />
        </button>

        <div className="flex items-center gap-3 pr-8">
          <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0" aria-hidden="true" />
          <h3 id="crisis-title" className="text-lg font-semibold text-red-900">
            {cooldownActive ? "Take a Moment" : "Crisis Support"}
          </h3>
        </div>

        <div id="crisis-description" className="space-y-3">
          {cooldownActive ? (
            <>
              <p className="text-red-800 text-sm leading-relaxed">
                I notice you might be having a difficult time. Let's take a moment to ground yourself.
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-red-700">
                  <Heart className="h-4 w-4" />
                  <span>You're not alone in this</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-red-700">
                  <Shield className="h-4 w-4" />
                  <span>This moment will pass</span>
                </div>
              </div>
            </>
          ) : (
            <p className="text-red-800 text-sm leading-relaxed">
              If you're in crisis or having thoughts of self-harm, please reach out for help immediately. 
              You don't have to face this alone.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <button 
            className={cn(
              "w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg",
              "bg-red-600 text-white hover:bg-red-700 active:bg-red-800",
              "transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2",
              "font-medium text-sm"
            )}
            onClick={() => window.open('tel:988', '_blank')}
            aria-describedby="crisis-description"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>Call 988 Crisis Hotline</span>
          </button>
          
          <button
            className={cn(
              "w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg",
              "bg-white text-red-700 border border-red-300 hover:bg-red-50",
              "transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2",
              "text-sm"
            )}
            onClick={() => window.open('https://988lifeline.org', '_blank')}
          >
            <span>Visit 988 Lifeline</span>
          </button>
        </div>

        {cooldownActive && (
          <p className="text-xs text-red-600 text-center">
            Grounding exercises and resources available for the next few minutes
          </p>
        )}
      </motion.div>
    </AnimatePresence>
  )
} 