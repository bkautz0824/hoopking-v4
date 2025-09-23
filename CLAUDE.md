# HoopKing v4 - Revolutionary Athletic AI Platform

## Master Documentation Reference
**Primary Source**: `/Users/bennettkautz/projects/HoopKingV4/Hoop King(v4) Documentation.md` (3,303 lines)

## Project Overview
HoopKing transforms basketball training through AI-powered character development, combining 2K-style progression with real biometric data to create an addictive athletic identity platform.

## Core Innovation: Three-Layer Stat System
```typescript
interface PlayerStatsSystem {
  userRating: PlayerStats      // What user thinks their abilities are
  calculatedRating: PlayerStats // What AI calculates from training data
  targetRating: PlayerStats    // What they're working toward (3-month goals)
}
```

## Architecture Overview
**Two-Repository Strategy:**
- `hoopking-client/` - Frontend (Next.js 15.1, React 19, TypeScript 5.6)
- `hoopking-server/` - Backend (Vercel Edge Functions, Supabase, Claude 4 Sonnet)

## Complete Feature Set (10 Core Features)

### FEATURE 1: 2K-Style Character Creation
- **Database**: 30+ detailed stats (shooting, finishing, playmaking, defense, athleticism, basketball IQ)
- **Archetype System**: Primary/secondary classifications with AI-generated descriptions
- **8-Step Onboarding**: Age, level, training intent, methods, player comparison, goals
- **Components**: `ArchetypeBuilder`, `PlayerComparisonStep`, `StatsComparisonStep`

### FEATURE 2: Wearable-First Workout Inbox
- **Multi-Device Support**: Apple Watch, Garmin, Polar, Coros, generic Bluetooth
- **Workout Detection**: Heart rate analysis, movement patterns, duration tracking
- **Kanban Interface**: Unprocessed → Review → Processed workflow
- **Smart Categorization**: AI determines basketball vs cross-training activities

### FEATURE 3: AI Basketball Coach
- **Claude 4 Sonnet Integration**: Basketball-specific training prompts
- **Context-Aware Responses**: Understands player archetype and current goals
- **Workout Analysis**: Automatic stat gain calculation from training descriptions
- **Conversation Memory**: Persistent coaching relationship building

### FEATURE 4: Voice Interface Integration
- **Deepgram Voice Agent API**: Real-time speech-to-text processing
- **Natural Workout Logging**: "Shot around for 45 minutes, worked on threes"
- **Voice Commands**: Quick stat updates, training questions, progress checks
- **Mobile Optimization**: Hands-free operation during/after workouts

### FEATURE 5: Advanced Wearable Integration
- **Web Bluetooth API**: Direct device communication
- **HealthKit/Health Connect**: iOS and Android health data syncing
- **Heart Rate Zones**: Zone 1-5 analysis for training intensity
- **Recovery Metrics**: HRV, sleep quality, readiness scores

### FEATURE 6: Gaming UI System
- **2K-Style Aesthetics**: Orange/black color scheme, basketball card layouts
- **Framer Motion Animations**: Smooth stat progression, level-up celebrations
- **Three.js Integration**: 3D character visualization and evolution
- **Responsive Design**: Mobile-first with desktop enhancements

### FEATURE 7: Database Schema & API Design
- **Supabase + Drizzle ORM**: Type-safe database operations
- **Complete Schema**: Characters, workouts, stat gains, notifications, wearable data
- **API Routes**: RESTful endpoints for all major operations
- **Real-time Features**: Supabase subscriptions for live updates

### FEATURE 8: Advanced Analytics & Progress Tracking
- **Weekly Reports**: AI-generated insights and recommendations
- **Progress Analysis**: Consistency scoring, trend identification
- **Performance Metrics**: Heart rate analysis, training volume tracking
- **Goal Tracking**: Three-layer stat progression monitoring

### FEATURE 9: Real-Time Notifications & Engagement
- **Intelligent Notifications**: Context-aware training reminders
- **Streak Management**: Workout consistency tracking and motivation
- **Milestone Alerts**: Stat progression celebrations
- **Optimal Timing**: Personalized workout scheduling based on history

### FEATURE 10: Performance Optimization & Monitoring
- **Edge Computing**: Vercel Edge Functions for <40ms response times
- **Caching Strategy**: Redis for session management and real-time features
- **Monitoring**: Performance tracking, error handling, user analytics
- **Scalability**: Auto-scaling infrastructure with global CDN

## Technology Stack

### Frontend
- **Next.js 15.1** (App Router, Turbopack)
- **React 19** (Server Components, Suspense)
- **TypeScript 5.6** + Geist Design System
- **State Management**: Zustand + TanStack Query + Jotai
- **Animation**: Framer Motion + Three.js + Lottie
- **UI Components**: Radix UI + shadcn/ui + Tailwind CSS

### Backend & AI
- **Vercel Edge Functions** (40ms cold starts)
- **Supabase** (Postgres + Auth + Storage + Realtime)
- **Drizzle ORM 0.35** (Type-safe queries)
- **Claude 4 Sonnet** + Vercel AI SDK 5.0
- **Deepgram Voice Agent API**

### Wearable Integration
- **Web Bluetooth API** for direct device communication
- **HealthKit** (iOS) + **Health Connect** (Android)
- **Device SDKs**: Garmin Connect IQ, Polar Open AccessLink, Coros API

## Implementation Phases (8 Weeks)

### Phase 1: Foundation Setup (Week 1)
- Initialize Next.js project with all dependencies
- Setup Supabase database and authentication
- Configure development environment

### Phase 2: Character System (Week 2)
- Build 8-step character creation flow
- Implement three-layer stats system
- Integrate Claude for archetype generation
- Add 2K-style UI animations

### Phase 3: AI Integration (Week 3-4)
- Setup Anthropic API integration
- Build basketball coaching prompts
- Create conversation interface
- Add voice processing capabilities

### Phase 4: Wearables (Week 5-6)
- Implement Web Bluetooth API
- Add HealthKit/Health Connect
- Build workout detection algorithms
- Create sync interface and test with real devices

### Phase 5: Polish & Deploy (Week 7-8)
- Performance optimization
- Accessibility testing and error handling
- Deploy to Vercel
- User testing and iteration

## File Structure Reference
```
docs/
├── 01-character-system.md     # Feature 1: Character creation & stats
├── 02-wearable-integration.md # Features 2 & 5: Device sync & workout processing
├── 03-ai-coaching.md          # Features 3 & 4: AI coach & voice interface
├── 04-gaming-ui.md            # Feature 6: 2K-style interface components
├── 05-database-api.md         # Feature 7: Schema & API design
├── 06-analytics.md            # Features 8 & 9: Progress tracking & notifications
├── 07-performance.md          # Feature 10: Optimization & monitoring
└── 08-implementation.md       # Step-by-step build guide
```

## Environment Variables Required
```bash
# Core Platform
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# AI Integration
ANTHROPIC_API_KEY=

# Voice Processing
DEEPGRAM_API_KEY=

# Optional Integrations
CLOUDINARY_URL=
```

## Success Metrics
- **Character Creation**: >90% completion rate, <12 minutes
- **AI Response Time**: <1.5 seconds
- **Voice Transcription**: <300ms delay
- **App Load Time**: <2 seconds
- **Global Response Time**: <100ms worldwide

## Development Commands
```bash
# Setup
npm run setup:hoopking
npm run dev

# Testing
npm run test
npm run test:ai
npm run test:voice

# Database
npm run db:push
npm run db:migrate
npm run db:seed

# Deployment
npm run build
npm run deploy:staging
npm run deploy:production
```

This document serves as the central reference for HoopKing v4 development. All implementation details are preserved in the segmented documentation files and the master documentation file.