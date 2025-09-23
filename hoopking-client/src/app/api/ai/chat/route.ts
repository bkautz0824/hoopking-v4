// HoopKing v4 AI Coach Chat API
import { NextRequest, NextResponse } from 'next/server'
import { generateCoachResponse } from '../../../../lib/ai/coach'
import { getCharacter } from '../../../../lib/supabase/characters'

export async function POST(request: NextRequest) {
  try {
    const { message, characterId, conversationHistory } = await request.json()

    if (!message || !characterId) {
      return NextResponse.json(
        { error: 'Message and character ID are required' },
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

    // Generate AI coach response
    const response = await generateCoachResponse(
      message,
      character,
      conversationHistory || []
    )

    return NextResponse.json({
      response,
      characterId,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('AI Chat API error:', error)
    return NextResponse.json(
      { error: 'Failed to generate AI response' },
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