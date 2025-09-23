# Features 3 & 4: AI Basketball Coach & Voice Interface

## Overview
HoopKing's AI coaching system uses Claude 4 Sonnet to provide basketball-specific training analysis and conversational coaching, enhanced with voice processing for hands-free interaction.

## Basketball-Specific AI System

### Core AI Coach Agent
```typescript
// lib/ai/basketball-coach.ts
export class BasketballCoachAgent {
  private model = anthropic('claude-sonnet-4-20250514')

  private systemPrompt = `You are an elite basketball training AI coach with expertise in:

TRAINING METHODOLOGIES:
- GOATA (Ground-based athletic training for movement optimization)
- Soviet-style strength training (progressive overload, periodization)
- Plyometric training (explosive power development)
- Skill-specific basketball training (shooting mechanics, ball handling)

MODERN BASKETBALL:
- Player archetypes and development pathways
- Biomechanics and injury prevention
- Heart rate zone training for basketball conditioning
- Recovery protocols and load management

ANALYSIS APPROACH:
1. Prioritize wearable biometric data as objective truth
2. Use player context to add meaning to the numbers
3. Map activities to specific basketball skills
4. Provide actionable, specific guidance
5. Track stat improvements using 2K-style rating system (0-99)

When analyzing workouts, extract:
- Primary skill being developed (shooting, conditioning, ball handling, etc.)
- Estimated stat gains (+1 to +5 in specific categories)
- Recovery needs based on heart rate data
- Next workout recommendations
- Any form corrections or technique suggestions`

  async analyzeWorkout(
    workout: WorkoutSession,
    character: Character
  ): Promise<WorkoutAnalysis> {
    const { object } = await generateObject({
      model: this.model,
      schema: z.object({
        category: z.enum(['basketball', 'fitness', 'recovery']),
        workoutType: z.string(), // "Shooting Practice", "Conditioning", etc.
        primaryStat: z.string(),  // Which stat improved most
        statGains: z.record(z.number()), // { shooting: 2, stamina: 1 }
        qualityScore: z.number().min(1).max(10),
        recommendations: z.array(z.string()),
        warnings: z.array(z.string()).optional(),
        nextWorkoutSuggestion: z.string(),
        recoveryAdvice: z.string()
      }),
      messages: [{
        role: 'user',
        content: this.buildAnalysisPrompt(workout, character)
      }]
    })

    return object
  }

  private buildAnalysisPrompt(workout: WorkoutSession, character: Character): string {
    return `Analyze this workout session:

BIOMETRIC DATA:
- Source: ${workout.wearableData.source}
- Average HR: ${workout.wearableData.avgHeartRate} BPM
- Max HR: ${workout.wearableData.maxHeartRate} BPM
- Duration: ${workout.wearableData.duration} minutes
- HR Zones: Zone1: ${workout.wearableData.zones.zone1}%, Zone2: ${workout.wearableData.zones.zone2}%, Zone3: ${workout.wearableData.zones.zone3}%, Zone4: ${workout.wearableData.zones.zone4}%, Zone5: ${workout.wearableData.zones.zone5}%
- Calories: ${workout.wearableData.calories}

USER CONTEXT:
${workout.userContext?.description || 'No description provided'}
Perceived Effort: ${workout.userContext?.perceivedEffort || 'Not provided'}/10
Notes: ${workout.userContext?.notes || 'None'}

PLAYER PROFILE:
- Archetype: ${character.archetype.primary} / ${character.archetype.secondary}
- Current Stats: ${JSON.stringify(character.calculatedRating)}
- Goals: ${JSON.stringify(character.onboardingData.goals)}
- Training Methods: ${JSON.stringify(character.onboardingData.methods)}

DETERMINE:
1. Is this basketball skill training or general fitness?
2. What specific skill/attribute was developed?
3. How much did each stat improve? (realistic +1 to +5 gains)
4. What should they do in their next session?
5. Any recovery concerns based on heart rate data?
6. Overall quality score (1-10) for this training session

Provide basketball-specific insights with actionable next steps.`
  }

  // Conversational coaching interface
  async chatWithAthlete(
    messages: Array<{role: string, content: string}>,
    character: Character
  ) {
    const contextPrompt = `${this.systemPrompt}

CURRENT ATHLETE CONTEXT:
- Name: ${character.name}
- Archetype: ${character.archetype.badge}
- Level: ${character.onboardingData.level}
- Primary Goals: ${character.onboardingData.goals.join(', ')}
- Current Stats: ${JSON.stringify(character.calculatedRating)}
- Recent Focus: Based on their archetype and recent workouts

Provide encouraging, specific, and actionable basketball coaching advice. Reference their character and progress naturally.`

    const stream = await streamText({
      model: this.model,
      system: contextPrompt,
      messages,
      maxTokens: 1000,
    })

    return stream
  }
}
```

## API Routes for AI Processing

### Workout Analysis API
```typescript
// app/api/workout/analyze/route.ts
export const runtime = 'edge'

export async function POST(req: NextRequest) {
  try {
    const { workoutId, userContext } = await req.json()

    // Get Supabase client
    const supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_KEY!
    )

    // Fetch workout and character data
    const { data: workout } = await supabase
      .from('workout_sessions')
      .select(`
        *,
        characters (
          *,
          onboarding_data,
          archetype,
          calculated_rating
        )
      `)
      .eq('id', workoutId)
      .single()

    if (!workout) {
      return NextResponse.json(
        { error: 'Workout not found' },
        { status: 404 }
      )
    }

    // Update workout with user context
    await supabase
      .from('workout_sessions')
      .update({
        user_context: userContext,
        status: 'analyzing'
      })
      .eq('id', workoutId)

    // AI analysis
    const coach = new BasketballCoachAgent()
    const analysis = await coach.analyzeWorkout(
      { ...workout, userContext },
      workout.characters
    )

    // Save AI analysis
    await supabase
      .from('workout_sessions')
      .update({
        category: analysis.category,
        ai_insights: analysis,
        status: 'analyzed'
      })
      .eq('id', workoutId)

    // Record stat gains
    for (const [stat, gain] of Object.entries(analysis.statGains)) {
      if (gain > 0) {
        await supabase
          .from('stat_gains')
          .insert({
            character_id: workout.character_id,
            workout_id: workout.id,
            stat,
            gain_amount: gain,
            confidence: 0.85
          })
      }
    }

    // Update character's calculated rating
    const currentStats = workout.characters.calculated_rating
    const newStats = { ...currentStats }

    for (const [stat, gain] of Object.entries(analysis.statGains)) {
      if (gain > 0) {
        newStats[stat] = Math.min(99, (newStats[stat] || 50) + gain)
      }
    }

    await supabase
      .from('characters')
      .update({ calculated_rating: newStats })
      .eq('id', workout.character_id)

    return NextResponse.json({
      analysis,
      statGains: analysis.statGains,
      newRating: newStats
    })

  } catch (error) {
    console.error('Workout analysis error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

### AI Chat API
```typescript
// app/api/chat/route.ts - AI Coach Chat
export async function POST(req: NextRequest) {
  const { messages, characterId } = await req.json()

  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!
  )

  const { data: character } = await supabase
    .from('characters')
    .select('*')
    .eq('id', characterId)
    .single()

  if (!character) {
    return NextResponse.json({ error: 'Character not found' }, { status: 404 })
  }

  const coach = new BasketballCoachAgent()
  const stream = await coach.chatWithAthlete(messages, character)

  return stream.toTextStreamResponse()
}
```

## Voice Interface Integration

### Speech Processing System
```typescript
// lib/voice/speech-processor.ts
export class SpeechProcessor {
  private recognition: SpeechRecognition | null = null
  private synthesis: SpeechSynthesis | null = null

  constructor() {
    if (typeof window !== 'undefined') {
      this.recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)()
      this.synthesis = window.speechSynthesis
      this.setupRecognition()
    }
  }

  private setupRecognition() {
    if (!this.recognition) return

    this.recognition.continuous = true
    this.recognition.interimResults = true
    this.recognition.lang = 'en-US'

    // Basketball-specific grammar hints
    this.recognition.grammars?.addFromString(`
      #JSGF V1.0;
      grammar basketball;
      public <activity> = shooting | dribbling | conditioning | defense | rebounding;
      public <intensity> = easy | moderate | hard | intense | light;
      public <duration> = (one | two | three | four | five) (minutes | hours);
      public <location> = gym | court | home | park | outdoor;
    `)
  }

  async startListening(): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!this.recognition) {
        reject(new Error('Speech recognition not supported'))
        return
      }

      let finalTranscript = ''

      this.recognition.onresult = (event) => {
        let interimTranscript = ''

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript

          if (event.results[i].isFinal) {
            finalTranscript += transcript
          } else {
            interimTranscript += transcript
          }
        }

        // Emit interim results for real-time UI updates
        this.onInterimResult?.(interimTranscript)
      }

      this.recognition.onend = () => {
        resolve(finalTranscript.trim())
      }

      this.recognition.onerror = (event) => {
        reject(new Error(event.error))
      }

      this.recognition.start()
    })
  }

  async processWorkoutDescription(audioText: string): Promise<WorkoutContext> {
    // Use AI to extract structured workout information from natural speech
    const { object } = await generateObject({
      model: anthropic('claude-sonnet-4-20250514'),
      schema: z.object({
        description: z.string(),
        activities: z.array(z.string()),
        duration: z.number().optional(),
        intensity: z.number().min(1).max(10),
        location: z.string().optional(),
        focus: z.string().optional(),
        notes: z.string().optional()
      }),
      messages: [{
        role: 'user',
        content: `Extract workout information from this voice description:

"${audioText}"

Extract:
- Clean description
- Basketball activities mentioned (shooting, dribbling, conditioning, etc.)
- Duration if mentioned
- Intensity level (1-10 scale)
- Location if mentioned
- Primary focus area
- Any additional notes

Be smart about basketball terminology and context.`
      }]
    })

    return object
  }

  async speak(text: string, voice: 'coach' | 'motivational' = 'coach'): Promise<void> {
    return new Promise((resolve) => {
      if (!this.synthesis) {
        resolve()
        return
      }

      const utterance = new SpeechSynthesisUtterance(text)

      // Configure voice based on context
      const voices = this.synthesis.getVoices()
      if (voice === 'coach') {
        utterance.voice = voices.find(v => v.name.includes('Male')) || voices[0]
        utterance.rate = 0.9
        utterance.pitch = 0.8
      } else {
        utterance.voice = voices.find(v => v.name.includes('Female')) || voices[1]
        utterance.rate = 1.1
        utterance.pitch = 1.2
      }

      utterance.onend = () => resolve()
      this.synthesis.speak(utterance)
    })
  }

  onInterimResult?: (text: string) => void
}
```

## Voice UI Components

### Voice Workout Logger
```typescript
// components/voice/voice-workout-logger.tsx
'use client'

export function VoiceWorkoutLogger({ onComplete }: { onComplete: (context: WorkoutContext) => void }) {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string>()

  const speechProcessor = useRef<SpeechProcessor>()

  useEffect(() => {
    speechProcessor.current = new SpeechProcessor()
    speechProcessor.current.onInterimResult = setTranscript

    return () => {
      speechProcessor.current = null
    }
  }, [])

  const startRecording = async () => {
    try {
      setIsListening(true)
      setError(undefined)

      const audioText = await speechProcessor.current!.startListening()
      setTranscript(audioText)

      setIsProcessing(true)
      const workoutContext = await speechProcessor.current!.processWorkoutDescription(audioText)

      onComplete(workoutContext)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Recording failed')
    } finally {
      setIsListening(false)
      setIsProcessing(false)
    }
  }

  return (
    <div className="bg-gradient-to-r from-gray-900 to-black rounded-lg p-8 border-2 border-gray-800">
      <h3 className="text-2xl font-bold text-white mb-6 text-center">
        Tell me about your workout
      </h3>

      {/* Voice Visualizer */}
      <div className="flex justify-center mb-8">
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className={`voice-bar h-4 w-1 bg-orange-500 rounded-full transition-all duration-100 ${
                isListening ? 'animate-voice-wave' : ''
              }`}
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </div>
      </div>

      {/* Transcript Display */}
      {transcript && (
        <div className="bg-black/50 rounded-lg p-4 mb-6">
          <p className="text-white text-center">
            {transcript || 'Listening...'}
          </p>
        </div>
      )}

      {/* Record Button */}
      <div className="flex justify-center">
        <button
          onClick={startRecording}
          disabled={isListening || isProcessing}
          className="relative group"
        >
          <div className={`
            w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl
            transition-all duration-300 transform
            ${isListening
              ? 'bg-red-500 animate-pulse scale-110'
              : 'bg-gradient-to-r from-orange-500 to-purple-600 hover:scale-105'
            }
            ${isProcessing ? 'bg-blue-500 animate-spin' : ''}
          `}>
            {isProcessing ? (
              <Loader className="animate-spin" />
            ) : isListening ? (
              <Square className="fill-current" />
            ) : (
              <Mic />
            )}
          </div>

          <div className="absolute -inset-2 rounded-full border-2 border-orange-500/30 animate-ping opacity-75 group-hover:opacity-100" />
        </button>
      </div>

      {/* Status Text */}
      <p className="text-center text-gray-400 mt-4">
        {isProcessing
          ? 'Processing your workout...'
          : isListening
          ? 'Listening... Speak now!'
          : 'Tap to record your workout details'}
      </p>

      {error && (
        <div className="mt-4 p-3 bg-red-900/50 border border-red-500 rounded-lg">
          <p className="text-red-400 text-center">{error}</p>
        </div>
      )}
    </div>
  )
}
```

### AI Chat Interface
```typescript
// components/ai/coaching-chat.tsx
export function CoachingChat({ characterId }: { characterId: string }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const sendMessage = async () => {
    if (!input.trim()) return

    const userMessage = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          characterId
        })
      })

      const reader = response.body?.getReader()
      if (!reader) return

      let assistantMessage = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = new TextDecoder().decode(value)
        assistantMessage += chunk

        setMessages(prev => [
          ...prev.slice(0, -1),
          { role: 'assistant', content: assistantMessage }
        ])
      }
    } catch (error) {
      console.error('Chat error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <ChatMessage key={index} message={message} />
        ))}
        {isLoading && <LoadingMessage />}
      </div>

      {/* Input */}
      <div className="border-t border-gray-800 p-4">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Ask your AI coach anything..."
            className="flex-1 p-3 bg-gray-800 border border-gray-700 rounded-lg text-white"
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            className="px-6 py-3 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-600 rounded-lg text-white font-semibold transition-colors"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}
```

## Key Features
- **Claude 4 Sonnet integration** for basketball-specific coaching
- **Context-aware analysis** based on player archetype and goals
- **Real-time stat progression** with 2K-style rating updates
- **Voice-first interaction** for hands-free workout logging
- **Natural language processing** for basketball terminology
- **Streaming chat interface** for conversational coaching
- **Basketball-specific grammar** for improved speech recognition
- **Workout context extraction** from natural speech patterns

## Integration Points
- Connects to character system for personalized coaching
- Uses wearable data for objective workout analysis
- Feeds stat gains back to character progression
- Powers notification system with coaching insights
- Integrates with analytics for progress tracking