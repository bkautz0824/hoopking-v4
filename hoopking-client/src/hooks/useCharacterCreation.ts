'use client'

import { useState, useCallback } from 'react'
import { createCharacter } from '../lib/supabase/characters'
import type { OnboardingData, CharacterArchetype, Character } from '../types'

// Character creation form state
export interface CharacterCreationState {
  // Step 1: Basic Info
  name: string
  age: number | null
  level: 'beginner' | 'recreational' | 'competitive' | 'elite' | null

  // Step 2: Training Intent
  trainingIntent: 'skill' | 'fitness' | 'competition' | 'fun' | null

  // Step 3: Training Methods
  methods: string[]

  // Step 4: Player Comparison
  playerComp: string

  // Step 5: Goals
  goals: string[]

  // Step 6: User Stats (self-assessment)
  userStats: any | null

  // Step 7: Generated Archetype
  archetype: CharacterArchetype | null

  // Completion state
  isComplete: boolean
}

interface UseCharacterCreationReturn {
  // State
  formData: CharacterCreationState
  currentStep: number
  totalSteps: number
  isLoading: boolean
  error: string | null

  // Navigation
  nextStep: () => void
  previousStep: () => void
  goToStep: (step: number) => void

  // Form Updates
  updateFormData: (updates: Partial<CharacterCreationState>) => void
  updateStep1: (data: { name: string; age: number; level: string }) => void
  updateStep2: (trainingIntent: string) => void
  updateStep3: (methods: string[]) => void
  updateStep4: (playerComp: string) => void
  updateStep5: (goals: string[]) => void
  updateStep6: (userStats: any) => void

  // Character Generation
  generateArchetype: () => Promise<void>
  createCharacterProfile: () => Promise<Character | null>

  // Validation
  canProceed: () => boolean
  getStepValidation: (step: number) => boolean

  // Utils
  clearError: () => void
  reset: () => void
}

const initialState: CharacterCreationState = {
  name: '',
  age: null,
  level: null,
  trainingIntent: null,
  methods: [],
  playerComp: '',
  goals: [],
  userStats: null,
  archetype: null,
  isComplete: false
}

export function useCharacterCreation(userId?: string): UseCharacterCreationReturn {
  const [formData, setFormData] = useState<CharacterCreationState>(initialState)
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const totalSteps = 8

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const updateFormData = useCallback((updates: Partial<CharacterCreationState>) => {
    setFormData(prev => ({ ...prev, ...updates }))
    clearError()
  }, [clearError])

  // Step-specific updates
  const updateStep1 = useCallback((data: { name: string; age: number; level: string }) => {
    updateFormData({
      name: data.name,
      age: data.age,
      level: data.level as any
    })
  }, [updateFormData])

  const updateStep2 = useCallback((trainingIntent: string) => {
    updateFormData({ trainingIntent: trainingIntent as any })
  }, [updateFormData])

  const updateStep3 = useCallback((methods: string[]) => {
    updateFormData({ methods })
  }, [updateFormData])

  const updateStep4 = useCallback((playerComp: string) => {
    updateFormData({ playerComp })
  }, [updateFormData])

  const updateStep5 = useCallback((goals: string[]) => {
    updateFormData({ goals })
  }, [updateFormData])

  const updateStep6 = useCallback((userStats: any) => {
    updateFormData({ userStats })
  }, [updateFormData])

  // Step validation (defined first to avoid circular dependency)
  const getStepValidation = useCallback((step: number): boolean => {
    switch (step) {
      case 1:
        return !!(formData.name && formData.age && formData.level)
      case 2:
        return !!formData.trainingIntent
      case 3:
        return formData.methods.length > 0
      case 4:
        return !!formData.playerComp
      case 5:
        return formData.goals.length > 0
      case 6:
        return !!formData.userStats
      case 7:
        return !!formData.archetype
      case 8:
        return true // Final step - always allow completion
      default:
        return false
    }
  }, [formData])

  const canProceed = useCallback(() => {
    return getStepValidation(currentStep)
  }, [currentStep, getStepValidation])

  // Navigation
  const nextStep = useCallback(() => {
    if (currentStep < totalSteps && getStepValidation(currentStep)) {
      setCurrentStep(prev => prev + 1)
    }
  }, [currentStep, totalSteps, getStepValidation])

  const previousStep = useCallback(() => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1)
    }
  }, [currentStep])

  const goToStep = useCallback((step: number) => {
    if (step >= 1 && step <= totalSteps) {
      setCurrentStep(step)
    }
  }, [totalSteps])

  // Generate archetype based on user responses
  const generateArchetype = useCallback(async () => {
    if (!formData.trainingIntent || !formData.level || formData.goals.length === 0) {
      setError('Please complete all previous steps before generating archetype')
      return
    }

    setIsLoading(true)
    try {
      // For now, we'll use a rule-based system
      // In the future, this could call an AI API for more sophisticated generation
      const archetype = generateArchetypeFromResponses(formData)
      updateFormData({ archetype })
    } catch (err) {
      setError('Failed to generate archetype. Please try again.')
      console.error('Archetype generation error:', err)
    } finally {
      setIsLoading(false)
    }
  }, [formData, updateFormData])

  // Create character in database
  const createCharacterProfile = useCallback(async (): Promise<Character | null> => {
    if (!userId) {
      setError('User ID is required to create character')
      return null
    }

    if (!formData.archetype || !formData.userStats) {
      setError('Please complete all steps before creating character')
      return null
    }

    setIsLoading(true)
    try {
      const onboardingData: OnboardingData = {
        age: formData.age!,
        level: formData.level!,
        trainingIntent: formData.trainingIntent!,
        methods: formData.methods,
        playerComp: formData.playerComp,
        goals: formData.goals
      }

      const character = await createCharacter(
        userId,
        formData.name,
        onboardingData,
        formData.userStats,
        formData.archetype
      )

      updateFormData({ isComplete: true })
      return character

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create character')
      console.error('Character creation error:', err)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [userId, formData, updateFormData])

  const reset = useCallback(() => {
    setFormData(initialState)
    setCurrentStep(1)
    setError(null)
    setIsLoading(false)
  }, [])

  return {
    formData,
    currentStep,
    totalSteps,
    isLoading,
    error,
    nextStep,
    previousStep,
    goToStep,
    updateFormData,
    updateStep1,
    updateStep2,
    updateStep3,
    updateStep4,
    updateStep5,
    updateStep6,
    generateArchetype,
    createCharacterProfile,
    canProceed,
    getStepValidation,
    clearError,
    reset
  }
}

// Helper function to generate archetype from user responses
function generateArchetypeFromResponses(formData: CharacterCreationState): CharacterArchetype {
  const { trainingIntent, level, goals, playerComp, methods } = formData

  // Determine primary archetype based on training intent and goals
  let primary = 'Balanced Player'
  let secondary = 'All-Around'
  let badge = 'Rookie'
  let takeovers: string[] = []
  let description = ''

  // Primary archetype logic
  if (goals.includes('improve_shooting') || trainingIntent === 'skill') {
    primary = 'Sharpshooter'
    secondary = 'Offensive Threat'
    takeovers = ['Limitless Range', 'Clutch Shooter']
    description = 'You live for the deep three and thrive under pressure. Your shooting form is poetry in motion.'
  } else if (goals.includes('get_stronger') || methods.includes('strength')) {
    primary = 'Power Forward'
    secondary = 'Paint Beast'
    takeovers = ['Rim Protector', 'Post Scorer']
    description = 'Dominate the paint with strength and athleticism. Your presence changes the game on both ends.'
  } else if (goals.includes('play_better_defense') || trainingIntent === 'competition') {
    primary = 'Lockdown Defender'
    secondary = 'Defensive Anchor'
    takeovers = ['Clamps', 'Rim Protection']
    description = 'Elite defense wins championships. You shut down the opposition and control the game.'
  } else if (goals.includes('improve_speed') || methods.includes('plyometrics')) {
    primary = 'Slashing Playmaker'
    secondary = 'Speed Demon'
    takeovers = ['Slithery Finisher', 'Quick First Step']
    description = 'Lightning-fast drives and explosive finishes. You attack the rim with relentless energy.'
  }

  // Badge based on level
  switch (level) {
    case 'beginner':
      badge = 'Rising Star'
      break
    case 'recreational':
      badge = 'Court Regular'
      break
    case 'competitive':
      badge = 'Competitor'
      break
    case 'elite':
      badge = 'Elite Athlete'
      break
  }

  // Incorporate player comparison
  if (playerComp.toLowerCase().includes('curry')) {
    primary = 'Sharpshooter'
    takeovers = ['Limitless Range', 'Chef Cooking']
  } else if (playerComp.toLowerCase().includes('lebron')) {
    primary = 'Two-Way Superstar'
    takeovers = ['Court General', 'Takeover']
  } else if (playerComp.toLowerCase().includes('kobe')) {
    primary = 'Mamba Mentality'
    takeovers = ['Clutch Gene', 'Fadeaway Master']
  }

  return {
    primary,
    secondary,
    badge,
    takeovers,
    description
  }
}