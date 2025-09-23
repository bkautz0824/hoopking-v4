// HoopKing v4 Core Types

import type { PlayerStats, HeartRateZones } from '../lib/database/schema'
export * from '../lib/database/schema'

// Character System Types
export interface Character {
  id: string
  userId: string
  name: string
  level: number
  experience: number
  userRating: PlayerStats
  calculatedRating: PlayerStats
  targetRating: PlayerStats
  archetype: CharacterArchetype
  onboardingData: OnboardingData
  totalWorkouts: number
  totalMinutesTrained: number
  currentStreak: number
  longestStreak: number
  createdAt: Date
  updatedAt: Date
}

export interface CharacterArchetype {
  primary: string
  secondary: string
  badge: string
  takeovers: string[]
  description: string
}

export interface OnboardingData {
  age: number
  level: 'beginner' | 'recreational' | 'competitive' | 'elite'
  trainingIntent: 'skill' | 'fitness' | 'competition' | 'fun'
  methods: string[] // ['goata', 'soviet', 'plyometrics', 'skill-specific']
  playerComp: string // "Stephen Curry + Klay Thompson shooting"
  goals: string[] // ['improve_shooting', 'get_stronger', 'play_better_defense']
}

// Workout System Types
export interface WorkoutSession {
  id: string
  characterId: string
  wearableData: WearableData
  userContext?: WorkoutContext
  category?: 'basketball' | 'fitness' | 'recovery'
  aiInsights?: AIInsights
  status: 'pending' | 'categorized' | 'analyzed' | 'archived'
  createdAt: Date
  updatedAt: Date
}

export interface WearableData {
  source: string
  deviceName?: string
  avgHeartRate: number
  maxHeartRate: number
  restingHeartRate?: number
  zones: HeartRateZones
  calories: number
  duration: number // minutes
  distance?: number // meters
  elevation?: number // meters
  steps?: number
  cadence?: number
  power?: number // watts
  rawData?: Record<string, unknown> | null
}

export interface WorkoutContext {
  description: string
  perceivedEffort: number // 1-10 RPE scale
  focus?: string
  notes?: string
  mood?: 'great' | 'good' | 'okay' | 'tough' | 'struggled'
  location?: string
}

export interface AIInsights {
  workoutType: string
  primaryStat: string
  statGains: Record<string, number>
  qualityScore: number
  intensityLevel: 'recovery' | 'easy' | 'moderate' | 'hard' | 'max'
  recommendations: string[]
  warnings?: string[]
  recoveryNeeded: boolean
  nextWorkoutSuggestion: string
}

// AI Coach Types
export interface ChatMessage {
  id: string
  sessionId: string
  role: 'user' | 'assistant'
  content: string
  audioUrl?: string
  transcription?: string
  createdAt: Date
}

export interface ChatSession {
  id: string
  characterId: string
  title?: string
  messages: ChatMessage[]
  createdAt: Date
  updatedAt: Date
}

// Analytics Types
export interface WeeklyReport {
  totalWorkouts: number
  totalMinutes: number
  avgHeartRate: number
  consistency: number
  topStats: Array<{stat: string, totalGain: number}>
  insights: string[]
  recommendations: string[]
}

export interface ProgressAnalytics {
  weeklyReports: WeeklyReport[]
  statProgression: Record<string, number[]>
  achievements: Achievement[]
  streakData: {
    current: number
    longest: number
    weeklyPattern: number[]
  }
}

// Notification Types
export interface Notification {
  id: string
  type: 'celebration' | 'reminder' | 'motivation' | 'health' | 'timing'
  title: string
  message: string
  actionText?: string
  actionUrl?: string
  priority: 'low' | 'medium' | 'high'
  scheduledFor: Date
  read?: boolean
}

// Wearable Integration Types
export interface ConnectedDevice {
  id: string
  name: string
  type: 'apple_watch' | 'garmin' | 'polar' | 'coros' | 'fitbit' | 'other'
  connected: boolean
  lastSync?: Date
  batteryLevel?: number
}

export interface SensorData {
  timestamp: Date
  heartRate: number
  restingHR: number
  deviceType: string
  location?: {
    latitude: number
    longitude: number
  }
}

// Voice Interface Types
export interface VoiceCommand {
  transcript: string
  confidence: number
  intent: 'log_workout' | 'ask_coach' | 'check_stats' | 'unknown'
  entities: Record<string, any>
}

export interface VoiceResponse {
  text: string
  audioUrl?: string
  shouldSpeak: boolean
}

// Gaming UI Types
export interface StatCategory {
  name: string
  stats: string[]
  color: string
  icon: string
}

export interface LevelUpEvent {
  character: Character
  statGains: Record<string, number>
  newLevel: number
  unlocks: string[]
}

// API Response Types
export interface APIResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> extends APIResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Error Types
export interface APIError {
  code: string
  message: string
  details?: Record<string, unknown> | null
  timestamp: Date
}

// Achievement Types
export interface Achievement {
  id: string
  characterId: string
  type: 'milestone' | 'streak' | 'improvement' | 'special'
  name: string
  description: string
  criteria: {
    stat?: string
    threshold?: number
    condition?: string
    timeframe?: string
  }
  experienceReward: number
  unlockedFeatures: string[]
  unlockedAt: Date
}