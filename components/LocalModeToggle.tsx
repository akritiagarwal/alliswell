"use client"

import { Shield, ShieldOff, AlertTriangle } from 'lucide-react'
import { useSettingsStore } from '@/lib/ui.store'

export function LocalModeToggle() {
  const { localMode, updatePrivacySettings } = useSettingsStore()

  return (
    <div className="space-y-4">
      {/* Main toggle */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-3">
          {localMode ? (
            <Shield className="h-5 w-5 text-green-600" aria-hidden="true" />
          ) : (
            <ShieldOff className="h-5 w-5 text-gray-400" aria-hidden="true" />
          )}
          <div>
            <h3 className="font-medium text-gray-900">Local Mode</h3>
            <p className="text-sm text-gray-600">
              {localMode 
                ? "Messages stay on your device only" 
                : "Messages stored on secure servers"
              }
            </p>
          </div>
        </div>
        
        <button
          onClick={() => updatePrivacySettings({ localMode: !localMode })}
          className={`
            relative inline-flex h-6 w-11 items-center rounded-full transition-colors
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
            ${localMode ? 'bg-green-600' : 'bg-gray-200'}
          `}
          role="switch"
          aria-checked={localMode}
          aria-labelledby="local-mode-label"
        >
          <span
            className={`
              inline-block h-4 w-4 transform rounded-full bg-white transition-transform
              ${localMode ? 'translate-x-6' : 'translate-x-1'}
            `}
          />
        </button>
      </div>

      {/* Warning for local mode */}
      {localMode && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-yellow-800">Local Mode Active</h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• Messages are not stored on our servers</li>
                <li>• No conversation history across devices</li>
                <li>• Crisis detection and resources still available</li>
                <li>• Voice analysis disabled for privacy</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Benefits of server mode */}
      {!localMode && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-blue-800">Server Mode Benefits</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Conversation history across devices</li>
              <li>• AI learns from your patterns</li>
              <li>• Voice analysis and emotion detection</li>
              <li>• Daily recaps and insights</li>
            </ul>
          </div>
        </div>
      )}

      {/* Privacy note */}
      <div className="text-xs text-gray-500">
        <p>
          <strong>Privacy:</strong> All data is encrypted and we never share your personal information. 
          You can switch modes at any time.
        </p>
      </div>
    </div>
  )
} 