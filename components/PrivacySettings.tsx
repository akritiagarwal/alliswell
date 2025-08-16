"use client"

import { useState } from 'react'
import { Download, Trash2, Clock, Eye, EyeOff } from 'lucide-react'
import { useSettingsStore } from '@/lib/ui.store'

export function PrivacySettings() {
  const { 
    dataRetentionDays, 
    emailDigest, 
    crisisDetection, 
    updatePrivacySettings,
    resetPrivacySettings 
  } = useSettingsStore()
  
  const [showAdvanced, setShowAdvanced] = useState(false)

  const handleExportData = async () => {
    // TODO: Implement data export functionality
    alert('Data export feature coming soon!')
  }

  const handleDeleteData = async () => {
    if (confirm('Are you sure you want to delete all your data? This action cannot be undone.')) {
      // TODO: Implement data deletion
      alert('Data deletion feature coming soon!')
    }
  }

  return (
    <div className="space-y-4">
      {/* Data Retention */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-gray-600" aria-hidden="true" />
          <h3 className="font-medium text-gray-900">Data Retention</h3>
        </div>
        
        <div className="space-y-2">
          <label htmlFor="retention-days" className="text-sm text-gray-700">
            Keep my data for:
          </label>
          <select
            id="retention-days"
            value={dataRetentionDays}
            onChange={(e) => updatePrivacySettings({ dataRetentionDays: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value={7}>7 days</option>
            <option value={30}>30 days</option>
            <option value={90}>90 days</option>
            <option value={365}>1 year</option>
            <option value={0}>Until I delete it</option>
          </select>
        </div>
      </div>

      {/* Email Digest */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-3">
          {emailDigest ? (
            <Eye className="h-5 w-5 text-green-600" aria-hidden="true" />
          ) : (
            <EyeOff className="h-5 w-5 text-gray-400" aria-hidden="true" />
          )}
          <div>
            <h3 className="font-medium text-gray-900">Email Digest</h3>
            <p className="text-sm text-gray-600">
              {emailDigest 
                ? "Receive daily mood insights" 
                : "No email digests"
              }
            </p>
          </div>
        </div>
        
        <button
          onClick={() => updatePrivacySettings({ emailDigest: !emailDigest })}
          className={`
            relative inline-flex h-6 w-11 items-center rounded-full transition-colors
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
            ${emailDigest ? 'bg-blue-600' : 'bg-gray-200'}
          `}
          role="switch"
          aria-checked={emailDigest}
        >
          <span
            className={`
              inline-block h-4 w-4 transform rounded-full bg-white transition-transform
              ${emailDigest ? 'translate-x-6' : 'translate-x-1'}
            `}
          />
        </button>
      </div>

      {/* Crisis Detection */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 rounded-full bg-red-100 flex items-center justify-center">
            <div className="h-2 w-2 rounded-full bg-red-600" />
          </div>
          <div>
            <h3 className="font-medium text-gray-900">Crisis Detection</h3>
            <p className="text-sm text-gray-600">
              {crisisDetection 
                ? "Monitor for crisis keywords" 
                : "Crisis detection disabled"
              }
            </p>
          </div>
        </div>
        
        <button
          onClick={() => updatePrivacySettings({ crisisDetection: !crisisDetection })}
          className={`
            relative inline-flex h-6 w-11 items-center rounded-full transition-colors
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
            ${crisisDetection ? 'bg-blue-600' : 'bg-gray-200'}
          `}
          role="switch"
          aria-checked={crisisDetection}
        >
          <span
            className={`
              inline-block h-4 w-4 transform rounded-full bg-white transition-transform
              ${crisisDetection ? 'translate-x-6' : 'translate-x-1'}
            `}
          />
        </button>
      </div>

      {/* Advanced Options */}
      <button
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-lg p-2"
        aria-expanded={showAdvanced}
        aria-controls="advanced-privacy"
      >
        <span>Advanced privacy options</span>
      </button>

      {showAdvanced && (
        <div id="advanced-privacy" className="space-y-3 pl-6 border-l-2 border-gray-200">
          {/* Data Export */}
          <button
            onClick={handleExportData}
            className="flex items-center gap-3 w-full p-3 text-left bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Download className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <div>
              <h4 className="font-medium text-blue-900">Export My Data</h4>
              <p className="text-sm text-blue-700">Download all your data as JSON</p>
            </div>
          </button>

          {/* Data Deletion */}
          <button
            onClick={handleDeleteData}
            className="flex items-center gap-3 w-full p-3 text-left bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            <Trash2 className="h-5 w-5 text-red-600" aria-hidden="true" />
            <div>
              <h4 className="font-medium text-red-900">Delete All Data</h4>
              <p className="text-sm text-red-700">Permanently remove all your data</p>
            </div>
          </button>

          {/* Reset Settings */}
          <button
            onClick={resetPrivacySettings}
            className="flex items-center gap-3 w-full p-3 text-left bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          >
            <div className="h-5 w-5 rounded-full bg-gray-200 flex items-center justify-center">
              <div className="h-2 w-2 rounded-full bg-gray-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Reset to Defaults</h4>
              <p className="text-sm text-gray-700">Restore default privacy settings</p>
            </div>
          </button>
        </div>
      )}

      {/* Privacy Note */}
      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <p className="text-sm text-gray-600">
          <strong>Your privacy matters:</strong> We use industry-standard encryption and never share your personal data. 
          All analysis is done to provide better emotional support.
        </p>
      </div>
    </div>
  )
} 