import { useState, useRef, useCallback } from 'react'
import { TonePreset, AffectData, ProsodyData, deriveToneFromVoice, setCachedTone } from '@/lib/tone'

interface UseHumeProsodyProps {
  onToneChange?: (tone: TonePreset) => void
  onTranscript?: (text: string) => void
}

export function useHumeProsody({ onToneChange, onTranscript }: UseHumeProsodyProps = {}) {
  const [isRecording, setIsRecording] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentTone, setCurrentTone] = useState<TonePreset>('warm')
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      })
      
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }
      
      mediaRecorder.onstop = async () => {
        setIsProcessing(true)
        
        try {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
          await processAudio(audioBlob)
        } catch (error) {
          console.error('Error processing audio:', error)
        } finally {
          setIsProcessing(false)
        }
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop())
      }
      
      mediaRecorder.start()
      setIsRecording(true)
      
    } catch (error) {
      console.error('Error starting recording:', error)
    }
  }, [])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }, [isRecording])

  const processAudio = async (audioBlob: Blob) => {
    try {
      // Convert blob to base64
      const arrayBuffer = await audioBlob.arrayBuffer()
      const uint8Array = new Uint8Array(arrayBuffer)
      const base64Audio = btoa(String.fromCharCode.apply(null, Array.from(uint8Array)))
      
      // Call Hume API for prosody analysis
      const response = await fetch('/api/hume/prosody', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audio: base64Audio,
          mimeType: 'audio/webm'
        })
      })
      
      if (response.ok) {
        const data = await response.json()
        
        if (data.success) {
          const { affect, prosody, transcript } = data.data
          
          // Derive tone from affect and prosody
          const newTone = deriveToneFromVoice(affect, prosody)
          
          // Update tone state
          setCurrentTone(newTone)
          setCachedTone(newTone)
          
          // Notify parent components
          onToneChange?.(newTone)
          onTranscript?.(transcript)
          
          console.log('Prosody analysis:', { affect, prosody, tone: newTone, transcript })
        }
      } else {
        throw new Error('Failed to analyze prosody')
      }
      
    } catch (error) {
      console.error('Error processing audio with Hume:', error)
      // Fallback: use cached tone or default
      const cachedTone = getCachedTone()
      if (cachedTone) {
        setCurrentTone(cachedTone)
        onToneChange?.(cachedTone)
      }
    }
  }

  return {
    isRecording,
    isProcessing,
    currentTone,
    startRecording,
    stopRecording
  }
}

// Helper function to get cached tone (imported from tone.ts)
function getCachedTone(): TonePreset | null {
  // This would be imported from lib/tone.ts
  // For now, return null to use default
  return null
} 