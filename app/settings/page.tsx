'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Bell, BellOff, Mail, Shield, Download, Trash2, Settings as SettingsIcon } from 'lucide-react'
import { 
  subscribeToPushNotifications, 
  unsubscribeFromPushNotifications, 
  isSubscribedToPushNotifications,
  getNotificationPermission 
} from '@/lib/pushNotifications'

interface EmailPreferences {
  daily_recap: boolean
  plan_reminders: boolean
  journal_weekly: boolean
  marketing: boolean
}

export default function SettingsPage() {
  const [emailPrefs, setEmailPrefs] = useState<EmailPreferences>({
    daily_recap: true,
    plan_reminders: true,
    journal_weekly: false,
    marketing: false
  })
  const [isPushSubscribed, setIsPushSubscribed] = useState(false)
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      // Load email preferences
      const emailResponse = await fetch('/api/email/prefs')
      if (emailResponse.ok) {
        const emailData = await emailResponse.json()
        if (emailData.success) {
          setEmailPrefs(emailData.data.preferences)
        }
      }

      // Check push notification status
      const pushSubscribed = await isSubscribedToPushNotifications()
      setIsPushSubscribed(pushSubscribed)
      
      // Get notification permission
      const permission = getNotificationPermission()
      setNotificationPermission(permission)
    } catch (error) {
      console.error('Failed to load settings:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleEmailPrefChange = async (key: keyof EmailPreferences, value: boolean) => {
    const updatedPrefs = { ...emailPrefs, [key]: value }
    setEmailPrefs(updatedPrefs)
    
    setIsSaving(true)
    try {
      const response = await fetch('/api/email/prefs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPrefs)
      })
      
      if (!response.ok) {
        console.error('Failed to update email preferences')
        // Revert the change
        setEmailPrefs(emailPrefs)
      }
    } catch (error) {
      console.error('Error updating email preferences:', error)
      // Revert the change
      setEmailPrefs(emailPrefs)
    } finally {
      setIsSaving(false)
    }
  }

  const handlePushToggle = async () => {
    if (isPushSubscribed) {
      const success = await unsubscribeFromPushNotifications()
      if (success) {
        setIsPushSubscribed(false)
      }
    } else {
      const subscription = await subscribeToPushNotifications()
      if (subscription) {
        setIsPushSubscribed(true)
        setNotificationPermission('granted')
      }
    }
  }

  const handleExportData = async () => {
    try {
      const response = await fetch('/api/user/export')
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'alliswell-data.json'
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error('Failed to export data:', error)
    }
  }

  const handleDeleteData = async () => {
    if (confirm('Are you sure you want to delete all your data? This action cannot be undone.')) {
      try {
        const response = await fetch('/api/user/delete', {
          method: 'DELETE'
        })
        if (response.ok) {
          // Redirect to home page after deletion
          window.location.href = '/'
        }
      } catch (error) {
        console.error('Failed to delete data:', error)
      }
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-4"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <SettingsIcon className="w-6 h-6 text-orange-600" />
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          </div>
          <p className="text-gray-600">Manage your preferences and privacy</p>
        </motion.div>

        {/* Email Preferences */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="bg-white rounded-xl p-6 shadow-sm border border-orange-100">
            <div className="flex items-center gap-3 mb-4">
              <Mail className="w-5 h-5 text-orange-600" />
              <h2 className="text-lg font-semibold text-gray-900">Email Preferences</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Daily Recap</h3>
                  <p className="text-sm text-gray-500">Get a daily summary of your mood and activities</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailPrefs.daily_recap}
                    onChange={(e) => handleEmailPrefChange('daily_recap', e.target.checked)}
                    className="sr-only peer"
                    disabled={isSaving}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Plan Reminders</h3>
                  <p className="text-sm text-gray-500">Receive reminders for your scheduled activities</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailPrefs.plan_reminders}
                    onChange={(e) => handleEmailPrefChange('plan_reminders', e.target.checked)}
                    className="sr-only peer"
                    disabled={isSaving}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Weekly Journal Summary</h3>
                  <p className="text-sm text-gray-500">Get a weekly summary of your journal entries</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailPrefs.journal_weekly}
                    onChange={(e) => handleEmailPrefChange('journal_weekly', e.target.checked)}
                    className="sr-only peer"
                    disabled={isSaving}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Product News</h3>
                  <p className="text-sm text-gray-500">Receive updates about new features and improvements</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailPrefs.marketing}
                    onChange={(e) => handleEmailPrefChange('marketing', e.target.checked)}
                    className="sr-only peer"
                    disabled={isSaving}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                </label>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Push Notifications */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <div className="bg-white rounded-xl p-6 shadow-sm border border-orange-100">
            <div className="flex items-center gap-3 mb-4">
              {isPushSubscribed ? (
                <Bell className="w-5 h-5 text-green-600" />
              ) : (
                <BellOff className="w-5 h-5 text-gray-400" />
              )}
              <h2 className="text-lg font-semibold text-gray-900">Push Notifications</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Device Notifications</h3>
                  <p className="text-sm text-gray-500">
                    {notificationPermission === 'granted' 
                      ? 'Receive notifications on your device'
                      : notificationPermission === 'denied'
                      ? 'Notifications are blocked. Please enable them in your browser settings.'
                      : 'Click to enable device notifications'
                    }
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPushSubscribed}
                    onChange={handlePushToggle}
                    className="sr-only peer"
                    disabled={notificationPermission === 'denied'}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                </label>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Privacy & Data */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-6"
        >
          <div className="bg-white rounded-xl p-6 shadow-sm border border-orange-100">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-5 h-5 text-orange-600" />
              <h2 className="text-lg font-semibold text-gray-900">Privacy & Data</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Data Retention</h3>
                  <p className="text-sm text-gray-500">Your data is retained for 2 years and then automatically deleted</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Export Data</h3>
                  <p className="text-sm text-gray-500">Download all your data in JSON format</p>
                </div>
                <button
                  onClick={handleExportData}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Export
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Delete Account</h3>
                  <p className="text-sm text-gray-500">Permanently delete all your data and account</p>
                </div>
                <button
                  onClick={handleDeleteData}
                  className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
} 