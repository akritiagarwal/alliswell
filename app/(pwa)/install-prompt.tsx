'use client'

import { useState, useEffect } from 'react'
import { X, Download } from 'lucide-react'
import { FadeIn, SlideUp } from '@/components/motion'
import { cn } from '@/lib/utils'

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const [isInstalling, setIsInstalling] = useState(false)

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault()
      // Stash the event so it can be triggered later
      setDeferredPrompt(e)
      setShowPrompt(true)
    }

    const handleAppInstalled = () => {
      // Hide the prompt
      setShowPrompt(false)
      setDeferredPrompt(null)
      // Optionally, send analytics event to track successful installs
      console.log('PWA was installed')
    }

    // Check if the app is already installed
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches
    const isInstalled = (window.navigator as any).standalone || isStandalone

    if (!isInstalled) {
      window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.addEventListener('appinstalled', handleAppInstalled)
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) return

    setIsInstalling(true)

    try {
      // Show the install prompt
      deferredPrompt.prompt()

      // Wait for the user to respond to the prompt
      const { outcome } = await deferredPrompt.userChoice

      if (outcome === 'accepted') {
        console.log('User accepted the install prompt')
      } else {
        console.log('User dismissed the install prompt')
      }
    } catch (error) {
      console.error('Error during install:', error)
    } finally {
      setIsInstalling(false)
      setDeferredPrompt(null)
      setShowPrompt(false)
    }
  }

  const handleDismiss = () => {
    setShowPrompt(false)
    setDeferredPrompt(null)
  }

  if (!showPrompt) return null

  return (
    <FadeIn>
      <div className="fixed bottom-20 left-4 right-4 z-50">
        <SlideUp>
          <div className={cn(
            "bg-white rounded-2xl shadow-lg border border-gray-200",
            "p-4 mx-auto max-w-sm"
          )}>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                  <Download className="w-5 h-5 text-white" />
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-gray-900">
                  Install WellChat
                </h3>
                <p className="text-xs text-gray-600 mt-1">
                  Add to your home screen for quick access
                </p>
              </div>
              
              <button
                onClick={handleDismiss}
                className="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex gap-2 mt-3">
              <button
                onClick={handleInstallClick}
                disabled={isInstalling}
                className={cn(
                  "flex-1 bg-gradient-to-r from-purple-500 to-pink-500",
                  "text-white text-sm font-medium py-2 px-4 rounded-lg",
                  "hover:from-purple-600 hover:to-pink-600 transition-all",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  "focus-visible-ring"
                )}
              >
                {isInstalling ? 'Installing...' : 'Install'}
              </button>
              
              <button
                onClick={handleDismiss}
                className={cn(
                  "px-4 py-2 text-sm font-medium text-gray-600",
                  "hover:text-gray-800 transition-colors",
                  "focus-visible-ring"
                )}
              >
                Later
              </button>
            </div>
          </div>
        </SlideUp>
      </div>
    </FadeIn>
  )
} 