// HoopKing v4 Character Database Operations
import { supabase } from './client'
import type { Database } from './types'
import type { Character, OnboardingData, CharacterArchetype } from '../../types'

type CharacterRow = Database['public']['Tables']['characters']['Row']
type CharacterInsert = Database['public']['Tables']['characters']['Insert']
type CharacterUpdate = Database['public']['Tables']['characters']['Update']

// Create a new character from onboarding data
export async function createCharacter(
  userId: string,
  name: string,
  onboardingData: OnboardingData,
  userStats: any,
  archetype: CharacterArchetype
) {
  try {
    // Generate calculated stats based on onboarding data
    const calculatedStats = generateCalculatedStats(onboardingData)

    // Generate target stats based on goals
    const targetStats = generateTargetStats(onboardingData, calculatedStats)

    const characterData: CharacterInsert = {
      user_id: userId,
      name,
      level: 1,
      experience: 0,
      user_rating: userStats,
      calculated_rating: calculatedStats,
      target_rating: targetStats,
      archetype: {
        primary: archetype.primary,
        secondary: archetype.secondary,
        badge: archetype.badge,
        takeovers: archetype.takeovers,
        description: archetype.description
      },
      onboarding_data: {
        age: onboardingData.age,
        level: onboardingData.level,
        training_intent: onboardingData.trainingIntent,
        methods: onboardingData.methods,
        player_comp: onboardingData.playerComp,
        goals: onboardingData.goals
      },
      total_workouts: 0,
      total_minutes_trained: 0,
      current_streak: 0,
      longest_streak: 0
    }

    const { data, error } = await supabase
      .from('characters')
      .insert(characterData)
      .select()
      .single()

    if (error) {
      console.error('Error creating character:', error)
      throw new Error(`Failed to create character: ${error.message}`)
    }

    return transformCharacterRow(data)
  } catch (error) {
    console.error('Character creation failed:', error)
    throw error
  }
}

// Get character by ID
export async function getCharacter(characterId: string): Promise<Character | null> {
  try {
    const { data, error } = await supabase
      .from('characters')
      .select('*')
      .eq('id', characterId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return null // Character not found
      }
      throw new Error(`Failed to get character: ${error.message}`)
    }

    return transformCharacterRow(data)
  } catch (error) {
    console.error('Get character failed:', error)
    throw error
  }
}

// Get all characters for a user
export async function getUserCharacters(userId: string): Promise<Character[]> {
  try {
    const { data, error } = await supabase
      .from('characters')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      throw new Error(`Failed to get user characters: ${error.message}`)
    }

    return data.map(transformCharacterRow)
  } catch (error) {
    console.error('Get user characters failed:', error)
    throw error
  }
}

// Update character stats after workout
export async function updateCharacterStats(
  characterId: string,
  statGains: Record<string, number>,
  experienceGain: number = 0
): Promise<Character | null> {
  try {
    // First get current character data
    const character = await getCharacter(characterId)
    if (!character) {
      throw new Error('Character not found')
    }

    // Calculate new stats
    const newCalculatedRating = { ...character.calculatedRating }
    Object.entries(statGains).forEach(([stat, gain]) => {
      if (stat in newCalculatedRating) {
        newCalculatedRating[stat as keyof typeof newCalculatedRating] = Math.min(
          99,
          (newCalculatedRating[stat as keyof typeof newCalculatedRating] as number) + gain
        )
      }
    })

    // Calculate new overall rating
    newCalculatedRating.overall = calculateOverallRating(newCalculatedRating)

    const updateData: CharacterUpdate = {
      calculated_rating: newCalculatedRating,
      experience: character.experience + experienceGain,
      total_workouts: character.totalWorkouts + 1,
      updated_at: new Date().toISOString()
    }

    // Check for level up
    const newLevel = calculateLevel(character.experience + experienceGain)
    if (newLevel > character.level) {
      updateData.level = newLevel
    }

    const { data, error } = await supabase
      .from('characters')
      .update(updateData)
      .eq('id', characterId)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to update character: ${error.message}`)
    }

    return transformCharacterRow(data)
  } catch (error) {
    console.error('Update character stats failed:', error)
    throw error
  }
}

// Transform database row to Character type
function transformCharacterRow(row: CharacterRow): Character {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    level: row.level,
    experience: row.experience,
    userRating: row.user_rating,
    calculatedRating: row.calculated_rating,
    targetRating: row.target_rating,
    archetype: {
      primary: row.archetype.primary,
      secondary: row.archetype.secondary,
      badge: row.archetype.badge,
      takeovers: row.archetype.takeovers,
      description: row.archetype.description
    },
    onboardingData: {
      age: row.onboarding_data.age,
      level: row.onboarding_data.level as 'beginner' | 'recreational' | 'competitive' | 'elite',
      trainingIntent: row.onboarding_data.training_intent as 'skill' | 'fitness' | 'competition' | 'fun',
      methods: row.onboarding_data.methods,
      playerComp: row.onboarding_data.player_comp,
      goals: row.onboarding_data.goals
    },
    totalWorkouts: row.total_workouts,
    totalMinutesTrained: row.total_minutes_trained,
    currentStreak: row.current_streak,
    longestStreak: row.longest_streak,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at)
  }
}

// Generate calculated stats based on onboarding data
function generateCalculatedStats(onboardingData: OnboardingData): any {
  // Base stats based on level
  const baseStats = {
    beginner: 45,
    recreational: 60,
    competitive: 75,
    elite: 85
  }

  const base = baseStats[onboardingData.level]

  // Add some variation based on age and goals
  const ageMultiplier = onboardingData.age < 25 ? 1.1 : onboardingData.age > 35 ? 0.95 : 1.0

  return {
    overall: Math.round(base * ageMultiplier),
    // Shooting stats
    closeShot: Math.round((base - 5) * ageMultiplier),
    midRange: Math.round((base - 3) * ageMultiplier),
    threePoint: Math.round((base - 8) * ageMultiplier),
    freeThrow: Math.round((base + 2) * ageMultiplier),
    shotIQ: Math.round((base - 2) * ageMultiplier),
    offDribble: Math.round((base - 10) * ageMultiplier),
    contested: Math.round((base - 12) * ageMultiplier),
    // Finishing stats
    layup: Math.round((base + 5) * ageMultiplier),
    dunk: Math.round((base - 15) * ageMultiplier),
    postControl: Math.round((base - 8) * ageMultiplier),
    driveFinishing: Math.round((base - 5) * ageMultiplier),
    // Playmaking stats
    passAccuracy: Math.round((base - 5) * ageMultiplier),
    ballHandle: Math.round((base - 8) * ageMultiplier),
    speedWithBall: Math.round((base - 10) * ageMultiplier),
    passingIQ: Math.round((base - 3) * ageMultiplier),
    passVision: Math.round((base - 5) * ageMultiplier),
    // Defense stats
    interiorDefense: Math.round((base - 10) * ageMultiplier),
    perimeterDefense: Math.round((base - 8) * ageMultiplier),
    steal: Math.round((base - 12) * ageMultiplier),
    block: Math.round((base - 15) * ageMultiplier),
    defensiveIQ: Math.round((base - 5) * ageMultiplier),
    lateralQuickness: Math.round((base - 8) * ageMultiplier),
    // Athleticism stats
    speed: Math.round((base - 5) * ageMultiplier * (onboardingData.age < 25 ? 1.2 : 0.9)),
    acceleration: Math.round((base - 3) * ageMultiplier * (onboardingData.age < 25 ? 1.15 : 0.95)),
    strength: Math.round((base - 2) * ageMultiplier),
    vertical: Math.round((base - 8) * ageMultiplier * (onboardingData.age < 25 ? 1.1 : 0.9)),
    stamina: Math.round((base + 3) * ageMultiplier),
    // Basketball IQ stats
    offensiveIQ: Math.round((base - 5) * ageMultiplier),
    basketballIQ: Math.round((base - 3) * ageMultiplier),
    clutch: Math.round((base - 10) * ageMultiplier)
  }
}

// Generate target stats based on goals
function generateTargetStats(onboardingData: OnboardingData, calculatedStats: any): any {
  const targetStats = { ...calculatedStats }

  // Increase targets based on goals
  onboardingData.goals.forEach(goal => {
    switch (goal) {
      case 'improve_shooting':
        targetStats.threePoint = Math.min(95, targetStats.threePoint + 15)
        targetStats.midRange = Math.min(95, targetStats.midRange + 12)
        targetStats.freeThrow = Math.min(95, targetStats.freeThrow + 10)
        break
      case 'get_stronger':
        targetStats.strength = Math.min(95, targetStats.strength + 20)
        targetStats.vertical = Math.min(95, targetStats.vertical + 15)
        break
      case 'play_better_defense':
        targetStats.perimeterDefense = Math.min(95, targetStats.perimeterDefense + 18)
        targetStats.defensiveIQ = Math.min(95, targetStats.defensiveIQ + 15)
        targetStats.steal = Math.min(95, targetStats.steal + 12)
        break
    }
  })

  // Recalculate overall
  targetStats.overall = calculateOverallRating(targetStats)

  return targetStats
}

// Calculate overall rating from individual stats
function calculateOverallRating(stats: any): number {
  const weights = {
    shooting: 0.25,
    finishing: 0.20,
    playmaking: 0.15,
    defense: 0.20,
    athleticism: 0.15,
    iq: 0.05
  }

  const shootingAvg = (stats.closeShot + stats.midRange + stats.threePoint + stats.freeThrow) / 4
  const finishingAvg = (stats.layup + stats.dunk + stats.postControl + stats.driveFinishing) / 4
  const playmakingAvg = (stats.passAccuracy + stats.ballHandle + stats.speedWithBall + stats.passingIQ + stats.passVision) / 5
  const defenseAvg = (stats.interiorDefense + stats.perimeterDefense + stats.steal + stats.block + stats.defensiveIQ + stats.lateralQuickness) / 6
  const athleticismAvg = (stats.speed + stats.acceleration + stats.strength + stats.vertical + stats.stamina) / 5
  const iqAvg = (stats.offensiveIQ + stats.basketballIQ + stats.clutch) / 3

  return Math.round(
    shootingAvg * weights.shooting +
    finishingAvg * weights.finishing +
    playmakingAvg * weights.playmaking +
    defenseAvg * weights.defense +
    athleticismAvg * weights.athleticism +
    iqAvg * weights.iq
  )
}

// Calculate level from experience
function calculateLevel(experience: number): number {
  return Math.floor(experience / 1000) + 1
}