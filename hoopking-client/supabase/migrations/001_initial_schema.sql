-- HoopKing v4 Initial Database Schema
-- Three-layer stat system + wearable-first architecture

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- User profiles (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  timezone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Characters (main entity with three-layer rating system)
CREATE TABLE characters (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,

  name TEXT NOT NULL,
  level INTEGER DEFAULT 1,
  experience INTEGER DEFAULT 0,

  -- Three-layer rating system (the core innovation)
  user_rating JSONB NOT NULL,
  calculated_rating JSONB NOT NULL,
  target_rating JSONB NOT NULL,

  -- Archetype system
  archetype JSONB NOT NULL,

  -- Onboarding data for AI reference
  onboarding_data JSONB NOT NULL,

  -- Progress tracking
  total_workouts INTEGER DEFAULT 0,
  total_minutes_trained INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Workout sessions (wearable-first)
CREATE TABLE workout_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  character_id UUID REFERENCES characters(id) ON DELETE CASCADE NOT NULL,

  -- Wearable data (PRIORITY - this is what makes HoopKing unique)
  wearable_data JSONB NOT NULL,

  -- User context (provided via voice/text)
  user_context JSONB,

  -- AI categorization & analysis
  category TEXT CHECK (category IN ('basketball', 'fitness', 'recovery')),
  ai_insights JSONB,

  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'categorized', 'analyzed', 'archived')),

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Stat gains tracking (for progression analytics)
CREATE TABLE stat_gains (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  character_id UUID REFERENCES characters(id) ON DELETE CASCADE NOT NULL,
  workout_id UUID REFERENCES workout_sessions(id) ON DELETE CASCADE NOT NULL,

  stat TEXT NOT NULL,
  previous_value INTEGER NOT NULL,
  new_value INTEGER NOT NULL,
  gain_amount REAL NOT NULL,
  confidence REAL NOT NULL CHECK (confidence >= 0 AND confidence <= 1),

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat sessions (AI coach conversations)
CREATE TABLE chat_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  character_id UUID REFERENCES characters(id) ON DELETE CASCADE NOT NULL,

  title TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat messages
CREATE TABLE chat_messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE NOT NULL,

  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,

  -- Voice message metadata
  audio_url TEXT,
  transcription TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Achievements and badges
CREATE TABLE achievements (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  character_id UUID REFERENCES characters(id) ON DELETE CASCADE NOT NULL,

  type TEXT NOT NULL CHECK (type IN ('milestone', 'streak', 'improvement', 'special')),
  name TEXT NOT NULL,
  description TEXT NOT NULL,

  -- Achievement criteria
  criteria JSONB,

  -- Rewards
  experience_reward INTEGER DEFAULT 0,
  unlocked_features JSONB DEFAULT '[]'::jsonb,

  unlocked_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_characters_user_id ON characters(user_id);
CREATE INDEX idx_workout_sessions_character_id ON workout_sessions(character_id);
CREATE INDEX idx_workout_sessions_status ON workout_sessions(status);
CREATE INDEX idx_stat_gains_character_id ON stat_gains(character_id);
CREATE INDEX idx_stat_gains_workout_id ON stat_gains(workout_id);
CREATE INDEX idx_chat_sessions_character_id ON chat_sessions(character_id);
CREATE INDEX idx_chat_messages_session_id ON chat_messages(session_id);
CREATE INDEX idx_achievements_character_id ON achievements(character_id);

-- Updated at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_characters_updated_at BEFORE UPDATE ON characters FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workout_sessions_updated_at BEFORE UPDATE ON workout_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_chat_sessions_updated_at BEFORE UPDATE ON chat_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE stat_gains ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Profiles: Users can only see and edit their own profile
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Characters: Users can only see and edit their own characters
CREATE POLICY "Users can view own characters" ON characters FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own characters" ON characters FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own characters" ON characters FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own characters" ON characters FOR DELETE USING (auth.uid() = user_id);

-- Workout sessions: Users can only see and edit workouts for their characters
CREATE POLICY "Users can view own workout sessions" ON workout_sessions FOR SELECT USING (
  auth.uid() IN (SELECT user_id FROM characters WHERE id = character_id)
);
CREATE POLICY "Users can update own workout sessions" ON workout_sessions FOR UPDATE USING (
  auth.uid() IN (SELECT user_id FROM characters WHERE id = character_id)
);
CREATE POLICY "Users can insert own workout sessions" ON workout_sessions FOR INSERT WITH CHECK (
  auth.uid() IN (SELECT user_id FROM characters WHERE id = character_id)
);
CREATE POLICY "Users can delete own workout sessions" ON workout_sessions FOR DELETE USING (
  auth.uid() IN (SELECT user_id FROM characters WHERE id = character_id)
);

-- Stat gains: Users can only see stat gains for their characters
CREATE POLICY "Users can view own stat gains" ON stat_gains FOR SELECT USING (
  auth.uid() IN (SELECT user_id FROM characters WHERE id = character_id)
);
CREATE POLICY "Users can insert own stat gains" ON stat_gains FOR INSERT WITH CHECK (
  auth.uid() IN (SELECT user_id FROM characters WHERE id = character_id)
);

-- Chat sessions: Users can only see chat sessions for their characters
CREATE POLICY "Users can view own chat sessions" ON chat_sessions FOR SELECT USING (
  auth.uid() IN (SELECT user_id FROM characters WHERE id = character_id)
);
CREATE POLICY "Users can update own chat sessions" ON chat_sessions FOR UPDATE USING (
  auth.uid() IN (SELECT user_id FROM characters WHERE id = character_id)
);
CREATE POLICY "Users can insert own chat sessions" ON chat_sessions FOR INSERT WITH CHECK (
  auth.uid() IN (SELECT user_id FROM characters WHERE id = character_id)
);

-- Chat messages: Users can only see messages in their chat sessions
CREATE POLICY "Users can view own chat messages" ON chat_messages FOR SELECT USING (
  auth.uid() IN (
    SELECT c.user_id FROM characters c
    JOIN chat_sessions cs ON c.id = cs.character_id
    WHERE cs.id = session_id
  )
);
CREATE POLICY "Users can insert own chat messages" ON chat_messages FOR INSERT WITH CHECK (
  auth.uid() IN (
    SELECT c.user_id FROM characters c
    JOIN chat_sessions cs ON c.id = cs.character_id
    WHERE cs.id = session_id
  )
);

-- Achievements: Users can only see achievements for their characters
CREATE POLICY "Users can view own achievements" ON achievements FOR SELECT USING (
  auth.uid() IN (SELECT user_id FROM characters WHERE id = character_id)
);
CREATE POLICY "Users can insert own achievements" ON achievements FOR INSERT WITH CHECK (
  auth.uid() IN (SELECT user_id FROM characters WHERE id = character_id)
);

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger the function every time a user is created
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();