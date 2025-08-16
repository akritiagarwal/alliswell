'use client'

import { useEffect, useState } from 'react'
import { Bell, BellOff } from 'lucide-react'

export function ServiceWorkerRegistration() {
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [subscription, setSubscription] = useState<PushSubscription | null>(null)
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
    
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      registerServiceWorker()
    }
  }, [])

  const registerServiceWorker = async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js')
      setRegistration(reg)
      
      // Check if user is already subscribed
      const existingSubscription = await reg.pushManager.getSubscription()
      if (existingSubscription) {
        setSubscription(existingSubscription)
        setIsSubscribed(true)
      }
    } catch (error) {
      console.error('Service Worker registration failed:', error)
    }
  }

  const subscribeUser = async () => {
    if (!registration) return

    try {
      // Request notification permission
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        console.log('Notification permission denied')
        return
      }

      // Subscribe to push notifications
      const sub = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '') as unknown as ArrayBuffer
      })

      // Send subscription to server
      const response = await fetch('/api/notifications/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: sub.endpoint,
          p256dh: btoa(String.fromCharCode.apply(null, Array.from(new Uint8Array(sub.getKey('p256dh') || new ArrayBuffer(0))))),
          auth: btoa(String.fromCharCode.apply(null, Array.from(new Uint8Array(sub.getKey('auth') || new ArrayBuffer(0)))))
        })
      })

      if (response.ok) {
        setSubscription(sub)
        setIsSubscribed(true)
        console.log('Successfully subscribed to push notifications')
      }
    } catch (error) {
      console.error('Failed to subscribe to push notifications:', error)
    }
  }

  const unsubscribeUser = async () => {
    if (!subscription) return

    try {
      // Unsubscribe from push notifications
      await subscription.unsubscribe()

      // Remove subscription from server
      await fetch('/api/notifications/push', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: subscription.endpoint
        })
      })

      setSubscription(null)
      setIsSubscribed(false)
      console.log('Successfully unsubscribed from push notifications')
    } catch (error) {
      console.error('Failed to unsubscribe from push notifications:', error)
    }
  }

  const urlBase64ToUint8Array = (base64String: string): Uint8Array => {
    const padding = '='.repeat((4 - base64String.length % 4) % 4)
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/')

    const rawData = window.atob(base64)
    const outputArray = new Uint8Array(rawData.length)

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i)
    }
    return outputArray
  }

  const handleToggleSubscription = () => {
    if (isSubscribed) {
      unsubscribeUser()
    } else {
      subscribeUser()
    }
  }

  // Don't render anything until client-side hydration is complete
  if (!isClient) {
    return null
  }

  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    return null
  }

  return (
    <div className="fixed bottom-20 right-4 z-50">
      <button
        onClick={handleToggleSubscription}
        className={`p-3 rounded-full shadow-lg transition-all duration-200 ${
          isSubscribed 
            ? 'bg-green-500 hover:bg-green-600 text-white' 
            : 'bg-gray-500 hover:bg-gray-600 text-white'
        }`}
        title={isSubscribed ? 'Disable notifications' : 'Enable notifications'}
      >
        {isSubscribed ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
      </button>
    </div>
  )
} 