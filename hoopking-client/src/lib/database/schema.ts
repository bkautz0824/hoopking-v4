// HoopKing v4 Database Schema
// Three-layer stat system + wearable-first architecture

import { pgTable, text, integer, jsonb, timestamp, real, boolean } from 'drizzle-orm/pg-core'

// User profiles (extends Supabase auth.users)
export const profiles = pgTable('profiles', {
  id: text('id').primaryKey(), // Matches auth.users.id
  username: text('username').unique(),
  fullName: text('full_name'),
  avatarUrl: text('avatar_url'),
  timezone: text('timezone'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
})

// Core innovation: Three-layer stat system
export interface PlayerStats {
  overall: number             // 0-99

  // Shooting (7 stats)
  closeShot: number
  midRange: number
  threePoint: number
  freeThrow: number
  shotIQ: number
  offDribble: number
  contested: number

  // Finishing (4 stats)
  layup: number
  dunk: number
  postControl: number
  driveFinishing: number

  // Playmaking (5 stats)
  passAccuracy: number
  ballHandle: number
  speedWithBall: number
  passingIQ: number
  passVision: number

  // Defense (6 stats)
  interiorDefense: number
  perimeterDefense: number
  steal: number
  block: number
  defensiveIQ: number
  lateralQuickness: number

  // Athleticism (5 stats)
  speed: number
  acceleration: number
  strength: number
  vertical: number
  stamina: number

  // Basketball IQ (3 stats)
  offensiveIQ: number
  basketballIQ: number
  clutch: number
}

// Characters (main entity) - using snake_case to match Supabase
export const characters = pgTable('characters', {
  id: text('id').primaryKey(),
  user_id: text('user_id').references(() => profiles.id, { onDelete: 'cascade' }),

  name: text('name').notNull(),
  level: integer('level').default(1),
  experience: integer('experience').default(0),

  // Three-layer rating system (the core innovation) - optional for now
  user_rating: jsonb('user_rating').$type<PlayerStats>(),
  calculated_rating: jsonb('calculated_rating').$type<PlayerStats>(),
  target_rating: jsonb('target_rating').$type<PlayerStats>(),

  // Archetype system - optional for now
  archetype: jsonb('archetype').$type<{
    primary: string
    secondary: string
    badge: string
    takeovers: string[]
    description: string
  }>(),

  // Onboarding data for AI reference - optional for now
  onboarding_data: jsonb('onboarding_data').$type<{
    age: number
    level: string
    trainingIntent: string
    methods: string[]
    playerComp: string
    goals: string[]
  }>(),

  // Progress tracking
  total_workouts: integer('total_workouts').default(0),
  total_minutes_trained: integer('total_minutes_trained').default(0),
  current_streak: integer('current_streak').default(0),
  longest_streak: integer('longest_streak').default(0),

  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow()
})

// Heart rate zones for wearable data
export interface HeartRateZones {
  zone1: number // % time in each zone
  zone2: number
  zone3: number
  zone4: number
  zone5: number
}

// Workout sessions (wearable-first)
export const workoutSessions = pgTable('workout_sessions', {
  id: text('id').primaryKey(),
  characterId: text('character_id').references(() => characters.id, { onDelete: 'cascade' }),

  // Wearable data (PRIORITY - this is what makes HoopKing unique)
  wearableData: jsonb('wearable_data').$type<{
    source: string // 'garmin', 'apple_watch', 'polar', 'wahoo', 'fitbit'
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
    rawData?: Record<string, unknown> | null // Full device data for future analysis
  }>().notNull(),

  // User context (provided via voice/text)
  userContext: jsonb('user_context').$type<{
    description: string // "Worked on shooting for an hour"
    perceivedEffort: number // 1-10 RPE scale
    focus?: string // What they concentrated on
    notes?: string // Additional context
    mood?: 'great' | 'good' | 'okay' | 'tough' | 'struggled'
    location?: string // gym, home, park, etc.
  }>(),

  // AI categorization & analysis
  category: text('category').$type<'basketball' | 'fitness' | 'recovery' | null>(),
  aiInsights: jsonb('ai_insights').$type<{
    workoutType: string // "Shooting Practice", "Conditioning", etc.
    primaryStat: string // which stat this workout improves most
    statGains: { [stat: string]: number } // { shooting: 2, stamina: 1 }
    qualityScore: number // 1-10 based on heart rate data and context
    intensityLevel: 'recovery' | 'easy' | 'moderate' | 'hard' | 'max'
    recommendations: string[] // what to do next
    warnings?: string[] // overtraining, technique issues, etc.
    recoveryNeeded: boolean // does the athlete need rest?
    nextWorkoutSuggestion: string
  }>(),

  status: text('status').$type<'pending' | 'categorized' | 'analyzed' | 'archived'>().default('pending'),

  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
})

// Stat gains tracking (for progression analytics)
export const statGains = pgTable('stat_gains', {
  id: text('id').primaryKey(),
  characterId: text('character_id').references(() => characters.id, { onDelete: 'cascade' }),
  workoutId: text('workout_id').references(() => workoutSessions.id, { onDelete: 'cascade' }),

  stat: text('stat').notNull(), // 'shooting', 'stamina', 'ballHandle', etc.
  previousValue: integer('previous_value').notNull(),
  newValue: integer('new_value').notNull(),
  gainAmount: real('gain_amount').notNull(), // newValue - previousValue
  confidence: real('confidence').notNull(), // AI confidence 0-1

  createdAt: timestamp('created_at').defaultNow()
})

// Chat sessions (AI coach conversations)
export const chatSessions = pgTable('chat_sessions', {
  id: text('id').primaryKey(),
  characterId: text('character_id').references(() => characters.id, { onDelete: 'cascade' }),

  title: text('title'), // auto-generated or user-provided

  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
})

// Chat messages
export const chatMessages = pgTable('chat_messages', {
  id: text('id').primaryKey(),
  sessionId: text('session_id').references(() => chatSessions.id, { onDelete: 'cascade' }),

  role: text('role').$type<'user' | 'assistant'>().notNull(),
  content: text('content').notNull(),

  // Voice message metadata
  audioUrl: text('audio_url'), // if this was a voice message
  transcription: text('transcription'), // voice-to-text result

  createdAt: timestamp('created_at').defaultNow()
})

// Achievements and badges
export const achievements = pgTable('achievements', {
  id: text('id').primaryKey(),
  characterId: text('character_id').references(() => characters.id, { onDelete: 'cascade' }),

  type: text('type').$type<'milestone' | 'streak' | 'improvement' | 'special'>().notNull(),
  name: text('name').notNull(),
  description: text('description').notNull(),

  // Achievement criteria
  criteria: jsonb('criteria').$type<{
    stat?: string // e.g., 'shooting'
    threshold?: number // e.g., 80
    condition?: string // e.g., 'reach_80_shooting'
    timeframe?: string // e.g., '30_days'
  }>(),

  // Rewards
  experienceReward: integer('experience_reward').default(0),
  unlockedFeatures: jsonb('unlocked_features').$type<string[]>(),

  unlockedAt: timestamp('unlocked_at').defaultNow()
})