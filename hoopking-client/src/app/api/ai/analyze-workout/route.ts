// HoopKing v4 AI Workout Analysis API
import { NextRequest, NextResponse } from 'next/server'
import { analyzeWorkout } from '../../../../lib/ai/coach'
import { getCharacter, updateCharacterStats } from '../../../../lib/supabase/characters'

export async function POST(request: NextRequest) {
  try {
    const { workoutData, characterId } = await request.json()

    if (!workoutData || !characterId) {
      return NextResponse.json(
        { error: 'Workout data and character ID are required' },
        { status: 400 }
      )
    }

    // Validate required workout data fields
    if (!workoutData.wearableData || !workoutData.wearableData.duration || !workoutData.wearableData.avgHeartRate) {
      return NextResponse.json(
        { error: 'Invalid workout data format' },
        { status: 400 }
      )
    }

    // Get character data for context
    const character = await getCharacter(characterId)
    if (!character) {
      return NextResponse.json(
        { error: 'Character not found' },
        { status: 404 }
      )
    }

    // Analyze workout with AI
    const aiInsights = await analyzeWorkout(workoutData, character)

    // Calculate experience gain based on workout quality and duration
    const experienceGain = Math.floor(
      (aiInsights.qualityScore * workoutData.wearableData.duration) / 10
    )

    // Update character stats based on AI analysis
    const updatedCharacter = await updateCharacterStats(
      characterId,
      aiInsights.statGains,
      experienceGain
    )

    return NextResponse.json({
      aiInsights,
      experienceGain,
      updatedCharacter,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('AI Workout Analysis API error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze workout' },
      { status: 500 }
    )
  }
}

// Handle OPTIONS for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}