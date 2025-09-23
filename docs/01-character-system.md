# Feature 1: 2K-Style Character Creation System

## Overview
The character creation system is the foundation of HoopKing, implementing a revolutionary three-layer stat system that combines user perception, AI calculation, and goal setting to create unique athletic identities.

## Three-Layer Stat System
```typescript
interface PlayerStatsSystem {
  userRating: PlayerStats      // What user thinks their abilities are
  calculatedRating: PlayerStats // What AI calculates from training data
  targetRating: PlayerStats    // What they're working toward (3-month goals)
}
```

## Database Schema
```typescript
// lib/db/schema.ts
export const characters = pgTable('characters', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => profiles.id),

  // Three-layer rating system
  userRating: jsonb('user_rating').$type<PlayerStats>(),
  calculatedRating: jsonb('calculated_rating').$type<PlayerStats>(),
  targetRating: jsonb('target_rating').$type<PlayerStats>(),

  // Archetype system
  archetype: jsonb('archetype').$type<{
    primary: string           // "Sharpshooter"
    secondary: string         // "Floor General"
    badge: string             // "Pure Shooter"
    takeovers: string[]       // ["Limitless Range", "Hot Zone Hunter"]
    description: string       // AI-generated character description
  }>(),

  // Onboarding responses for AI analysis
  onboardingData: jsonb('onboarding_data').$type<{
    age: number
    level: 'beginner' | 'recreational' | 'competitive' | 'elite'
    trainingIntent: 'skill' | 'fitness' | 'competition' | 'fun'
    methods: string[]         // ['goata', 'soviet', 'plyometrics', 'skill-specific']
    playerComp: string        // "Stephen Curry + Klay Thompson shooting"
    goals: string[]           // ['improve_shooting', 'get_stronger', 'play_better_defense']
  }>(),

  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
})
```

## Detailed Player Stats (30+ Stats)
```typescript
interface PlayerStats {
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
  defensiveIQ: number
  clutch: number
}
```

## 8-Step Character Creation Flow

### Main Component
```typescript
// components/character-creation/archetype-builder.tsx
'use client'

export function ArchetypeBuilder() {
  const [step, setStep] = useState(1)
  const [data, setData] = useState<OnboardingData>({})

  const steps = [
    <AgeAndLevelStep key="age" />,
    <TrainingIntentStep key="intent" />,
    <TrainingMethodsStep key="methods" />,
    <PlayerComparisonStep key="comparison" />,
    <GoalsPrioritizationStep key="goals" />,
    <ArchetypeRevealStep key="reveal" />,
    <StatsComparisonStep key="stats" />,
    <TrainingPlanStep key="plan" />
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-orange-950 to-black">
      <ProgressBar step={step} totalSteps={8} />

      <AnimatePresence mode="wait">
        {React.cloneElement(steps[step - 1], {
          onNext: (stepData) => handleNext(stepData),
          data
        })}
      </AnimatePresence>
    </div>
  )
}
```

### Step 4: Player Comparison Builder
```typescript
function PlayerComparisonStep({ onNext }: StepProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPlayer, setSelectedPlayer] = useState<string>()

  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -100 }}
      className="p-8"
    >
      <h2 className="text-5xl font-black text-white mb-8">
        WHO DO YOU PLAY LIKE?
      </h2>

      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Type a player name... (e.g., Steph Curry)"
        className="w-full p-6 text-2xl bg-black/50 border-2 border-orange-500 rounded-lg text-white"
      />

      <div className="grid grid-cols-3 gap-6 mt-8">
        {BASKETBALL_LEGENDS
          .filter(player => player.name.toLowerCase().includes(searchTerm.toLowerCase()))
          .map(player => (
            <PlayerCard
              key={player.id}
              player={player}
              selected={selectedPlayer === player.id}
              onClick={() => setSelectedPlayer(player.id)}
            />
          ))}
      </div>

      <button
        onClick={() => onNext({ playerComparison: selectedPlayer })}
        disabled={!selectedPlayer}
        className="mt-8 px-12 py-6 bg-gradient-to-r from-orange-500 to-purple-600 text-white font-bold rounded-lg disabled:opacity-50"
      >
        Continue
      </button>
    </motion.div>
  )
}
```

## Character Avatar System
```typescript
function CharacterAvatar({
  character,
  size = 'md'
}: {
  character: Character
  size?: 'sm' | 'md' | 'lg'
}) {
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-24 h-24',
    lg: 'w-48 h-48'
  }

  return (
    <div className={`${sizeClasses[size]} relative`}>
      {/* Character Background */}
      <div className={`${sizeClasses[size]} bg-gradient-to-br ${getArchetypeGradient(character.archetype.primary)} rounded-full flex items-center justify-center border-4 border-white/20`}>
        {/* Character Icon */}
        <span className="text-4xl">
          {getArchetypeEmoji(character.archetype.primary)}
        </span>
      </div>

      {/* Level Badge */}
      <div className="absolute -bottom-2 -right-2 bg-orange-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-xs font-bold border-2 border-white">
        {character.level}
      </div>

      {/* Archetype Badge */}
      {size === 'lg' && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-black/80 text-white px-3 py-1 rounded-full text-sm font-semibold border border-orange-500">
          {character.archetype.badge}
        </div>
      )}
    </div>
  )
}
```

## Level Up Animation System
```typescript
// components/character/level-up-animation.tsx
export function LevelUpAnimation({
  character,
  onComplete
}: {
  character: Character
  onComplete: () => void
}) {
  const [stage, setStage] = useState<'intro' | 'stats' | 'celebration'>('intro')
  const [visibleStats, setVisibleStats] = useState<string[]>([])

  useEffect(() => {
    const sequence = async () => {
      // Stage 1: Character intro (2 seconds)
      await new Promise(resolve => setTimeout(resolve, 2000))
      setStage('stats')

      // Stage 2: Show stat gains one by one
      const statGains = Object.entries(character.recentStatGains || {})
      for (let i = 0; i < statGains.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 500))
        setVisibleStats(prev => [...prev, statGains[i][0]])
      }

      await new Promise(resolve => setTimeout(resolve, 1000))
      setStage('celebration')

      // Stage 3: Celebration (3 seconds)
      await new Promise(resolve => setTimeout(resolve, 3000))
      onComplete()
    }

    sequence()
  }, [character, onComplete])

  // Stage implementations with Framer Motion animations...
}
```

## AI Character Generation
```typescript
// lib/ai/character-generator.ts
export class CharacterGenerator {
  private model = anthropic('claude-sonnet-4-20250514')

  async generateCharacterProfile(responses: OnboardingData): Promise<CharacterProfile> {
    const { object } = await generateObject({
      model: this.model,
      schema: z.object({
        archetype: z.object({
          primary: z.enum(['Sharpshooter', 'Explosive Athlete', 'Floor General', 'Lockdown Defender', 'Glass Cleaner']),
          secondary: z.string(),
          badge: z.string(),
          takeovers: z.array(z.string()),
          description: z.string()
        }),
        calculatedRating: z.object({
          overall: z.number(),
          // ... all 30+ stats
        }),
        targetRating: z.object({
          overall: z.number(),
          // ... all 30+ stats
        }),
        personalizedPlan: z.array(z.object({
          week: z.number(),
          focus: z.string(),
          drills: z.array(z.string()),
          goals: z.array(z.string())
        }))
      }),
      prompt: `
        Analyze this basketball player's responses and create their unique athletic identity:

        Age: ${responses.age}
        Level: ${responses.level}
        Training Intent: ${responses.trainingIntent}
        Methods: ${responses.methods.join(', ')}
        Player Comparison: ${responses.playerComp}
        Goals: ${responses.goals.join(', ')}

        Create a character that feels authentic to their responses while providing clear progression paths.
        Focus on their unique combination of traits rather than generic archetypes.
      `
    })

    return object
  }
}
```

## Key Features
- **Three-layer stat system**: User perception vs AI calculation vs targets
- **30+ detailed stats**: Comprehensive basketball skill breakdown
- **AI-powered archetypes**: Unique character generation based on user responses
- **8-step onboarding**: Progressive discovery of athletic identity
- **Level-up animations**: 2K-style celebration sequences
- **Character evolution**: Visual progression system with badges and avatars

## Integration Points
- Connects to AI coaching system for personalized training
- Links to wearable data for calculated stat updates
- Feeds into analytics for progress tracking
- Powers gamification elements throughout the app