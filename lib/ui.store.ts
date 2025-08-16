import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface FeelingsData {
  primaryFeelings: string[]
  energy: number
  tags: string[]
}

export interface PrivacySettings {
  voiceAnalysis: boolean
  dataRetentionDays: number
  emailDigest: boolean
  localMode: boolean
  crisisDetection: boolean
}

export interface UIState {
  // Theme selection
  selectedThemeId: string | null
  
  // Feelings data
  feelingsData: FeelingsData | null
  
  // Privacy settings
  privacySettings: PrivacySettings
  
  // Actions
  setSelectedTheme: (themeId: string) => void
  setFeelingsData: (data: FeelingsData) => void
  clearSelection: () => void
  updatePrivacySettings: (settings: Partial<PrivacySettings>) => void
  resetPrivacySettings: () => void
}

const defaultPrivacySettings: PrivacySettings = {
  voiceAnalysis: true,
  dataRetentionDays: 30,
  emailDigest: false,
  localMode: false,
  crisisDetection: true
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      selectedThemeId: null,
      feelingsData: null,
      privacySettings: defaultPrivacySettings,
      
      setSelectedTheme: (themeId: string) => 
        set({ selectedThemeId: themeId }),
      
      setFeelingsData: (data: FeelingsData) => 
        set({ feelingsData: data }),
      
      clearSelection: () => 
        set({ selectedThemeId: null, feelingsData: null }),
      
      updatePrivacySettings: (settings: Partial<PrivacySettings>) =>
        set((state) => ({
          privacySettings: { ...state.privacySettings, ...settings }
        })),
      
      resetPrivacySettings: () =>
        set({ privacySettings: defaultPrivacySettings }),
    }),
    {
      name: 'ui-store',
      partialize: (state) => ({
        selectedThemeId: state.selectedThemeId,
        feelingsData: state.feelingsData,
        privacySettings: state.privacySettings,
      }),
    }
  )
)

// Convenience hook for settings
export const useSettingsStore = () => {
  const store = useUIStore()
  return {
    // Privacy settings
    voiceAnalysis: store.privacySettings.voiceAnalysis,
    dataRetentionDays: store.privacySettings.dataRetentionDays,
    emailDigest: store.privacySettings.emailDigest,
    localMode: store.privacySettings.localMode,
    crisisDetection: store.privacySettings.crisisDetection,
    
    // Actions
    updatePrivacySettings: store.updatePrivacySettings,
    resetPrivacySettings: store.resetPrivacySettings,
  }
} 