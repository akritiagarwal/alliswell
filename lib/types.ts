export interface User {
  id: string
  email: string | null
  name: string | null
  tz: string | null
  consents: Record<string, any>
  created_at: string
}

export interface Session {
  id: string
  user_id: string
  mode: 'voice' | 'text'
  tone_preset: string | null
  started_at: string
}

export interface Message {
  id: string
  session_id: string
  role: 'user' | 'assistant' | 'system'
  text: string | null
  audio_url: string | null
  hume: Record<string, any> | null
  resource_id: string | null
  created_at: string
}

export interface Resource {
  id: string
  type: 'cbt' | 'quote' | 'video' | 'article'
  title: string | null
  body: string | null
  url: string | null
  tags: string[] | null
  source: string | null
}

export interface Plan {
  id: string
  user_id: string
  goal: string | null
  actions: Record<string, any> | null
  calendar_event_ids: string[] | null
  created_at: string
}

export interface JournalEntry {
  id: string
  user_id: string
  title: string | null
  body: string | null
  tags: string[] | null
  mood_snapshot: Record<string, any> | null
  created_at: string
}

export interface ResourceVector {
  id: string
  embedding: number[]
}

export type Database = {
  public: {
    Tables: {
      users: {
        Row: User
        Insert: Omit<User, 'id' | 'created_at'>
        Update: Partial<Omit<User, 'id' | 'created_at'>>
      }
      sessions: {
        Row: Session
        Insert: Omit<Session, 'id' | 'started_at'>
        Update: Partial<Omit<Session, 'id' | 'started_at'>>
      }
      messages: {
        Row: Message
        Insert: Omit<Message, 'id' | 'created_at'>
        Update: Partial<Omit<Message, 'id' | 'created_at'>>
      }
      resources: {
        Row: Resource
        Insert: Resource
        Update: Partial<Resource>
      }
      plans: {
        Row: Plan
        Insert: Omit<Plan, 'id' | 'created_at'>
        Update: Partial<Omit<Plan, 'id' | 'created_at'>>
      }
      journal: {
        Row: JournalEntry
        Insert: Omit<JournalEntry, 'id' | 'created_at'>
        Update: Partial<Omit<JournalEntry, 'id' | 'created_at'>>
      }
      resource_vectors: {
        Row: ResourceVector
        Insert: ResourceVector
        Update: Partial<ResourceVector>
      }
    }
  }
}

export interface DailyPlan {
  date: string
  day_name: string
  title: string
  description: string
  duration_minutes: number
  time_of_day: string
  priority: 'high' | 'medium' | 'low'
}

export interface PlanDraft {
  goal: string
  timezone: string
  start_date: string
  daily_plans: DailyPlan[]
}

export interface PlanAction {
  title: string
  minutes: number
  cadence_per_week: number
  preferred_days: string[]
  time_of_day: string
} 