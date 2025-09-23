-- HoopKing v4 Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  username TEXT UNIQUE,
  email TEXT UNIQUE,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Characters table (main athletic identity)
CREATE TABLE public.characters (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  level INTEGER DEFAULT 1,
  experience INTEGER DEFAULT 0,

  -- Three-layer stats system
  user_rating JSONB, -- What user perceives
  calculated_rating JSONB, -- AI calculated actual stats
  target_rating JSONB, -- Goal stats to work toward
  projected_rating JSONB, -- Projected improvement based on plan

  -- Character archetype
  archetype JSONB, -- primary, secondary, badge, takeovers, description

  -- Training configuration
  training_timeframe TEXT, -- '3_months', '6_months', '12_months', '24_months'
  training_plan JSONB, -- Detailed workout plan structure

  -- Onboarding data
  onboarding_data JSONB, -- age, level, training_intent, methods, player_comp, goals

  -- Progress tracking
  total_workouts INTEGER DEFAULT 0,
  total_minutes_trained INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_workout_at TIMESTAMPTZ,

  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Indexes
  CONSTRAINT unique_user_character_name UNIQUE(user_id, name)
);

-- Workouts table
CREATE TABLE public.workouts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  character_id UUID REFERENCES public.characters(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Workout details
  type TEXT NOT NULL, -- 'shooting', 'strength', 'plyometrics', etc
  duration_minutes INTEGER NOT NULL,
  intensity TEXT, -- 'low', 'medium', 'high'

  -- Biometric data from wearables
  avg_heart_rate INTEGER,
  max_heart_rate INTEGER,
  calories_burned INTEGER,
  heart_rate_zones JSONB, -- zone distribution
  hrv_data JSONB, -- HRV metrics

  -- Performance data
  stats_improvements JSONB, -- which stats improved
  notes TEXT,
  ai_feedback TEXT, -- AI coach feedback

  -- Video recording reference
  video_url TEXT,
  video_thumbnail_url TEXT,

  -- Metadata
  started_at TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Wearable devices table
CREATE TABLE public.wearable_devices (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Device info
  brand TEXT NOT NULL, -- 'apple', 'garmin', 'polar', 'coros'
  model TEXT,
  device_id TEXT,

  -- Connection status
  is_connected BOOLEAN DEFAULT false,
  last_sync_at TIMESTAMPTZ,
  sync_status TEXT, -- 'active', 'paused', 'error'

  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT unique_user_device UNIQUE(user_id, brand, device_id)
);

-- Wearable data inbox (raw data from devices)
CREATE TABLE public.wearable_data_inbox (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  device_id UUID REFERENCES public.wearable_devices(id) ON DELETE CASCADE,

  -- Data classification
  data_type TEXT NOT NULL, -- 'workout', 'recovery', 'sleep', 'readiness'
  is_processed BOOLEAN DEFAULT false,
  processed_at TIMESTAMPTZ,

  -- Raw data
  raw_data JSONB NOT NULL, -- Device-specific raw data

  -- Extracted metrics
  metrics JSONB, -- Standardized metrics after processing

  -- Metadata
  recorded_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI conversations table
CREATE TABLE public.ai_conversations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  character_id UUID REFERENCES public.characters(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Conversation type
  type TEXT NOT NULL, -- 'voice', 'text', 'plan_iteration'
  context TEXT, -- 'character_creation', 'workout_planning', 'progress_review'

  -- Messages
  messages JSONB NOT NULL, -- Array of conversation messages

  -- Plan modifications (if applicable)
  plan_changes JSONB, -- What changed in the training plan

  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Achievements table
CREATE TABLE public.achievements (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  character_id UUID REFERENCES public.characters(id) ON DELETE CASCADE,

  -- Achievement details
  type TEXT NOT NULL, -- 'milestone', 'streak', 'improvement', 'challenge'
  name TEXT NOT NULL,
  description TEXT,

  -- Progress
  progress INTEGER DEFAULT 0,
  target INTEGER,
  completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,

  -- Rewards
  xp_reward INTEGER DEFAULT 0,
  badge_url TEXT,

  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wearable_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wearable_data_inbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR ALL USING (auth.uid() = id);

CREATE POLICY "Users can manage own characters" ON public.characters
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own workouts" ON public.workouts
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own devices" ON public.wearable_devices
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own wearable data" ON public.wearable_data_inbox
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own conversations" ON public.ai_conversations
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own achievements" ON public.achievements
  FOR SELECT USING (
    character_id IN (
      SELECT id FROM public.characters WHERE user_id = auth.uid()
    )
  );

-- Functions
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, created_at, updated_at)
  VALUES (new.id, new.email, now(), now());
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Triggers
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Indexes for performance
CREATE INDEX idx_characters_user_id ON public.characters(user_id);
CREATE INDEX idx_workouts_character_id ON public.workouts(character_id);
CREATE INDEX idx_workouts_user_id ON public.workouts(user_id);
CREATE INDEX idx_wearable_devices_user_id ON public.wearable_devices(user_id);
CREATE INDEX idx_wearable_data_inbox_user_id ON public.wearable_data_inbox(user_id);
CREATE INDEX idx_ai_conversations_character_id ON public.ai_conversations(character_id);
CREATE INDEX idx_achievements_character_id ON public.achievements(character_id);