# Feature 6: Gaming UI System

## Overview
HoopKing's gaming UI system delivers a 2K-style interface with retro-futuristic aesthetics, featuring animated stat displays, character progression, and immersive visual feedback.

## 2K-Style Design Components

### Stat Display System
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
```

### Stat Category Cards
```typescript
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
```

### Animated Stat Bars
```typescript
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
```

## Color and Grading System

### Stat Grading Functions
```typescript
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

## Design System
- **Color Palette**: Orange/black primary with purple accents
- **Typography**: Bold, futuristic fonts with strong hierarchy
- **Animations**: Smooth Framer Motion transitions
- **Gradients**: Multi-color stat representations
- **Effects**: Glow, shine, and particle animations
- **Layout**: Card-based, responsive grid system