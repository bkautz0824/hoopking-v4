'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase/client'
import {
  Trophy,
  Activity,
  Calendar,
  Target,
  TrendingUp,
  Watch,
  Zap,
  ChevronRight,
  Plus,
  MessageSquare,
  Play,
  Clock,
  Heart,
  Dumbbell,
  Timer,
  BarChart3,
  Star,
  Flame
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'

interface Character {
  id: string
  name: string
  level: number
  experience?: number
  archetype?: {
    primary: string
    secondary: string
    badge: string
    description: string
  }
  user_rating?: any
  calculated_rating?: any
  target_rating?: any
  training_plan?: any
  training_timeframe?: string
  current_streak?: number
  total_workouts?: number
  total_minutes_trained?: number
}

interface WearableData {
  id: string
  device: string
  type: string
  recorded_at: string
  metrics: {
    duration?: number
    calories?: number
    avg_heart_rate?: number
    max_heart_rate?: number
    recovery_score?: number
    sleep_quality?: number
    readiness?: number
  }
  is_processed: boolean
}

export default function Dashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [character, setCharacter] = useState<Character | null>(null)
  const [wearableData, setWearableData] = useState<WearableData[]>([])
  const [todayWorkout, setTodayWorkout] = useState<any>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Check authentication
        const { data: { user } } = await supabase.auth.getUser()
        console.log('Dashboard: User check result:', user ? 'User found' : 'No user')
        if (!user) {
          console.log('Dashboard: Redirecting to auth - no user')
          router.push('/auth')
          return
        }

        // Fetch character data
        console.log('Dashboard: Fetching character for user:', user.id)
        const { data: characterData, error: charError } = await supabase
          .from('characters')
          .select('*')
          .eq('user_id', user.id)
          .single()

        console.log('Dashboard: Character query result:', { characterData, charError })

        if (charError) {
          console.log('Dashboard: Character error:', charError.message)
          if (charError.code === 'PGRST116') {
            // No rows returned - user hasn't created a character yet
            console.log('Dashboard: No character found, redirecting to character creation')
            router.push('/character-creation')
            return
          }
          // Other error - show error but don't redirect
          console.error('Dashboard: Database error fetching character:', charError)
        }

        if (!characterData) {
          console.log('Dashboard: No character data, redirecting to character creation')
          router.push('/character-creation')
          return
        }

        console.log('Dashboard: Character loaded successfully:', characterData.name)
        setCharacter(characterData)

        // Fetch wearable data inbox (last 7 days)
        const { data: wearables } = await supabase
          .from('wearable_data_inbox')
          .select('*')
          .eq('user_id', user.id)
          .order('recorded_at', { ascending: false })
          .limit(10)

        setWearableData(wearables || [])

        // Get today's workout plan
        const dayOfWeek = new Date().getDay()
        const workoutPlan = characterData.training_plan?.weekly_schedule?.[dayOfWeek] || null
        setTodayWorkout(workoutPlan)

      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 flex items-center justify-center">
        <div className="text-yellow-400 animate-pulse">Loading your athletic dashboard...</div>
      </div>
    )
  }

  if (!character) return null

  const timeframeDisplay = {
    '3_months': '3 Months',
    '6_months': '6 Months',
    '12_months': '12 Months',
    '24_months': '24 Months'
  }

  const progressPercentage = Math.min(((character.experience || 0) / 1000) * 100, 100)

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-black">
      {/* Basketball Court Grid Background */}
      <div className="fixed inset-0 opacity-5">
        <div className="grid grid-cols-12 h-full">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="border-r border-yellow-400/20" />
          ))}
        </div>
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-yellow-400/20">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-yellow-400 rounded-lg flex items-center justify-center">
                <Trophy className="w-6 h-6 text-slate-900" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">HoopKing</h1>
                <p className="text-sm text-yellow-400">Athletic Dashboard</p>
              </div>
            </div>
            <Button className="bg-yellow-400 hover:bg-yellow-500 text-slate-900">
              <MessageSquare className="w-4 h-4 mr-2" />
              AI Coach
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Character Profile */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="bg-slate-900/90 backdrop-blur border-yellow-400/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl text-white">{character.name}</CardTitle>
                    <CardDescription className="text-yellow-400">
                      Level {character.level} • {character.archetype?.primary || 'All-Around Player'}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-orange-500">
                      <Flame className="w-5 h-5" />
                      <span className="text-xl font-bold">{character.current_streak || 0}</span>
                    </div>
                    <p className="text-xs text-slate-400">Day Streak</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-400">Experience</span>
                    <span className="text-yellow-400">{character.experience || 0} / 1000 XP</span>
                  </div>
                  <Progress value={progressPercentage} className="h-3 bg-slate-800" />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800">
                  <div>
                    <p className="text-3xl font-bold text-white">{character.total_workouts || 0}</p>
                    <p className="text-xs text-slate-400">Total Workouts</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-white">
                      {Math.floor((character.total_minutes_trained || 0) / 60)}h
                    </p>
                    <p className="text-xs text-slate-400">Hours Trained</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800">
                  <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-slate-900 w-full justify-center py-2">
                    {character.archetype?.badge || 'Rising Star'}
                  </Badge>
                  <p className="text-xs text-slate-400 mt-2">{character.archetype?.description || 'Ready to take your game to the next level'}</p>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="bg-slate-900/90 backdrop-blur border-yellow-400/20">
              <CardHeader>
                <CardTitle className="text-lg text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-yellow-400" />
                  Projected Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-400">Training Plan</span>
                    <Badge variant="outline" className="border-yellow-400 text-yellow-400">
                      {timeframeDisplay[character.training_timeframe] || '6 Months'}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-400">Overall Rating</span>
                    <div className="flex items-center gap-2">
                      <span className="text-white font-bold">
                        {character.user_rating?.overall || 65}
                      </span>
                      <ChevronRight className="w-4 h-4 text-yellow-400" />
                      <span className="text-yellow-400 font-bold">
                        {character.target_rating?.overall || 78}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">

            {/* Today's Workout Plan */}
            <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-yellow-400/30">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl text-white flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-yellow-400" />
                      Today's Workout Plan
                    </CardTitle>
                    <CardDescription className="text-slate-400">
                      {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </CardDescription>
                  </div>
                  <Button className="bg-yellow-400 hover:bg-yellow-500 text-slate-900">
                    <Play className="w-4 h-4 mr-2" />
                    Start Workout
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {todayWorkout ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-3 bg-slate-800/50 rounded-lg">
                        <Timer className="w-6 h-6 text-yellow-400 mx-auto mb-1" />
                        <p className="text-2xl font-bold text-white">{todayWorkout.duration || 60}</p>
                        <p className="text-xs text-slate-400">Minutes</p>
                      </div>
                      <div className="text-center p-3 bg-slate-800/50 rounded-lg">
                        <Dumbbell className="w-6 h-6 text-yellow-400 mx-auto mb-1" />
                        <p className="text-2xl font-bold text-white">{todayWorkout.type || 'Mixed'}</p>
                        <p className="text-xs text-slate-400">Focus</p>
                      </div>
                      <div className="text-center p-3 bg-slate-800/50 rounded-lg">
                        <Zap className="w-6 h-6 text-yellow-400 mx-auto mb-1" />
                        <p className="text-2xl font-bold text-white">{todayWorkout.intensity || 'High'}</p>
                        <p className="text-xs text-slate-400">Intensity</p>
                      </div>
                    </div>
                    <div className="p-4 bg-slate-800/30 rounded-lg">
                      <h4 className="font-semibold text-white mb-2">Workout Details</h4>
                      <ul className="space-y-2 text-sm text-slate-300">
                        <li className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full" />
                          Dynamic warmup (10 min)
                        </li>
                        <li className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full" />
                          Shooting drills: Catch & shoot 3s (20 min)
                        </li>
                        <li className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full" />
                          Ball handling: Advanced combos (15 min)
                        </li>
                        <li className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full" />
                          Conditioning: Court sprints (10 min)
                        </li>
                        <li className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full" />
                          Cool down & stretch (5 min)
                        </li>
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-400">
                    <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Rest day - Focus on recovery</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Wearable Data Inbox */}
            <Card className="bg-slate-900/90 backdrop-blur border-yellow-400/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl text-white flex items-center gap-2">
                      <Watch className="w-5 h-5 text-yellow-400" />
                      Wearable Data Inbox
                    </CardTitle>
                    <CardDescription className="text-slate-400">
                      Recent data from your connected devices
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" className="border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-slate-900">
                    <Plus className="w-4 h-4 mr-2" />
                    Connect Device
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {wearableData.length > 0 ? (
                  <div className="space-y-3">
                    {wearableData.map((data) => (
                      <motion.div
                        key={data.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700 hover:border-yellow-400/50 transition-all cursor-pointer"
                      >
                        <div className={`w-3 h-3 rounded-full ${data.is_processed ? 'bg-green-500' : 'bg-yellow-400 animate-pulse'}`} />

                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-semibold text-white">
                              {data.type === 'workout' && 'Workout Session'}
                              {data.type === 'recovery' && 'Recovery Data'}
                              {data.type === 'sleep' && 'Sleep Analysis'}
                              {data.type === 'readiness' && 'Readiness Score'}
                            </span>
                            <Badge variant="outline" className="text-xs border-slate-600 text-slate-400">
                              {data.device || 'Apple Watch'}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-slate-400">
                            <span>{new Date(data.recorded_at).toLocaleString()}</span>
                            {data.metrics.duration && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {data.metrics.duration} min
                              </span>
                            )}
                            {data.metrics.avg_heart_rate && (
                              <span className="flex items-center gap-1">
                                <Heart className="w-3 h-3" />
                                {data.metrics.avg_heart_rate} bpm
                              </span>
                            )}
                            {data.metrics.calories && (
                              <span className="flex items-center gap-1">
                                <Flame className="w-3 h-3" />
                                {data.metrics.calories} cal
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-right">
                          {!data.is_processed && (
                            <Badge className="bg-yellow-400/20 text-yellow-400 border-yellow-400/50">
                              New
                            </Badge>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Watch className="w-16 h-16 mx-auto mb-4 text-slate-600" />
                    <h3 className="text-lg font-semibold text-white mb-2">No Wearable Data Yet</h3>
                    <p className="text-sm text-slate-400 mb-4">Connect your devices to start tracking</p>
                    <div className="flex justify-center gap-4">
                      <Button variant="outline" size="sm" className="border-slate-600">
                        <Activity className="w-4 h-4 mr-2" />
                        Apple Health
                      </Button>
                      <Button variant="outline" size="sm" className="border-slate-600">
                        <Watch className="w-4 h-4 mr-2" />
                        Garmin
                      </Button>
                      <Button variant="outline" size="sm" className="border-slate-600">
                        <Heart className="w-4 h-4 mr-2" />
                        Polar
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-slate-900/90 backdrop-blur border-yellow-400/20 hover:border-yellow-400/40 transition-all cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-400 mb-1">Weekly Progress</p>
                      <p className="text-2xl font-bold text-white">4/5</p>
                      <p className="text-xs text-yellow-400">Workouts Complete</p>
                    </div>
                    <Target className="w-10 h-10 text-yellow-400 opacity-50" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-900/90 backdrop-blur border-yellow-400/20 hover:border-yellow-400/40 transition-all cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-400 mb-1">Next Milestone</p>
                      <p className="text-2xl font-bold text-white">Level {character.level + 1}</p>
                      <p className="text-xs text-yellow-400">{1000 - character.experience} XP to go</p>
                    </div>
                    <TrendingUp className="w-10 h-10 text-yellow-400 opacity-50" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}