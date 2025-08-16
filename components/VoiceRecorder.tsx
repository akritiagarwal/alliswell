'use client'

import { useState, useRef } from 'react'
import { Mic, MicOff, Loader2 } from 'lucide-react'
import { geminiAudioCompletion } from '@/lib/gemini'
import { analyzeProsody, saveHumeAnalysis, adaptToneToEmotion } from '@/lib/hume'

interface VoiceRecorderProps {
  onRecordingComplete: (text: string, audio?: ArrayBuffer) => void
  onError: (error: string) => void
  maxDuration?: number // in seconds
  sessionId?: string
}

export function VoiceRecorder({ 
  onRecordingComplete, 
  onError, 
  maxDuration = 60,
  sessionId 
}: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      })
      
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }
      
      mediaRecorder.onstop = async () => {
        setIsProcessing(true)
        
        try {
          const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' })
          const audioBuffer = await audioBlob.arrayBuffer()
          
          // Analyze emotion with Hume.AI
          let emotionAnalysis = null
          if (sessionId) {
            try {
              emotionAnalysis = await analyzeProsody(audioBuffer, sessionId)
              await saveHumeAnalysis(emotionAnalysis)
              
              // Adapt tone based on emotion
              const adaptedTone = adaptToneToEmotion(emotionAnalysis.prosody)
              console.log('Adapted tone based on emotion:', adaptedTone)
            } catch (error) {
              console.error('Hume analysis failed:', error)
            }
          }
          
          // Use Gemini audio completion
          const prompt = "Transcribe this audio message accurately. If it's a question, preserve the question format. If it's a statement, transcribe it naturally."
          
          const result = await geminiAudioCompletion(audioBuffer, prompt, {
            maxTokens: 200,
            temperature: 0.3
          })
          
          onRecordingComplete(result.text, result.audio)
          
        } catch (error) {
          console.error('Audio processing error:', error)
          onError('Failed to process audio recording')
        } finally {
          setIsProcessing(false)
        }
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop())
      }
      
      mediaRecorder.start()
      setIsRecording(true)
      setRecordingTime(0)
      
      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= maxDuration) {
            stopRecording()
            return prev
          }
          return prev + 1
        })
      }, 1000)
      
    } catch (error) {
      console.error('Failed to start recording:', error)
      onError('Failed to access microphone')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="fixed bottom-20 left-4 z-40">
      <button
        onClick={isRecording ? stopRecording : startRecording}
        disabled={isProcessing}
        className={`p-4 rounded-full shadow-lg transition-all duration-200 ${
          isRecording 
            ? 'bg-red-500 hover:bg-red-600 text-white' 
            : isProcessing
            ? 'bg-gray-400 text-white cursor-not-allowed'
            : 'bg-orange-500 hover:bg-orange-600 text-white'
        }`}
        title={isRecording ? 'Stop recording' : 'Start voice recording'}
      >
        {isProcessing ? (
          <Loader2 className="w-6 h-6 animate-spin" />
        ) : isRecording ? (
          <MicOff className="w-6 h-6" />
        ) : (
          <Mic className="w-6 h-6" />
        )}
      </button>
      
      {isRecording && (
        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black text-white px-2 py-1 rounded text-sm">
          {formatTime(recordingTime)}
        </div>
      )}
    </div>
  )
} 