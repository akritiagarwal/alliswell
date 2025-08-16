"use client"

import { useState } from 'react'
import { Mic, MicOff, Volume2, VolumeX, Settings } from 'lucide-react'
import { useSettingsStore } from '@/lib/ui.store'

export function VoiceSettings() {
  const { voiceAnalysis, updatePrivacySettings } = useSettingsStore()
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <div className="space-y-4">
      {/* Main toggle */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-3">
          {voiceAnalysis ? (
            <Mic className="h-5 w-5 text-green-600" aria-hidden="true" />
          ) : (
            <MicOff className="h-5 w-5 text-gray-400" aria-hidden="true" />
          )}
          <div>
            <h3 className="font-medium text-gray-900">Voice Analysis</h3>
            <p className="text-sm text-gray-600">
              {voiceAnalysis 
                ? "Analyzing voice tone and emotions" 
                : "Voice analysis disabled"
              }
            </p>
          </div>
        </div>
        
        <button
          onClick={() => updatePrivacySettings({ voiceAnalysis: !voiceAnalysis })}
          className={`
            relative inline-flex h-6 w-11 items-center rounded-full transition-colors
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
            ${voiceAnalysis ? 'bg-blue-600' : 'bg-gray-200'}
          `}
          role="switch"
          aria-checked={voiceAnalysis}
          aria-labelledby="voice-analysis-label"
        >
          <span
            className={`
              inline-block h-4 w-4 transform rounded-full bg-white transition-transform
              ${voiceAnalysis ? 'translate-x-6' : 'translate-x-1'}
            `}
          />
        </button>
      </div>

      {/* Expandable details */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-lg p-2"
        aria-expanded={isExpanded}
        aria-controls="voice-details"
      >
        <Settings className="h-4 w-4" aria-hidden="true" />
        <span>Voice settings</span>
      </button>

      {isExpanded && (
        <div id="voice-details" className="space-y-3 pl-6 border-l-2 border-gray-200">
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-900">What we analyze:</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li className="flex items-center gap-2">
                <Volume2 className="h-3 w-3" aria-hidden="true" />
                Voice tone and emotion
              </li>
              <li className="flex items-center gap-2">
                <Volume2 className="h-3 w-3" aria-hidden="true" />
                Speaking patterns
              </li>
              <li className="flex items-center gap-2">
                <Volume2 className="h-3 w-3" aria-hidden="true" />
                Stress indicators
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-900">Privacy:</h4>
            <p className="text-sm text-gray-600">
              Voice data is processed locally when possible and not stored permanently. 
              Analysis helps provide better emotional support.
            </p>
          </div>

          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-800">
              <strong>Note:</strong> Voice analysis requires microphone permission. 
              You can disable this feature at any time.
            </p>
          </div>
        </div>
      )}
    </div>
  )
} 