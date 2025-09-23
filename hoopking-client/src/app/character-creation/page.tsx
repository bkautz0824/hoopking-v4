'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useCharacterCreation } from '../../hooks/useCharacterCreation'
import { LoadingSpinner } from '../../components/ui/loading-states'
import { supabase } from '@/lib/supabase/client'

export default function CharacterCreation() {
  const router = useRouter()
  const [userId, setUserId] = useState<string | null>(null)
  const [authLoading, setAuthLoading] = useState(true)

  // Check authentication status
  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth')
      } else {
        setUserId(user.id)
      }
      setAuthLoading(false)
    }
    checkUser()
  }, [router])

  const {
    formData,
    currentStep,
    totalSteps,
    isLoading,
    error,
    nextStep,
    previousStep,
    updateStep1,
    updateStep2,
    updateStep3,
    updateStep4,
    updateStep5,
    updateStep6,
    generateArchetype,
    createCharacterProfile,
    canProceed,
    clearError
  } = useCharacterCreation(userId || 'temp-id')

  const [createdCharacter, setCreatedCharacter] = useState(null)

  const handleNext = async () => {
    if (currentStep === 6) {
      // Auto-generate archetype after step 6
      await generateArchetype()
      nextStep()
    } else if (currentStep === 8) {
      // Save character to Supabase and redirect to dashboard
      try {
        // Prepare the stats data - extract from the StatsComparisonStep
        const defaultStats = {
          overall: 65,
          // Shooting
          closeShot: 70,
          midRange: 65,
          threePoint: 60,
          freeThrow: 75,
          shotIQ: 65,
          offDribble: 60,
          contested: 55,
          // Finishing
          layup: 70,
          dunk: 50,
          postControl: 60,
          driveFinishing: 65,
          // Playmaking
          passAccuracy: 70,
          ballHandle: 65,
          speedWithBall: 70,
          passingIQ: 60,
          passVision: 65,
          // Defense
          interiorDefense: 60,
          perimeterDefense: 65,
          steal: 60,
          block: 50,
          defensiveIQ: 65,
          lateralQuickness: 70,
          // Athleticism
          speed: 75,
          acceleration: 70,
          strength: 60,
          vertical: 65,
          stamina: 70,
          // Basketball IQ
          offensiveIQ: 65,
          basketballIQ: 70,
          clutch: 60
        }

        // Build training plan based on methods and timeframe
        const trainingPlan = {
          weekly_schedule: {
            0: { type: 'rest', duration: 0, intensity: 'low' }, // Sunday
            1: { type: formData.methods?.[0] || 'shooting', duration: 60, intensity: 'high' },
            2: { type: 'strength', duration: 45, intensity: 'medium' },
            3: { type: formData.methods?.[1] || 'ballhandling', duration: 60, intensity: 'high' },
            4: { type: 'plyometrics', duration: 45, intensity: 'medium' },
            5: { type: formData.methods?.[2] || 'shooting', duration: 75, intensity: 'high' },
            6: { type: 'recovery', duration: 30, intensity: 'low' }
          },
          focus_areas: formData.methods || ['shooting', 'ballhandling', 'conditioning'],
          intensity_level: formData.trainingIntent === 'competition' ? 'high' : 'medium',
          timeframe: '6_months'
        }

        if (userId) {
          console.log('Character Creation: Starting save process for user:', userId)
          console.log('Character Creation: Form data:', {
            name: formData.name,
            level: formData.level,
            archetype: formData.archetype
          })

          // Save to Supabase - add required fields based on constraints
          const characterToSave = {
            user_id: userId,
            name: formData.name || 'Player',
            user_rating: { overall: 65 }, // Minimal default to satisfy not-null constraint
            calculated_rating: { overall: 65 },
            target_rating: { overall: 75 },
            archetype: {
              primary: 'All-Around Player',
              secondary: 'Balanced',
              badge: 'Rising Star',
              takeovers: [],
              description: 'A well-rounded player ready to develop their skills'
            },
            onboarding_data: {
              age: formData.age || 25,
              level: formData.level || 'recreational',
              trainingIntent: formData.trainingIntent || 'skill',
              methods: formData.methods || [],
              playerComp: formData.playerComp || '',
              goals: formData.goals || []
            }
          }

          console.log('Character Creation: Saving character data:', characterToSave)

          const { data, error } = await supabase
            .from('characters')
            .insert(characterToSave)
            .select()
            .single()

          if (error) {
            console.error('Character Creation: Supabase save error:', error)
            console.error('Character Creation: Error details:', {
              code: error.code,
              message: error.message,
              details: error.details
            })
            // Still try to redirect even if save fails
            router.push('/dashboard')
          } else {
            console.log('Character Creation: Character saved successfully!')
            console.log('Character Creation: Saved character:', data)
            // Small delay to ensure the data is committed
            setTimeout(() => {
              console.log('Character Creation: Redirecting to dashboard')
              router.push('/dashboard')
            }, 100)
          }
        } else {
          console.error('Character Creation: No userId found, cannot save character')
        }
      } catch (error) {
        console.error('Error saving character:', error)
        // Try to redirect anyway
        router.push('/dashboard')
      }
    } else {
      nextStep()
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gaming-bg flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gaming-bg relative overflow-hidden">
      {/* Basketball Court Grid Background */}
      <div className="absolute inset-0 opacity-5">
        <div className="grid grid-cols-12 h-full">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="border-r border-court-line" />
          ))}
        </div>
        <div className="absolute inset-0 grid grid-rows-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="border-b border-court-line" />
          ))}
        </div>
      </div>

      {/* Gaming Header */}
      <header className="relative z-10 p-6">
        <nav className="flex justify-between items-center max-w-7xl mx-auto">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary-500 rounded border-2 border-court-line animate-pulse-medium" />
            <span className="text-white font-gaming text-xl tracking-wide">HOOPKING</span>
          </div>
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3 text-primary-500 text-sm font-bold tracking-wider">
              <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse-fast" />
              <span>CHARACTER CREATION</span>
            </div>
            <div className="text-white text-sm font-medium">Step {currentStep} of {totalSteps}</div>
          </div>
        </nav>
      </header>

      {/* Progress Interface */}
      <div className="relative z-10 px-6 pb-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gaming-card border border-gaming-border rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold text-white font-gaming tracking-wide">
                CREATE YOUR ATHLETIC IDENTITY
              </h1>
              <div className="flex items-center space-x-2">
                {Array.from({ length: totalSteps }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-3 h-3 rounded-full border-2 transition-all duration-300 ${
                      i < currentStep
                        ? 'bg-yellow-400 border-yellow-400'
                        : i === currentStep - 1
                        ? 'bg-primary-500 border-primary-500 animate-pulse-medium'
                        : 'border-gaming-border'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="w-full bg-gaming-border rounded-full h-3 border border-gaming-border">
              <motion.div
                className="bg-gradient-to-r from-primary-500 to-neon-green h-full rounded-full border border-primary-500/30"
                initial={{ width: 0 }}
                animate={{ width: `${(currentStep / totalSteps) * 100}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>

            {/* Error Display */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-3 bg-red-500/20 border border-red-500 rounded text-red-400 text-sm"
              >
                <div className="flex items-center justify-between">
                  <span>{error}</span>
                  <button
                    onClick={clearError}
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded p-1 ml-2 transition-all duration-200 active:scale-90 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Step Content */}
      <div className="relative z-10 flex-1 flex items-center justify-center p-8">
        <div className="max-w-6xl mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="bg-gaming-card border-2 border-gaming-border rounded-lg p-8 hover:border-primary-500/50 transition-all duration-300"
            >
              {isLoading && (
                <div className="absolute inset-0 bg-gaming-bg/80 flex items-center justify-center rounded-lg">
                  <div className="flex items-center space-x-3">
                    <LoadingSpinner size="md" />
                    <span className="text-white font-gaming">
                      {currentStep === 6 ? 'Generating Archetype...' :
                       currentStep === 8 ? 'Creating Character...' : 'Processing...'}
                    </span>
                  </div>
                </div>
              )}

              {currentStep === 1 && <AgeAndLevelStep formData={{name: formData.name, age: formData.age || 0, level: formData.level || ''}} onUpdate={updateStep1} />}
              {currentStep === 2 && <TrainingIntentStep formData={{trainingIntent: formData.trainingIntent}} onUpdate={updateStep2} />}
              {currentStep === 3 && <TrainingMethodsStep formData={{methods: formData.methods}} onUpdate={updateStep3} />}
              {currentStep === 4 && <PlayerComparisonStep formData={{playerComp: formData.playerComp}} onUpdate={updateStep4} />}
              {currentStep === 5 && <GoalsPrioritizationStep formData={{goals: formData.goals}} onUpdate={updateStep5} />}
              {currentStep === 6 && <StatsComparisonStep formData={formData} onUpdate={updateStep6} />}
              {currentStep === 7 && <ArchetypeRevealStep formData={{archetype: formData.archetype}} />}
              {currentStep === 8 && <CharacterCompleteStep character={createdCharacter} formData={formData} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Gaming Navigation */}
      <div className="relative z-10 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gaming-card border border-gaming-border rounded-lg p-6">
            <div className="flex justify-between items-center">
              <button
                onClick={previousStep}
                disabled={currentStep === 1}
                className="group flex items-center space-x-3 px-8 py-4 bg-gaming-bg border-2 border-gaming-border hover:border-primary-500 hover:bg-primary-500/10 hover:shadow-lg hover:shadow-primary-500/20 active:scale-95 disabled:border-gaming-border/50 disabled:text-gray-600 disabled:hover:bg-gaming-bg disabled:hover:border-gaming-border/50 disabled:hover:shadow-none disabled:active:scale-100 text-white font-gaming font-bold rounded-lg transition-all duration-300 cursor-pointer disabled:cursor-not-allowed"
              >
                <div className="w-2 h-2 bg-gray-500 rounded-full group-hover:bg-primary-500 group-disabled:bg-gray-600 transition-colors duration-300" />
                <span className="group-hover:text-primary-500 transition-colors duration-300">PREVIOUS</span>
              </button>

              <div className="flex items-center space-x-2 text-gray-400 text-sm">
                <span>SYSTEM STATUS:</span>
                <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse-medium" />
                <span className="text-yellow-400 font-bold">ONLINE</span>
              </div>

              <button
                onClick={handleNext}
                disabled={!canProceed()}
                className="group flex items-center space-x-3 px-8 py-4 bg-gradient-to-r from-primary-500 to-neon-green hover:from-primary-600 hover:to-neon-green/80 hover:shadow-xl hover:shadow-primary-500/30 active:scale-95 disabled:from-gaming-border disabled:to-gaming-border disabled:shadow-none disabled:active:scale-100 text-white font-gaming font-bold rounded-lg transition-all duration-300 transform hover:scale-105 border-2 border-primary-500/30 hover:border-primary-500 cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="group-hover:drop-shadow-lg transition-all duration-300">{currentStep === totalSteps ? 'COMPLETE CREATION' : 'CONTINUE'}</span>
                <div className="w-2 h-2 bg-white rounded-full group-hover:animate-pulse-fast group-hover:shadow-lg group-hover:shadow-white/50 transition-all duration-300" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Step 1: Age and Level
interface AgeAndLevelData {
  name: string;
  age: number;
  level: string;
}

function AgeAndLevelStep({ formData, onUpdate }: { formData: AgeAndLevelData; onUpdate: (data: AgeAndLevelData) => void }) {
  // Initialize selected age from existing data
  const getAgeRangeFromValue = (age?: number) => {
    if (!age) return null
    if (age < 18) return 'Under 18'
    if (age <= 25) return '18-25'
    if (age <= 35) return '26-35'
    return '35+'
  }

  const [localName, setLocalName] = useState(formData.name || '')
  const [selectedAge, setSelectedAge] = useState<string | null>(getAgeRangeFromValue(formData.age))
  const [selectedLevel, setSelectedLevel] = useState<string | null>(formData.level)

  const updateFormData = () => {
    if (localName && selectedAge && selectedLevel) {
      const ageValue = selectedAge === 'Under 18' ? 16 :
                      selectedAge === '18-25' ? 22 :
                      selectedAge === '26-35' ? 30 : 40
      onUpdate({ name: localName, age: ageValue, level: selectedLevel })
    }
  }

  const handleAgeSelect = (ageRange: string) => {
    setSelectedAge(ageRange)
    // Update form data immediately with new selection
    if (localName && selectedLevel) {
      const ageValue = ageRange === 'Under 18' ? 16 :
                      ageRange === '18-25' ? 22 :
                      ageRange === '26-35' ? 30 : 40
      onUpdate({ name: localName, age: ageValue, level: selectedLevel })
    }
  }

  const handleLevelSelect = (level: string) => {
    setSelectedLevel(level)
    // Update form data immediately with new selection
    if (localName && selectedAge) {
      const ageValue = selectedAge === 'Under 18' ? 16 :
                      selectedAge === '18-25' ? 22 :
                      selectedAge === '26-35' ? 30 : 40
      onUpdate({ name: localName, age: ageValue, level })
    }
  }

  const handleNameChange = (name: string) => {
    setLocalName(name)
    // Update form data immediately with new name
    if (selectedAge && selectedLevel) {
      const ageValue = selectedAge === 'Under 18' ? 16 :
                      selectedAge === '18-25' ? 22 :
                      selectedAge === '26-35' ? 30 : 40
      onUpdate({ name, age: ageValue, level: selectedLevel })
    }
  }

  // Validate if step is complete
  const isStepComplete = localName.trim() !== '' && selectedAge !== null && selectedLevel !== null
  return (
    <div className="space-y-8">
      {/* Gaming Header */}
      <div className="text-center border-b border-gaming-border pb-6">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse-medium" />
          <span className="text-primary-500 font-gaming text-sm font-bold tracking-wider">IDENTITY INITIALIZATION</span>
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse-medium" />
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-white font-gaming tracking-tight mb-4">
          WELCOME TO HOOPKING
        </h2>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Let&apos;s discover your unique <span className="text-primary-500 font-bold">athletic identity</span>
        </p>
      </div>

      <div className="space-y-8">
        {/* Name Input */}
        <div>
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-6 h-6 bg-primary-500 rounded border border-white/20 flex items-center justify-center text-xs font-bold">
              1
            </div>
            <h3 className="text-2xl font-bold text-white font-gaming">YOUR NAME</h3>
          </div>
          <input
            type="text"
            value={localName}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="Enter your basketball name..."
            className="w-full p-4 bg-gaming-bg border-2 border-gaming-border hover:border-primary-500 hover:bg-primary-500/5 hover:shadow-lg hover:shadow-primary-500/10 focus:border-primary-500 focus:bg-primary-500/10 focus:shadow-xl focus:shadow-primary-500/20 rounded-lg text-white font-gaming text-lg placeholder-gray-500 transition-all duration-300 focus:outline-none"
          />
        </div>

        {/* Age Selection */}
        <div>
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-6 h-6 bg-primary-500 rounded border border-white/20 flex items-center justify-center text-xs font-bold">
              2
            </div>
            <h3 className="text-2xl font-bold text-white font-gaming">AGE CATEGORY</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['Under 18', '18-25', '26-35', '35+'].map((age) => (
              <button
                key={age}
                onClick={() => handleAgeSelect(age)}
                className={`group p-6 bg-gaming-bg border-2 transition-all duration-300 hover:bg-primary-500/10 hover:shadow-lg hover:shadow-primary-500/20 hover:scale-102 active:scale-98 rounded-lg cursor-pointer ${
                  selectedAge === age
                    ? 'border-yellow-400 bg-yellow-400/15 shadow-lg shadow-yellow-400/40 ring-2 ring-yellow-400/60'
                    : 'border-gaming-border hover:border-primary-500'
                }`}
              >
                <div className={`font-gaming font-bold text-lg transition-all duration-300 ${
                  selectedAge === age
                    ? 'text-yellow-400 drop-shadow-lg'
                    : 'text-white group-hover:text-primary-500'
                }`}>
                  {age}
                </div>
                <div className="w-full bg-gaming-border rounded-full h-1 mt-3">
                  <div className={`h-1 bg-primary-500 rounded-full transition-all duration-300 ${
                    selectedAge === age
                      ? 'animate-pulse-medium'
                      : 'group-hover:animate-pulse-fast'
                  }`} style={{ width: selectedAge === age ? '100%' : '0%' }} />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Level Selection */}
        <div>
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-6 h-6 bg-primary-500 rounded border border-white/20 flex items-center justify-center text-xs font-bold">
              3
            </div>
            <h3 className="text-2xl font-bold text-white font-gaming">BASKETBALL EXPERIENCE</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { level: 'BEGINNER', desc: 'New to basketball or just starting', icon: '🏀', rating: 25 },
              { level: 'RECREATIONAL', desc: 'Play casually with friends', icon: '🎮', rating: 50 },
              { level: 'COMPETITIVE', desc: 'League or organized competition', icon: '🏆', rating: 75 },
              { level: 'ELITE', desc: 'High school, college, or professional', icon: '👑', rating: 95 }
            ].map((item) => (
              <button
                key={item.level}
                onClick={() => handleLevelSelect(item.level.toLowerCase())}
                className={`group p-6 bg-gaming-bg border-2 transition-all duration-300 hover:bg-primary-500/10 hover:shadow-lg hover:shadow-primary-500/20 hover:scale-102 active:scale-98 text-left rounded-lg cursor-pointer ${
                  selectedLevel === item.level.toLowerCase()
                    ? 'border-yellow-400 bg-yellow-400/15 shadow-lg shadow-yellow-400/40 ring-2 ring-yellow-400/60'
                    : 'border-gaming-border hover:border-primary-500'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">{item.icon}</div>
                    <div className={`text-xl font-bold font-gaming transition-all duration-300 ${
                      selectedLevel === item.level.toLowerCase()
                        ? 'text-yellow-400 drop-shadow-lg'
                        : 'text-white group-hover:text-primary-500'
                    }`}>
                      {item.level}
                    </div>
                  </div>
                  <div className={`font-bold text-sm transition-all duration-300 ${
                    selectedLevel === item.level.toLowerCase()
                      ? 'text-yellow-400 drop-shadow-lg'
                      : 'text-primary-500 group-hover:text-yellow-400'
                  }`}>{item.rating}</div>
                </div>
                <div className={`text-sm mb-3 transition-colors duration-300 ${
                  selectedLevel === item.level.toLowerCase()
                    ? 'text-gray-300'
                    : 'text-gray-400 group-hover:text-gray-300'
                }`}>{item.desc}</div>
                <div className="w-full bg-gaming-border rounded-full h-2">
                  <div
                    className={`h-2 bg-gradient-to-r from-primary-500 to-neon-green rounded-full transition-all duration-500 ${
                      selectedLevel === item.level.toLowerCase()
                        ? 'animate-pulse-slow shadow-lg shadow-primary-500/50'
                        : 'group-hover:animate-pulse-slow group-hover:shadow-lg group-hover:shadow-primary-500/30'
                    }`}
                    style={{ width: `${item.rating}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Gaming UI Element with Validation */}
        <div className="border-t border-gaming-border pt-6">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>CHARACTER CREATION MODULE</span>
            <div className="flex items-center space-x-3">
              <div className={`flex items-center space-x-2 ${isStepComplete ? 'text-yellow-400' : 'text-gray-500'}`}>
                <div className={`w-2 h-2 rounded-full ${isStepComplete ? 'bg-yellow-400' : 'bg-gray-500'}`} />
                <span className="text-xs font-bold">{isStepComplete ? 'COMPLETE' : 'IN PROGRESS'}</span>
              </div>
              <div className="flex space-x-1">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="w-1 h-1 bg-primary-500 rounded-full animate-pulse-slow" style={{ animationDelay: `${i * 200}ms` }} />
                ))}
              </div>
            </div>
          </div>
          {!isStepComplete && (
            <div className="mt-2 text-xs text-yellow-500">
              {!localName.trim() && "• Enter your name"}
              {!selectedAge && "• Select age range"}
              {!selectedLevel && "• Choose experience level"}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Step 2: Training Intent
interface TrainingIntentData {
  trainingIntent?: string;
}

function TrainingIntentStep({ formData, onUpdate }: { formData: TrainingIntentData; onUpdate: (trainingIntent: string) => void }) {
  const [selectedIntent, setSelectedIntent] = useState<string | null>(formData.trainingIntent || null)

  const handleIntentSelect = (intent: string) => {
    const intentKey = intent === 'SKILL DEVELOPMENT' ? 'skill' :
                     intent === 'FITNESS & CONDITIONING' ? 'fitness' :
                     intent === 'COMPETITION PREP' ? 'competition' : 'fun'
    setSelectedIntent(intentKey)
    onUpdate(intentKey)
  }

  // Validate if step is complete
  const isStepComplete = selectedIntent !== null
  return (
    <div className="space-y-8">
      {/* Gaming Header */}
      <div className="text-center border-b border-gaming-border pb-6">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <div className="w-3 h-3 bg-primary-500 rounded-full animate-pulse-medium" />
          <span className="text-primary-500 font-gaming text-sm font-bold tracking-wider">MOTIVATION ANALYSIS</span>
          <div className="w-3 h-3 bg-primary-500 rounded-full animate-pulse-medium" />
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-white font-gaming tracking-tight mb-4">
          WHAT DRIVES YOU?
        </h2>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Select your primary <span className="text-primary-500 font-bold">training motivation</span>
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          {
            intent: 'SKILL DEVELOPMENT',
            icon: '🎯',
            desc: 'Improve shooting, dribbling, and fundamentals',
            category: 'TECHNICAL',
            focus: ['Shooting Form', 'Ball Handling', 'Footwork', 'Game IQ']
          },
          {
            intent: 'FITNESS & CONDITIONING',
            icon: '💪',
            desc: 'Get in basketball shape and build endurance',
            category: 'PHYSICAL',
            focus: ['Cardiovascular', 'Strength', 'Agility', 'Recovery']
          },
          {
            intent: 'COMPETITION PREP',
            icon: '🏆',
            desc: 'Train for leagues, tournaments, or tryouts',
            category: 'COMPETITIVE',
            focus: ['Game Simulation', 'Mental Prep', 'Strategy', 'Performance']
          },
          {
            intent: 'PURE ENJOYMENT',
            icon: '😊',
            desc: 'Have fun and enjoy the game',
            category: 'RECREATIONAL',
            focus: ['Fun Drills', 'Social Play', 'Exploration', 'Creativity']
          }
        ].map((item) => (
          <button
            key={item.intent}
            onClick={() => handleIntentSelect(item.intent)}
            className={`group p-8 bg-gaming-bg border-2 transition-all duration-300 hover:bg-primary-500/10 hover:shadow-lg hover:shadow-primary-500/20 hover:scale-102 active:scale-98 text-center rounded-lg cursor-pointer ${
              selectedIntent === (item.intent === 'SKILL DEVELOPMENT' ? 'skill' :
                                 item.intent === 'FITNESS & CONDITIONING' ? 'fitness' :
                                 item.intent === 'COMPETITION PREP' ? 'competition' : 'fun')
                ? 'border-yellow-400 bg-yellow-400/15 shadow-lg shadow-yellow-400/40 ring-2 ring-yellow-400/60' : 'border-gaming-border hover:border-primary-500'
            }`}
          >
            {/* Icon and Category */}
            <div className="flex items-center justify-between mb-4">
              <div className={`text-5xl transition-all duration-300 ${
                selectedIntent === (item.intent === 'SKILL DEVELOPMENT' ? 'skill' :
                                   item.intent === 'FITNESS & CONDITIONING' ? 'fitness' :
                                   item.intent === 'COMPETITION PREP' ? 'competition' : 'fun')
                  ? 'drop-shadow-lg scale-110'
                  : 'group-hover:scale-110'
              }`}>{item.icon}</div>
              <div className={`text-xs font-bold border px-2 py-1 rounded transition-all duration-300 ${
                selectedIntent === (item.intent === 'SKILL DEVELOPMENT' ? 'skill' :
                                   item.intent === 'FITNESS & CONDITIONING' ? 'fitness' :
                                   item.intent === 'COMPETITION PREP' ? 'competition' : 'fun')
                  ? 'text-yellow-400 border-yellow-400 bg-yellow-400/20 shadow-lg shadow-neon-green/30'
                  : 'text-primary-500 border-primary-500 group-hover:text-yellow-400 group-hover:border-yellow-400'
              }`}>
                {item.category}
              </div>
            </div>

            {/* Title */}
            <div className={`text-2xl font-bold font-gaming mb-3 transition-all duration-300 ${
              selectedIntent === (item.intent === 'SKILL DEVELOPMENT' ? 'skill' :
                                 item.intent === 'FITNESS & CONDITIONING' ? 'fitness' :
                                 item.intent === 'COMPETITION PREP' ? 'competition' : 'fun')
                ? 'text-yellow-400 drop-shadow-lg'
                : 'text-white group-hover:text-primary-500'
            }`}>
              {item.intent}
            </div>

            {/* Description */}
            <div className={`text-sm mb-4 transition-colors duration-300 ${
              selectedIntent === (item.intent === 'SKILL DEVELOPMENT' ? 'skill' :
                                 item.intent === 'FITNESS & CONDITIONING' ? 'fitness' :
                                 item.intent === 'COMPETITION PREP' ? 'competition' : 'fun')
                ? 'text-gray-300'
                : 'text-gray-400 group-hover:text-gray-300'
            }`}>{item.desc}</div>

            {/* Focus Areas */}
            <div className="space-y-2">
              <div className="text-xs text-gray-500 font-bold">FOCUS AREAS:</div>
              <div className="flex flex-wrap gap-2 justify-center">
                {item.focus.map((focus, index) => (
                  <div
                    key={index}
                    className={`text-xs px-2 py-1 rounded transition-all duration-300 ${
                      selectedIntent === (item.intent === 'SKILL DEVELOPMENT' ? 'skill' :
                                         item.intent === 'FITNESS & CONDITIONING' ? 'fitness' :
                                         item.intent === 'COMPETITION PREP' ? 'competition' : 'fun')
                        ? 'bg-yellow-400/20 text-yellow-400 border border-yellow-400/50 shadow-md'
                        : 'bg-gaming-border text-gray-300 group-hover:bg-primary-500/20 group-hover:text-primary-500'
                    }`}
                  >
                    {focus}
                  </div>
                ))}
              </div>
            </div>

            {/* Gaming Progress Bar */}
            <div className="mt-6">
              <div className="w-full bg-gaming-border rounded-full h-2">
                <div className={`h-2 bg-primary-500 rounded-full transition-all duration-500 ${
                  selectedIntent === (item.intent === 'SKILL DEVELOPMENT' ? 'skill' :
                                     item.intent === 'FITNESS & CONDITIONING' ? 'fitness' :
                                     item.intent === 'COMPETITION PREP' ? 'competition' : 'fun')
                    ? 'animate-pulse-medium shadow-lg shadow-primary-500/50'
                    : 'group-hover:animate-pulse-medium'
                }`} style={{ width: selectedIntent === (item.intent === 'SKILL DEVELOPMENT' ? 'skill' :
                                                        item.intent === 'FITNESS & CONDITIONING' ? 'fitness' :
                                                        item.intent === 'COMPETITION PREP' ? 'competition' : 'fun') ? '100%' : '0%' }} />
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Gaming UI Element with Validation */}
      <div className="border-t border-gaming-border pt-6">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>MOTIVATION MATRIX ACTIVE</span>
          <div className="flex items-center space-x-3">
            <div className={`flex items-center space-x-2 ${isStepComplete ? 'text-yellow-400' : 'text-gray-500'}`}>
              <div className={`w-2 h-2 rounded-full ${isStepComplete ? 'bg-yellow-400' : 'bg-gray-500'}`} />
              <span className="text-xs font-bold">{isStepComplete ? 'COMPLETE' : 'SELECT MOTIVATION'}</span>
            </div>
            <div className="flex space-x-1">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="w-1 h-1 bg-primary-500 rounded-full animate-pulse-slow" style={{ animationDelay: `${i * 150}ms` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Step 3: Training Methods
interface TrainingMethodsData {
  methods?: string[];
}

function TrainingMethodsStep({ formData, onUpdate }: { formData: TrainingMethodsData; onUpdate: (methods: string[]) => void }) {
  const [selectedMethods, setSelectedMethods] = useState<string[]>(formData.methods || [])

  const handleMethodToggle = (method: string) => {
    const methodKey = method.toLowerCase().replace(/ /g, '_')
    const newMethods = selectedMethods.includes(methodKey)
      ? selectedMethods.filter(m => m !== methodKey)
      : [...selectedMethods, methodKey]

    setSelectedMethods(newMethods)
    onUpdate(newMethods)
  }

  // Validate if step is complete (at least one method selected)
  const isStepComplete = selectedMethods.length > 0
  return (
    <div className="space-y-8">
      {/* Gaming Header */}
      <div className="text-center border-b border-gaming-border pb-6">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <div className="w-3 h-3 bg-neon-blue rounded-full animate-pulse-medium" />
          <span className="text-primary-500 font-gaming text-sm font-bold tracking-wider">METHODOLOGY SELECTION</span>
          <div className="w-3 h-3 bg-neon-blue rounded-full animate-pulse-medium" />
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-white font-gaming tracking-tight mb-4">
          TRAINING METHODS
        </h2>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Choose your preferred <span className="text-primary-500 font-bold">training approach</span>
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          {
            method: 'GOATA MOVEMENT',
            icon: '🧬',
            desc: 'Biomechanically optimized movement patterns based on primal movement',
            level: 'ADVANCED',
            details: 'Focus on natural human movement patterns that eliminate compensation and maximize efficiency. Used by elite athletes worldwide.',
            benefits: ['Injury Prevention', 'Movement Efficiency', 'Athletic Flow', 'Joint Health']
          },
          {
            method: 'SOVIET TRAINING',
            icon: '⚡',
            desc: 'High-intensity systematic progression methodology',
            level: 'ELITE',
            details: 'Time-tested training system that produced Olympic champions. Emphasizes progressive overload and periodization.',
            benefits: ['Strength Focus', 'Mental Toughness', 'Peak Performance', 'Systematic Progress']
          },
          {
            method: 'PLYOMETRICS',
            icon: '🚀',
            desc: 'Explosive power and reactive strength training',
            level: 'INTERMEDIATE',
            details: 'Jump training and explosive movements that develop fast-twitch muscle fibers for basketball-specific power.',
            benefits: ['Vertical Jump', 'First Step Speed', 'Explosive Power', 'Court Agility']
          },
          {
            method: 'SKILL-SPECIFIC',
            icon: '🎯',
            desc: 'Basketball fundamentals and technique refinement',
            level: 'ALL LEVELS',
            details: 'Pure basketball skill development focusing on shooting mechanics, ball handling, and game-specific movements.',
            benefits: ['Shooting Accuracy', 'Ball Control', 'Game Application', 'Muscle Memory']
          },
          {
            method: 'ATHLETIC TRAINING',
            icon: '🏃',
            desc: 'Comprehensive strength and conditioning approach',
            level: 'BEGINNER',
            details: 'Well-rounded athletic development combining strength, speed, agility, and endurance training.',
            benefits: ['Overall Fitness', 'Injury Prevention', 'Athleticism', 'Durability']
          },
          {
            method: 'MINDSET TRAINING',
            icon: '🧠',
            desc: 'Mental performance and basketball IQ development',
            level: 'ALL LEVELS',
            details: 'Focus on mental toughness, game awareness, decision-making, and competitive psychology.',
            benefits: ['Mental Toughness', 'Game IQ', 'Focus', 'Confidence']
          }
        ].map((item) => {
          const methodKey = item.method.toLowerCase().replace(/ /g, '_')
          const isSelected = selectedMethods.includes(methodKey)

          return (
            <button
              key={item.method}
              onClick={() => handleMethodToggle(item.method)}
              className={`group p-6 bg-gaming-bg border-2 transition-all duration-300 hover:bg-primary-500/10 hover:shadow-lg hover:shadow-primary-500/20 hover:scale-102 active:scale-98 text-left rounded-lg cursor-pointer ${
                isSelected
                  ? 'border-yellow-400 bg-yellow-400/15 shadow-lg shadow-yellow-400/40 ring-2 ring-yellow-400/60'
                  : 'border-gaming-border hover:border-primary-500'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`text-4xl transition-all duration-300 ${
                  isSelected
                    ? 'drop-shadow-lg scale-110'
                    : 'group-hover:scale-110'
                }`}>{item.icon}</div>
                <div className={`text-xs font-bold border px-2 py-1 rounded transition-all duration-300 ${
                  isSelected
                    ? 'text-yellow-400 border-yellow-400 bg-yellow-400/20 shadow-lg shadow-neon-green/30'
                    : 'text-yellow-400 border-yellow-400 group-hover:bg-yellow-400/20'
                }`}>
                  {item.level}
                </div>
              </div>
              <div className={`text-xl font-bold font-gaming mb-2 transition-all duration-300 ${
                isSelected
                  ? 'text-primary-500 drop-shadow-lg'
                  : 'text-white group-hover:text-primary-500'
              }`}>
                {item.method}
              </div>
              <div className={`text-sm mb-3 transition-colors duration-300 ${
                isSelected
                  ? 'text-gray-300'
                  : 'text-gray-400 group-hover:text-gray-300'
              }`}>{item.desc}</div>
              <div className={`text-xs mb-4 transition-colors duration-300 ${
                isSelected
                  ? 'text-gray-400'
                  : 'text-gray-500 group-hover:text-gray-400'
              }`}>{item.details}</div>
              <div className="space-y-2">
                <div className="text-xs text-gray-500 font-bold">KEY BENEFITS:</div>
                <div className="flex flex-wrap gap-2">
                  {item.benefits.map((benefit, index) => (
                    <div
                      key={index}
                      className={`text-xs px-2 py-1 rounded transition-all duration-300 ${
                        isSelected
                          ? 'bg-primary-500/30 text-primary-500 shadow-md'
                          : 'bg-gaming-border text-gray-300 group-hover:bg-primary-500/20 group-hover:text-primary-500'
                      }`}
                    >
                      {benefit}
                    </div>
                  ))}
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Plan Construction Visualization */}
      {selectedMethods.length > 0 && (
        <div className="space-y-6">
          <div className="text-center border-b border-gaming-border pb-4">
            <div className="flex items-center justify-center space-x-3 mb-2">
              <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse-fast" />
              <span className="text-yellow-400 font-gaming text-sm font-bold tracking-wider">PLAN CONSTRUCTION</span>
              <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse-fast" />
            </div>
            <h3 className="text-2xl font-bold text-white font-gaming">YOUR TRAINING BLUEPRINT</h3>
          </div>

          <div className="bg-gaming-card border border-yellow-400/30 rounded-lg p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-4">
                <div className="text-yellow-400 font-gaming font-bold text-sm">WEEKLY STRUCTURE</div>
                <div className="space-y-2">
                  {selectedMethods.slice(0, 3).map((method, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-primary-500 rounded-full" />
                      <span className="text-gray-300 text-sm capitalize">
                        {method.replace(/_/g, ' ')} - {2 + index} days/week
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="text-yellow-400 font-gaming font-bold text-sm">PROGRESSION PHASES</div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span className="text-gray-300 text-sm">Foundation (Weeks 1-4)</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                    <span className="text-gray-300 text-sm">Development (Weeks 5-8)</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                    <span className="text-gray-300 text-sm">Peak (Weeks 9-12)</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="text-yellow-400 font-gaming font-bold text-sm">EXPECTED IMPROVEMENTS</div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300 text-sm">Strength</span>
                    <div className="w-16 bg-gaming-border rounded-full h-2">
                      <div className="h-2 bg-green-500 rounded-full" style={{ width: `${Math.min(selectedMethods.length * 20, 80)}%` }} />
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300 text-sm">Skills</span>
                    <div className="w-16 bg-gaming-border rounded-full h-2">
                      <div className="h-2 bg-blue-500 rounded-full" style={{ width: `${Math.min(selectedMethods.length * 15, 75)}%` }} />
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300 text-sm">Speed</span>
                    <div className="w-16 bg-gaming-border rounded-full h-2">
                      <div className="h-2 bg-purple-500 rounded-full" style={{ width: `${Math.min(selectedMethods.length * 18, 85)}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 text-center">
              <div className="text-xs text-gray-500 mb-2">PLAN COMPLETENESS</div>
              <div className="w-full bg-gaming-border rounded-full h-3">
                <div
                  className="h-3 bg-gradient-to-r from-primary-500 to-yellow-400 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(selectedMethods.length * 16.67, 100)}%` }}
                />
              </div>
              <div className="text-xs text-gray-400 mt-2">
                {selectedMethods.length} of 6 methods selected
                {selectedMethods.length >= 3 && <span className="text-green-500 ml-2">✓ Comprehensive Plan</span>}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="border-t border-gaming-border pt-6">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>TRAINING METHODOLOGY ENGINE</span>
          <div className="flex items-center space-x-3">
            <div className={`flex items-center space-x-2 ${isStepComplete ? 'text-yellow-400' : 'text-gray-500'}`}>
              <div className={`w-2 h-2 rounded-full ${isStepComplete ? 'bg-yellow-400' : 'bg-gray-500'}`} />
              <span className="text-xs font-bold">
                {isStepComplete ? `${selectedMethods.length} SELECTED` : 'SELECT METHODS'}
              </span>
            </div>
            <div className="flex space-x-1">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="w-1 h-1 bg-neon-blue rounded-full animate-pulse-slow" style={{ animationDelay: `${i * 100}ms` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

interface PlayerComparisonData {
  playerComp?: string;
}

function PlayerComparisonStep({ formData, onUpdate }: { formData: PlayerComparisonData; onUpdate: (playerComp: string) => void }) {
  const [selectedPlayer, setSelectedPlayer] = useState<string | null>(formData.playerComp || null)

  const handlePlayerSelect = (player: string) => {
    setSelectedPlayer(player)
    onUpdate(player)
  }

  // Validate if step is complete
  const isStepComplete = selectedPlayer !== null
  return (
    <div className="space-y-8">
      {/* Gaming Header */}
      <div className="text-center border-b border-gaming-border pb-6">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <div className="w-3 h-3 bg-neon-purple rounded-full animate-pulse-medium" />
          <span className="text-primary-500 font-gaming text-sm font-bold tracking-wider">LEGEND ANALYSIS</span>
          <div className="w-3 h-3 bg-neon-purple rounded-full animate-pulse-medium" />
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-white font-gaming tracking-tight mb-4">
          WHO DO YOU PLAY LIKE?
        </h2>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Select NBA legends that inspire your <span className="text-primary-500 font-bold">playing style</span>
        </p>
      </div>

      {/* Position-Based Player Selection */}
      <div className="space-y-8">
        {/* Point Guards */}
        <div>
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-8 h-8 bg-primary-500 rounded border border-white/20 flex items-center justify-center text-sm font-bold">1</div>
            <h3 className="text-2xl font-bold text-white font-gaming">POINT GUARDS</h3>
            <div className="text-primary-500 text-sm font-bold">Speed • Vision • Leadership</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                player: 'STEPHEN CURRY',
                archetypes: ['Elite Shooter', 'Off-Ball Mover', 'Speed Demon'],
                rating: 95,
                imageUrl: 'http://googleusercontent.com/image_collection/image_retrieval/7599236244433657523',
                strengths: ['3-Point Range', 'Quick Release', 'Conditioning', 'Ball Skills'],
                primaryStyle: 'Shooting/Skill/Speed/Endurance'
              },
              {
                player: 'JA MORANT',
                archetypes: ['Athletic Finisher', 'Rim Attacker', 'Floater Master'],
                rating: 91,
                imageUrl: 'http://googleusercontent.com/image_collection/image_retrieval/7599236244433657524',
                strengths: ['Athleticism', 'Finishing', 'First Step', 'Floaters'],
                primaryStyle: 'Athleticism/Finishing/Speed'
              },
              {
                player: 'JALEN BRUNSON',
                archetypes: ['Craftsman', 'Midrange Specialist', 'Pivot Master'],
                rating: 88,
                imageUrl: 'http://googleusercontent.com/image_collection/image_retrieval/7599236244433657525',
                strengths: ['Footwork', 'Midrange', 'Strength', 'Ball Handling'],
                primaryStyle: 'Strength/Footwork/Midrange'
              }
            ].map((item) => (
              <div key={item.player} className="relative">
                <button
                  onClick={() => handlePlayerSelect(item.player)}
                  className={`group w-full h-56 p-4 bg-gaming-bg border-2 transition-all duration-300 hover:bg-primary-500/10 hover:shadow-lg hover:shadow-primary-500/20 hover:scale-105 active:scale-95 text-left rounded-lg cursor-pointer flex flex-col justify-between ${
                    selectedPlayer === item.player
                      ? 'border-yellow-400 bg-yellow-400/15 shadow-lg shadow-yellow-400/40 ring-2 ring-yellow-400/60'
                      : 'border-gaming-border hover:border-primary-500'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`text-2xl transition-all duration-300 ${
                      selectedPlayer === item.player ? 'drop-shadow-lg scale-125' : 'group-hover:scale-110'
                    }`}>
                      <div className={`w-12 h-12 rounded-full overflow-hidden border-2 transition-all duration-300 ${
                        selectedPlayer === item.player
                          ? 'border-yellow-400 bg-yellow-400/20 drop-shadow-lg scale-125'
                          : 'border-gray-500 bg-gaming-bg group-hover:scale-110 group-hover:border-primary-500 group-hover:bg-primary-500/10'
                      }`}>
                        <div className={`w-full h-full flex items-center justify-center text-sm font-bold transition-colors duration-300 ${
                          selectedPlayer === item.player ? 'text-yellow-400' : 'text-gray-400 group-hover:text-primary-500'
                        }`}>
                          {item.player.split(' ').map(name => name.charAt(0)).join('')}
                        </div>
                      </div>
                    </div>
                    <div className={`text-xs font-bold px-2 py-1 rounded transition-all duration-300 ${
                      selectedPlayer === item.player
                        ? 'text-black bg-yellow-400 border border-yellow-400 shadow-md'
                        : 'text-primary-500 border border-primary-500'
                    }`}>OVR {item.rating}</div>
                  </div>
                  <div className={`text-lg font-bold font-gaming mb-2 transition-all duration-300 ${
                    selectedPlayer === item.player ? 'text-yellow-400 drop-shadow-lg' : 'text-white group-hover:text-primary-500'
                  }`}>{item.player}</div>
                  <div className={`text-xs mb-3 transition-colors duration-300 ${
                    selectedPlayer === item.player ? 'text-gray-300' : 'text-gray-400 group-hover:text-gray-300'
                  }`}>{item.primaryStyle}</div>
                  <div className="space-y-2">
                    <div className="text-xs text-gray-500 font-bold">ARCHETYPES:</div>
                    <div className="flex flex-wrap gap-1">
                      {item.archetypes.map((archetype, i) => (
                        <div key={i} className={`text-xs px-2 py-1 rounded transition-all duration-300 ${
                          selectedPlayer === item.player
                            ? 'bg-yellow-400/20 text-yellow-400 border border-yellow-400/50'
                            : 'bg-gaming-border text-gray-300 group-hover:bg-primary-500/20 group-hover:text-primary-500'
                        }`}>{archetype}</div>
                      ))}
                    </div>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Shooting Guards */}
        <div>
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-8 h-8 bg-primary-500 rounded border border-white/20 flex items-center justify-center text-sm font-bold">2</div>
            <h3 className="text-2xl font-bold text-white font-gaming">SHOOTING GUARDS</h3>
            <div className="text-primary-500 text-sm font-bold">Scoring • Defense • Versatility</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                player: 'ANTHONY EDWARDS',
                archetypes: ['Athletic Scorer', 'Perimeter Defender', 'Three-Point Threat'],
                rating: 89,
                imageUrl: 'http://googleusercontent.com/image_collection/image_retrieval/7599236244433657526',
                strengths: ['Athleticism', '3-Point Shooting', 'Defense', 'Explosiveness'],
                primaryStyle: 'Athleticism/3PT/Defense'
              },
              {
                player: 'SGA',
                archetypes: ['Midrange Maestro', 'Iso Specialist', 'Body Control'],
                rating: 92,
                imageUrl: 'http://googleusercontent.com/image_collection/image_retrieval/7599236244433657527',
                strengths: ['Midrange', 'Isolation', 'Floaters', 'Control'],
                primaryStyle: 'Midrange/ISO/Body Control'
              },
              {
                player: 'DEVIN BOOKER',
                archetypes: ['Pure Scorer', 'Footwork Specialist', 'Touch Shooter'],
                rating: 91,
                imageUrl: 'http://googleusercontent.com/image_collection/image_retrieval/7599236244433657528',
                strengths: ['Shooting Touch', 'Kobe Moves', 'Footwork', 'Strength'],
                primaryStyle: 'Shooting/Skill/Footwork'
              }
            ].map((item) => (
              <div key={item.player} className="relative">
                <button
                  onClick={() => handlePlayerSelect(item.player)}
                  className={`group w-full h-56 p-4 bg-gaming-bg border-2 transition-all duration-300 hover:bg-primary-500/10 hover:shadow-lg hover:shadow-primary-500/20 hover:scale-105 active:scale-95 text-left rounded-lg cursor-pointer flex flex-col justify-between ${
                    selectedPlayer === item.player
                      ? 'border-yellow-400 bg-yellow-400/15 shadow-lg shadow-yellow-400/40 ring-2 ring-yellow-400/60'
                      : 'border-gaming-border hover:border-primary-500'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`text-2xl transition-all duration-300 ${
                      selectedPlayer === item.player ? 'drop-shadow-lg scale-125' : 'group-hover:scale-110'
                    }`}>
                      <div className={`w-12 h-12 rounded-full overflow-hidden border-2 transition-all duration-300 ${
                        selectedPlayer === item.player
                          ? 'border-yellow-400 bg-yellow-400/20 drop-shadow-lg scale-125'
                          : 'border-gray-500 bg-gaming-bg group-hover:scale-110 group-hover:border-primary-500 group-hover:bg-primary-500/10'
                      }`}>
                        <div className={`w-full h-full flex items-center justify-center text-sm font-bold transition-colors duration-300 ${
                          selectedPlayer === item.player ? 'text-yellow-400' : 'text-gray-400 group-hover:text-primary-500'
                        }`}>
                          {item.player.split(' ').map(name => name.charAt(0)).join('')}
                        </div>
                      </div>
                    </div>
                    <div className={`text-xs font-bold px-2 py-1 rounded transition-all duration-300 ${
                      selectedPlayer === item.player
                        ? 'text-black bg-yellow-400 border border-yellow-400 shadow-md'
                        : 'text-primary-500 border border-primary-500'
                    }`}>OVR {item.rating}</div>
                  </div>
                  <div className={`text-lg font-bold font-gaming mb-2 transition-all duration-300 ${
                    selectedPlayer === item.player ? 'text-yellow-400 drop-shadow-lg' : 'text-white group-hover:text-primary-500'
                  }`}>{item.player}</div>
                  <div className={`text-xs mb-3 transition-colors duration-300 ${
                    selectedPlayer === item.player ? 'text-gray-300' : 'text-gray-400 group-hover:text-gray-300'
                  }`}>{item.primaryStyle}</div>
                  <div className="space-y-2">
                    <div className="text-xs text-gray-500 font-bold">ARCHETYPES:</div>
                    <div className="flex flex-wrap gap-1">
                      {item.archetypes.map((archetype, i) => (
                        <div key={i} className={`text-xs px-2 py-1 rounded transition-all duration-300 ${
                          selectedPlayer === item.player
                            ? 'bg-yellow-400/20 text-yellow-400 border border-yellow-400/50'
                            : 'bg-gaming-border text-gray-300 group-hover:bg-primary-500/20 group-hover:text-primary-500'
                        }`}>{archetype}</div>
                      ))}
                    </div>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Small Forwards */}
        <div>
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-8 h-8 bg-primary-500 rounded border border-white/20 flex items-center justify-center text-sm font-bold">3</div>
            <h3 className="text-2xl font-bold text-white font-gaming">SMALL FORWARDS</h3>
            <div className="text-primary-500 text-sm font-bold">Versatility • Size • IQ</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                player: 'JAYSON TATUM',
                archetypes: ['Two-Way Wing', 'Complete Player', 'Elite Defender'],
                rating: 93,
                imageUrl: 'http://googleusercontent.com/image_collection/image_retrieval/7599236244433657529',
                strengths: ['All-Around', 'Defense', 'Shooting', 'Versatility'],
                primaryStyle: 'Complete/Defense/Versatile'
              },
              {
                player: 'LUKA DONČIĆ',
                archetypes: ['Skill Virtuoso', 'Step-Back King', 'Post Playmaker'],
                rating: 94,
                imageUrl: 'http://googleusercontent.com/image_collection/image_retrieval/7599236244433657530',
                strengths: ['Pure Skill', 'Size', 'Post Work', 'Step-Backs'],
                primaryStyle: 'Skill/Size/Post/Step-Back'
              },
              {
                player: 'LEBRON JAMES',
                archetypes: ['Athletic Force', 'Court General', 'Help Defender'],
                rating: 95,
                imageUrl: 'http://googleusercontent.com/image_collection/image_retrieval/7599236244433657531',
                strengths: ['Athleticism', 'Size', 'IQ', 'Passing'],
                primaryStyle: 'Athleticism/Size/IQ/Passing'
              }
            ].map((item) => (
              <div key={item.player} className="relative">
                <button
                  onClick={() => handlePlayerSelect(item.player)}
                  className={`group w-full h-56 p-4 bg-gaming-bg border-2 transition-all duration-300 hover:bg-primary-500/10 hover:shadow-lg hover:shadow-primary-500/20 hover:scale-105 active:scale-95 text-left rounded-lg cursor-pointer flex flex-col justify-between ${
                    selectedPlayer === item.player
                      ? 'border-yellow-400 bg-yellow-400/15 shadow-lg shadow-yellow-400/40 ring-2 ring-yellow-400/60'
                      : 'border-gaming-border hover:border-primary-500'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`text-2xl transition-all duration-300 ${
                      selectedPlayer === item.player ? 'drop-shadow-lg scale-125' : 'group-hover:scale-110'
                    }`}>
                      <div className={`w-12 h-12 rounded-full overflow-hidden border-2 transition-all duration-300 ${
                        selectedPlayer === item.player
                          ? 'border-yellow-400 bg-yellow-400/20 drop-shadow-lg scale-125'
                          : 'border-gray-500 bg-gaming-bg group-hover:scale-110 group-hover:border-primary-500 group-hover:bg-primary-500/10'
                      }`}>
                        <div className={`w-full h-full flex items-center justify-center text-sm font-bold transition-colors duration-300 ${
                          selectedPlayer === item.player ? 'text-yellow-400' : 'text-gray-400 group-hover:text-primary-500'
                        }`}>
                          {item.player.split(' ').map(name => name.charAt(0)).join('')}
                        </div>
                      </div>
                    </div>
                    <div className={`text-xs font-bold px-2 py-1 rounded transition-all duration-300 ${
                      selectedPlayer === item.player
                        ? 'text-black bg-yellow-400 border border-yellow-400 shadow-md'
                        : 'text-primary-500 border border-primary-500'
                    }`}>OVR {item.rating}</div>
                  </div>
                  <div className={`text-lg font-bold font-gaming mb-2 transition-all duration-300 ${
                    selectedPlayer === item.player ? 'text-yellow-400 drop-shadow-lg' : 'text-white group-hover:text-primary-500'
                  }`}>{item.player}</div>
                  <div className={`text-xs mb-3 transition-colors duration-300 ${
                    selectedPlayer === item.player ? 'text-gray-300' : 'text-gray-400 group-hover:text-gray-300'
                  }`}>{item.primaryStyle}</div>
                  <div className="space-y-2">
                    <div className="text-xs text-gray-500 font-bold">ARCHETYPES:</div>
                    <div className="flex flex-wrap gap-1">
                      {item.archetypes.map((archetype, i) => (
                        <div key={i} className={`text-xs px-2 py-1 rounded transition-all duration-300 ${
                          selectedPlayer === item.player
                            ? 'bg-yellow-400/20 text-yellow-400 border border-yellow-400/50'
                            : 'bg-gaming-border text-gray-300 group-hover:bg-primary-500/20 group-hover:text-primary-500'
                        }`}>{archetype}</div>
                      ))}
                    </div>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Power Forwards */}
        <div>
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-8 h-8 bg-primary-500 rounded border border-white/20 flex items-center justify-center text-sm font-bold">4</div>
            <h3 className="text-2xl font-bold text-white font-gaming">POWER FORWARDS</h3>
            <div className="text-primary-500 text-sm font-bold">Power • Finesse • Paint Presence</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                player: 'GIANNIS',
                archetypes: ['Rim Pressure', 'Euro Step Master', 'Speed/Strength'],
                rating: 96,
                imageUrl: 'http://googleusercontent.com/image_collection/image_retrieval/7599236244433657532',
                strengths: ['Rim Attacks', 'Footwork', 'Speed', 'Euro Steps'],
                primaryStyle: 'Rim Pressure/Footwork/Speed'
              },
              {
                player: 'ANTHONY DAVIS',
                archetypes: ['Defensive Anchor', 'Catch & Shoot', 'Roll Man'],
                rating: 92,
                imageUrl: 'http://googleusercontent.com/image_collection/image_retrieval/7599236244433657533',
                strengths: ['Defense', 'Shooting', 'Rolling', 'PnR'],
                primaryStyle: 'Defense/Shooting/Rolling'
              },
              {
                player: 'PAOLO BANCHERO',
                archetypes: ['Iso Scorer', 'Midrange Shooter', 'Physical Defender'],
                rating: 87,
                imageUrl: 'http://googleusercontent.com/image_collection/image_retrieval/7599236244433657534',
                strengths: ['Isolation', 'Midrange', 'Size', 'Defense'],
                primaryStyle: 'ISO/Midrange/Size/Defense'
              }
            ].map((item) => (
              <div key={item.player} className="relative">
                <button
                  onClick={() => handlePlayerSelect(item.player)}
                  className={`group w-full h-56 p-4 bg-gaming-bg border-2 transition-all duration-300 hover:bg-primary-500/10 hover:shadow-lg hover:shadow-primary-500/20 hover:scale-105 active:scale-95 text-left rounded-lg cursor-pointer flex flex-col justify-between ${
                    selectedPlayer === item.player
                      ? 'border-yellow-400 bg-yellow-400/15 shadow-lg shadow-yellow-400/40 ring-2 ring-yellow-400/60'
                      : 'border-gaming-border hover:border-primary-500'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`text-2xl transition-all duration-300 ${
                      selectedPlayer === item.player ? 'drop-shadow-lg scale-125' : 'group-hover:scale-110'
                    }`}>
                      <div className={`w-12 h-12 rounded-full overflow-hidden border-2 transition-all duration-300 ${
                        selectedPlayer === item.player
                          ? 'border-yellow-400 bg-yellow-400/20 drop-shadow-lg scale-125'
                          : 'border-gray-500 bg-gaming-bg group-hover:scale-110 group-hover:border-primary-500 group-hover:bg-primary-500/10'
                      }`}>
                        <div className={`w-full h-full flex items-center justify-center text-sm font-bold transition-colors duration-300 ${
                          selectedPlayer === item.player ? 'text-yellow-400' : 'text-gray-400 group-hover:text-primary-500'
                        }`}>
                          {item.player.split(' ').map(name => name.charAt(0)).join('')}
                        </div>
                      </div>
                    </div>
                    <div className={`text-xs font-bold px-2 py-1 rounded transition-all duration-300 ${
                      selectedPlayer === item.player
                        ? 'text-black bg-yellow-400 border border-yellow-400 shadow-md'
                        : 'text-primary-500 border border-primary-500'
                    }`}>OVR {item.rating}</div>
                  </div>
                  <div className={`text-lg font-bold font-gaming mb-2 transition-all duration-300 ${
                    selectedPlayer === item.player ? 'text-yellow-400 drop-shadow-lg' : 'text-white group-hover:text-primary-500'
                  }`}>{item.player}</div>
                  <div className={`text-xs mb-3 transition-colors duration-300 ${
                    selectedPlayer === item.player ? 'text-gray-300' : 'text-gray-400 group-hover:text-gray-300'
                  }`}>{item.primaryStyle}</div>
                  <div className="space-y-2">
                    <div className="text-xs text-gray-500 font-bold">ARCHETYPES:</div>
                    <div className="flex flex-wrap gap-1">
                      {item.archetypes.map((archetype, i) => (
                        <div key={i} className={`text-xs px-2 py-1 rounded transition-all duration-300 ${
                          selectedPlayer === item.player
                            ? 'bg-yellow-400/20 text-yellow-400 border border-yellow-400/50'
                            : 'bg-gaming-border text-gray-300 group-hover:bg-primary-500/20 group-hover:text-primary-500'
                        }`}>{archetype}</div>
                      ))}
                    </div>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Centers */}
        <div>
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-8 h-8 bg-primary-500 rounded border border-white/20 flex items-center justify-center text-sm font-bold">5</div>
            <h3 className="text-2xl font-bold text-white font-gaming">CENTERS</h3>
            <div className="text-primary-500 text-sm font-bold">Dominance • Skill • Paint Control</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                player: 'JOEL EMBIID',
                archetypes: ['Scoring Big', 'Post Dominant', 'Dribble Creator'],
                rating: 94,
                imageUrl: 'http://googleusercontent.com/image_collection/image_retrieval/7599236244433657535',
                strengths: ['Footwork', 'Post Moves', 'Shooting', 'Creation'],
                primaryStyle: 'Footwork/Post/Off-Dribble'
              },
              {
                player: 'NIKOLA JOKIĆ',
                archetypes: ['Playmaking Center', 'Floater Master', 'Post Traditionalist'],
                rating: 96,
                imageUrl: 'http://googleusercontent.com/image_collection/image_retrieval/7599236244433657536',
                strengths: ['Passing', 'Floaters', 'Post Moves', 'IQ'],
                primaryStyle: 'Passing/Floaters/Post/IQ'
              },
              {
                player: 'KARL-ANTHONY TOWNS',
                archetypes: ['Stretch Big', 'Perimeter Driver', 'Post Scorer'],
                rating: 89,
                imageUrl: 'http://googleusercontent.com/image_collection/image_retrieval/7599236244433657537',
                strengths: ['Shooting', 'Drives', 'Post Work', 'Range'],
                primaryStyle: 'Shooting/Driving/Post'
              }
            ].map((item) => (
              <div key={item.player} className="relative">
                <button
                  onClick={() => handlePlayerSelect(item.player)}
                  className={`group w-full h-56 p-4 bg-gaming-bg border-2 transition-all duration-300 hover:bg-primary-500/10 hover:shadow-lg hover:shadow-primary-500/20 hover:scale-105 active:scale-95 text-left rounded-lg cursor-pointer flex flex-col justify-between ${
                    selectedPlayer === item.player
                      ? 'border-yellow-400 bg-yellow-400/15 shadow-lg shadow-yellow-400/40 ring-2 ring-yellow-400/60'
                      : 'border-gaming-border hover:border-primary-500'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`text-2xl transition-all duration-300 ${
                      selectedPlayer === item.player ? 'drop-shadow-lg scale-125' : 'group-hover:scale-110'
                    }`}>
                      <div className={`w-12 h-12 rounded-full overflow-hidden border-2 transition-all duration-300 ${
                        selectedPlayer === item.player
                          ? 'border-yellow-400 bg-yellow-400/20 drop-shadow-lg scale-125'
                          : 'border-gray-500 bg-gaming-bg group-hover:scale-110 group-hover:border-primary-500 group-hover:bg-primary-500/10'
                      }`}>
                        <div className={`w-full h-full flex items-center justify-center text-sm font-bold transition-colors duration-300 ${
                          selectedPlayer === item.player ? 'text-yellow-400' : 'text-gray-400 group-hover:text-primary-500'
                        }`}>
                          {item.player.split(' ').map(name => name.charAt(0)).join('')}
                        </div>
                      </div>
                    </div>
                    <div className={`text-xs font-bold px-2 py-1 rounded transition-all duration-300 ${
                      selectedPlayer === item.player
                        ? 'text-black bg-yellow-400 border border-yellow-400 shadow-md'
                        : 'text-primary-500 border border-primary-500'
                    }`}>OVR {item.rating}</div>
                  </div>
                  <div className={`text-lg font-bold font-gaming mb-2 transition-all duration-300 ${
                    selectedPlayer === item.player ? 'text-yellow-400 drop-shadow-lg' : 'text-white group-hover:text-primary-500'
                  }`}>{item.player}</div>
                  <div className={`text-xs mb-3 transition-colors duration-300 ${
                    selectedPlayer === item.player ? 'text-gray-300' : 'text-gray-400 group-hover:text-gray-300'
                  }`}>{item.primaryStyle}</div>
                  <div className="space-y-2">
                    <div className="text-xs text-gray-500 font-bold">ARCHETYPES:</div>
                    <div className="flex flex-wrap gap-1">
                      {item.archetypes.map((archetype, i) => (
                        <div key={i} className={`text-xs px-2 py-1 rounded transition-all duration-300 ${
                          selectedPlayer === item.player
                            ? 'bg-yellow-400/20 text-yellow-400 border border-yellow-400/50'
                            : 'bg-gaming-border text-gray-300 group-hover:bg-primary-500/20 group-hover:text-primary-500'
                        }`}>{archetype}</div>
                      ))}
                    </div>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-gaming-bg border border-gaming-border rounded-lg p-6">
        <div className="text-center mb-4">
          <div className="text-white font-gaming font-bold mb-2">CUSTOM COMBINATION</div>
          <div className="text-gray-400 text-sm">Mix and match playing styles for a unique identity</div>
        </div>
        <div className="flex items-center justify-center space-x-4">
          <div className="text-gray-500 text-sm">Coming soon in Phase 2</div>
          <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse-medium" />
        </div>
      </div>

      <div className="border-t border-gaming-border pt-6">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>LEGEND COMPARISON ENGINE</span>
          <div className="flex items-center space-x-3">
            <div className={`flex items-center space-x-2 ${isStepComplete ? 'text-yellow-400' : 'text-gray-500'}`}>
              <div className={`w-2 h-2 rounded-full ${isStepComplete ? 'bg-yellow-400' : 'bg-gray-500'}`} />
              <span className="text-xs font-bold">
                {isStepComplete ? selectedPlayer : 'SELECT LEGEND'}
              </span>
            </div>
            <div className="flex space-x-1">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="w-1 h-1 bg-neon-purple rounded-full animate-pulse-slow" style={{ animationDelay: `${i * 80}ms` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

interface GoalsPrioritizationData {
  goals?: string[];
}

function GoalsPrioritizationStep({ formData, onUpdate }: { formData: GoalsPrioritizationData; onUpdate: (goals: string[]) => void }) {
  const [selectedGoals, setSelectedGoals] = useState<string[]>(formData.goals || [])

  const handleGoalToggle = (goalKey: string) => {
    const newGoals = selectedGoals.includes(goalKey)
      ? selectedGoals.filter(g => g !== goalKey)
      : [...selectedGoals, goalKey]

    setSelectedGoals(newGoals)
    onUpdate(newGoals)
  }

  // Validate if step is complete (at least one goal selected)
  const isStepComplete = selectedGoals.length > 0
  return (
    <div className="space-y-8">
      {/* Gaming Header */}
      <div className="text-center border-b border-gaming-border pb-6">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse-medium" />
          <span className="text-primary-500 font-gaming text-sm font-bold tracking-wider">OBJECTIVE TARGETING</span>
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse-medium" />
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-white font-gaming tracking-tight mb-4">
          TRAINING OBJECTIVES
        </h2>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Select your <span className="text-primary-500 font-bold">development priorities</span> for personalized training
        </p>
      </div>

      {/* Goal Categories */}
      <div className="space-y-8">
        {/* Offensive Skills */}
        <div>
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-6 h-6 bg-red-500 rounded border border-white/20 flex items-center justify-center text-xs font-bold">🏀</div>
            <h3 className="text-xl font-bold text-white font-gaming">OFFENSIVE SKILLS</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { goal: 'Elite Shooting Range', goalKey: 'elite_shooting', desc: 'Develop NBA-level 3-point shooting consistency', timeline: '6-12 months', difficulty: 'HIGH' },
              { goal: 'Advanced Ball Handling', goalKey: 'ball_handling', desc: 'Master dribbling combos and change of pace', timeline: '4-8 months', difficulty: 'MEDIUM' },
              { goal: 'Finishing at the Rim', goalKey: 'rim_finishing', desc: 'Improve layups, floaters, and contact finishes', timeline: '3-6 months', difficulty: 'MEDIUM' },
              { goal: 'Post Move Mastery', goalKey: 'post_moves', desc: 'Develop footwork and post scoring ability', timeline: '6-12 months', difficulty: 'HIGH' }
            ].map((item) => {
              const isSelected = selectedGoals.includes(item.goalKey)
              return (
                <button
                  key={item.goalKey}
                  onClick={() => handleGoalToggle(item.goalKey)}
                  className={`group p-4 bg-gaming-bg border-2 transition-all duration-300 hover:bg-primary-500/10 hover:shadow-lg hover:shadow-primary-500/20 hover:scale-102 active:scale-98 text-left rounded-lg cursor-pointer ${
                    isSelected
                      ? 'border-yellow-400 bg-yellow-400/15 shadow-lg shadow-yellow-400/40 ring-2 ring-yellow-400/60'
                      : 'border-gaming-border hover:border-primary-500'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className={`font-gaming font-bold transition-all duration-300 ${
                      isSelected ? 'text-yellow-400 drop-shadow-lg' : 'text-white group-hover:text-primary-500'
                    }`}>{item.goal}</div>
                    <div className={`text-xs font-bold px-2 py-1 rounded border ${
                      item.difficulty === 'HIGH' ? 'border-red-500 text-red-500' :
                      item.difficulty === 'MEDIUM' ? 'border-yellow-500 text-yellow-500' :
                      'border-green-500 text-green-500'
                    }`}>{item.difficulty}</div>
                  </div>
                  <div className={`text-sm mb-2 transition-colors duration-300 ${
                    isSelected ? 'text-gray-300' : 'text-gray-400 group-hover:text-gray-300'
                  }`}>{item.desc}</div>
                  <div className={`text-xs transition-colors duration-300 ${
                    isSelected ? 'text-yellow-400' : 'text-gray-500 group-hover:text-primary-500'
                  }`}>Timeline: {item.timeline}</div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Athletic Development */}
        <div>
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-6 h-6 bg-blue-500 rounded border border-white/20 flex items-center justify-center text-xs font-bold">⚡</div>
            <h3 className="text-xl font-bold text-white font-gaming">ATHLETIC DEVELOPMENT</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { goal: 'Explosive Vertical Jump', goalKey: 'vertical_jump', desc: 'Increase vertical leap for better rebounding/dunking', timeline: '4-8 months', difficulty: 'HIGH' },
              { goal: 'First Step Quickness', goalKey: 'first_step', desc: 'Improve acceleration and change of direction', timeline: '3-6 months', difficulty: 'MEDIUM' },
              { goal: 'Elite Conditioning', goalKey: 'conditioning', desc: 'Build stamina for 4 quarters of elite play', timeline: '2-4 months', difficulty: 'MEDIUM' },
              { goal: 'Core Strength & Stability', goalKey: 'core_strength', desc: 'Develop balance and injury resistance', timeline: '3-6 months', difficulty: 'EASY' }
            ].map((item) => {
              const isSelected = selectedGoals.includes(item.goalKey)
              return (
                <button
                  key={item.goalKey}
                  onClick={() => handleGoalToggle(item.goalKey)}
                  className={`group p-4 bg-gaming-bg border-2 transition-all duration-300 hover:bg-primary-500/10 hover:shadow-lg hover:shadow-primary-500/20 hover:scale-102 active:scale-98 text-left rounded-lg cursor-pointer ${
                    isSelected
                      ? 'border-yellow-400 bg-yellow-400/15 shadow-lg shadow-yellow-400/40 ring-2 ring-yellow-400/60'
                      : 'border-gaming-border hover:border-primary-500'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className={`font-gaming font-bold transition-all duration-300 ${
                      isSelected ? 'text-yellow-400 drop-shadow-lg' : 'text-white group-hover:text-primary-500'
                    }`}>{item.goal}</div>
                    <div className={`text-xs font-bold px-2 py-1 rounded border ${
                      item.difficulty === 'HIGH' ? 'border-red-500 text-red-500' :
                      item.difficulty === 'MEDIUM' ? 'border-yellow-500 text-yellow-500' :
                      'border-green-500 text-green-500'
                    }`}>{item.difficulty}</div>
                  </div>
                  <div className={`text-sm mb-2 transition-colors duration-300 ${
                    isSelected ? 'text-gray-300' : 'text-gray-400 group-hover:text-gray-300'
                  }`}>{item.desc}</div>
                  <div className={`text-xs transition-colors duration-300 ${
                    isSelected ? 'text-yellow-400' : 'text-gray-500 group-hover:text-primary-500'
                  }`}>Timeline: {item.timeline}</div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Defensive Skills */}
        <div>
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-6 h-6 bg-purple-500 rounded border border-white/20 flex items-center justify-center text-xs font-bold">🛡️</div>
            <h3 className="text-xl font-bold text-white font-gaming">DEFENSIVE MASTERY</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { goal: 'Lockdown Perimeter Defense', goalKey: 'perimeter_defense', desc: 'Elite on-ball and help defense skills', timeline: '4-8 months', difficulty: 'HIGH' },
              { goal: 'Defensive Rebounding', goalKey: 'defensive_rebounding', desc: 'Master positioning and box-out technique', timeline: '2-4 months', difficulty: 'MEDIUM' },
              { goal: 'Shot Blocking Timing', goalKey: 'shot_blocking', desc: 'Develop rim protection instincts', timeline: '3-6 months', difficulty: 'MEDIUM' },
              { goal: 'Steal Recognition', goalKey: 'steal_timing', desc: 'Read passing lanes and create turnovers', timeline: '4-6 months', difficulty: 'HIGH' }
            ].map((item) => {
              const isSelected = selectedGoals.includes(item.goalKey)
              return (
                <button
                  key={item.goalKey}
                  onClick={() => handleGoalToggle(item.goalKey)}
                  className={`group p-4 bg-gaming-bg border-2 transition-all duration-300 hover:bg-primary-500/10 hover:shadow-lg hover:shadow-primary-500/20 hover:scale-102 active:scale-98 text-left rounded-lg cursor-pointer ${
                    isSelected
                      ? 'border-yellow-400 bg-yellow-400/15 shadow-lg shadow-yellow-400/40 ring-2 ring-yellow-400/60'
                      : 'border-gaming-border hover:border-primary-500'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className={`font-gaming font-bold transition-all duration-300 ${
                      isSelected ? 'text-yellow-400 drop-shadow-lg' : 'text-white group-hover:text-primary-500'
                    }`}>{item.goal}</div>
                    <div className={`text-xs font-bold px-2 py-1 rounded border ${
                      item.difficulty === 'HIGH' ? 'border-red-500 text-red-500' :
                      item.difficulty === 'MEDIUM' ? 'border-yellow-500 text-yellow-500' :
                      'border-green-500 text-green-500'
                    }`}>{item.difficulty}</div>
                  </div>
                  <div className={`text-sm mb-2 transition-colors duration-300 ${
                    isSelected ? 'text-gray-300' : 'text-gray-400 group-hover:text-gray-300'
                  }`}>{item.desc}</div>
                  <div className={`text-xs transition-colors duration-300 ${
                    isSelected ? 'text-yellow-400' : 'text-gray-500 group-hover:text-primary-500'
                  }`}>Timeline: {item.timeline}</div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Basketball IQ */}
        <div>
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-6 h-6 bg-green-500 rounded border border-white/20 flex items-center justify-center text-xs font-bold">🧠</div>
            <h3 className="text-xl font-bold text-white font-gaming">BASKETBALL IQ</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { goal: 'Court Vision & Passing', goalKey: 'court_vision', desc: 'Read the game and create for teammates', timeline: '6-12 months', difficulty: 'HIGH' },
              { goal: 'Game Situation Awareness', goalKey: 'game_awareness', desc: 'Understand when to shoot, pass, or drive', timeline: '4-8 months', difficulty: 'MEDIUM' },
              { goal: 'Leadership on Court', goalKey: 'leadership', desc: 'Vocal communication and team coordination', timeline: '3-6 months', difficulty: 'MEDIUM' },
              { goal: 'Clutch Performance', goalKey: 'clutch_performance', desc: 'Excel under pressure in key moments', timeline: '6-12 months', difficulty: 'HIGH' }
            ].map((item) => {
              const isSelected = selectedGoals.includes(item.goalKey)
              return (
                <button
                  key={item.goalKey}
                  onClick={() => handleGoalToggle(item.goalKey)}
                  className={`group p-4 bg-gaming-bg border-2 transition-all duration-300 hover:bg-primary-500/10 hover:shadow-lg hover:shadow-primary-500/20 hover:scale-102 active:scale-98 text-left rounded-lg cursor-pointer ${
                    isSelected
                      ? 'border-yellow-400 bg-yellow-400/15 shadow-lg shadow-yellow-400/40 ring-2 ring-yellow-400/60'
                      : 'border-gaming-border hover:border-primary-500'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className={`font-gaming font-bold transition-all duration-300 ${
                      isSelected ? 'text-yellow-400 drop-shadow-lg' : 'text-white group-hover:text-primary-500'
                    }`}>{item.goal}</div>
                    <div className={`text-xs font-bold px-2 py-1 rounded border ${
                      item.difficulty === 'HIGH' ? 'border-red-500 text-red-500' :
                      item.difficulty === 'MEDIUM' ? 'border-yellow-500 text-yellow-500' :
                      'border-green-500 text-green-500'
                    }`}>{item.difficulty}</div>
                  </div>
                  <div className={`text-sm mb-2 transition-colors duration-300 ${
                    isSelected ? 'text-gray-300' : 'text-gray-400 group-hover:text-gray-300'
                  }`}>{item.desc}</div>
                  <div className={`text-xs transition-colors duration-300 ${
                    isSelected ? 'text-yellow-400' : 'text-gray-500 group-hover:text-primary-500'
                  }`}>Timeline: {item.timeline}</div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="border-t border-gaming-border pt-6">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>GOAL PRIORITIZATION MATRIX</span>
          <div className="flex items-center space-x-3">
            <div className={`flex items-center space-x-2 ${isStepComplete ? 'text-yellow-400' : 'text-gray-500'}`}>
              <div className={`w-2 h-2 rounded-full ${isStepComplete ? 'bg-yellow-400' : 'bg-gray-500'}`} />
              <span className="text-xs font-bold">
                {isStepComplete ? `${selectedGoals.length} GOALS` : 'SELECT GOALS'}
              </span>
            </div>
            <div className="flex space-x-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="w-1 h-1 bg-yellow-400 rounded-full animate-pulse-slow" style={{ animationDelay: `${i * 120}ms` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

interface ArchetypeData {
  archetype?: {
    primary?: string;
    secondary?: string;
    takeovers?: string[];
    description?: string;
  };
}

function ArchetypeRevealStep({ formData }: { formData: ArchetypeData }) {
  const archetype = formData.archetype
  return (
    <div className="space-y-8">
      {/* Gaming Header */}
      <div className="text-center border-b border-gaming-border pb-6">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse-fast" />
          <span className="text-primary-500 font-gaming text-sm font-bold tracking-wider">ARCHETYPE SYNTHESIS</span>
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse-fast" />
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-white font-gaming tracking-tight mb-4">
          YOUR ARCHETYPE
        </h2>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          AI has analyzed your responses and created your unique <span className="text-primary-500 font-bold">athletic identity</span>
        </p>
      </div>

      {/* Archetype Reveal */}
      <div className="bg-gaming-bg border-2 border-primary-500 rounded-lg p-8 text-center relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 opacity-10">
          <div className="grid grid-cols-8 h-full">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="border-r border-primary-500 animate-pulse-slow" style={{ animationDelay: `${i * 100}ms` }} />
            ))}
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="text-8xl mb-4 animate-basketball-bounce">🎯</div>
          <div className="text-5xl font-black text-primary-500 font-gaming tracking-wide mb-4">
            {archetype?.primary || 'GENERATING...'}
          </div>
          {archetype?.secondary && (
            <div className="text-xl text-gray-300 font-gaming">
              {archetype.secondary}
            </div>
          )}

          {/* Archetype Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
            <div className="bg-gaming-card border border-gaming-border rounded p-3">
              <div className="text-yellow-400 font-bold text-lg">92</div>
              <div className="text-gray-400 text-xs">SHOOTING</div>
            </div>
            <div className="bg-gaming-card border border-gaming-border rounded p-3">
              <div className="text-primary-500 font-bold text-lg">78</div>
              <div className="text-gray-400 text-xs">ATHLETICISM</div>
            </div>
            <div className="bg-gaming-card border border-gaming-border rounded p-3">
              <div className="text-neon-blue font-bold text-lg">85</div>
              <div className="text-gray-400 text-xs">BASKETBALL IQ</div>
            </div>
          </div>

          {/* Takeover Badges */}
          {archetype?.takeovers && (
            <div className="space-y-3">
              <div className="text-white font-gaming font-bold text-sm">TAKEOVER BADGES</div>
              <div className="flex justify-center space-x-4 flex-wrap">
                {archetype.takeovers.map((takeover: string, index: number) => (
                  <div
                    key={index}
                    className="bg-yellow-400 text-black px-3 py-1 rounded font-bold text-sm mb-2"
                  >
                    {takeover}
                  </div>
                ))}
              </div>
            </div>
          )}

          {archetype?.description && (
            <div className="text-gray-400 text-sm max-w-lg mx-auto">
              "{archetype.description}"
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-gaming-border pt-6">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>ARCHETYPE GENERATION COMPLETE</span>
          <div className="flex space-x-1">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="w-1 h-1 bg-yellow-400 rounded-full animate-pulse-fast" style={{ animationDelay: `${i * 50}ms` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

interface UserStats {
  // Shooting
  closeShot: number;
  midRangeShot: number;
  threePointShot: number;
  freeThrow: number;

  // Playmaking
  ballHandle: number;
  speedWithBall: number;
  passAccuracy: number;

  // Athleticism
  speed: number;
  acceleration: number;
  vertical: number;
  strength: number;

  // Defense
  perimeterDefense: number;
  steal: number;
  block: number;
  defensiveRebound: number;
}

interface StatsComparisonData {
  userStats?: UserStats;
  level?: string;
  playerComp?: string;
  goals?: string[];
  methods?: string[];
}

function StatsComparisonStep({ formData, onUpdate }: { formData: StatsComparisonData; onUpdate: (userStats: UserStats) => void }) {
  // Initialize with more realistic starting values based on level
  const getInitialStats = () => {
    const baseStats = {
      // Shooting
      closeShot: 60,
      midRangeShot: 55,
      threePointShot: 50,
      freeThrow: 65,

      // Playmaking
      ballHandle: 58,
      speedWithBall: 60,
      passAccuracy: 62,

      // Athleticism
      speed: 55,
      acceleration: 58,
      vertical: 52,
      strength: 50,

      // Defense
      perimeterDefense: 48,
      steal: 45,
      block: 40,
      defensiveRebound: 55
    }

    // Adjust based on formData if available
    const levelBonus = formData.level === 'elite' ? 20 :
                      formData.level === 'competitive' ? 15 :
                      formData.level === 'recreational' ? 10 : 5

    return Object.fromEntries(
      Object.entries(baseStats).map(([key, value]) => [key, Math.min(99, value + levelBonus)])
    )
  }

  const [userStats, setUserStats] = useState(formData.userStats || getInitialStats())
  const [trainingTimeframe, setTrainingTimeframe] = useState<string>('12month')

  // Initialize stats when component mounts to ensure data is saved
  React.useEffect(() => {
    if (!formData.userStats) {
      const initialStats = getInitialStats()
      setUserStats(initialStats)
      onUpdate(initialStats)
    }
  }, [])

  // Intelligent projection system based on training focus and timeframe
  const getProjectedIncrease = (statKey: string, currentValue: number) => {
    // Base improvement rates by stat difficulty
    const baseRates = {
      // Shooting (Medium to improve, high impact from focused training)
      midRangeShot: 15, threePointShot: 12, freeThrow: 20,

      // Finishing (Fast to improve with practice)
      closeShot: 18, layup: 16, drivingDunk: 14, standingDunk: 12,

      // Playmaking (Medium rates, requires experience)
      passAccuracy: 14, ballHandle: 16, speedWithBall: 10,

      // Defense (Slower but steady improvement)
      interiorDefense: 12, perimeterDefense: 14, steal: 10, block: 8,

      // Rebounding (Good improvement with technique)
      offensiveRebound: 16, defensiveRebound: 18,

      // Physical (Harder to improve, especially at higher levels)
      speed: 6, acceleration: 8, strength: 12, vertical: 5
    }

    let projectedGain = baseRates[statKey] || 10

    // Apply training method bonuses
    const selectedMethods = formData.methods || []
    const selectedGoals = formData.goals || []

    // Shooting bonuses
    if (['midRangeShot', 'threePointShot', 'freeThrow'].includes(statKey)) {
      if (selectedMethods.includes('shooting')) projectedGain += 8
      if (selectedGoals.includes('elite_shooting')) projectedGain += 6
      if (formData.trainingIntent === 'skill') projectedGain += 4
    }

    // Finishing bonuses
    if (['closeShot', 'layup', 'drivingDunk', 'standingDunk'].includes(statKey)) {
      if (selectedMethods.includes('finishing')) projectedGain += 6
      if (selectedGoals.includes('rim_finishing')) projectedGain += 5
      if (selectedMethods.includes('plyometrics')) projectedGain += 3
    }

    // Playmaking bonuses
    if (['passAccuracy', 'ballHandle', 'speedWithBall'].includes(statKey)) {
      if (selectedMethods.includes('skill')) projectedGain += 5
      if (selectedGoals.includes('ball_handling')) projectedGain += 6
      if (selectedGoals.includes('court_vision')) projectedGain += 4
    }

    // Defense bonuses
    if (['interiorDefense', 'perimeterDefense', 'steal', 'block'].includes(statKey)) {
      if (selectedMethods.includes('defense')) projectedGain += 7
      if (selectedGoals.includes('play_better_defense')) projectedGain += 8
      if (formData.trainingIntent === 'competition') projectedGain += 3
    }

    // Physical bonuses
    if (['speed', 'acceleration', 'strength', 'vertical'].includes(statKey)) {
      if (selectedMethods.includes('strength')) projectedGain += 8
      if (selectedMethods.includes('plyometrics')) projectedGain += 6
      if (selectedGoals.includes('get_stronger')) projectedGain += 5
      if (selectedGoals.includes('improve_speed')) projectedGain += 4
    }

    // Apply level multipliers
    const levelMultipliers = {
      'beginner': 1.4,    // Beginners improve faster
      'recreational': 1.2, // Good improvement rate
      'competitive': 1.0,  // Standard rate
      'elite': 0.7        // Harder to improve at elite level
    }
    projectedGain *= levelMultipliers[formData.level] || 1.0

    // Apply timeframe multipliers
    const timeframeMultipliers = {
      '3month': 0.3,   // 3 months = 30% of annual potential
      '6month': 0.6,   // 6 months = 60% of annual potential
      '12month': 1.0,  // 12 months = full potential
      '24month': 1.4   // 24 months = 140% (diminishing returns)
    }
    projectedGain *= timeframeMultipliers[trainingTimeframe] || 1.0

    // Diminishing returns for high stats (harder to improve 90+ ratings)
    if (currentValue >= 90) projectedGain *= 0.3
    else if (currentValue >= 80) projectedGain *= 0.6
    else if (currentValue >= 70) projectedGain *= 0.8

    // Round and cap at 99
    return Math.min(99, currentValue + Math.round(projectedGain))
  }

  const handleStatChange = (stat: string, value: number) => {
    const newStats = { ...userStats, [stat]: value }
    setUserStats(newStats)
    onUpdate(newStats)
  }

  // Dynamic AI calculations based on user inputs
  const getAICalculation = (userValue: number, variance = 10) => {
    return Math.max(1, Math.min(99, userValue + (Math.random() * variance * 2 - variance)))
  }

  // Dynamic targets based on goals selected and improvement rates
  const getTargetGoal = (stat: string, currentValue: number, maxGain: number) => {
    // Calculate realistic improvement based on maxGain and user's selected methods/goals
    const methodBonus = formData.methods?.length > 0 ? formData.methods.length * 2 : 0
    const improvement = Math.min(maxGain, 12 + methodBonus + Math.floor(Math.random() * 8))
    return Math.min(99, currentValue + improvement)
  }
  return (
    <div className="space-y-8">
      {/* Gaming Header */}
      <div className="text-center border-b border-gaming-border pb-6">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <div className="w-3 h-3 bg-neon-blue rounded-full animate-pulse-medium" />
          <span className="text-primary-500 font-gaming text-sm font-bold tracking-wider">STATS CALIBRATION</span>
          <div className="w-3 h-3 bg-neon-blue rounded-full animate-pulse-medium" />
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-white font-gaming tracking-tight mb-4">
          PLAYER RATINGS
        </h2>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Rate your current basketball abilities. Our AI will calculate <span className="text-primary-500 font-bold">realistic improvement projections</span> and design your training plan.
        </p>
        <div className="mt-4 text-sm text-gray-400">
          {formData.level && <span>Level: {formData.level.toUpperCase()}</span>}
          {formData.playerComp && <span> • Inspired by: {formData.playerComp}</span>}
        </div>
      </div>

      {/* Training Timeframe Selector */}
      <div className="bg-gaming-card border border-primary-500/50 rounded-lg p-6">
        <div className="text-center mb-6">
          <h3 className="text-2xl font-bold text-white font-gaming mb-2">TRAINING TIMEFRAME</h3>
          <p className="text-gray-300">How long do you want to focus on this training plan?</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { period: '3 MONTHS', key: '3month', multiplier: 0.3, description: 'Quick gains', intensity: 'High intensity' },
            { period: '6 MONTHS', key: '6month', multiplier: 0.6, description: 'Solid progress', intensity: 'Balanced' },
            { period: '12 MONTHS', key: '12month', multiplier: 1.0, description: 'Major transformation', intensity: 'Sustainable' },
            { period: '24 MONTHS', key: '24month', multiplier: 1.5, description: 'Elite development', intensity: 'Long-term' }
          ].map((timeframe) => {
            const isSelected = trainingTimeframe === timeframe.key
            return (
              <button
                key={timeframe.key}
                onClick={() => setTrainingTimeframe(timeframe.key)}
                className={`p-4 rounded-lg border-2 transition-all duration-300 ${
                  isSelected
                    ? 'border-yellow-400 bg-yellow-400/15 shadow-lg shadow-yellow-400/40'
                    : 'border-gaming-border bg-gaming-bg hover:border-primary-500'
                }`}
              >
                <div className={`text-lg font-bold font-gaming mb-1 ${
                  isSelected ? 'text-yellow-400' : 'text-white'
                }`}>
                  {timeframe.period}
                </div>
                <div className="text-sm text-gray-300 mb-1">{timeframe.description}</div>
                <div className="text-xs text-gray-400">{timeframe.intensity}</div>
              </button>
            )
          })}
        </div>
      </div>

      {/* NBA 2K Authentic Vertical Bar Chart */}
      <div className="bg-gaming-card border-2 border-primary-500 rounded-lg p-6">
        {/* Overall Rating Display */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-primary-500 to-neon-green rounded-full border-4 border-yellow-400 shadow-lg shadow-primary-500/50">
            <div className="text-center">
              <div className="text-3xl font-black text-white font-gaming">
                {Math.round(Object.values(userStats).reduce((sum, val) => sum + (val || 50), 0) / Object.keys(userStats).length)}
              </div>
              <div className="text-xs font-bold text-yellow-400">OVR</div>
            </div>
          </div>
          <div className="mt-3 text-lg font-bold text-white font-gaming">PLAYER ATTRIBUTES</div>
        </div>

        {/* NBA 2K Style Horizontal Progress Bars */}
        <div className="w-full space-y-4">
          {[
            // Finishing (Blue/Cyan)
            { stat: 'Close Shot', key: 'closeShot', category: 'FINISHING', color: 'from-cyan-400 to-blue-500', bgColor: 'bg-cyan-500', maxGain: 25 },
            { stat: 'Layup', key: 'layup', category: 'FINISHING', color: 'from-cyan-400 to-blue-500', bgColor: 'bg-cyan-500', maxGain: 22 },
            { stat: 'Driving Dunk', key: 'drivingDunk', category: 'FINISHING', color: 'from-cyan-400 to-blue-500', bgColor: 'bg-cyan-500', maxGain: 20 },
            { stat: 'Standing Dunk', key: 'standingDunk', category: 'FINISHING', color: 'from-cyan-400 to-blue-500', bgColor: 'bg-cyan-500', maxGain: 18 },

            // Shooting (Green)
            { stat: 'Mid-Range Shot', key: 'midRangeShot', category: 'SHOOTING', color: 'from-green-400 to-emerald-600', bgColor: 'bg-green-500', maxGain: 20 },
            { stat: 'Three Point Shot', key: 'threePointShot', category: 'SHOOTING', color: 'from-green-400 to-emerald-600', bgColor: 'bg-green-500', maxGain: 18 },
            { stat: 'Free Throw', key: 'freeThrow', category: 'SHOOTING', color: 'from-green-400 to-emerald-600', bgColor: 'bg-green-500', maxGain: 30 },

            // Playmaking (Orange)
            { stat: 'Pass Accuracy', key: 'passAccuracy', category: 'PLAYMAKING', color: 'from-orange-400 to-red-500', bgColor: 'bg-orange-500', maxGain: 25 },
            { stat: 'Ball Handle', key: 'ballHandle', category: 'PLAYMAKING', color: 'from-orange-400 to-red-500', bgColor: 'bg-orange-500', maxGain: 22 },
            { stat: 'Speed With Ball', key: 'speedWithBall', category: 'PLAYMAKING', color: 'from-orange-400 to-red-500', bgColor: 'bg-orange-500', maxGain: 15 },

            // Defense (Red/Pink)
            { stat: 'Interior Defense', key: 'interiorDefense', category: 'DEFENSE', color: 'from-pink-400 to-red-600', bgColor: 'bg-pink-500', maxGain: 20 },
            { stat: 'Perimeter Defense', key: 'perimeterDefense', category: 'DEFENSE', color: 'from-pink-400 to-red-600', bgColor: 'bg-pink-500', maxGain: 20 },
            { stat: 'Steal', key: 'steal', category: 'DEFENSE', color: 'from-pink-400 to-red-600', bgColor: 'bg-pink-500', maxGain: 18 },
            { stat: 'Block', key: 'block', category: 'DEFENSE', color: 'from-pink-400 to-red-600', bgColor: 'bg-pink-500', maxGain: 22 },

            // Rebounding (Purple)
            { stat: 'Offensive Rebound', key: 'offensiveRebound', category: 'REBOUNDING', color: 'from-purple-400 to-violet-600', bgColor: 'bg-purple-500', maxGain: 25 },
            { stat: 'Defensive Rebound', key: 'defensiveRebound', category: 'REBOUNDING', color: 'from-purple-400 to-violet-600', bgColor: 'bg-purple-500', maxGain: 25 },

            // Physical (Tan/Beige)
            { stat: 'Speed', key: 'speed', category: 'PHYSICAL', color: 'from-yellow-200 to-amber-400', bgColor: 'bg-amber-500', maxGain: 12 },
            { stat: 'Acceleration', key: 'acceleration', category: 'PHYSICAL', color: 'from-yellow-200 to-amber-400', bgColor: 'bg-amber-500', maxGain: 16 },
            { stat: 'Strength', key: 'strength', category: 'PHYSICAL', color: 'from-yellow-200 to-amber-400', bgColor: 'bg-amber-500', maxGain: 28 },
            { stat: 'Vertical', key: 'vertical', category: 'PHYSICAL', color: 'from-yellow-200 to-amber-400', bgColor: 'bg-amber-500', maxGain: 10 }
          ].map((item) => {
            const userValue = userStats[item.key] || (Math.floor(Math.random() * 30) + 40) // Random starting values 40-70
            const projectedValue = getProjectedIncrease(item.key, userValue)
            const projectedGain = projectedValue - userValue

            return (
              <div key={item.key} className="p-4 bg-gaming-bg border border-gaming-border rounded-lg hover:border-primary-500/50 transition-all">
                {/* Header Row */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 ${item.bgColor} rounded`} />
                    <div>
                      <div className="text-white font-gaming font-bold text-sm">{item.stat}</div>
                      <div className="text-xs text-gray-400">{item.category}</div>
                    </div>
                  </div>

                  {/* Projected Increase - Very Clear */}
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className="text-white font-bold text-lg">{userValue}</div>
                      <div className="text-xs text-gray-400">CURRENT</div>
                    </div>
                    <div className="text-2xl text-gray-500 font-bold">→</div>
                    <div className="text-right">
                      <div className="text-neon-green font-bold text-lg">{projectedValue}</div>
                      <div className="text-xs text-neon-green">PROJECTED</div>
                    </div>
                    <div className="bg-gradient-to-r from-green-500 to-green-400 text-white font-bold text-sm px-3 py-1 rounded-full">
                      +{projectedGain}
                    </div>
                  </div>
                </div>

                {/* Progress Bar with Projection */}
                <div className="relative w-full bg-gaming-border rounded-full h-8 border border-gaming-border">
                  {/* Current Value Fill */}
                  <div
                    className={`absolute left-0 top-0 h-full bg-gradient-to-r ${item.color} rounded-full transition-all duration-1000 ease-out border border-white/20`}
                    style={{ width: `${(userValue / 99) * 100}%` }}
                  />

                  {/* Projected Increase Fill (Translucent) */}
                  <div
                    className="absolute top-0 h-full bg-gradient-to-r from-green-400/30 to-green-300/30 rounded-r-full transition-all duration-1000 ease-out"
                    style={{
                      left: `${(userValue / 99) * 100}%`,
                      width: `${((projectedValue - userValue) / 99) * 100}%`
                    }}
                  />

                  {/* Progress Segments */}
                  <div className="absolute inset-0 flex items-center justify-between px-1">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div key={i} className="w-px h-6 bg-white/10" />
                    ))}
                  </div>

                  {/* Value Text */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-white font-bold text-sm drop-shadow-lg">
                      {userValue} → {projectedValue}
                    </span>
                  </div>
                </div>

                {/* Timeframe Context */}
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-gray-400">
                    {trainingTimeframe === '3month' ? '3 Month Plan' :
                     trainingTimeframe === '6month' ? '6 Month Plan' :
                     trainingTimeframe === '12month' ? '12 Month Plan' :
                     '24 Month Plan'}
                  </span>
                  <span className="text-gray-400">
                    {projectedGain <= 5 ? 'Modest gains' :
                     projectedGain <= 10 ? 'Good improvement' :
                     projectedGain <= 15 ? 'Significant growth' :
                     'Major breakthrough'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Category Legend */}
        <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gradient-to-r from-cyan-400 to-blue-500 rounded" />
            <span className="text-cyan-400 font-bold">FINISHING</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gradient-to-r from-green-400 to-emerald-600 rounded" />
            <span className="text-green-400 font-bold">SHOOTING</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gradient-to-r from-orange-400 to-red-500 rounded" />
            <span className="text-orange-400 font-bold">PLAYMAKING</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gradient-to-r from-pink-400 to-red-600 rounded" />
            <span className="text-pink-400 font-bold">DEFENSE</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gradient-to-r from-purple-400 to-violet-600 rounded" />
            <span className="text-purple-400 font-bold">REBOUNDING</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gradient-to-r from-yellow-200 to-amber-400 rounded" />
            <span className="text-amber-400 font-bold">PHYSICAL</span>
          </div>
        </div>
      </div>

      <div className="border-t border-gaming-border pt-6">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>THREE-LAYER ANALYSIS ENGINE</span>
          <div className="flex space-x-1">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="w-1 h-1 bg-neon-blue rounded-full animate-pulse-medium" style={{ animationDelay: `${i * 200}ms` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

interface CharacterData {
  name?: string;
  age?: number;
  level?: string;
  archetype?: {
    primary?: string;
  };
}

function CharacterCompleteStep({ character, formData }: { character: unknown; formData: CharacterData }) {
  return (
    <div className="space-y-8">
      {/* Gaming Header */}
      <div className="text-center border-b border-gaming-border pb-6">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse-fast" />
          <span className="text-primary-500 font-gaming text-sm font-bold tracking-wider">CHARACTER COMPLETE</span>
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse-fast" />
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-white font-gaming tracking-tight mb-4">
          WELCOME TO HOOPKING
        </h2>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Your athletic identity has been forged. <span className="text-primary-500 font-bold">Time to start your journey.</span>
        </p>
      </div>

      {/* Character Summary */}
      <div className="bg-gaming-card border-2 border-yellow-400 rounded-lg p-8 text-center">
        <div className="text-4xl mb-4">🏆</div>
        <div className="text-3xl font-bold text-white font-gaming mb-2">
          {formData.name || 'Your Character'}
        </div>
        <div className="text-lg text-primary-500 font-gaming mb-4">
          {formData.archetype?.primary || 'Athletic Identity'}
        </div>
        <div className="text-gray-400 mb-6">
          Level: {formData.level} • Age: {formData.age}
        </div>

        <div className="flex items-center justify-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse-fast" />
            <span className="text-white">Character Saved</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse-fast" />
            <span className="text-white">AI Coach Ready</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse-fast" />
            <span className="text-white">Training Plan Active</span>
          </div>
        </div>
      </div>

      {/* Detailed Workout Plan */}
      <div className="space-y-6">
        <div className="text-center border-b border-gaming-border pb-4">
          <div className="flex items-center justify-center space-x-3 mb-2">
            <div className="w-3 h-3 bg-neon-blue rounded-full animate-pulse-medium" />
            <span className="text-primary-500 font-gaming text-sm font-bold tracking-wider">PERSONALIZED PROGRAM</span>
            <div className="w-3 h-3 bg-neon-blue rounded-full animate-pulse-medium" />
          </div>
          <h3 className="text-3xl font-bold text-white font-gaming">YOUR TRAINING PLAN</h3>
          <p className="text-gray-300 mt-2">Custom designed based on your goals, level, and preferred methods</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly Schedule */}
          <div className="bg-gaming-card border border-gaming-border rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-6 h-6 bg-primary-500 rounded flex items-center justify-center">
                <span className="text-white text-xs font-bold">📅</span>
              </div>
              <h4 className="text-xl font-bold text-white font-gaming">WEEKLY SCHEDULE</h4>
            </div>
            <div className="space-y-3">
              {[
                { day: 'MONDAY', focus: 'Skill Development', duration: '90 min', intensity: 'Medium' },
                { day: 'TUESDAY', focus: 'Strength Training', duration: '60 min', intensity: 'High' },
                { day: 'WEDNESDAY', focus: 'Recovery/Mobility', duration: '45 min', intensity: 'Low' },
                { day: 'THURSDAY', focus: 'Plyometrics', duration: '75 min', intensity: 'High' },
                { day: 'FRIDAY', focus: 'Game Simulation', duration: '120 min', intensity: 'Medium' },
                { day: 'SATURDAY', focus: 'Active Recovery', duration: '30 min', intensity: 'Low' },
                { day: 'SUNDAY', focus: 'Rest Day', duration: 'Rest', intensity: 'Rest' }
              ].map((session, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gaming-bg rounded border border-gaming-border">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-primary-500 rounded-full" />
                    <span className="text-white font-bold text-sm">{session.day}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-gray-300 text-sm">{session.focus}</div>
                    <div className="text-xs text-gray-500">{session.duration} • {session.intensity}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 12-Week Progression */}
          <div className="bg-gaming-card border border-gaming-border rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-6 h-6 bg-green-500 rounded flex items-center justify-center">
                <span className="text-white text-xs font-bold">📈</span>
              </div>
              <h4 className="text-xl font-bold text-white font-gaming">12-WEEK PROGRESSION</h4>
            </div>
            <div className="space-y-4">
              {[
                { phase: 'FOUNDATION', weeks: 'Weeks 1-4', focus: 'Movement Quality & Base Fitness', progress: 25 },
                { phase: 'DEVELOPMENT', weeks: 'Weeks 5-8', focus: 'Skill Refinement & Strength', progress: 60 },
                { phase: 'PEAK', weeks: 'Weeks 9-12', focus: 'Game Application & Performance', progress: 100 }
              ].map((phase, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-yellow-400 font-bold text-sm">{phase.phase}</span>
                    <span className="text-gray-400 text-xs">{phase.weeks}</span>
                  </div>
                  <div className="text-gray-300 text-sm mb-2">{phase.focus}</div>
                  <div className="w-full bg-gaming-border rounded-full h-2">
                    <div
                      className="h-2 bg-gradient-to-r from-green-500 to-yellow-400 rounded-full transition-all duration-1000"
                      style={{ width: `${phase.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Training Methods Integration */}
        <div className="bg-gaming-card border border-gaming-border rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-6 h-6 bg-purple-500 rounded flex items-center justify-center">
              <span className="text-white text-xs font-bold">⚙️</span>
            </div>
            <h4 className="text-xl font-bold text-white font-gaming">METHODOLOGY INTEGRATION</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-primary-500 font-bold text-sm mb-2">PRIMARY METHODS</div>
              <div className="space-y-1">
                <div className="text-gray-300 text-sm">• Skill-Specific Training</div>
                <div className="text-gray-300 text-sm">• Plyometric Development</div>
                <div className="text-gray-300 text-sm">• Athletic Conditioning</div>
              </div>
            </div>
            <div className="text-center">
              <div className="text-yellow-400 font-bold text-sm mb-2">WEEKLY VOLUME</div>
              <div className="space-y-1">
                <div className="text-gray-300 text-sm">• 6-8 Hours Training</div>
                <div className="text-gray-300 text-sm">• 2-3 Rest Days</div>
                <div className="text-gray-300 text-sm">• 1-2 Recovery Sessions</div>
              </div>
            </div>
            <div className="text-center">
              <div className="text-green-400 font-bold text-sm mb-2">EXPECTED GAINS</div>
              <div className="space-y-1">
                <div className="text-gray-300 text-sm">• +15-20 Overall Rating</div>
                <div className="text-gray-300 text-sm">• +25% Shot Accuracy</div>
                <div className="text-gray-300 text-sm">• +30% Athletic Performance</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Coach Integration */}
      <div className="bg-gaming-card border border-yellow-400/50 rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-yellow-400 rounded flex items-center justify-center">
            <span className="text-black text-sm font-bold">🤖</span>
          </div>
          <h4 className="text-2xl font-bold text-white font-gaming">AI COACH READY</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-gray-300 mb-3">
              Your AI coach is ready to guide you through your training journey. Chat or speak with your coach to:
            </p>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center space-x-2">
                <div className="w-1 h-1 bg-primary-500 rounded-full" />
                <span>Adjust your workout plan in real-time</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1 h-1 bg-primary-500 rounded-full" />
                <span>Get personalized form corrections</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1 h-1 bg-primary-500 rounded-full" />
                <span>Track progress with wearable data</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1 h-1 bg-primary-500 rounded-full" />
                <span>Modify intensity based on recovery</span>
              </li>
            </ul>
          </div>
          <div className="flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-2">🎯</div>
              <div className="text-yellow-400 font-bold text-sm">READY TO START</div>
              <div className="text-gray-400 text-xs">Your personalized AI is loaded</div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Coach Chat */}
      <PlanIterationInterface formData={formData} />
    </div>
  )
}

function PlanIterationInterface({ formData }: { formData: CharacterData }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hey ${formData.name}! I've created your personalized training plan based on your ${formData.level} level and focus on ${formData.trainingIntent}. Want to adjust anything about your weekly schedule or intensity?`,
      timestamp: new Date()
    }
  ])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isVoiceActive, setIsVoiceActive] = useState(false)

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return

    const userMessage = {
      role: 'user' as const,
      content: inputValue,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    // Simulate AI response (replace with actual AI integration later)
    setTimeout(() => {
      const responses = [
        "I can definitely adjust that for you! Let me modify your plan to focus more on that area.",
        "Great suggestion! I'll update your weekly schedule to include more recovery time.",
        "Perfect! I'll increase the intensity for your skill sessions. Your plan is now optimized.",
        "Absolutely! I've adjusted your training frequency. You'll see better results with this approach.",
        "Smart thinking! I've modified your plan to balance skill work with athletic development."
      ]

      const aiMessage = {
        role: 'assistant' as const,
        content: responses[Math.floor(Math.random() * responses.length)],
        timestamp: new Date()
      }

      setMessages(prev => [...prev, aiMessage])
      setIsLoading(false)
    }, 1500)
  }

  const handleVoiceToggle = () => {
    setIsVoiceActive(!isVoiceActive)
    // Voice functionality will be implemented with Deepgram later
    if (!isVoiceActive) {
      console.log('Starting voice recording...')
    } else {
      console.log('Stopping voice recording...')
    }
  }

  return (
    <div className="bg-gaming-bg border border-gaming-border rounded-lg overflow-hidden">
      {/* Header */}
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gaming-card/50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-neon-green rounded flex items-center justify-center">
            <span className="text-white text-sm font-bold">💬</span>
          </div>
          <div>
            <h4 className="text-xl font-bold text-white font-gaming">REFINE YOUR PLAN</h4>
            <p className="text-gray-400 text-sm">Chat or speak to customize your training</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse-medium" />
            <span className="text-green-400 text-xs font-bold">COACH ONLINE</span>
          </div>
          <div className={`transform transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
            <div className="w-6 h-6 text-gray-400">⌄</div>
          </div>
        </div>
      </div>

      {/* Chat Interface */}
      <div className={`transition-all duration-500 ease-in-out ${isExpanded ? 'max-h-96' : 'max-h-0'} overflow-hidden`}>
        <div className="border-t border-gaming-border">
          {/* Messages */}
          <div className="h-64 p-4 overflow-y-auto space-y-3 bg-black/20">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-xs px-4 py-2 rounded-lg ${
                  message.role === 'user'
                    ? 'bg-primary-500 text-white'
                    : 'bg-gaming-card border border-yellow-400/30 text-gray-300'
                }`}>
                  <p className="text-sm">{message.content}</p>
                  <p className="text-xs opacity-60 mt-1">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gaming-card border border-yellow-400/30 px-4 py-2 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="text-gray-400 text-xs">Coach is thinking...</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-gaming-border bg-gaming-card/50">
            <div className="flex items-center space-x-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask to adjust your plan..."
                  className="w-full px-4 py-3 bg-gaming-bg border border-gaming-border rounded-lg text-white placeholder-gray-500 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-all"
                />
              </div>

              {/* Voice Button */}
              <button
                onClick={handleVoiceToggle}
                className={`p-3 rounded-lg transition-all duration-300 ${
                  isVoiceActive
                    ? 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/50'
                    : 'bg-gaming-bg border border-gaming-border hover:border-neon-green hover:bg-neon-green/10'
                }`}
              >
                <div className="w-5 h-5 text-white">
                  {isVoiceActive ? '🔴' : '🎤'}
                </div>
              </button>

              {/* Send Button */}
              <button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isLoading}
                className="px-6 py-3 bg-gradient-to-r from-primary-500 to-neon-green text-white font-gaming font-bold rounded-lg hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                SEND
              </button>
            </div>

            {/* Quick Actions */}
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                "Add more rest days",
                "Increase shooting volume",
                "Focus on defense",
                "Reduce intensity",
                "Add conditioning"
              ].map((action) => (
                <button
                  key={action}
                  onClick={() => setInputValue(action)}
                  className="px-3 py-1 text-xs bg-gaming-bg border border-gaming-border text-gray-400 rounded hover:border-primary-500 hover:text-primary-500 transition-colors"
                >
                  {action}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="bg-gaming-bg border border-gaming-border rounded-lg p-6">
        <div className="text-center mb-4">
          <div className="text-white font-gaming font-bold mb-2">NEXT STEPS</div>
          <div className="text-gray-400 text-sm">Ready to start your HoopKing journey?</div>
        </div>
        <div className="flex items-center justify-center space-x-4">
          <button
            onClick={() => {
              // Navigate to dashboard (placeholder for now)
              console.log('Navigating to dashboard...')
              window.location.href = '/dashboard'
            }}
            className="px-6 py-3 bg-gradient-to-r from-primary-500 to-neon-green text-white font-gaming font-bold rounded-lg hover:scale-105 transition-transform"
          >
            ENTER DASHBOARD
          </button>
          <button
            onClick={() => {
              // Navigate to workout (placeholder for now)
              console.log('Starting workout...')
              window.location.href = '/workout'
            }}
            className="px-6 py-3 bg-gaming-bg border border-gaming-border text-white font-gaming rounded-lg hover:border-primary-500 transition-colors"
          >
            START WORKOUT
          </button>
        </div>
      </div>

      <div className="border-t border-gaming-border pt-6">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>CHARACTER CREATION COMPLETE</span>
          <div className="flex space-x-1">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="w-1 h-1 bg-yellow-400 rounded-full animate-pulse-fast" style={{ animationDelay: `${i * 50}ms` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function TrainingPlanStep() {
  return (
    <div className="space-y-8">
      {/* Gaming Header */}
      <div className="text-center border-b border-gaming-border pb-6">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse-fast" />
          <span className="text-primary-500 font-gaming text-sm font-bold tracking-wider">PLAN GENERATION</span>
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse-fast" />
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-white font-gaming tracking-tight mb-4">
          YOUR TRAINING PLAN
        </h2>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Personalized roadmap to achieve your <span className="text-primary-500 font-bold">athletic goals</span>
        </p>
      </div>

      {/* Character Summary */}
      <div className="bg-gaming-card border-2 border-primary-500 rounded-lg p-6">
        <div className="text-center mb-6">
          <div className="text-3xl mb-2">🎯</div>
          <div className="text-2xl font-bold text-white font-gaming">SHARPSHOOTER BUILD</div>
          <div className="text-gray-400 text-sm">Competitive Level • Skill Development Focus</div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-primary-500 font-bold text-sm mb-2">PRIMARY FOCUS</div>
            <div className="text-white font-gaming">Three-Point Shooting</div>
          </div>
          <div className="text-center">
            <div className="text-primary-500 font-bold text-sm mb-2">TRAINING METHOD</div>
            <div className="text-white font-gaming">Skill-Specific</div>
          </div>
          <div className="text-center">
            <div className="text-primary-500 font-bold text-sm mb-2">INSPIRATION</div>
            <div className="text-white font-gaming">Stephen Curry</div>
          </div>
        </div>
      </div>

      {/* Weekly Plan */}
      <div className="space-y-4">
        <div className="text-2xl font-bold text-white font-gaming mb-4">WEEKLY TRAINING SCHEDULE</div>
        {[
          { day: 'MONDAY', focus: 'Form Shooting', duration: '45min', intensity: 'MODERATE' },
          { day: 'TUESDAY', focus: 'Off-Dribble Shots', duration: '60min', intensity: 'HIGH' },
          { day: 'WEDNESDAY', focus: 'Conditioning', duration: '30min', intensity: 'HIGH' },
          { day: 'THURSDAY', focus: 'Game Situations', duration: '45min', intensity: 'MODERATE' },
          { day: 'FRIDAY', focus: 'Free Throws', duration: '30min', intensity: 'LOW' },
          { day: 'SATURDAY', focus: 'Scrimmage', duration: '90min', intensity: 'HIGH' },
          { day: 'SUNDAY', focus: 'Recovery', duration: '20min', intensity: 'LOW' }
        ].map((item) => (
          <div
            key={item.day}
            className="flex items-center justify-between bg-gaming-bg border border-gaming-border rounded-lg p-4 hover:border-primary-500/50 transition-all"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-primary-500 rounded border border-white/20 flex items-center justify-center">
                <div className="text-white font-bold text-sm">{item.day.slice(0, 3)}</div>
              </div>
              <div>
                <div className="text-white font-gaming font-bold">{item.focus}</div>
                <div className="text-gray-400 text-sm">{item.duration}</div>
              </div>
            </div>
            <div className={`px-3 py-1 rounded text-xs font-bold ${
              item.intensity === 'HIGH' ? 'bg-red-500 text-white' :
              item.intensity === 'MODERATE' ? 'bg-yellow-500 text-black' :
              'bg-green-500 text-black'
            }`}>
              {item.intensity}
            </div>
          </div>
        ))}
      </div>

      {/* Completion */}
      <div className="bg-gaming-card border-2 border-yellow-400 rounded-lg p-8 text-center">
        <div className="text-4xl mb-4">🏆</div>
        <div className="text-2xl font-bold text-white font-gaming mb-4">
          CHARACTER CREATION COMPLETE
        </div>
        <div className="text-gray-400 mb-6">
          Your athletic identity has been forged. Time to start your HoopKing journey.
        </div>
        <div className="flex items-center justify-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse-fast" />
            <span className="text-white">Character Saved</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse-fast" />
            <span className="text-white">Plan Generated</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse-fast" />
            <span className="text-white">AI Coach Ready</span>
          </div>
        </div>
      </div>

      <div className="border-t border-gaming-border pt-6">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>TRAINING PLAN SYNTHESIS COMPLETE</span>
          <div className="flex space-x-1">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="w-1 h-1 bg-yellow-400 rounded-full animate-pulse-fast" style={{ animationDelay: `${i * 70}ms` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}