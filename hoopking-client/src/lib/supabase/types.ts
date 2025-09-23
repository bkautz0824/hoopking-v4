// HoopKing v4 Supabase Database Types
// Generated from our three-layer stat system schema

export interface PlayerStats {
  overall: number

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

export interface HeartRateZones {
  zone1: number
  zone2: number
  zone3: number
  zone4: number
  zone5: number
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string | null
          full_name: string | null
          avatar_url: string | null
          timezone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username?: string | null
          full_name?: string | null
          avatar_url?: string | null
          timezone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string | null
          full_name?: string | null
          avatar_url?: string | null
          timezone?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      characters: {
        Row: {
          id: string
          user_id: string
          name: string
          level: number
          experience: number
          user_rating: PlayerStats
          calculated_rating: PlayerStats
          target_rating: PlayerStats
          archetype: {
            primary: string
            secondary: string
            badge: string
            takeovers: string[]
            description: string
          }
          onboarding_data: {
            age: number
            level: string
            training_intent: string
            methods: string[]
            player_comp: string
            goals: string[]
          }
          total_workouts: number
          total_minutes_trained: number
          current_streak: number
          longest_streak: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          level?: number
          experience?: number
          user_rating: PlayerStats
          calculated_rating: PlayerStats
          target_rating: PlayerStats
          archetype: {
            primary: string
            secondary: string
            badge: string
            takeovers: string[]
            description: string
          }
          onboarding_data: {
            age: number
            level: string
            training_intent: string
            methods: string[]
            player_comp: string
            goals: string[]
          }
          total_workouts?: number
          total_minutes_trained?: number
          current_streak?: number
          longest_streak?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          level?: number
          experience?: number
          user_rating?: PlayerStats
          calculated_rating?: PlayerStats
          target_rating?: PlayerStats
          archetype?: {
            primary: string
            secondary: string
            badge: string
            takeovers: string[]
            description: string
          }
          onboarding_data?: {
            age: number
            level: string
            training_intent: string
            methods: string[]
            player_comp: string
            goals: string[]
          }
          total_workouts?: number
          total_minutes_trained?: number
          current_streak?: number
          longest_streak?: number
          created_at?: string
          updated_at?: string
        }
      }
      workout_sessions: {
        Row: {
          id: string
          character_id: string
          wearable_data: {
            source: string
            device_name?: string
            avg_heart_rate: number
            max_heart_rate: number
            resting_heart_rate?: number
            zones: HeartRateZones
            calories: number
            duration: number
            distance?: number
            elevation?: number
            steps?: number
            cadence?: number
            power?: number
            raw_data?: Record<string, unknown> | null
          }
          user_context?: {
            description: string
            perceived_effort: number
            focus?: string
            notes?: string
            mood?: 'great' | 'good' | 'okay' | 'tough' | 'struggled'
            location?: string
          } | null
          category?: 'basketball' | 'fitness' | 'recovery' | null
          ai_insights?: {
            workout_type: string
            primary_stat: string
            stat_gains: Record<string, number>
            quality_score: number
            intensity_level: 'recovery' | 'easy' | 'moderate' | 'hard' | 'max'
            recommendations: string[]
            warnings?: string[]
            recovery_needed: boolean
            next_workout_suggestion: string
          } | null
          status: 'pending' | 'categorized' | 'analyzed' | 'archived'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          character_id: string
          wearable_data: {
            source: string
            device_name?: string
            avg_heart_rate: number
            max_heart_rate: number
            resting_heart_rate?: number
            zones: HeartRateZones
            calories: number
            duration: number
            distance?: number
            elevation?: number
            steps?: number
            cadence?: number
            power?: number
            raw_data?: Record<string, unknown> | null
          }
          user_context?: {
            description: string
            perceived_effort: number
            focus?: string
            notes?: string
            mood?: 'great' | 'good' | 'okay' | 'tough' | 'struggled'
            location?: string
          } | null
          category?: 'basketball' | 'fitness' | 'recovery' | null
          ai_insights?: {
            workout_type: string
            primary_stat: string
            stat_gains: Record<string, number>
            quality_score: number
            intensity_level: 'recovery' | 'easy' | 'moderate' | 'hard' | 'max'
            recommendations: string[]
            warnings?: string[]
            recovery_needed: boolean
            next_workout_suggestion: string
          } | null
          status?: 'pending' | 'categorized' | 'analyzed' | 'archived'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          character_id?: string
          wearable_data?: {
            source: string
            device_name?: string
            avg_heart_rate: number
            max_heart_rate: number
            resting_heart_rate?: number
            zones: HeartRateZones
            calories: number
            duration: number
            distance?: number
            elevation?: number
            steps?: number
            cadence?: number
            power?: number
            raw_data?: Record<string, unknown> | null
          }
          user_context?: {
            description: string
            perceived_effort: number
            focus?: string
            notes?: string
            mood?: 'great' | 'good' | 'okay' | 'tough' | 'struggled'
            location?: string
          } | null
          category?: 'basketball' | 'fitness' | 'recovery' | null
          ai_insights?: {
            workout_type: string
            primary_stat: string
            stat_gains: Record<string, number>
            quality_score: number
            intensity_level: 'recovery' | 'easy' | 'moderate' | 'hard' | 'max'
            recommendations: string[]
            warnings?: string[]
            recovery_needed: boolean
            next_workout_suggestion: string
          } | null
          status?: 'pending' | 'categorized' | 'analyzed' | 'archived'
          created_at?: string
          updated_at?: string
        }
      }
      stat_gains: {
        Row: {
          id: string
          character_id: string
          workout_id: string
          stat: string
          previous_value: number
          new_value: number
          gain_amount: number
          confidence: number
          created_at: string
        }
        Insert: {
          id?: string
          character_id: string
          workout_id: string
          stat: string
          previous_value: number
          new_value: number
          gain_amount: number
          confidence: number
          created_at?: string
        }
        Update: {
          id?: string
          character_id?: string
          workout_id?: string
          stat?: string
          previous_value?: number
          new_value?: number
          gain_amount?: number
          confidence?: number
          created_at?: string
        }
      }
      chat_sessions: {
        Row: {
          id: string
          character_id: string
          title: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          character_id: string
          title?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          character_id?: string
          title?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      chat_messages: {
        Row: {
          id: string
          session_id: string
          role: 'user' | 'assistant'
          content: string
          audio_url: string | null
          transcription: string | null
          created_at: string
        }
        Insert: {
          id?: string
          session_id: string
          role: 'user' | 'assistant'
          content: string
          audio_url?: string | null
          transcription?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          role?: 'user' | 'assistant'
          content?: string
          audio_url?: string | null
          transcription?: string | null
          created_at?: string
        }
      }
      achievements: {
        Row: {
          id: string
          character_id: string
          type: 'milestone' | 'streak' | 'improvement' | 'special'
          name: string
          description: string
          criteria: {
            stat?: string
            threshold?: number
            condition?: string
            timeframe?: string
          }
          experience_reward: number
          unlocked_features: string[]
          unlocked_at: string
        }
        Insert: {
          id?: string
          character_id: string
          type: 'milestone' | 'streak' | 'improvement' | 'special'
          name: string
          description: string
          criteria: {
            stat?: string
            threshold?: number
            condition?: string
            timeframe?: string
          }
          experience_reward?: number
          unlocked_features?: string[]
          unlocked_at?: string
        }
        Update: {
          id?: string
          character_id?: string
          type?: 'milestone' | 'streak' | 'improvement' | 'special'
          name?: string
          description?: string
          criteria?: {
            stat?: string
            threshold?: number
            condition?: string
            timeframe?: string
          }
          experience_reward?: number
          unlocked_features?: string[]
          unlocked_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}