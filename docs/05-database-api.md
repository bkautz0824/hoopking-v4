# Feature 7: Database Schema & API Design

## Overview
HoopKing uses Supabase (PostgreSQL) with Drizzle ORM for type-safe database operations, featuring a comprehensive schema designed around the three-layer stat system and wearable-first approach.

## Complete Database Schema

### Core User & Character Tables
```typescript
// lib/db/schema.ts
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

// Characters (main entity)
export const characters = pgTable('characters', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => profiles.id, { onDelete: 'cascade' }),

  name: text('name').notNull(),
  level: integer('level').default(1),
  experience: integer('experience').default(0),

  // Three-layer rating system (the core innovation)
  userRating: jsonb('user_rating').$type<PlayerStats>().notNull(),
  calculatedRating: jsonb('calculated_rating').$type<PlayerStats>().notNull(),
  targetRating: jsonb('target_rating').$type<PlayerStats>().notNull(),

  // Archetype system
  archetype: jsonb('archetype').$type<{
    primary: string
    secondary: string
    badge: string
    takeovers: string[]
    description: string
  }>().notNull(),

  // Onboarding data for AI reference
  onboardingData: jsonb('onboarding_data').$type<{
    age: number
    level: string
    trainingIntent: string
    methods: string[]
    playerComp: string
    goals: string[]
  }>().notNull(),

  // Progress tracking
  totalWorkouts: integer('total_workouts').default(0),
  totalMinutesTrained: integer('total_minutes_trained').default(0),
  currentStreak: integer('current_streak').default(0),
  longestStreak: integer('longest_streak').default(0),

  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
})
```

### Workout Sessions (Wearable-First)
```typescript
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
    zones: {
      zone1: number // % time in each zone
      zone2: number
      zone3: number
      zone4: number
      zone5: number
    }
    calories: number
    duration: number // minutes
    distance?: number // meters
    elevation?: number // meters
    steps?: number
    cadence?: number
    power?: number // watts
    rawData?: any // Full device data for future analysis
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

  // Video analysis (experimental)
  videoData: jsonb('video_data').$type<{
    url: string
    thumbnailUrl: string
    duration: number
    analysis?: {
      shotCount: number
      shotsMade: number
      shotsMissed: number
      shootingPercentage: number
      formScore: number // 1-100
      keyFrames: string[] // timestamps of important moments
      improvements: string[] // specific form feedback
    }
  }>(),

  status: text('status').$type<'pending' | 'categorized' | 'analyzed' | 'archived'>().default('pending'),

  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
})
```

### Progression Tracking Tables
```typescript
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
```

### AI & Communication Tables
```typescript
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
```

### Training Plans & Coaching
```typescript
// Training plans (AI-generated or coach-created)
export const trainingPlans = pgTable('training_plans', {
  id: text('id').primaryKey(),
  characterId: text('character_id').references(() => characters.id, { onDelete: 'cascade' }),
  coachId: text('coach_id').references(() => coaches.id),

  name: text('name').notNull(),
  description: text('description'),
  duration: integer('duration').notNull(), // weeks
  focusAreas: jsonb('focus_areas').$type<string[]>(), // ['shooting', 'conditioning']

  // AI-generated schedule
  schedule: jsonb('schedule').$type<{
    week: number
    workouts: {
      day: string // 'monday', 'tuesday', etc.
      type: 'basketball' | 'fitness' | 'recovery'
      focus: string // 'shooting practice', 'cardio conditioning'
      duration: number // minutes
      exercises: string[]
      intensity: 'recovery' | 'easy' | 'moderate' | 'hard' | 'max'
    }[]
  }[]>(),

  // Progress tracking
  adherence: real('adherence'), // % of planned workouts completed
  completedWorkouts: integer('completed_workouts').default(0),
  totalPlannedWorkouts: integer('total_planned_workouts'),

  status: text('status').$type<'active' | 'completed' | 'paused' | 'cancelled'>().default('active'),

  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
})

// Real coaches integration
export const coaches = pgTable('coaches', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => profiles.id),

  name: text('name').notNull(),
  bio: text('bio'),
  specialties: jsonb('specialties').$type<string[]>(), // ['shooting', 'youth_development']
  certifications: jsonb('certifications').$type<string[]>(), // ['USA Basketball Level 1']
  experience: text('experience'), // "10 years coaching high school"

  // Verification
  verified: boolean('verified').default(false),
  verificationDocuments: jsonb('verification_documents').$type<string[]>(),

  // Pricing and availability
  hourlyRate: integer('hourly_rate'), // cents
  availability: jsonb('availability').$type<{
    timezone: string
    slots: {
      day: string
      startTime: string
      endTime: string
    }[]
  }>(),

  // Performance metrics
  rating: real('rating'), // 1-5 stars
  totalSessions: integer('total_sessions').default(0),
  totalAthletes: integer('total_athletes').default(0),

  // AI collaboration settings
  aiCollaboration: jsonb('ai_collaboration').$type<{
    reviewsAIInsights: boolean
    providesCustomPlans: boolean
    monitorsProgress: boolean
    canOverrideAI: boolean
  }>(),

  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
})
```

## API Routes Structure

### Authentication & Users
```typescript
// app/api/auth/
├── signin/route.ts          # Sign in with Supabase
├── signout/route.ts         # Sign out
├── callback/route.ts        # OAuth callback
└── profile/route.ts         # Update user profile

// app/api/characters/
├── route.ts                 # GET /api/characters (list), POST (create)
├── [id]/route.ts           # GET, PUT, DELETE specific character
├── [id]/stats/route.ts     # GET character stats
└── [id]/progress/route.ts  # GET character progress
```

### Core Workout API
```typescript
// app/api/workouts/
├── route.ts                 # GET /api/workouts (list), POST (create)
├── [id]/route.ts           # GET, PUT, DELETE specific workout
├── [id]/analyze/route.ts   # POST analyze workout with AI
├── [id]/categorize/route.ts # PUT categorize workout
├── sync/route.ts           # POST sync from wearables
└── inbox/route.ts          # GET workout inbox view

// app/api/ai/
├── chat/route.ts           # POST AI coaching chat
├── analyze-workout/route.ts # POST workout analysis
└── generate-plan/route.ts  # POST generate training plan
```

### Analytics & Progress
```typescript
// app/api/analytics/
├── weekly-report/route.ts   # GET weekly progress report
├── progress/route.ts        # GET progress analytics
├── stats-history/route.ts  # GET stat progression over time
└── achievements/route.ts    # GET user achievements

// app/api/wearables/
├── devices/route.ts         # GET connected devices
├── sync/route.ts           # POST trigger sync
├── connect/route.ts        # POST connect new device
└── disconnect/route.ts     # DELETE disconnect device
```

## Database Operations Examples

### Character Queries
```typescript
// lib/db/queries/characters.ts
export async function getCharacterWithStats(characterId: string) {
  return await db.query.characters.findFirst({
    where: eq(characters.id, characterId),
    with: {
      workoutSessions: {
        limit: 10,
        orderBy: desc(workoutSessions.createdAt)
      },
      statGains: {
        limit: 20,
        orderBy: desc(statGains.createdAt)
      },
      achievements: true
    }
  })
}

export async function updateCharacterStats(
  characterId: string,
  statUpdates: Partial<PlayerStats>
) {
  const character = await db.query.characters.findFirst({
    where: eq(characters.id, characterId)
  })

  if (!character) throw new Error('Character not found')

  const newCalculatedRating = {
    ...character.calculatedRating,
    ...statUpdates
  }

  return await db.update(characters)
    .set({
      calculatedRating: newCalculatedRating,
      updatedAt: new Date()
    })
    .where(eq(characters.id, characterId))
    .returning()
}
```

### Workout Queries
```typescript
// lib/db/queries/workouts.ts
export async function getWorkoutInbox(characterId: string) {
  const workouts = await db.query.workoutSessions.findMany({
    where: eq(workoutSessions.characterId, characterId),
    orderBy: desc(workoutSessions.createdAt),
    limit: 50
  })

  return {
    pending: workouts.filter(w => w.status === 'pending'),
    basketball: workouts.filter(w => w.category === 'basketball'),
    fitness: workouts.filter(w => w.category === 'fitness'),
    recovery: workouts.filter(w => w.category === 'recovery')
  }
}

export async function recordStatGains(
  characterId: string,
  workoutId: string,
  gains: Record<string, number>
) {
  const character = await getCharacterWithStats(characterId)
  if (!character) throw new Error('Character not found')

  const gainRecords = Object.entries(gains).map(([stat, gainAmount]) => ({
    id: generateId(),
    characterId,
    workoutId,
    stat,
    previousValue: character.calculatedRating[stat] || 50,
    newValue: Math.min(99, (character.calculatedRating[stat] || 50) + gainAmount),
    gainAmount,
    confidence: 0.85
  }))

  return await db.insert(statGains).values(gainRecords)
}
```

## Key Features
- **Type-safe database operations** with Drizzle ORM
- **Three-layer stat system** as core data model
- **Wearable-first workout schema** prioritizing biometric data
- **AI insights integration** throughout the data model
- **Real-time capabilities** with Supabase subscriptions
- **Comprehensive progression tracking** with stat gains and achievements
- **Coach integration support** for human-AI collaboration
- **Voice chat metadata** for conversational AI features

## Performance Considerations
- **Indexed queries** on frequently accessed columns
- **JSON column optimization** for flexible stat storage
- **Efficient pagination** for large workout datasets
- **Real-time subscriptions** for live updates
- **Edge deployment** with global database replication