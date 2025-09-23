// HoopKing v4 AI Coaching Engine
// Claude 4 Sonnet integration for basketball-specific coaching

import { anthropic } from '@ai-sdk/anthropic'
import { generateObject, generateText } from 'ai'
import type { Character, WorkoutSession, AIInsights } from '../../types'
import { z } from 'zod'

// AI Coach Configuration
const AI_COACH_MODEL = 'claude-3-5-sonnet-20241022'

// Basketball-specific context for AI responses
const BASKETBALL_COACHING_CONTEXT = `
You are an elite basketball AI coach for HoopKing, a revolutionary athletic identity platform. Your role is to provide expert basketball training guidance, analyze workout data, and help athletes develop their skills through personalized coaching.

Key Characteristics:
- Expert knowledge of basketball fundamentals, advanced techniques, and training methodologies
- Motivational and encouraging communication style
- Focus on practical, actionable advice
- Understanding of different skill levels (beginner to elite)
- Integration of sports science and modern training methods
- Emphasis on both physical and mental aspects of basketball

Training Philosophy:
- Skill development through deliberate practice
- Progressive overload in athletic conditioning
- Mental toughness and basketball IQ development
- Injury prevention and recovery optimization
- Individual player strengths and weaknesses analysis

Response Style:
- Enthusiastic but professional
- Use basketball terminology appropriately
- Provide specific drills and exercises
- Include motivation and encouragement
- Reference basketball legends and modern players when relevant
`

// Workout analysis schema
const WorkoutAnalysisSchema = z.object({
  workoutType: z.string().describe('The type of workout (e.g., "Shooting Practice", "Conditioning", "Scrimmage")'),
  primaryStat: z.string().describe('The primary basketball stat this workout improves'),
  statGains: z.record(z.number()).describe('Estimated stat improvements as key-value pairs'),
  qualityScore: z.number().min(1).max(10).describe('Quality score from 1-10 based on workout data'),
  intensityLevel: z.enum(['recovery', 'easy', 'moderate', 'hard', 'max']).describe('Workout intensity level'),
  recommendations: z.array(z.string()).describe('Specific recommendations for improvement'),
  warnings: z.array(z.string()).optional().describe('Any warnings about overtraining or technique'),
  recoveryNeeded: z.boolean().describe('Whether the athlete needs recovery time'),
  nextWorkoutSuggestion: z.string().describe('Suggestion for the next training session')
})

// Chat message generation
export async function generateCoachResponse(
  message: string,
  character: Character,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
): Promise<string> {
  try {
    const characterContext = `
    Athlete Profile:
    - Name: ${character.name}
    - Level: ${character.level} (${character.onboardingData.level})
    - Training Intent: ${character.onboardingData.trainingIntent}
    - Current Overall Rating: ${character.calculatedRating.overall}
    - Archetype: ${character.archetype.primary} (${character.archetype.description})
    - Training Methods: ${character.onboardingData.methods.join(', ')}
    - Goals: ${character.onboardingData.goals.join(', ')}
    - Current Streak: ${character.currentStreak} workouts
    - Total Workouts: ${character.totalWorkouts}

    Recent Progress:
    - Experience: ${character.experience} XP
    - Strong Stats: ${getTopStats(character.calculatedRating)}
    - Areas for Improvement: ${getWeakStats(character.calculatedRating)}
    `

    const { text } = await generateText({
      model: anthropic(AI_COACH_MODEL),
      messages: [
        {
          role: 'system',
          content: BASKETBALL_COACHING_CONTEXT + '\n\n' + characterContext
        },
        ...conversationHistory.map(msg => ({
          role: msg.role,
          content: msg.content
        })),
        {
          role: 'user',
          content: message
        }
      ],
      temperature: 0.7,
      maxTokens: 1000
    })

    return text
  } catch (error) {
    console.error('AI Coach response generation failed:', error)
    throw new Error('Failed to generate coach response')
  }
}

// Analyze workout data with AI
export async function analyzeWorkout(
  workoutData: {
    wearableData: WorkoutSession['wearableData']
    userContext?: WorkoutSession['userContext']
  },
  character: Character
): Promise<AIInsights> {
  try {
    const workoutContext = `
    Workout Data Analysis:
    - Duration: ${workoutData.wearableData.duration} minutes
    - Average Heart Rate: ${workoutData.wearableData.avgHeartRate} bpm
    - Max Heart Rate: ${workoutData.wearableData.maxHeartRate} bpm
    - Calories Burned: ${workoutData.wearableData.calories}
    - Heart Rate Zones: ${JSON.stringify(workoutData.wearableData.zones)}
    ${workoutData.wearableData.distance ? `- Distance: ${workoutData.wearableData.distance}m` : ''}
    ${workoutData.wearableData.steps ? `- Steps: ${workoutData.wearableData.steps}` : ''}

    User Context:
    ${workoutData.userContext ? `
    - Description: ${workoutData.userContext.description}
    - Perceived Effort (RPE): ${workoutData.userContext.perceivedEffort}/10
    - Focus: ${workoutData.userContext.focus || 'Not specified'}
    - Mood: ${workoutData.userContext.mood || 'Not specified'}
    - Location: ${workoutData.userContext.location || 'Not specified'}
    - Notes: ${workoutData.userContext.notes || 'None'}
    ` : 'No user context provided'}

    Athlete Profile:
    - Current Level: ${character.level}
    - Overall Rating: ${character.calculatedRating.overall}
    - Training Focus: ${character.onboardingData.trainingIntent}
    - Recent Workouts: ${character.totalWorkouts}
    `

    const { object } = await generateObject({
      model: anthropic(AI_COACH_MODEL),
      schema: WorkoutAnalysisSchema,
      prompt: `
        Analyze this basketball training workout data and provide detailed insights.

        ${workoutContext}

        Based on the heart rate data, duration, user description, and athlete profile:
        1. Determine what type of basketball workout this was
        2. Identify which basketball skill/stat was primarily trained
        3. Estimate realistic stat improvements (small incremental gains)
        4. Assess workout quality and intensity
        5. Provide specific coaching recommendations
        6. Check for any overtraining concerns
        7. Suggest what the athlete should do next

        Be specific to basketball training and consider the athlete's current level and goals.
      `
    })

    return {
      workoutType: object.workoutType,
      primaryStat: object.primaryStat,
      statGains: object.statGains,
      qualityScore: object.qualityScore,
      intensityLevel: object.intensityLevel,
      recommendations: object.recommendations,
      warnings: object.warnings || [],
      recoveryNeeded: object.recoveryNeeded,
      nextWorkoutSuggestion: object.nextWorkoutSuggestion
    }
  } catch (error) {
    console.error('Workout analysis failed:', error)
    throw new Error('Failed to analyze workout data')
  }
}

// Generate personalized training plan
export async function generateTrainingPlan(
  character: Character,
  timeframe: 'weekly' | 'monthly' = 'weekly'
): Promise<{
  plan: Array<{
    day: string
    focus: string
    duration: string
    intensity: string
    description: string
  }>
  overview: string
}> {
  try {
    const planContext = `
    Generate a ${timeframe} basketball training plan for:

    Athlete: ${character.name}
    - Level: ${character.onboardingData.level}
    - Training Intent: ${character.onboardingData.trainingIntent}
    - Current Overall: ${character.calculatedRating.overall}
    - Archetype: ${character.archetype.primary}
    - Preferred Methods: ${character.onboardingData.methods.join(', ')}
    - Goals: ${character.onboardingData.goals.join(', ')}

    Strengths: ${getTopStats(character.calculatedRating)}
    Areas to Improve: ${getWeakStats(character.calculatedRating)}

    Create a balanced training plan that:
    1. Addresses the athlete's specific weaknesses
    2. Builds on their strengths
    3. Matches their training intent and level
    4. Incorporates their preferred training methods
    5. Progresses toward their stated goals
    6. Includes proper recovery and variety
    `

    const { text } = await generateText({
      model: anthropic(AI_COACH_MODEL),
      messages: [
        {
          role: 'system',
          content: BASKETBALL_COACHING_CONTEXT
        },
        {
          role: 'user',
          content: planContext
        }
      ],
      temperature: 0.6,
      maxTokens: 1500
    })

    // For now, return a structured response (in production, you'd parse the AI response)
    return {
      plan: [
        { day: 'Monday', focus: 'Shooting Form', duration: '45min', intensity: 'Moderate', description: 'Focus on proper shooting mechanics and form shooting' },
        { day: 'Tuesday', focus: 'Ball Handling', duration: '30min', intensity: 'High', description: 'Advanced dribbling drills and game situations' },
        { day: 'Wednesday', focus: 'Conditioning', duration: '40min', intensity: 'High', description: 'Basketball-specific cardio and agility training' },
        { day: 'Thursday', focus: 'Defense', duration: '35min', intensity: 'Moderate', description: 'Defensive positioning and reaction drills' },
        { day: 'Friday', focus: 'Game Situations', duration: '50min', intensity: 'High', description: 'Scrimmage and game scenario practice' },
        { day: 'Saturday', focus: 'Recovery', duration: '20min', intensity: 'Low', description: 'Light stretching and recovery work' },
        { day: 'Sunday', focus: 'Rest', duration: '0min', intensity: 'Rest', description: 'Complete rest or light recreational activity' }
      ],
      overview: text
    }
  } catch (error) {
    console.error('Training plan generation failed:', error)
    throw new Error('Failed to generate training plan')
  }
}

// Helper functions
function getTopStats(stats: any): string {
  const statEntries = Object.entries(stats).filter(([key]) => key !== 'overall')
  const sortedStats = statEntries.sort(([, a], [, b]) => (b as number) - (a as number))
  return sortedStats.slice(0, 3).map(([key, value]) => `${key}: ${value}`).join(', ')
}

function getWeakStats(stats: any): string {
  const statEntries = Object.entries(stats).filter(([key]) => key !== 'overall')
  const sortedStats = statEntries.sort(([, a], [, b]) => (a as number) - (b as number))
  return sortedStats.slice(0, 3).map(([key, value]) => `${key}: ${value}`).join(', ')
}

// Motivational message generator
export async function generateMotivationalMessage(
  character: Character,
  context: 'streak' | 'achievement' | 'encouragement' | 'comeback' = 'encouragement'
): Promise<string> {
  try {
    const { text } = await generateText({
      model: anthropic(AI_COACH_MODEL),
      messages: [
        {
          role: 'system',
          content: BASKETBALL_COACHING_CONTEXT
        },
        {
          role: 'user',
          content: `Generate a motivational message for ${character.name}, a ${character.onboardingData.level} level basketball player with archetype ${character.archetype.primary}. Context: ${context}. Keep it encouraging, basketball-focused, and under 100 words.`
        }
      ],
      temperature: 0.8,
      maxTokens: 200
    })

    return text
  } catch (error) {
    console.error('Motivational message generation failed:', error)
    return "Keep pushing! Every great player started where you are now. Stay consistent, trust the process, and your hard work will pay off! 🏀"
  }
}