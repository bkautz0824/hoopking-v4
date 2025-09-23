# Implementation Guide

## 8-Week Development Timeline

### Phase 1: Foundation Setup (Week 1)
```bash
# Initialize Next.js project
npx create-next-app@latest hoopking-client --typescript --tailwind --app --src-dir

# Install core dependencies
npm install @supabase/supabase-js drizzle-orm drizzle-kit
npm install @ai-sdk/anthropic ai
npm install zustand @tanstack/react-query jotai
npm install framer-motion three @react-three/fiber
npm install @hello-pangea/dnd date-fns zod
npm install lucide-react @radix-ui/react-*

# Install dev dependencies
npm install -D @types/three @types/web-bluetooth
npm install -D eslint-config-next prettier
```

**Deliverables:**
- Next.js 15.1 project setup
- Supabase database initialized
- Core dependencies installed
- Development environment configured

### Phase 2: Character System (Week 2)
1. **Create character creation components**
2. **Build three-layer stats system**
3. **Integrate Claude for archetype generation**
4. **Add 2K-style UI animations**
5. **Test character flow end-to-end**

**Key Files:**
- `components/character-creation/archetype-builder.tsx`
- `lib/ai/character-generator.ts`
- `lib/db/schema.ts`

### Phase 3: AI Integration (Week 3-4)
1. **Setup Anthropic API integration**
2. **Build basketball coaching prompts**
3. **Create conversation interface**
4. **Add voice processing**
5. **Test AI responses for accuracy**

**Key Files:**
- `lib/ai/basketball-coach.ts`
- `lib/voice/speech-processor.ts`
- `components/ai/coaching-chat.tsx`

### Phase 4: Wearables (Week 5-6)
1. **Implement Web Bluetooth API**
2. **Add HealthKit/Health Connect**
3. **Build workout detection algorithms**
4. **Create sync interface**
5. **Test with real devices**

**Key Files:**
- `lib/wearables/workout-detector.ts`
- `lib/wearables/bluetooth-connector.ts`
- `components/wearables/sync-button.tsx`

### Phase 5: Polish & Deploy (Week 7-8)
1. **Performance optimization**
2. **Accessibility testing**
3. **Error handling**
4. **Deploy to Vercel**
5. **User testing**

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

## Success Metrics
- Character Creation: >90% completion rate, <12 minutes
- AI Response Time: <1.5 seconds
- Voice Transcription: <300ms delay
- App Load Time: <2 seconds
- Global Response Time: <100ms worldwide

[Complete implementation steps preserved in main documentation file]