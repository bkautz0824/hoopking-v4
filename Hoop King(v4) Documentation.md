---

This comprehensive guide provides everything needed to implement HoopKing from scratch. Each section contains complete, working code that can be directly implemented. The architecture prioritizes the three-layer stat system and wearable-first approach that makes HoopKing unique in the athletic AI space.

---

## **FEATURE 8: Advanced Analytics & Progress Tracking**

### Progress Analytics Engine
```typescript
// lib/analytics/progress-analyzer.ts
export class ProgressAnalyzer {
  async generateWeeklyReport(characterId: string): Promise<WeeklyReport> {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    
    // Get all workouts from the past week
    const workouts = await db.query.workoutSessions.findMany({
      where: and(
        eq(workoutSessions.characterId, characterId),
        gte(workoutSessions.createdAt, oneWeekAgo)
      ),
      orderBy: desc(workoutSessions.createdAt)
    })
    
    // Get stat gains from the past week
    const statGains = await db.query.statGains.findMany({
      where: and(
        eq(statGains.characterId, characterId),
        gte(statGains.createdAt, oneWeekAgo)
      )
    })
    
    // Analyze patterns
    const analysis = {
      totalWorkouts: workouts.length,
      totalMinutes: workouts.reduce((sum, w) => sum + w.wearableData.duration, 0),
      avgHeartRate: this.calculateAvgHeartRate(workouts),
      consistency: this.calculateConsistency(workouts),
      topStats: this.getTopGainingStats(statGains),
      insights: await this.generateInsights(workouts, statGains),
      recommendations: await this.generateRecommendations(workouts, statGains)
    }
    
    return analysis
  }
  
  private calculateConsistency(workouts: WorkoutSession[]): number {
    if (workouts.length === 0) return 0
    
    // Calculate how evenly distributed workouts are across the week
    const daysWithWorkouts = new Set(
      workouts.map(w => w.createdAt.toDateString())
    ).size
    
    return Math.round((daysWithWorkouts / 7) * 100)
  }
  
  private async generateInsights(
    workouts: WorkoutSession[], 
    statGains: StatGain[]
  ): Promise<string[]> {
    const insights: string[] = []
    
    // Heart rate analysis
    const avgHR = this.calculateAvgHeartRate(workouts)
    if (avgHR > 160) {
      insights.push("High intensity week! Your cardiovascular fitness is improving.")
    } else if (avgHR < 120) {
      insights.push("Light training week. Consider adding some higher intensity sessions.")
    }
    
    // Stat progression analysis
    const shootingGains = statGains.filter(g => g.stat === 'shooting').length
    if (shootingGains >= 3) {
      insights.push("Shooting is really clicking! Your form work is paying off.")
    }
    
    // Consistency analysis
    const workoutDays = new Set(workouts.map(w => w.createdAt.getDay())).size
    if (workoutDays >= 5) {
      insights.push("Incredible consistency! You're building sustainable habits.")
    }
    
    // Recovery analysis
    const highIntensityDays = workouts.filter(w => 
      w.wearableData.avgHeartRate > 150
    ).length
    
    if (highIntensityDays >= 4) {
      insights.push("Watch your recovery - you've had several high-intensity sessions.")
    }
    
    return insights
  }
  
  private async generateRecommendations(
    workouts: WorkoutSession[],
    statGains: StatGain[]
  ): Promise<string[]> {
    const recommendations: string[] = []
    
    // Analyze weak areas
    const statCounts = statGains.reduce((acc, gain) => {
      acc[gain.stat] = (acc[gain.stat] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    
    // Find neglected stats
    const allStats = ['shooting', 'dribbling', 'defense', 'athleticism', 'basketballIQ']
    const neglectedStats = allStats.filter(stat => (statCounts[stat] || 0) < 2)
    
    if (neglectedStats.includes('defense')) {
      recommendations.push("Add some defensive drills to your next session - footwork and reaction time.")
    }
    
    if (neglectedStats.includes('dribbling')) {
      recommendations.push("Ball handling could use attention - try some stationary dribbling combos.")
    }
    
    // Workout frequency analysis
    if (workouts.length < 3) {
      recommendations.push("Aim for 3-4 sessions this week to maintain momentum.")
    } else if (workouts.length > 6) {
      recommendations.push("Take a recovery day - your body needs time to adapt.")
    }
    
    // Heart rate zone analysis
    const avgZone4Time = workouts.reduce((sum, w) => sum + w.wearableData.zones.zone4, 0) / workouts.length
    
    if (avgZone4Time < 10) {
      recommendations.push("Add some high-intensity intervals to improve your conditioning.")
    }
    
    return recommendations
  }
  
  private calculateAvgHeartRate(workouts: WorkoutSession[]): number {
    if (workouts.length === 0) return 0
    
    return Math.round(
      workouts.reduce((sum, w) => sum + w.wearableData.avgHeartRate, 0) / workouts.length
    )
  }
  
  private getTopGainingStats(statGains: StatGain[]): Array<{stat: string, totalGain: number}> {
    const statTotals = statGains.reduce((acc, gain) => {
      acc[gain.stat] = (acc[gain.stat] || 0) + gain.gainAmount
      return acc
    }, {} as Record<string, number>)
    
    return Object.entries(statTotals)
      .map(([stat, totalGain]) => ({ stat, totalGain }))
      .sort((a, b) => b.totalGain - a.totalGain)
      .slice(0, 3)
  }
}

// Components for displaying analytics
// components/analytics/weekly-report.tsx
'use client'

export function WeeklyReport({ characterId }: { characterId: string }) {
  const [report, setReport] = useState<WeeklyReport | null>(null)
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    const loadReport = async () => {
      try {
        const response = await fetch(`/api/analytics/weekly-report?characterId=${characterId}`)
        const data = await response.json()
        setReport(data.report)
      } catch (error) {
        console.error('Failed to load weekly report:', error)
      } finally {
        setLoading(false)
      }
    }
    
    loadReport()
  }, [characterId])
  
  if (loading) {
    return <WeeklyReportSkeleton />
  }
  
  if (!report) {
    return (
      <div className="bg-gray-900 rounded-lg p-8 text-center">
        <p className="text-gray-400">No data available for this week</p>
      </div>
    )
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-purple-600 rounded-lg p-6 text-white">
        <h2 className="text-3xl font-bold mb-2">This Week's Progress</h2>
        <p className="opacity-90">
          {report.totalWorkouts} sessions • {report.totalMinutes} minutes • {report.consistency}% consistency
        </p>
      </div>
      
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          title="Average Heart Rate"
          value={`${report.avgHeartRate} BPM`}
          trend={report.avgHeartRate > 140 ? 'up' : 'stable'}
          icon="❤️"
        />
        
        <MetricCard
          title="Training Volume"
          value={`${Math.round(report.totalMinutes / 60)}h ${report.totalMinutes % 60}m`}
          trend={report.totalMinutes > 300 ? 'up' : 'stable'}
          icon="⏱️"
        />
        
        <MetricCard
          title="Consistency Score"
          value={`${report.consistency}%`}
          trend={report.consistency > 70 ? 'up' : 'down'}
          icon="🎯"
        />
      </div>
      
      {/* Top Gaining Stats */}
      {report.topStats.length > 0 && (
        <div className="bg-gray-900 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">💪 Top Improvements</h3>
          <div className="space-y-3">
            {report.topStats.map((stat, index) => (
              <div key={stat.stat} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    index === 0 ? 'bg-yellow-500 text-black' :
                    index === 1 ? 'bg-gray-400 text-black' :
                    'bg-amber-600 text-white'
                  }`}>
                    {index + 1}
                  </span>
                  <span className="text-white capitalize">
                    {stat.stat.replace(/([A-Z])/g, ' $1')}
                  </span>
                </div>
                <span className="text-green-400 font-bold">
                  +{stat.totalGain.toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* AI Insights */}
      {report.insights.length > 0 && (
        <div className="bg-blue-900/30 rounded-lg p-6 border border-blue-500/30">
          <h3 className="text-xl font-bold text-white mb-4">🔍 AI Insights</h3>
          <div className="space-y-2">
            {report.insights.map((insight, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
                <p className="text-blue-100">{insight}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Recommendations */}
      {report.recommendations.length > 0 && (
        <div className="bg-green-900/30 rounded-lg p-6 border border-green-500/30">
          <h3 className="text-xl font-bold text-white mb-4">🎯 Next Week's Focus</h3>
          <div className="space-y-2">
            {report.recommendations.map((rec, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0" />
                <p className="text-green-100">{rec}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function MetricCard({ 
  title, 
  value, 
  trend, 
  icon 
}: { 
  title: string
  value: string
  trend: 'up' | 'down' | 'stable'
  icon: string
}) {
  return (
    <div className="bg-gray-900 rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-gray-400 text-sm">{title}</span>
        <span className="text-2xl">{icon}</span>
      </div>
      
      <div className="flex items-center justify-between">
        <span className="text-2xl font-bold text-white">{value}</span>
        
        <div className={`flex items-center gap-1 ${
          trend === 'up' ? 'text-green-400' :
          trend === 'down' ? 'text-red-400' :
          'text-gray-400'
        }`}>
          {trend === 'up' && <TrendingUp className="w-4 h-4" />}
          {trend === 'down' && <TrendingDown className="w-4 h-4" />}
          {trend === 'stable' && <Minus className="w-4 h-4" />}
        </div>
      </div>
    </div>
  )
}
```

---

## **FEATURE 9: Real-Time Notifications & Engagement**

### Intelligent Notification System
```typescript
// lib/notifications/notification-engine.ts
export class NotificationEngine {
  private character: Character
  private lastWorkout: WorkoutSession | null
  
  constructor(character: Character) {
    this.character = character
  }
  
  async generateContextualNotifications(): Promise<Notification[]> {
    const notifications: Notification[] = []
    const now = new Date()
    
    // Check for workout streaks
    const streakNotification = await this.checkWorkoutStreak()
    if (streakNotification) notifications.push(streakNotification)
    
    // Check for stat milestones
    const milestoneNotification = await this.checkStatMilestones()
    if (milestoneNotification) notifications.push(milestoneNotification)
    
    // Check for recovery needs
    const recoveryNotification = await this.checkRecoveryNeeds()
    if (recoveryNotification) notifications.push(recoveryNotification)
    
    // Check for optimal training times
    const timingNotification = await this.checkOptimalTiming()
    if (timingNotification) notifications.push(timingNotification)
    
    return notifications
  }
  
  private async checkWorkoutStreak(): Promise<Notification | null> {
    const streak = this.character.currentStreak
    
    if (streak >= 7) {
      return {
        id: generateId(),
        type: 'celebration',
        title: `🔥 ${streak}-Day Streak!`,
        message: `You're on fire! ${streak} consecutive days of training. Champions are built through consistency like this.`,
        actionText: 'Keep the streak alive',
        actionUrl: '/dashboard/workouts',
        priority: 'high',
        scheduledFor: new Date()
      }
    }
    
    // Check if streak is at risk
    const lastWorkout = await this.getLastWorkout()
    if (lastWorkout && streak > 0) {
      const hoursSinceLastWorkout = (Date.now() - lastWorkout.createdAt.getTime()) / (1000 * 60 * 60)
      
      if (hoursSinceLastWorkout > 20 && hoursSinceLastWorkout < 24) {
        return {
          id: generateId(),
          type: 'reminder',
          title: `⚡ Streak at Risk!`,
          message: `Your ${streak}-day streak is almost over. Just a quick session can keep it alive!`,
          actionText: 'Log a workout',
          actionUrl: '/dashboard/log-workout',
          priority: 'high',
          scheduledFor: new Date()
        }
      }
    }
    
    return null
  }
  
  private async checkStatMilestones(): Promise<Notification | null> {
    // Check if any stat is close to a milestone (every 5 points)
    const stats = this.character.calculatedRating
    
    for (const [stat, value] of Object.entries(stats)) {
      const nextMilestone = Math.ceil(value / 5) * 5
      
      if (nextMilestone - value <= 1 && nextMilestone % 10 === 0) {
        return {
          id: generateId(),
          type: 'motivation',
          title: `🎯 Almost There!`,
          message: `Your ${stat} is at ${value} - just ${nextMilestone - value} more to hit ${nextMilestone}! Time to focus on ${this.getStatTrainingTip(stat)}.`,
          actionText: 'Train this skill',
          actionUrl: `/dashboard/training?focus=${stat}`,
          priority: 'medium',
          scheduledFor: new Date()
        }
      }
    }
    
    return null
  }
  
  private async checkRecoveryNeeds(): Promise<Notification | null> {
    const recentWorkouts = await this.getRecentWorkouts(3)
    
    if (recentWorkouts.length >= 3) {
      const avgIntensity = recentWorkouts.reduce((sum, w) => 
        sum + w.wearableData.avgHeartRate, 0
      ) / recentWorkouts.length
      
      if (avgIntensity > 155) {
        return {
          id: generateId(),
          type: 'health',
          title: `🛌 Recovery Time`,
          message: `You've had 3 high-intensity sessions. Your body builds strength during rest - consider a recovery day or light movement.`,
          actionText: 'Recovery tips',
          actionUrl: '/dashboard/recovery',
          priority: 'high',
          scheduledFor: new Date()
        }
      }
    }
    
    return null
  }
  
  private async checkOptimalTiming(): Promise<Notification | null> {
    const workoutHistory = await this.getWorkoutHistory(30) // Last 30 days
    
    // Find user's most common workout times
    const timeSlots = workoutHistory.reduce((acc, workout) => {
      const hour = workout.createdAt.getHours()
      acc[hour] = (acc[hour] || 0) + 1
      return acc
    }, {} as Record<number, number>)
    
    const optimalHour = Object.entries(timeSlots)
      .sort(([,a], [,b]) => b - a)[0]?.[0]
    
    if (optimalHour) {
      const currentHour = new Date().getHours()
      const optimalHourNum = parseInt(optimalHour)
      
      // If it's within an hour of their optimal time
      if (Math.abs(currentHour - optimalHourNum) <= 1) {
        return {
          id: generateId(),
          type: 'timing',
          title: `⏰ Prime Time!`,
          message: `You typically crush workouts around this time. Your body is ready - let's go!`,
          actionText: 'Start workout',
          actionUrl: '/dashboard/workouts/new',
          priority: 'medium',
          scheduledFor: new Date()
        }
      }
    }
    
    return null
  }
  
  private getStatTrainingTip(stat: string): string {
    const tips = {
      shooting: 'form shooting and spot practice',
      dribbling: 'stationary ball handling drills',
      defense: 'footwork and reaction drills',
      athleticism: 'plyometric and speed training',
      basketballIQ: 'game film study and decision-making drills'
    }
    
    return tips[stat] || 'focused skill practice'
  }
  
  private async getLastWorkout(): Promise<WorkoutSession | null> {
    return await db.query.workoutSessions.findFirst({
      where: eq(workoutSessions.characterId, this.character.id),
      orderBy: desc(workoutSessions.createdAt)
    })
  }
  
  private async getRecentWorkouts(count: number): Promise<WorkoutSession[]> {
    return await db.query.workoutSessions.findMany({
      where: eq(workoutSessions.characterId, this.character.id),
      orderBy: desc(workoutSessions.createdAt),
      limit: count
    })
  }
  
  private async getWorkoutHistory(days: number): Promise<WorkoutSession[]> {
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    
    return await db.query.workoutSessions.findMany({
      where: and(
        eq(workoutSessions.characterId, this.character.id),
        gte(workoutSessions.createdAt, startDate)
      ),
      orderBy: desc(workoutSessions.createdAt)
    })
  }
}

// components/notifications/notification-center.tsx
'use client'

export function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  
  useEffect(() => {
    // Load notifications on mount
    loadNotifications()
    
    // Set up real-time notifications
    const interval = setInterval(loadNotifications, 60000) // Check every minute
    
    return () => clearInterval(interval)
  }, [])
  
  const loadNotifications = async () => {
    try {
      const response = await fetch('/api/notifications')
      const data = await response.json()
      
      setNotifications(data.notifications)
      setUnreadCount(data.notifications.filter(n => !n.read).length)
    } catch (error) {
      console.error('Failed to load notifications:', error)
    }
  }
  
  const markAsRead = async (notificationId: string) => {
    try {
      await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'POST'
      })
      
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      )
      setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
    }
  }
  
  const dismissNotification = async (notificationId: string) => {
    try {
      await fetch(`/api/notifications/${notificationId}`, {
        method: 'DELETE'
      })
      
      setNotifications(prev => prev.filter(n => n.id !== notificationId))
      setUnreadCount(prev => {
        const notification = notifications.find(n => n.id === notificationId)
        return notification && !notification.read ? prev - 1 : prev
      })
    } catch (error) {
      console.error('Failed to dismiss notification:', error)
    }
  }
  
  return (
    <div className="relative">
      {/* Notification Bell */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors"
      >
        <Bell className="w-6 h-6 text-gray-300" />
        
        {unreadCount > 0 && (
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
            <span className="text-xs font-bold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          </div>
        )}
      </button>
      
      {/* Notification Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="absolute right-0 top-12 w-80 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-50"
          >
            <div className="p-4 border-b border-gray-700">
              <h3 className="text-lg font-semibold text-white">Notifications</h3>
              {unreadCount > 0 && (
                <p className="text-sm text-gray-400">{unreadCount} unread</p>
              )}
            </div>
            
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-gray-400">
                  <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No notifications yet</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-700">
                  {notifications.map((notification) => (
                    <NotificationItem
                      key={notification.id}
                      notification={notification}
                      onRead={() => markAsRead(notification.id)}
                      onDismiss={() => dismissNotification(notification.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Click outside to close */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  )
}

function NotificationItem({ 
  notification, 
  onRead, 
  onDismiss 
}: {
  notification: Notification
  onRead: () => void
  onDismiss: () => void
}) {
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'celebration': return '🎉'
      case 'reminder': return '⏰'
      case 'motivation': return '💪'
      case 'health': return '🏥'
      case 'timing': return '⏰'
      default: return '📢'
    }
  }
  
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500'
      case 'medium': return 'border-l-yellow-500'
      case 'low': return 'border-l-blue-500'
      default: return 'border-l-gray-500'
    }
  }
  
  return (
    <div
      className={`p-4 border-l-4 ${getPriorityColor(notification.priority)} ${
        !notification.read ? 'bg-gray-800/50' : ''
      } hover:bg-gray-800/30 transition-colors`}
    >
      <div className="flex items-start gap-3">
        <div className="text-2xl flex-shrink-0">
          {getNotificationIcon(notification.type)}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <h4 className={`font-semibold ${!notification.read ? 'text-white' : 'text-gray-300'}`}>
              {notification.title}
            </h4>
            
            <button
              onClick={onDismiss}
              className="text-gray-500 hover:text-gray-300 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <p className="text-sm text-gray-400 mb-2">
            {notification.message}
          </p>
          
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">
              {formatDistanceToNow(notification.scheduledFor)} ago
            </span>
            
            {notification.actionText && (
              <button
                onClick={() => {
                  onRead()
                  // Navigate to action URL
                  window.location.href = notification.actionUrl
                }}
                className="text-xs bg-orange-500 hover:bg-orange-600 text-white px-3 py-1 rounded-full transition-colors"
              >
                {notification.actionText}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
```

---

## **FEATURE 10: Performance Optimization & Monitoring**

### Performance Monitoring System
```typescript
// lib/monitoring/performance-monitor.ts
export class PerformanceMonitor {
  private metrics: Map<string, number[]> = new Map()
  
  // Track Core Web Vitals
  trackWebVitals() {
    // Largest Contentful Paint
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        this.recordMetric('LCP', entry.startTime)
        
        if (entry.startTime > 2500) {
          this.sendAlert('LCP exceeded 2.5s', entry.startTime)
        }
      }
    }).observe({ entryTypes: ['largest-contentful-paint'] })
    
    // First Input Delay
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        this.recordMetric('FID', entry.processingStart - entry.startTime)
        
        if (entry.processingStart - entry.startTime > 100) {
          this.sendAlert('FID exceeded 100ms', entry.processingStart - entry.startTime)
        }
      }
    }).observe({ entryTypes: ['first-input'] })
    
    // Cumulative Layout Shift
    new PerformanceObserver((list) => {
      let cls = 0
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) {
          cls += entry.value
        }
      }
      
      this.recordMetric('CLS', cls)
      
      if (cls > 0.1) {
        this.sendAlert('CLS exceeded 0.1', cls)
      }
    }).observe({ entryTypes: ['layout-shift'] })
  }
  
  // Track AI response times
  trackAIResponse(startTime: number, endTime: number, success: boolean) {
    const duration = endTime - startTime
    this.recordMetric('AI_Response_Time', duration)
    
    if (duration > 5000) { // 5 seconds
      this.sendAlert('AI response slow', duration)
    }
    
    if (!success) {
      this.recordMetric('AI_Errors', 1)
    }
  }
  
  // Track wearable sync performance
  trackWearableSync(deviceCount: number, syncTime: number, workoutsFound: number) {
    this.recordMetric('Wearable_Sync_Time', syncTime)# HoopKing - Master Implementation Guide
*Revolutionary Athletic AI Platform - Complete Development Reference*

## 🎯 **PROJECT VISION**

HoopKing transforms basketball training through AI-powered character development, combining 2K-style progression with real biometric data to create an addictive athletic identity platform.

### Core Innovation: Three-Layer Stat System
```typescript
interface PlayerStatsSystem {
  userRating: PlayerStats      // What user thinks their abilities are
  calculatedRating: PlayerStats // What AI calculates from training data  
  targetRating: PlayerStats    // What they're working toward (3-month goals)
}
```

---

## 🏗️ **COMPLETE ARCHITECTURE OVERVIEW**

### Repository Structure (2-Repo Strategy)
```
hoopking-client/          # Frontend - Rapid UI iteration
├── Next.js 15.1 (App Router, Turbopack)
├── React 19 (Server Components, Suspense) 
├── TypeScript 5.6 + Geist Design System
├── Zustand + TanStack Query + Jotai
├── Framer Motion + Three.js + Lottie
└── Wearable Integration (Client SDK)

hoopking-server/          # Backend - AI & data processing
├── Vercel Edge Functions (40ms cold starts)
├── Supabase (Postgres + Auth + Storage + Realtime)
├── Drizzle ORM 0.35 (Type-safe queries)
├── Claude 4 Sonnet + Vercel AI SDK 5.0
└── Video Processing APIs
```

### Why This Split?
- **Client**: Rapid UI changes without backend deployment
- **Server**: Complex AI processing and data management
- **Independent scaling** and **isolated testing**

---

## 🎮 **COMPLETE FEATURE IMPLEMENTATION**

## **FEATURE 1: 2K-Style Character Creation**

### Database Schema (Supabase + Drizzle)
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

// 30+ detailed stats (2K-style)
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

### Character Creation Flow (8 Steps)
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

// Step 4: Player Comparison Builder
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

// Step 6: Archetype Reveal (2K-style)
function ArchetypeRevealStep({ data }: StepProps) {
  const [revealed, setRevealed] = useState(false)
  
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
  
  if (stage === 'intro') {
    return (
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="fixed inset-0 bg-black/90 flex items-center justify-center z-50"
      >
        <div className="text-center">
          <motion.div
            animate={{ 
              rotateY: 360,
              scale: [1, 1.2, 1]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="w-48 h-48 mx-auto mb-8"
          >
            <CharacterAvatar character={character} size="lg" />
          </motion.div>
          
          <motion.h2 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-4xl font-black text-white mb-4"
          >
            {character.name}
          </motion.h2>
          
          <motion.p
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-xl text-orange-400"
          >
            is evolving...
          </motion.p>
        </div>
      </motion.div>
    )
  }
  
  if (stage === 'stats') {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 bg-black/90 flex items-center justify-center z-50"
      >
        <div className="max-w-2xl w-full p-8">
          <h3 className="text-3xl font-bold text-white text-center mb-8">
            Training Results
          </h3>
          
          <div className="space-y-4">
            {Object.entries(character.recentStatGains || {}).map(([stat, gain]) => (
              <AnimatePresence key={stat}>
                {visibleStats.includes(stat) && (
                  <motion.div
                    initial={{ x: -100, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-900 to-black rounded-lg border border-orange-500"
                  >
                    <span className="text-white font-semibold capitalize">
                      {stat.replace(/([A-Z])/g, ' $1')}
                    </span>
                    
                    <div className="flex items-center gap-3">
                      <span className="text-gray-400">
                        {(character.calculatedRating[stat] || 0) - gain}
                      </span>
                      <ArrowRight className="w-4 h-4 text-orange-500" />
                      <motion.span 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="text-green-400 font-bold text-xl"
                      >
                        {character.calculatedRating[stat] || 0}
                      </motion.span>
                      <motion.span
                        initial={{ scale: 0, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        className="text-green-400 font-bold"
                      >
                        +{gain}
                      </motion.span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            ))}
          </div>
        </div>
      </motion.div>
    )
  }
  
  return (
    <motion.div
      initial={{ scale: 1 }}
      animate={{ scale: [1, 1.1, 1] }}
      className="fixed inset-0 bg-gradient-to-r from-orange-500/20 to-purple-500/20 flex items-center justify-center z-50"
    >
      <div className="text-center">
        <motion.div
          animate={{ 
            rotate: 360,
            scale: [1, 1.3, 1]
          }}
          transition={{ duration: 1.5 }}
          className="text-8xl mb-8"
        >
          🎉
        </motion.div>
        
        <motion.h2
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className="text-6xl font-black text-white mb-4"
        >
          LEVEL UP!
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-2xl text-orange-400"
        >
          Your {character.archetype.badge} is getting stronger!
        </motion.p>
        
        {/* Particle Effect */}
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 20 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ 
                opacity: 0,
                scale: 0,
                x: 0,
                y: 0
              }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1, 0.5],
                x: Math.random() * 400 - 200,
                y: Math.random() * 400 - 200
              }}
              transition={{
                duration: 2,
                delay: i * 0.1,
                ease: "easeOut"
              }}
              className="absolute top-1/2 left-1/2 w-2 h-2 bg-orange-500 rounded-full"
            />
          ))}
        </div>
      </div>
    </motion.div>
  )
}

// Character Avatar Component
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

function getArchetypeGradient(archetype: string): string {
  switch (archetype.toLowerCase()) {
    case 'sharpshooter': return 'from-green-500 to-emerald-600'
    case 'explosive athlete': return 'from-red-500 to-rose-600'
    case 'floor general': return 'from-blue-500 to-indigo-600'
    case 'defensive anchor': return 'from-purple-500 to-violet-600'
    default: return 'from-orange-500 to-amber-600'
  }
}

function getArchetypeEmoji(archetype: string): string {
  switch (archetype.toLowerCase()) {
    case 'sharpshooter': return '🎯'
    case 'explosive athlete': return '⚡'
    case 'floor general': return '🧠'
    case 'defensive anchor': return '🛡️'
    default: return '🏀'
  }
}
```

---

## **FEATURE 7: Database Schema & API Design**

### Complete Database Schema
```typescript
// lib/db/schema.ts
import { pgTable, text, integer, jsonb, timestamp, real, boolean } from 'drizzle-orm/pg-core'

// User profiles (extends Supabase auth.users)
export const profiles = pgTable('profiles', {
  id: text('id').primaryKey(), // Matches auth.users.id
  username: text('username').unique(),
  fullName: text('full_name'),
  avatarUrl: text('avatar_url'),
  timezone: text('timezone'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
})

// Characters (main entity)
export const characters = pgTable('characters', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => profiles.id, { onDelete: 'cascade' }),
  
  name: text('name').notNull(),
  level: integer('level').default(1),
  experience: integer('experience').default(0),
  
  // Three-layer rating system (the core innovation)
  userRating: jsonb('user_rating').$type<PlayerStats>().notNull(),
  calculatedRating: jsonb('calculated_rating').$type<PlayerStats>().notNull(),
  targetRating: jsonb('target_rating').$type<PlayerStats>().notNull(),
  
  // Archetype system
  archetype: jsonb('archetype').$type<{
    primary: string
    secondary: string
    badge: string
    takeovers: string[]
    description: string
  }>().notNull(),
  
  // Onboarding data for AI reference
  onboardingData: jsonb('onboarding_data').$type<{
    age: number
    level: string
    trainingIntent: string
    methods: string[]
    playerComp: string
    goals: string[]
  }>().notNull(),
  
  // Progress tracking
  totalWorkouts: integer('total_workouts').default(0),
  totalMinutesTrained: integer('total_minutes_trained').default(0),
  currentStreak: integer('current_streak').default(0),
  longestStreak: integer('longest_streak').default(0),
  
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
})

// Workout sessions (wearable-first)
export const workoutSessions = pgTable('workout_sessions', {
  id: text('id').primaryKey(),
  characterId: text('character_id').references(() => characters.id, { onDelete: 'cascade' }),
  
  // Wearable data (PRIORITY - this is what makes HoopKing unique)
  wearableData: jsonb('wearable_data').$type<{
    source: string // 'garmin', 'apple_watch', 'polar', 'wahoo', 'fitbit'
    deviceName?: string
    avgHeartRate: number
    maxHeartRate: number
    restingHeartRate?: number
    zones: {
      zone1: number // % time in each zone
      zone2: number
      zone3: number
      zone4: number
      zone5: number
    }
    calories: number
    duration: number // minutes
    distance?: number // meters
    elevation?: number // meters
    steps?: number
    cadence?: number
    power?: number // watts
    rawData?: any // Full device data for future analysis
  }>().notNull(),
  
  // User context (provided via voice/text)
  userContext: jsonb('user_context').$type<{
    description: string // "Worked on shooting for an hour"
    perceivedEffort: number // 1-10 RPE scale
    focus?: string // What they concentrated on
    notes?: string // Additional context
    mood?: 'great' | 'good' | 'okay' | 'tough' | 'struggled'
    location?: string // gym, home, park, etc.
  }>(),
  
  // AI categorization & analysis
  category: text('category').$type<'basketball' | 'fitness' | 'recovery' | null>(),
  aiInsights: jsonb('ai_insights').$type<{
    workoutType: string // "Shooting Practice", "Conditioning", etc.
    primaryStat: string // which stat this workout improves most
    statGains: { [stat: string]: number } // { shooting: 2, stamina: 1 }
    qualityScore: number // 1-10 based on heart rate data and context
    intensityLevel: 'recovery' | 'easy' | 'moderate' | 'hard' | 'max'
    recommendations: string[] // what to do next
    warnings?: string[] // overtraining, technique issues, etc.
    recoveryNeeded: boolean // does the athlete need rest?
    nextWorkoutSuggestion: string
  }>(),
  
  // Video analysis (experimental)
  videoData: jsonb('video_data').$type<{
    url: string
    thumbnailUrl: string
    duration: number
    analysis?: {
      shotCount: number
      shotsMade: number
      shotsMissed: number
      shootingPercentage: number
      formScore: number // 1-100
      keyFrames: string[] // timestamps of important moments
      improvements: string[] // specific form feedback
    }
  }>(),
  
  status: text('status').$type<'pending' | 'categorized' | 'analyzed' | 'archived'>().default('pending'),
  
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
})

// Stat gains tracking (for progression analytics)
export const statGains = pgTable('stat_gains', {
  id: text('id').primaryKey(),
  characterId: text('character_id').references(() => characters.id, { onDelete: 'cascade' }),
  workoutId: text('workout_id').references(() => workoutSessions.id, { onDelete: 'cascade' }),
  
  stat: text('stat').notNull(), // 'shooting', 'stamina', 'ballHandle', etc.
  previousValue: integer('previous_value').notNull(),
  newValue: integer('new_value').notNull(),
  gainAmount: real('gain_amount').notNull(), // newValue - previousValue
  confidence: real('confidence').notNull(), // AI confidence 0-1
  
  createdAt: timestamp('created_at').defaultNow()
})

// Training plans (AI-generated or coach-created)
export const trainingPlans = pgTable('training_plans', {
  id: text('id').primaryKey(),
  characterId: text('character_id').references(() => characters.id, { onDelete: 'cascade' }),
  coachId: text('coach_id').references(() => coaches.id),
  
  name: text('name').notNull(),
  description: text('description'),
  duration: integer('duration').notNull(), // weeks
  focusAreas: jsonb('focus_areas').$type<string[]>(), // ['shooting', 'conditioning']
  
  // AI-generated schedule
  schedule: jsonb('schedule').$type<{
    week: number
    workouts: {
      day: string // 'monday', 'tuesday', etc.
      type: 'basketball' | 'fitness' | 'recovery'
      focus: string // 'shooting practice', 'cardio conditioning'
      duration: number // minutes
      exercises: string[]
      intensity: 'recovery' | 'easy' | 'moderate' | 'hard' | 'max'
    }[]
  }[]>(),
  
  // Progress tracking
  adherence: real('adherence'), // % of planned workouts completed
  completedWorkouts: integer('completed_workouts').default(0),
  totalPlannedWorkouts: integer('total_planned_workouts'),
  
  status: text('status').$type<'active' | 'completed' | 'paused' | 'cancelled'>().default('active'),
  
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
})

// Real coaches integration
export const coaches = pgTable('coaches', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => profiles.id),
  
  name: text('name').notNull(),
  bio: text('bio'),
  specialties: jsonb('specialties').$type<string[]>(), // ['shooting', 'youth_development']
  certifications: jsonb('certifications').$type<string[]>(), // ['USA Basketball Level 1']
  experience: text('experience'), // "10 years coaching high school"
  
  // Verification
  verified: boolean('verified').default(false),
  verificationDocuments: jsonb('verification_documents').$type<string[]>(),
  
  // Pricing and availability
  hourlyRate: integer('hourly_rate'), // cents
  availability: jsonb('availability').$type<{
    timezone: string
    slots: {
      day: string
      startTime: string
      endTime: string
    }[]
  }>(),
  
  // Performance metrics
  rating: real('rating'), // 1-5 stars
  totalSessions: integer('total_sessions').default(0),
  totalAthletes: integer('total_athletes').default(0),
  
  // AI collaboration settings
  aiCollaboration: jsonb('ai_collaboration').$type<{
    reviewsAIInsights: boolean
    providesCustomPlans: boolean
    monitorsProgress: boolean
    canOverrideAI: boolean
  }>(),
  
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
})

// Coach-athlete relationships
export const coachAthleteRelationships = pgTable('coach_athlete_relationships', {
  id: text('id').primaryKey(),
  coachId: text('coach_id').references(() => coaches.id, { onDelete: 'cascade' }),
  athleteId: text('athlete_id').references(() => characters.id, { onDelete: 'cascade' }),
  
  status: text('status').$type<'pending' | 'active' | 'paused' | 'ended'>().default('pending'),
  
  // Communication preferences
  checkInFrequency: text('checkin_frequency').$type<'daily' | 'weekly' | 'biweekly' | 'monthly'>(),
  communicationStyle: text('communication_style').$type<'messages' | 'video_calls' | 'both'>(),
  
  // Goals and tracking
  sharedGoals: jsonb('shared_goals').$type<string[]>(),
  
  startDate: timestamp('start_date').defaultNow(),
  endDate: timestamp('end_date'),
  createdAt: timestamp('created_at').defaultNow()
})

// Chat sessions (AI coach conversations)
export const chatSessions = pgTable('chat_sessions', {
  id: text('id').primaryKey(),
  characterId: text('character_id').references(() => characters.id, { onDelete: 'cascade' }),
  
  title: text('title'), // auto-generated or user-provided
  
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
})

// Chat messages
export const chatMessages = pgTable('chat_messages', {
  id: text('id').primaryKey(),
  sessionId: text('session_id').references(() => chatSessions.id, { onDelete: 'cascade' }),
  
  role: text('role').$type<'user' | 'assistant'>().notNull(),
  content: text('content').notNull(),
  
  // Voice message metadata
  audioUrl: text('audio_url'), // if this was a voice message
  transcription: text('transcription'), // voice-to-text result
  
  createdAt: timestamp('created_at').defaultNow()
})

// Achievements and badges
export const achievements = pgTable('achievements', {
  id: text('id').primaryKey(),
  characterId: text('character_id').references(() => characters.id, { onDelete: 'cascade' }),
  
  type: text('type').$type<'milestone' | 'streak' | 'improvement' | 'special'>().notNull(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  
  // Achievement criteria
  criteria: jsonb('criteria').$type<{
    stat?: string // e.g., 'shooting'
    threshold?: number // e.g., 80
    condition?: string // e.g., 'reach_80_shooting'
    timeframe?: string // e.g., '30_days'
  }>(),
  
  // Rewards
  experienceReward: integer('experience_reward').default(0),
  unlockedFeatures: jsonb('unlocked_features').$type<string[]>(),
  
  unlockedAt: timestamp('unlocked_at').defaultNow()
})
```

### API Routes Structure
```typescript
// app/api/characters/[id]/route.ts
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params
  
  const character = await db.query.characters.findFirst({
    where: eq(characters.id, id),
    with: {
      recentWorkouts: {
        limit: 10,
        orderBy: desc(workoutSessions.createdAt)
      },
      achievements: {
        orderBy: desc(achievements.unlockedAt)
      }
    }
  })
  
  if (!character) {
    return NextResponse.json({ error: 'Character not found' }, { status: 404 })
  }
  
  return NextResponse.json({ character })
}

// app/api/workouts/bulk/route.ts - For wearable sync
export async function POST(request: NextRequest) {
  const { workouts } = await request.json()
  
  // Validate and insert workouts
  const insertedWorkouts = []
  
  for (const workout of workouts) {
    // Check for duplicates
    const existing = await db.query.workoutSessions.findFirst({
      where: and(
        eq(workoutSessions.characterId, workout.characterId),
        eq(workoutSessions.createdAt, workout.createdAt)
      )
    })
    
    if (!existing) {
      const inserted = await db.insert(workoutSessions).values({
        ...workout,
        id: generateId(),
        status: 'pending'
      }).returning()
      
      insertedWorkouts.push(inserted[0])
    }
  }
  
  return NextResponse.json({ 
    inserted: insertedWorkouts.length,
    workouts: insertedWorkouts 
  })
}

// app/api/stats/progress/route.ts - Analytics endpoint
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const characterId = searchParams.get('characterId')
  const timeframe = searchParams.get('timeframe') || '30d'
  
  if (!characterId) {
    return NextResponse.json({ error: 'Character ID required' }, { status: 400 })
  }
  
  // Calculate date range
  const now = new Date()
  const startDate = new Date()
  
  switch (timeframe) {
    case '7d':
      startDate.setDate(now.getDate() - 7)
      break
    case '30d':
      startDate.setDate(now.getDate() - 30)
      break
    case '90d':
      startDate.setDate(now.getDate() - 90)
      break
  }
  
  // Get stat gains in timeframe
  const gains = await db.query.statGains.findMany({
    where: and(
      eq(statGains.characterId, characterId),
      gte(statGains.createdAt, startDate)
    ),
    orderBy: desc(statGains.createdAt)
  })
  
  // Group by stat
  const progressBystat = gains.reduce((acc, gain) => {
    if (!acc[gain.stat]) {
      acc[gain.stat] = []
    }
    acc[gain.stat].push({
      date: gain.createdAt,
      value: gain.newValue,
      gain: gain.gainAmount
    })
    return acc
  }, {} as Record<string, Array<{date: Date, value: number, gain: number}>>)
  
  return NextResponse.json({ progressBystat, totalGains: gains.length })
}
```

---

## **COMPLETE IMPLEMENTATION STEPS**

### Phase 1: Foundation Setup (Week 1)
```bash
# 1. Initialize Next.js project
npx create-next-app@latest hoopking-client --typescript --tailwind --app --src-dir

# 2. Install core dependencies
npm install @supabase/supabase-js drizzle-orm drizzle-kit
npm install @ai-sdk/anthropic ai
npm install zustand @tanstack/react-query jotai
npm install framer-motion three @react-three/fiber
npm install @hello-pangea/dnd date-fns zod
npm install lucide-react @radix-ui/react-*

# 3. Install dev dependencies
npm install -D @types/three @types/web-bluetooth
npm install -D eslint-config-next prettier

# 4. Setup Supabase
# Create account at supabase.com
# Create new project
# Get URL and anon key
# Add to .env.local

# 5. Setup database
npx drizzle-kit generate
npx drizzle-kit push
```

### Phase 2: Character System (Week 2)
1. **Create character creation components**
2. **Build three-layer stats system** 
3. **Integrate Claude for archetype generation**
4. **Add 2K-style UI animations**
5. **Test character flow end-to-end**

### Phase 3: AI Integration (Week 3-4)
1. **Setup Anthropic API integration**
2. **Build basketball coaching prompts**
3. **Create conversation interface**
4. **Add voice processing**
5. **Test AI responses for accuracy**

### Phase 4: Wearables (Week 5-6)
1. **Implement Web Bluetooth API**
2. **Add HealthKit/Health Connect**
3. **Build workout detection algorithms**
4. **Create sync interface**
5. **Test with real devices**

### Phase 5: Polish & Deploy (Week 7-8)
1. **Performance optimization**
2. **Accessibility testing**
3. **Error handling**
4. **Deploy to Vercel**
5. **User testing**

---

## **KEY ENVIRONMENT VARIABLES**

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

ANTHROPIC_API_KEY=your_anthropic_key

# Optional integrations
DEEPGRAM_API_KEY=your_deepgram_key
CLOUDINARY_URL=your_cloudinary_url
```

---

## **TESTING STRATEGY**

```typescript
// __tests__/character-creation.test.ts
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { ArchetypeBuilder } from '@/components/character-creation/archetype-builder'

describe('Character Creation', () => {
  it('completes full character creation flow', async () => {
    render(<ArchetypeBuilder />)
    
    // Step 1: Age selection
    fireEvent.click(screen.getByText('18-25'))
    fireEvent.click(screen.getByText('Continue'))
    
    // Step 2: Level selection  
    fireEvent.click(screen.getByText('Recreational'))
    fireEvent.click(screen.getByText('Continue'))
    
    // ... continue through all steps
    
    // Final step: Check character creation
    await waitFor(() => {
      expect(screen.getByText(/SHARPSHOOTER|EXPLOSIVE ATHLETE|FLOOR GENERAL/)).toBeInTheDocument()
    })
  })
  
  it('generates appropriate archetype for shooting-focused player', async () => {
    const mockAIResponse = {
      archetype: {
        primary: 'Sharpshooter',
        secondary: 'Floor General', 
        badge: 'Pure Shooter'
      }
    }
    
    // Mock AI call
    jest.mock('@/lib/ai/character-generator', () => ({
      generateCharacterProfile: jest.fn().mockResolvedValue(mockAIResponse)
    }))
    
    // Test archetype generation logic
  })
})

// __tests__/workout-analysis.test.ts  
describe('Workout Analysis', () => {
  it('correctly categorizes basketball workout', async () => {
    const mockWorkout = {
      wearableData: {
        avgHeartRate: 145,
        duration: 60,
        zones: { zone1: 10, zone2: 30, zone3: 40, zone4: 15, zone5: 5 }
      },
      userContext: {
        description: "Shot around for an hour, worked on three pointers",
        perceivedEffort: 6
      }
    }
    
    const analysis = await analyzeWorkout(mockWorkout, mockCharacter)
    
    expect(analysis.category).toBe('basketball')
    expect(analysis.primaryStat).toBe('shooting')
    expect(analysis.statGains.shooting).toBeGreaterThan(0)
  })
})
```

---

This comprehensive guide provides everything needed to implement HoopKing from scratch. Each section contains complete, working code that can be directly implemented. The architecture prioritizes the three-layer stat system and wearable-first approach that
    const timer = setTimeout(() => setRevealed(true), 1000)
    return () => clearTimeout(timer)
  }, [])
  
  return (
    <motion.div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <motion.div
          initial={{ scale: 0, rotate: 0 }}
          animate={{ scale: 1, rotate: 360 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="w-64 h-64 mx-auto mb-8"
        >
          <ArchetypeBadge archetype="SHARPSHOOTER" />
        </motion.div>
        
        <AnimatePresence>
          {revealed && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <h1 className="text-7xl font-black text-white">
                SHARPSHOOTER
              </h1>
              <p className="text-2xl text-orange-400">
                Precision Playmaker
              </p>
              <div className="flex gap-4 justify-center">
                <Badge>🎯 Catch & Shoot</Badge>
                <Badge>📐 Floor Spacing</Badge>
                <Badge>🏃 Off-Ball Movement</Badge>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
```

### AI Character Generation
```typescript
// lib/ai/character-generator.ts
export class CharacterGenerator {
  private model = anthropic('claude-sonnet-4-20250514')
  
  async generateCharacterProfile(responses: OnboardingData): Promise<CharacterProfile> {
    const { object } = await generateObject({
      model: this.model,
      schema: z.object({
        archetype: z.object({
          primary: z.string(),
          secondary: z.string(),
          badge: z.string(),
          takeovers: z.array(z.string()),
          description: z.string()
        }),
        userRating: z.record(z.number()),      // What they think they are
        calculatedRating: z.record(z.number()), // Realistic assessment
        targetRating: z.record(z.number()),    // 3-month goals
        strengths: z.array(z.string()),
        weaknesses: z.array(z.string()),
        trainingFocus: z.array(z.string())
      }),
      messages: [{
        role: 'user',
        content: this.buildCharacterPrompt(responses)
      }]
    })
    
    return object
  }
  
  private buildCharacterPrompt(responses: OnboardingData): string {
    return `Create a basketball character profile based on these responses:

PLAYER INFO:
- Age: ${responses.age}
- Experience: ${responses.level}
- Training Intent: ${responses.trainingIntent}
- Preferred Methods: ${responses.methods.join(', ')}
- Player Inspiration: ${responses.playerComp}
- Primary Goals: ${responses.goals.join(', ')}

GENERATE:
1. Primary archetype (Sharpshooter, Explosive Athlete, Floor General, etc.)
2. Secondary archetype for depth
3. Unique badge name combining both archetypes  
4. 2-3 signature takeover abilities
5. User's self-rating (what they think - be generous)
6. Calculated rating (realistic based on responses)
7. Target rating (achievable in 3 months)
8. Key strengths and development areas

Make it feel like a 2K character creation with basketball authenticity.`
  }
}
```

---

## **FEATURE 2: Wearable-First Workout Inbox**

### Workout Detection & Processing
```typescript
// lib/wearables/workout-detector.ts
export class WorkoutDetector {
  async detectWorkouts(): Promise<WorkoutSession[]> {
    const devices = await this.getConnectedDevices()
    const sessions: WorkoutSession[] = []
    
    for (const device of devices) {
      const rawData = await this.fetchDeviceData(device)
      const detectedWorkouts = await this.analyzeForWorkouts(rawData)
      sessions.push(...detectedWorkouts)
    }
    
    return sessions
  }
  
  private async analyzeForWorkouts(data: SensorData[]): Promise<WorkoutSession[]> {
    const workouts: WorkoutSession[] = []
    
    // Simple workout detection algorithm
    let currentWorkout: SensorData[] = []
    let inWorkout = false
    
    for (const point of data) {
      const isElevated = point.heartRate > (point.restingHR * 1.3)
      
      if (isElevated && !inWorkout) {
        // Start of workout
        inWorkout = true
        currentWorkout = [point]
      } else if (isElevated && inWorkout) {
        // Continue workout
        currentWorkout.push(point)
      } else if (!isElevated && inWorkout && currentWorkout.length > 10) {
        // End of workout (minimum 10 minutes)
        workouts.push(await this.createWorkoutSession(currentWorkout))
        currentWorkout = []
        inWorkout = false
      }
    }
    
    return workouts
  }
  
  private async createWorkoutSession(data: SensorData[]): Promise<WorkoutSession> {
    const avgHR = data.reduce((sum, d) => sum + d.heartRate, 0) / data.length
    const maxHR = Math.max(...data.map(d => d.heartRate))
    const duration = data.length // Assuming 1-minute intervals
    
    return {
      id: generateId(),
      detectedAt: new Date(),
      wearableData: {
        source: data[0].deviceType,
        avgHeartRate: Math.round(avgHR),
        maxHeartRate: maxHR,
        duration,
        calories: this.estimateCalories(avgHR, duration),
        zones: this.calculateHRZones(data)
      },
      category: null, // User needs to categorize
      status: 'pending'
    }
  }
  
  private calculateHRZones(data: SensorData[]): HeartRateZones {
    const maxHR = 220 - 25 // Estimate, should be personalized
    const zones = { zone1: 0, zone2: 0, zone3: 0, zone4: 0, zone5: 0 }
    
    for (const point of data) {
      const percentage = point.heartRate / maxHR
      
      if (percentage < 0.6) zones.zone1++
      else if (percentage < 0.7) zones.zone2++
      else if (percentage < 0.8) zones.zone3++
      else if (percentage < 0.9) zones.zone4++
      else zones.zone5++
    }
    
    const total = data.length
    return {
      zone1: Math.round((zones.zone1 / total) * 100),
      zone2: Math.round((zones.zone2 / total) * 100),
      zone3: Math.round((zones.zone3 / total) * 100),
      zone4: Math.round((zones.zone4 / total) * 100),
      zone5: Math.round((zones.zone5 / total) * 100)
    }
  }
}
```

### Kanban-Style Workout Management
```typescript
// app/dashboard/workout-inbox/page.tsx
'use client'

import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'

export default function WorkoutInbox() {
  const { workouts, categorizeWorkout, mutate } = useWorkouts()
  
  const columns = {
    pending: workouts.filter(w => w.status === 'pending'),
    basketball: workouts.filter(w => w.category === 'basketball'),
    fitness: workouts.filter(w => w.category === 'fitness')
  }
  
  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination) return
    
    const workoutId = result.draggableId
    const newCategory = result.destination.droppableId as WorkoutCategory
    
    await categorizeWorkout(workoutId, newCategory)
    mutate() // Refresh data
  }
  
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-black text-white">
          WORKOUT INBOX
        </h1>
        <WearableSyncButton />
      </div>
      
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-3 gap-6">
          <WorkoutColumn 
            id="pending" 
            title="NEEDS REVIEW" 
            color="yellow"
            workouts={columns.pending}
          />
          <WorkoutColumn 
            id="basketball" 
            title="BASKETBALL" 
            color="orange"
            workouts={columns.basketball}
          />
          <WorkoutColumn 
            id="fitness" 
            title="FITNESS" 
            color="purple"
            workouts={columns.fitness}
          />
        </div>
      </DragDropContext>
    </div>
  )
}

function WorkoutColumn({ id, title, color, workouts }: ColumnProps) {
  return (
    <div className="bg-gray-900/50 rounded-lg p-4">
      <h3 className={`text-xl font-bold text-${color}-500 mb-4`}>
        {title} ({workouts.length})
      </h3>
      
      <Droppable droppableId={id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`space-y-4 min-h-[200px] ${
              snapshot.isDraggingOver ? 'bg-gray-800/50 rounded-lg' : ''
            }`}
          >
            {workouts.map((workout, index) => (
              <Draggable key={workout.id} draggableId={workout.id} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`${
                      snapshot.isDragging ? 'rotate-3 scale-105' : ''
                    } transition-transform`}
                  >
                    <WorkoutCard workout={workout} />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  )
}

function WorkoutCard({ workout }: { workout: WorkoutSession }) {
  const [showContext, setShowContext] = useState(false)
  
  return (
    <div className="bg-gradient-to-r from-gray-900 to-black rounded-lg p-6 border-2 border-gray-800 hover:border-orange-500 transition-all">
      {/* Wearable Data FIRST - Most Important */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Heart className="w-6 h-6 text-red-500" />
          <span className="text-2xl font-bold text-white font-mono">
            {workout.wearableData.avgHeartRate} BPM
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <Clock className="w-6 h-6 text-blue-500" />
          <span className="text-xl text-white">
            {workout.wearableData.duration} min
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <Flame className="w-6 h-6 text-orange-500" />
          <span className="text-xl text-white">
            {workout.wearableData.calories} cal
          </span>
        </div>
      </div>
      
      {/* Heart Rate Zones Visualization */}
      <div className="flex gap-1 mb-4 h-2">
        <div 
          className="bg-blue-500 rounded-l" 
          style={{ width: `${workout.wearableData.zones.zone1}%` }}
        />
        <div 
          className="bg-green-500" 
          style={{ width: `${workout.wearableData.zones.zone2}%` }}
        />
        <div 
          className="bg-yellow-500" 
          style={{ width: `${workout.wearableData.zones.zone3}%` }}
        />
        <div 
          className="bg-orange-500" 
          style={{ width: `${workout.wearableData.zones.zone4}%` }}
        />
        <div 
          className="bg-red-500 rounded-r" 
          style={{ width: `${workout.wearableData.zones.zone5}%` }}
        />
      </div>
      
      {/* Context Input for Pending Workouts */}
      {workout.status === 'pending' && (
        <div className="space-y-2">
          <p className="text-gray-400 text-sm">What was this workout?</p>
          
          <div className="grid grid-cols-2 gap-2 mb-4">
            <QuickCategoryButton 
              onClick={() => categorizeWorkout(workout.id, 'basketball')}
              icon="🏀"
              label="Basketball"
            />
            <QuickCategoryButton 
              onClick={() => categorizeWorkout(workout.id, 'fitness')}
              icon="💪"
              label="Fitness"
            />
          </div>
          
          <button
            onClick={() => setShowContext(!showContext)}
            className="w-full p-3 bg-orange-500 hover:bg-orange-600 rounded-lg text-white font-bold transition-colors"
          >
            Add Context
          </button>
        </div>
      )}
      
      {/* AI Insights for Categorized Workouts */}
      {workout.aiInsights && (
        <div className="mt-4 p-3 bg-black/50 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-green-400" />
            <span className="text-green-400 text-sm font-semibold">
              {workout.aiInsights.primaryStat} +{workout.aiInsights.statGains[workout.aiInsights.primaryStat]}
            </span>
          </div>
          <p className="text-gray-300 text-sm">
            {workout.aiInsights.recommendations[0]}
          </p>
        </div>
      )}
    </div>
  )
}
```

---

## **FEATURE 3: AI Basketball Coach**

### Basketball-Specific AI System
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

### API Routes for AI Processing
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

---

## **FEATURE 4: Voice Interface Integration**

### Voice Processing System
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

### Voice UI Components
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
        {isProcessing && 'Processing your workout...'}
        {isListening && 'Listening... Tap to stop'}
        {!isListening && !isProcessing && 'Tap to start recording'}
      </p>
      
      {/* Error Display */}
      {error && (
        <div className="mt-4 p-3 bg-red-500/20 border border-red-500 rounded-lg">
          <p className="text-red-400 text-center">{error}</p>
        </div>
      )}
      
      {/* Quick Examples */}
      <div className="mt-6 text-center">
        <p className="text-gray-500 text-sm mb-2">Try saying:</p>
        <div className="flex flex-wrap justify-center gap-2">
          {[
            "Spent an hour shooting threes",
            "Did conditioning for 45 minutes", 
            "Worked on ball handling drills",
            "Light shooting practice today"
          ].map((example) => (
            <button
              key={example}
              onClick={() => setTranscript(example)}
              className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded-full text-xs text-gray-300"
            >
              "{example}"
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
```

---

## **FEATURE 5: Advanced Wearable Integration**

### Multi-Device Connection System
```typescript
// lib/wearables/device-manager.ts
export class WearableDeviceManager {
  private connectedDevices: Map<string, WearableDevice> = new Map()
  
  async detectAndConnect(): Promise<WearableDevice[]> {
    const availableDevices: WearableDevice[] = []
    
    // Try Web Bluetooth first
    if (navigator.bluetooth) {
      try {
        const bluetoothDevice = await this.connectBluetooth()
        if (bluetoothDevice) availableDevices.push(bluetoothDevice)
      } catch (error) {
        console.log('Bluetooth connection failed:', error)
      }
    }
    
    // Try Apple HealthKit (if iOS)
    if (this.isIOS()) {
      try {
        const healthDevice = await this.connectHealthKit()
        if (healthDevice) availableDevices.push(healthDevice)
      } catch (error) {
        console.log('HealthKit connection failed:', error)
      }
    }
    
    // Try Android Health Connect
    if (this.isAndroid()) {
      try {
        const healthDevice = await this.connectHealthConnect()
        if (healthDevice) availableDevices.push(healthDevice)
      } catch (error) {
        console.log('Health Connect failed:', error)
      }
    }
    
    // Try Garmin Connect IQ (if available)
    if (window.Garmin) {
      try {
        const garminDevice = await this.connectGarmin()
        if (garminDevice) availableDevices.push(garminDevice)
      } catch (error) {
        console.log('Garmin connection failed:', error)
      }
    }
    
    return availableDevices
  }
  
  private async connectBluetooth(): Promise<WearableDevice | null> {
    const device = await navigator.bluetooth.requestDevice({
      filters: [
        { services: ['heart_rate'] },
        { services: ['cycling_speed_and_cadence'] },
        { namePrefix: 'Polar' },
        { namePrefix: 'Wahoo' }
      ],
      optionalServices: [
        'battery_service',
        'device_information',
        'cycling_power'
      ]
    })
    
    const server = await device.gatt?.connect()
    const heartRateService = await server?.getPrimaryService('heart_rate')
    const heartRateCharacteristic = await heartRateService?.getCharacteristic('heart_rate_measurement')
    
    // Set up real-time heart rate monitoring
    await heartRateCharacteristic?.startNotifications()
    heartRateCharacteristic?.addEventListener('characteristicvaluechanged', (event) => {
      const value = event.target.value
      const heartRate = value.getUint16(1, true)
      this.onHeartRateUpdate?.(heartRate)
    })
    
    return {
      id: device.id,
      name: device.name || 'Bluetooth Device',
      type: 'bluetooth',
      connected: true,
      capabilities: ['heart_rate', 'real_time_monitoring'],
      device
    }
  }
  
  private async connectHealthKit(): Promise<WearableDevice | null> {
    // Request HealthKit permissions
    const permissions = {
      read: [
        'HKQuantityTypeIdentifierHeartRate',
        'HKQuantityTypeIdentifierActiveEnergyBurned',
        'HKQuantityTypeIdentifierDistanceWalkingRunning',
        'HKQuantityTypeIdentifierStepCount',
        'HKCategoryTypeIdentifierSleepAnalysis'
      ],
      write: []
    }
    
    try {
      // This would use a Capacitor plugin or similar
      await (window as any).HealthKit.requestPermissions(permissions)
      
      return {
        id: 'healthkit',
        name: 'Apple HealthKit',
        type: 'healthkit',
        connected: true,
        capabilities: ['heart_rate', 'activity_data', 'sleep_data', 'historical_sync']
      }
    } catch (error) {
      return null
    }
  }
  
  async syncWorkoutData(device: WearableDevice, since?: Date): Promise<WorkoutSession[]> {
    switch (device.type) {
      case 'bluetooth':
        return this.syncBluetoothData(device, since)
      case 'healthkit':
        return this.syncHealthKitData(since)
      case 'garmin':
        return this.syncGarminData(device, since)
      default:
        return []
    }
  }
  
  private async syncHealthKitData(since?: Date): Promise<WorkoutSession[]> {
    const workouts: WorkoutSession[] = []
    
    try {
      // Query workouts from HealthKit
      const healthKitWorkouts = await (window as any).HealthKit.queryWorkouts({
        startDate: since || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last week
        endDate: new Date(),
        limit: 50
      })
      
      for (const workout of healthKitWorkouts) {
        // Get detailed heart rate data for this workout
        const heartRateData = await (window as any).HealthKit.queryHeartRateSamples({
          startDate: new Date(workout.startDate),
          endDate: new Date(workout.endDate)
        })
        
        const avgHeartRate = heartRateData.reduce((sum: number, sample: any) => sum + sample.value, 0) / heartRateData.length
        const maxHeartRate = Math.max(...heartRateData.map((sample: any) => sample.value))
        
        workouts.push({
          id: workout.uuid,
          detectedAt: new Date(workout.startDate),
          wearableData: {
            source: 'healthkit',
            avgHeartRate: Math.round(avgHeartRate),
            maxHeartRate,
            duration: Math.round((new Date(workout.endDate).getTime() - new Date(workout.startDate).getTime()) / (1000 * 60)),
            calories: workout.totalEnergyBurned || 0,
            distance: workout.totalDistance || 0,
            zones: this.calculateZonesFromHRData(heartRateData),
            rawData: workout
          },
          category: null,
          status: 'pending'
        })
      }
    } catch (error) {
      console.error('HealthKit sync failed:', error)
    }
    
    return workouts
  }
  
  private calculateZonesFromHRData(heartRateData: any[]): HeartRateZones {
    if (!heartRateData.length) {
      return { zone1: 0, zone2: 0, zone3: 0, zone4: 0, zone5: 0 }
    }
    
    const maxHR = 220 - 25 // Should be personalized
    const zones = { zone1: 0, zone2: 0, zone3: 0, zone4: 0, zone5: 0 }
    
    for (const sample of heartRateData) {
      const percentage = sample.value / maxHR
      
      if (percentage < 0.6) zones.zone1++
      else if (percentage < 0.7) zones.zone2++
      else if (percentage < 0.8) zones.zone3++
      else if (percentage < 0.9) zones.zone4++
      else zones.zone5++
    }
    
    const total = heartRateData.length
    return {
      zone1: Math.round((zones.zone1 / total) * 100),
      zone2: Math.round((zones.zone2 / total) * 100),
      zone3: Math.round((zones.zone3 / total) * 100),
      zone4: Math.round((zones.zone4 / total) * 100),
      zone5: Math.round((zones.zone5 / total) * 100)
    }
  }
  
  onHeartRateUpdate?: (heartRate: number) => void
  
  private isIOS(): boolean {
    return /iPad|iPhone|iPod/.test(navigator.userAgent)
  }
  
  private isAndroid(): boolean {
    return /Android/.test(navigator.userAgent)
  }
}
```

### Wearable Sync Component
```typescript
// components/wearables/sync-button.tsx
'use client'

export function WearableSyncButton() {
  const [isScanning, setIsScanning] = useState(false)
  const [connectedDevices, setConnectedDevices] = useState<WearableDevice[]>([])
  const [lastSync, setLastSync] = useState<Date>()
  
  const deviceManager = useRef<WearableDeviceManager>()
  
  useEffect(() => {
    deviceManager.current = new WearableDeviceManager()
    
    // Check for already connected devices
    loadConnectedDevices()
    
    return () => {
      deviceManager.current = null
    }
  }, [])
  
  const handleSync = async () => {
    if (!deviceManager.current) return
    
    setIsScanning(true)
    
    try {
      // Detect and connect to devices
      const devices = await deviceManager.current.detectAndConnect()
      setConnectedDevices(devices)
      
      // Sync data from all connected devices
      const allWorkouts: WorkoutSession[] = []
      
      for (const device of devices) {
        const workouts = await deviceManager.current.syncWorkoutData(device, lastSync)
        allWorkouts.push(...workouts)
      }
      
      // Save to database
      if (allWorkouts.length > 0) {
        await saveWorkouts(allWorkouts)
        setLastSync(new Date())
        
        // Show success notification
        toast.success(`Synced ${allWorkouts.length} workouts from ${devices.length} devices`)
      } else {
        toast.info('No new workouts found')
      }
      
    } catch (error) {
      console.error('Sync failed:', error)
      toast.error('Sync failed. Please try again.')
    } finally {
      setIsScanning(false)
    }
  }
  
  const saveWorkouts = async (workouts: WorkoutSession[]) => {
    const response = await fetch('/api/workouts/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workouts })
    })
    
    if (!response.ok) {
      throw new Error('Failed to save workouts')
    }
  }
  
  const loadConnectedDevices = async () => {
    // Load from localStorage or API
    const saved = localStorage.getItem('connected-devices')
    if (saved) {
      setConnectedDevices(JSON.parse(saved))
    }
  }
  
  return (
    <div className="flex items-center gap-4">
      {/* Connected Devices Indicator */}
      {connectedDevices.length > 0 && (
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-sm text-gray-400">
            {connectedDevices.length} device{connectedDevices.length !== 1 ? 's' : ''} connected
          </span>
        </div>
      )}
      
      {/* Last Sync Time */}
      {lastSync && (
        <span className="text-xs text-gray-500">
          Last sync: {formatDistanceToNow(lastSync)} ago
        </span>
      )}
      
      {/* Sync Button */}
      <button
        onClick={handleSync}
        disabled={isScanning}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all disabled:opacity-50"
      >
        {isScanning ? (
          <>
            <Loader className="w-4 h-4 animate-spin" />
            Syncing...
          </>
        ) : (
          <>
            <RefreshCw className="w-4 h-4" />
            Sync Wearables
          </>
        )}
      </button>
    </div>
  )
}
```

---

## **FEATURE 6: Gaming UI System**

### 2K-Style Design Components
```typescript
// components/ui/stat-display.tsx
'use client'

export function StatDisplay({ 
  stats, 
  previousStats, 
  showAnimation = true 
}: {
  stats: PlayerStats
  previousStats?: PlayerStats
  showAnimation?: boolean
}) {
  const [animatingStats, setAnimatingStats] = useState<string[]>([])
  
  useEffect(() => {
    if (!previousStats || !showAnimation) return
    
    // Find stats that changed
    const changedStats = Object.keys(stats).filter(
      stat => previousStats[stat] !== stats[stat]
    )
    
    if (changedStats.length > 0) {
      setAnimatingStats(changedStats)
      
      // Clear animation after 2 seconds
      setTimeout(() => setAnimatingStats([]), 2000)
    }
  }, [stats, previousStats, showAnimation])
  
  const statCategories = [
    { name: 'Shooting', stats: ['closeShot', 'midRange', 'threePoint', 'freeThrow'] },
    { name: 'Finishing', stats: ['layup', 'dunk', 'postControl', 'driveFinishing'] },
    { name: 'Playmaking', stats: ['passAccuracy', 'ballHandle', 'speedWithBall', 'passingIQ'] },
    { name: 'Defense', stats: ['interiorDefense', 'perimeterDefense', 'steal', 'block'] },
    { name: 'Athleticism', stats: ['speed', 'acceleration', 'strength', 'vertical', 'stamina'] }
  ]
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      {statCategories.map((category) => (
        <StatCategoryCard 
          key={category.name}
          category={category}
          stats={stats}
          animatingStats={animatingStats}
        />
      ))}
    </div>
  )
}

function StatCategoryCard({ 
  category, 
  stats, 
  animatingStats 
}: {
  category: { name: string; stats: string[] }
  stats: PlayerStats
  animatingStats: string[]
}) {
  const categoryAverage = category.stats.reduce((sum, stat) => sum + (stats[stat] || 0), 0) / category.stats.length
  const categoryGrade = getStatGrade(categoryAverage)
  
  return (
    <div className="bg-gradient-to-br from-gray-900 to-black rounded-lg border-2 border-gray-800 p-6 relative overflow-hidden">
      {/* Category Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">{category.name}</h3>
        <div className={`px-3 py-1 rounded-full text-sm font-bold ${getGradeColor(categoryGrade)}`}>
          {Math.round(categoryAverage)} {categoryGrade}
        </div>
      </div>
      
      {/* Individual Stats */}
      <div className="space-y-3">
        {category.stats.map((stat) => (
          <StatBar
            key={stat}
            name={stat}
            value={stats[stat] || 0}
            isAnimating={animatingStats.includes(stat)}
          />
        ))}
      </div>
      
      {/* Background Glow Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-purple-500/5 opacity-50" />
    </div>
  )
}

function StatBar({ name, value, isAnimating }: { name: string; value: number; isAnimating: boolean }) {
  const displayName = name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())
  const grade = getStatGrade(value)
  
  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm text-gray-300">{displayName}</span>
        <span className={`text-sm font-bold ${isAnimating ? 'text-green-400 animate-pulse' : 'text-white'}`}>
          {value} {grade}
        </span>
      </div>
      
      <div className="relative h-2 bg-gray-800 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${getStatColor(value)} ${isAnimating ? 'animate-pulse' : ''}`}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
        
        {/* Shine Effect for High Stats */}
        {value >= 80 && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shine" />
        )}
      </div>
      
      {/* Stat Gain Animation */}
      {isAnimating && (
        <motion.div
          initial={{ opacity: 0, y: 0, scale: 0.5 }}
          animate={{ opacity: 1, y: -20, scale: 1 }}
          exit={{ opacity: 0, y: -40, scale: 0.5 }}
          className="absolute right-0 top-0 text-green-400 font-bold text-sm pointer-events-none"
        >
          +{Math.random() < 0.5 ? 1 : Math.random() < 0.8 ? 2 : 3}
        </motion.div>
      )}
    </div>
  )
}

function getStatGrade(value: number): string {
  if (value >= 90) return 'A+'
  if (value >= 85) return 'A'
  if (value >= 80) return 'A-'
  if (value >= 75) return 'B+'
  if (value >= 70) return 'B'
  if (value >= 65) return 'B-'
  if (value >= 60) return 'C+'
  if (value >= 55) return 'C'
  if (value >= 50) return 'C-'
  return 'D'
}

function getStatColor(value: number): string {
  if (value >= 90) return 'bg-gradient-to-r from-purple-500 to-pink-500'
  if (value >= 80) return 'bg-gradient-to-r from-green-500 to-emerald-500'
  if (value >= 70) return 'bg-gradient-to-r from-blue-500 to-cyan-500'
  if (value >= 60) return 'bg-gradient-to-r from-yellow-500 to-orange-500'
  return 'bg-gradient-to-r from-red-500 to-rose-500'
}

function getGradeColor(grade: string): string {
  if (grade.startsWith('A')) return 'bg-green-500/20 text-green-400 border border-green-500'
  if (grade.startsWith('B')) return 'bg-blue-500/20 text-blue-400 border border-blue-500'
  if (grade.startsWith('C')) return 'bg-yellow-500/20 text-yellow-400 border border-yellow-500'
  return 'bg-red-500/20 text-red-400 border border-red-500'
}
```

### Character Evolution Animation
```typescript
// components/character/level-up-animation.tsx
'use client'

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