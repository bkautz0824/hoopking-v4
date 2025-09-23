'use client'

import { useState, useCallback } from 'react'
import type { Character, AIInsights } from '../types'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface UseAICoachReturn {
  // Chat functionality
  messages: ChatMessage[]
  isLoading: boolean
  sendMessage: (message: string) => Promise<void>
  clearChat: () => void

  // Workout analysis
  analyzeWorkout: (workoutData: any) => Promise<AIInsights | null>
  isAnalyzing: boolean

  // Error handling
  error: string | null
  clearError: () => void
}

export function useAICoach(character: Character | null): UseAICoachReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const sendMessage = useCallback(async (message: string) => {
    if (!character) {
      setError('No character selected')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Add user message immediately
      const userMessage: ChatMessage = {
        role: 'user',
        content: message,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, userMessage])

      // Prepare conversation history for AI context
      const conversationHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }))

      // Call AI chat API
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          characterId: character.id,
          conversationHistory
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to get AI response')
      }

      const data = await response.json()

      // Add AI response
      const aiMessage: ChatMessage = {
        role: 'assistant',
        content: data.response,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, aiMessage])

    } catch (err) {
      console.error('Send message error:', err)
      setError(err instanceof Error ? err.message : 'Failed to send message')
    } finally {
      setIsLoading(false)
    }
  }, [character, messages])

  const analyzeWorkout = useCallback(async (workoutData: any): Promise<AIInsights | null> => {
    if (!character) {
      setError('No character selected')
      return null
    }

    setIsAnalyzing(true)
    setError(null)

    try {
      const response = await fetch('/api/ai/analyze-workout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          workoutData,
          characterId: character.id
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to analyze workout')
      }

      const data = await response.json()
      return data.aiInsights

    } catch (err) {
      console.error('Analyze workout error:', err)
      setError(err instanceof Error ? err.message : 'Failed to analyze workout')
      return null
    } finally {
      setIsAnalyzing(false)
    }
  }, [character])

  const clearChat = useCallback(() => {
    setMessages([])
    setError(null)
  }, [])

  return {
    messages,
    isLoading,
    sendMessage,
    clearChat,
    analyzeWorkout,
    isAnalyzing,
    error,
    clearError
  }
}

// Hook for generating training plans
export function useTrainingPlan() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generatePlan = useCallback(async (
    character: Character,
    timeframe: 'weekly' | 'monthly' = 'weekly'
  ) => {
    setIsGenerating(true)
    setError(null)

    try {
      const response = await fetch('/api/ai/training-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          characterId: character.id,
          timeframe
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to generate training plan')
      }

      const data = await response.json()
      return data.plan

    } catch (err) {
      console.error('Generate training plan error:', err)
      setError(err instanceof Error ? err.message : 'Failed to generate training plan')
      return null
    } finally {
      setIsGenerating(false)
    }
  }, [])

  return {
    generatePlan,
    isGenerating,
    error,
    clearError: () => setError(null)
  }
}

// Hook for motivational messages
export function useMotivation() {
  const [isGenerating, setIsGenerating] = useState(false)

  const getMotivationalMessage = useCallback(async (
    character: Character,
    context: 'streak' | 'achievement' | 'encouragement' | 'comeback' = 'encouragement'
  ): Promise<string> => {
    setIsGenerating(true)

    try {
      const response = await fetch('/api/ai/motivation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          characterId: character.id,
          context
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate motivational message')
      }

      const data = await response.json()
      return data.message

    } catch (err) {
      console.error('Motivational message error:', err)
      return "Keep pushing! Every great player started where you are now. Stay consistent and trust the process! 🏀"
    } finally {
      setIsGenerating(false)
    }
  }, [])

  return {
    getMotivationalMessage,
    isGenerating
  }
}