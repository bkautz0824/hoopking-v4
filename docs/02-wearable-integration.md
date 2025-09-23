# Features 2 & 5: Wearable Integration & Workout Processing

## Overview
HoopKing's wearable-first approach automatically detects and processes workouts from multiple devices, providing a seamless kanban-style workflow for categorizing and analyzing training sessions.

## Supported Devices
- **Apple Watch** (HealthKit integration)
- **Garmin** (Connect IQ SDK)
- **Polar** (Open AccessLink API)
- **Coros** (API integration)
- **Generic Bluetooth** (Web Bluetooth API)
- **Android Health Connect** (cross-platform compatibility)

## Workout Detection Engine

### Core Detection Algorithm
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

## Kanban-Style Workout Inbox

### Main Interface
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
```

### Workout Column Component
```typescript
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
```

## Workout Card Interface

### Interactive Workout Cards
```typescript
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

## Multi-Device Connection System

### Web Bluetooth Integration
```typescript
// lib/wearables/bluetooth-connector.ts
export class BluetoothConnector {
  async connectToDevice(): Promise<BluetoothDevice> {
    const device = await navigator.bluetooth.requestDevice({
      filters: [
        { services: ['heart_rate'] },
        { services: ['battery_service'] },
        { namePrefix: 'Polar' },
        { namePrefix: 'Garmin' }
      ],
      optionalServices: ['device_information']
    })

    await device.gatt?.connect()
    return device
  }

  async readHeartRateData(device: BluetoothDevice): Promise<HeartRateReading[]> {
    const server = device.gatt
    const service = await server?.getPrimaryService('heart_rate')
    const characteristic = await service?.getCharacteristic('heart_rate_measurement')

    return new Promise((resolve) => {
      const readings: HeartRateReading[] = []

      characteristic?.addEventListener('characteristicvaluechanged', (event) => {
        const value = (event.target as BluetoothRemoteGATTCharacteristic).value
        const heartRate = value?.getUint16(1, true) || 0

        readings.push({
          heartRate,
          timestamp: new Date(),
          deviceId: device.id
        })
      })

      characteristic?.startNotifications()

      // Collect data for specified duration
      setTimeout(() => {
        characteristic?.stopNotifications()
        resolve(readings)
      }, 60000) // 1 minute
    })
  }
}
```

### HealthKit Integration (iOS)
```typescript
// lib/wearables/healthkit-connector.ts
export class HealthKitConnector {
  async requestPermissions(): Promise<boolean> {
    try {
      // Request access to health data
      const permissions = await (window as any).webkit?.messageHandlers?.healthKit?.postMessage({
        action: 'requestPermission',
        types: ['heartRate', 'activeEnergyBurned', 'workouts']
      })

      return permissions.granted
    } catch (error) {
      console.error('HealthKit permission error:', error)
      return false
    }
  }

  async fetchWorkouts(startDate: Date, endDate: Date): Promise<HealthKitWorkout[]> {
    try {
      const workouts = await (window as any).webkit?.messageHandlers?.healthKit?.postMessage({
        action: 'fetchWorkouts',
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString()
      })

      return workouts.map(this.convertHealthKitWorkout)
    } catch (error) {
      console.error('HealthKit fetch error:', error)
      return []
    }
  }

  private convertHealthKitWorkout(hkWorkout: any): HealthKitWorkout {
    return {
      id: hkWorkout.uuid,
      startDate: new Date(hkWorkout.startDate),
      endDate: new Date(hkWorkout.endDate),
      workoutType: hkWorkout.workoutActivityType,
      duration: hkWorkout.duration,
      totalEnergyBurned: hkWorkout.totalEnergyBurned,
      totalDistance: hkWorkout.totalDistance,
      heartRateData: hkWorkout.heartRateData || []
    }
  }
}
```

## Wearable Sync Component

### Real-time Sync Interface
```typescript
// components/wearables/sync-button.tsx
export function WearableSyncButton() {
  const [syncing, setSyncing] = useState(false)
  const [lastSync, setLastSync] = useState<Date | null>(null)
  const { mutate } = useWorkouts()

  const handleSync = async () => {
    setSyncing(true)
    try {
      const response = await fetch('/api/wearables/sync', {
        method: 'POST'
      })

      if (response.ok) {
        setLastSync(new Date())
        mutate() // Refresh workout data
        toast.success('Wearable data synced successfully!')
      }
    } catch (error) {
      toast.error('Sync failed. Please try again.')
    } finally {
      setSyncing(false)
    }
  }

  return (
    <div className="flex items-center gap-4">
      {lastSync && (
        <span className="text-gray-400 text-sm">
          Last sync: {format(lastSync, 'MMM d, h:mm a')}
        </span>
      )}

      <button
        onClick={handleSync}
        disabled={syncing}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded-lg text-white font-semibold transition-colors"
      >
        {syncing ? (
          <Loader className="w-4 h-4 animate-spin" />
        ) : (
          <RefreshCw className="w-4 h-4" />
        )}
        {syncing ? 'Syncing...' : 'Sync Devices'}
      </button>
    </div>
  )
}
```

## Database Schema for Wearable Data

### Workout Sessions Table
```typescript
export const workoutSessions = pgTable('workout_sessions', {
  id: text('id').primaryKey(),
  characterId: text('character_id').references(() => characters.id),
  detectedAt: timestamp('detected_at').defaultNow(),

  // Wearable data (most important)
  wearableData: jsonb('wearable_data').$type<{
    source: string         // 'apple_watch', 'garmin', etc.
    avgHeartRate: number
    maxHeartRate: number
    duration: number       // minutes
    calories: number
    zones: HeartRateZones
    rawData?: SensorData[] // Optional detailed data
  }>(),

  // User context (added after detection)
  userContext: jsonb('user_context').$type<{
    description: string    // "Shot around for 45 minutes"
    perceivedEffort: number // 1-10 scale
    notes?: string
    location?: string
  }>().optional(),

  // AI analysis results
  aiInsights: jsonb('ai_insights').$type<{
    category: 'basketball' | 'fitness' | 'recovery'
    workoutType: string
    primaryStat: string
    statGains: Record<string, number>
    qualityScore: number
    recommendations: string[]
    warnings?: string[]
  }>().optional(),

  category: text('category'), // 'basketball', 'fitness', null
  status: text('status').default('pending'), // 'pending', 'processed'

  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
})
```

## Key Features
- **Automatic workout detection** from multiple device types
- **Kanban-style workflow** for efficient workout categorization
- **Heart rate zone analysis** for training intensity insights
- **Real-time sync** with native device APIs
- **Cross-platform support** (iOS HealthKit, Android Health Connect)
- **Web Bluetooth** for direct device communication
- **Visual data presentation** with heart rate zone charts
- **Smart categorization** with AI-powered analysis

## Integration Points
- Feeds into AI coaching system for workout analysis
- Connects to character system for stat progression
- Powers analytics and progress tracking features
- Enables intelligent notifications based on training patterns