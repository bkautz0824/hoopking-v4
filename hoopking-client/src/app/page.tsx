'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        // Check if user has a character
        const { data: characters } = await supabase
          .from('characters')
          .select('id')
          .eq('user_id', user.id)
          .limit(1)

        if (characters && characters.length > 0) {
          router.push('/dashboard')
        } else {
          router.push('/character-creation')
        }
      }
    }
    checkAuth()
  }, [router])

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

      {/* Main Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Gaming Header Navigation */}
        <header className="p-6">
          <nav className="flex justify-between items-center max-w-7xl mx-auto">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary-500 rounded border-2 border-court-line animate-pulse-medium" />
              <span className="text-white font-gaming text-xl tracking-wide">HOOPKING</span>
            </div>
            <div className="hidden md:flex space-x-6 text-sm font-medium text-gray-300">
              <span className="hover:text-primary-500 cursor-pointer transition-colors">FEATURES</span>
              <span className="hover:text-primary-500 cursor-pointer transition-colors">ROADMAP</span>
              <span className="hover:text-primary-500 cursor-pointer transition-colors">DOCS</span>
            </div>
          </nav>
        </header>

        {/* Hero Section */}
        <main className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
            {/* Left: Content */}
            <div className="space-y-8">
              {/* Gaming-Style Title */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-3 text-primary-500 text-sm font-bold tracking-wider">
                    <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse-fast" />
                    <span>ATHLETIC GAMING PLATFORM</span>
                  </div>
                  <h1 className="text-5xl md:text-7xl font-black text-white font-gaming tracking-tight">
                    HOOP
                    <span className="text-primary-500">KING</span>
                  </h1>
                </div>
                <p className="text-xl md:text-2xl text-gray-300 font-medium leading-relaxed">
                  Transform your basketball training into an
                  <span className="text-primary-500 font-bold"> immersive character development</span> experience
                </p>
              </div>

              {/* Gaming Stats Display */}
              <div className="grid grid-cols-3 gap-4">
                <StatCard label="AI Response" value="<1.5s" trend="up" />
                <StatCard label="Load Time" value="<2s" trend="up" />
                <StatCard label="Global CDN" value="<100ms" trend="up" />
              </div>

              {/* Character Creation CTA */}
              <div className="space-y-4">
                <a
                  href="/auth"
                  className="group inline-flex items-center space-x-3 bg-gaming-card border-2 border-primary-500 hover:border-primary-400 px-8 py-4 rounded-lg transition-all duration-300 hover:bg-primary-500/10 hover:shadow-neon"
                >
                  <div className="w-6 h-6 bg-primary-500 rounded border border-white/20 animate-basketball-bounce" />
                  <span className="text-white font-bold text-lg">CREATE YOUR PLAYER</span>
                  <div className="w-2 h-2 bg-primary-500 rounded-full group-hover:animate-pulse-fast" />
                </a>
                <p className="text-gray-400 text-sm">No credit card required • Free athletic assessment</p>
              </div>
            </div>

            {/* Right: Gaming Interface Preview */}
            <div className="hidden lg:block">
              <GameInterfacePreview />
            </div>
          </div>
        </main>

        {/* Features Section */}
        <section className="py-20 bg-gaming-card/30 border-t border-gaming-border">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-white font-gaming mb-4">
                CORE SYSTEMS
              </h2>
              <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                NBA 2K-inspired progression meets real athletic development
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <GameFeatureCard
                title="CHARACTER DNA"
                subtitle="Three-Layer Identity System"
                icon="🧬"
                features={["Athletic Philosophy", "Legend Inspiration", "Personal Integration"]}
                status="ACTIVE"
              />
              <GameFeatureCard
                title="AI COACHING"
                subtitle="Claude 4 Sonnet Engine"
                icon="🤖"
                features={["Voice-First Interface", "Context-Aware Training", "Real-Time Adjustments"]}
                status="BETA"
              />
              <GameFeatureCard
                title="WEARABLE SYNC"
                subtitle="Multi-Device Integration"
                icon="⌚"
                features={["Auto Workout Detection", "Biometric Analysis", "Recovery Intelligence"]}
                status="COMING SOON"
              />
            </div>
          </div>
        </section>

        {/* Development Status */}
        <section className="py-16 bg-gaming-bg">
          <div className="max-w-7xl mx-auto px-6">
            <DevelopmentStatus />
          </div>
        </section>
      </div>
    </div>
  );
}

// Gaming-style statistics card
function StatCard({ label, value, trend }: { label: string; value: string; trend: 'up' | 'down' }) {
  return (
    <div className="bg-gaming-card border border-gaming-border rounded-lg p-4 hover:border-primary-500/50 transition-all group">
      <div className="flex items-center justify-between mb-2">
        <span className="text-gray-400 text-sm font-medium uppercase tracking-wide">{label}</span>
        <div className={`w-2 h-2 rounded-full ${trend === 'up' ? 'bg-neon-green animate-pulse-medium' : 'bg-red-500'}`} />
      </div>
      <div className="text-white font-bold text-lg font-gaming">{value}</div>
    </div>
  )
}

// Gaming-style feature card with NBA 2K aesthetics
function GameFeatureCard({
  title,
  subtitle,
  icon,
  features,
  status
}: {
  title: string
  subtitle: string
  icon: string
  features: string[]
  status: 'ACTIVE' | 'BETA' | 'COMING SOON'
}) {
  const statusColors = {
    'ACTIVE': 'bg-neon-green text-black',
    'BETA': 'bg-primary-500 text-white',
    'COMING SOON': 'bg-gaming-border text-gray-300'
  }

  return (
    <div className="group bg-gaming-card border-2 border-gaming-border hover:border-primary-500/70 rounded-lg p-6 transition-all duration-300 hover:bg-gaming-card/80 hover:shadow-card-hover">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="space-y-1">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">{icon}</div>
            <span className={`px-2 py-1 rounded text-xs font-bold ${statusColors[status]}`}>
              {status}
            </span>
          </div>
          <h3 className="text-xl font-bold text-white font-gaming tracking-wide">{title}</h3>
          <p className="text-gray-400 text-sm">{subtitle}</p>
        </div>
      </div>

      {/* Feature List */}
      <div className="space-y-3">
        {features.map((feature, index) => (
          <div key={index} className="flex items-center space-x-3 text-sm">
            <div className="w-1.5 h-1.5 bg-primary-500 rounded-full group-hover:animate-pulse-fast" />
            <span className="text-gray-300 group-hover:text-white transition-colors">{feature}</span>
          </div>
        ))}
      </div>

      {/* Gaming UI Element */}
      <div className="mt-6 pt-4 border-t border-gaming-border">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>SYSTEM MODULE</span>
          <div className="flex space-x-1">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="w-1 h-1 bg-primary-500 rounded-full animate-pulse-slow" style={{ animationDelay: `${i * 200}ms` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// Gaming interface preview component
function GameInterfacePreview() {
  return (
    <div className="relative">
      {/* Main Interface Panel */}
      <div className="bg-gaming-card border-2 border-primary-500 rounded-lg p-6 space-y-6">
        {/* Interface Header */}
        <div className="flex items-center justify-between border-b border-gaming-border pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-neon-green rounded-full animate-pulse-medium" />
            <span className="text-white font-gaming text-sm">PLAYER INTERFACE</span>
          </div>
          <div className="text-primary-500 text-sm font-bold">LVL 1</div>
        </div>

        {/* Character Stats */}
        <div className="space-y-4">
          <div className="text-white font-bold text-lg">ATHLETIC DNA</div>
          <div className="space-y-3">
            {[
              { stat: 'SPEED', value: 85, color: 'bg-neon-green' },
              { stat: 'STRENGTH', value: 72, color: 'bg-primary-500' },
              { stat: 'ENDURANCE', value: 90, color: 'bg-neon-blue' }
            ].map((stat, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-300 font-medium">{stat.stat}</span>
                  <span className="text-white font-bold">{stat.value}</span>
                </div>
                <div className="w-full bg-gaming-border rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${stat.color} animate-pulse-slow`}
                    style={{ width: `${stat.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Coach Message */}
        <div className="bg-gaming-bg border border-gaming-border rounded p-4">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-primary-500 rounded border border-white/20 flex items-center justify-center text-xs font-bold">
              AI
            </div>
            <div className="flex-1 space-y-2">
              <div className="text-white text-sm font-medium">Coach Analysis</div>
              <div className="text-gray-400 text-xs">
                "Your endurance stats show excellent cardiovascular foundation. Focus on explosive movements to improve speed ratings."
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Elements */}
      <div className="absolute -top-2 -right-2 w-4 h-4 bg-neon-green rounded-full animate-pulse-fast" />
      <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-primary-500 rounded-full animate-pulse-medium" />
    </div>
  )
}

// Development status display
function DevelopmentStatus() {
  const phases = [
    { phase: 'PHASE 1', title: 'Foundation', status: 'COMPLETE', progress: 100 },
    { phase: 'PHASE 2', title: 'Character System', status: 'IN PROGRESS', progress: 75 },
    { phase: 'PHASE 3', title: 'AI Integration', status: 'PLANNING', progress: 25 },
    { phase: 'PHASE 4', title: 'Wearable Sync', status: 'PLANNED', progress: 0 }
  ]

  return (
    <div className="bg-gaming-card border border-gaming-border rounded-lg p-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white font-gaming mb-2">DEVELOPMENT ROADMAP</h2>
        <p className="text-gray-400">Real-time progress tracking</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {phases.map((phase, index) => (
          <div key={index} className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-primary-500 text-sm font-bold">{phase.phase}</span>
                <span className="text-white text-sm font-medium">{phase.progress}%</span>
              </div>
              <h3 className="text-white font-bold">{phase.title}</h3>
              <div className="w-full bg-gaming-border rounded-full h-2">
                <div
                  className="h-2 bg-primary-500 rounded-full transition-all duration-500"
                  style={{ width: `${phase.progress}%` }}
                />
              </div>
            </div>
            <div className="space-y-2">
              <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${
                phase.status === 'COMPLETE' ? 'bg-neon-green text-black' :
                phase.status === 'IN PROGRESS' ? 'bg-primary-500 text-white' :
                'bg-gaming-border text-gray-300'
              }`}>
                {phase.status}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 pt-6 border-t border-gaming-border text-center">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div className="space-y-1">
            <div className="text-white font-bold">Next.js 15.5.3</div>
            <div className="text-gray-400">React 19 + TypeScript</div>
          </div>
          <div className="space-y-1">
            <div className="text-white font-bold">Claude 4 Sonnet</div>
            <div className="text-gray-400">AI Coaching Engine</div>
          </div>
          <div className="space-y-1">
            <div className="text-white font-bold">Edge Deployment</div>
            <div className="text-gray-400">Global &lt;100ms</div>
          </div>
        </div>
      </div>
    </div>
  )
}
