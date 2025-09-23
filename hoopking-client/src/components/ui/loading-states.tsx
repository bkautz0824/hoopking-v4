'use client'

import { motion } from 'framer-motion'

// Gaming-themed loading spinner
export function LoadingSpinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  }

  return (
    <motion.div
      className={`${sizeClasses[size]} border-2 border-gaming-border border-t-primary-500 rounded-full`}
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
    />
  )
}

// Basketball loading animation
export function BasketballLoader({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-6 h-6 text-lg',
    md: 'w-8 h-8 text-xl',
    lg: 'w-12 h-12 text-3xl'
  }

  return (
    <motion.div
      className={`${sizeClasses[size]} flex items-center justify-center`}
      animate={{ y: [0, -10, 0] }}
      transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut" }}
    >
      🏀
    </motion.div>
  )
}

// Full-screen gaming loading screen
export function FullScreenLoader({ message = 'Loading your athletic experience...' }: { message?: string }) {
  return (
    <div className="fixed inset-0 bg-gaming-bg z-50 flex items-center justify-center">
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

      <div className="relative z-10 text-center">
        {/* Gaming Loading Animation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center justify-center space-x-4 mb-6">
            <BasketballLoader size="lg" />
            <div className="w-8 h-8 bg-primary-500 rounded border-2 border-court-line animate-pulse-medium" />
            <BasketballLoader size="lg" />
          </div>

          {/* Gaming Header */}
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-3 h-3 bg-neon-green rounded-full animate-pulse-fast" />
            <span className="text-primary-500 font-gaming text-sm font-bold tracking-wider">SYSTEM LOADING</span>
            <div className="w-3 h-3 bg-neon-green rounded-full animate-pulse-fast" />
          </div>

          <h2 className="text-2xl font-bold text-white font-gaming mb-4">HOOPKING</h2>
          <p className="text-gray-300 text-lg max-w-md">{message}</p>
        </motion.div>

        {/* Loading Progress Bar */}
        <div className="w-64 mx-auto">
          <div className="w-full bg-gaming-border rounded-full h-3 border border-gaming-border">
            <motion.div
              className="bg-gradient-to-r from-primary-500 to-neon-green h-full rounded-full"
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        </div>

        {/* Gaming UI Element */}
        <div className="mt-8">
          <div className="flex items-center justify-center space-x-1">
            {Array.from({ length: 3 }).map((_, i) => (
              <motion.div
                key={i}
                className="w-2 h-2 bg-primary-500 rounded-full"
                animate={{ scale: [1, 1.5, 1] }}
                transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// Card loading skeleton with gaming theme
export function LoadingCard() {
  return (
    <div className="bg-gaming-card border-2 border-gaming-border rounded-lg p-6 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="w-24 h-6 bg-gaming-border rounded" />
        <div className="w-12 h-6 bg-gaming-border rounded" />
      </div>
      <div className="space-y-3">
        <div className="w-full h-4 bg-gaming-border rounded" />
        <div className="w-3/4 h-4 bg-gaming-border rounded" />
        <div className="w-1/2 h-4 bg-gaming-border rounded" />
      </div>
    </div>
  )
}

// Button loading state
export function LoadingButton({
  children,
  loading = false,
  className = '',
  ...props
}: {
  children: React.ReactNode
  loading?: boolean
  className?: string
  [key: string]: any
}) {
  return (
    <button
      className={`relative ${className} ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
      disabled={loading}
      {...props}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <LoadingSpinner size="sm" />
        </div>
      )}
      <span className={loading ? 'opacity-0' : 'opacity-100'}>
        {children}
      </span>
    </button>
  )
}

// Data table loading skeleton
export function TableLoader({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="bg-gaming-card border border-gaming-border rounded-lg overflow-hidden">
      {/* Header */}
      <div className="border-b border-gaming-border p-4">
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: columns }).map((_, i) => (
            <div key={i} className="w-20 h-4 bg-gaming-border rounded animate-pulse" />
          ))}
        </div>
      </div>

      {/* Rows */}
      <div className="divide-y divide-gaming-border">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="p-4">
            <div className="grid grid-cols-4 gap-4">
              {Array.from({ length: columns }).map((_, colIndex) => (
                <div key={colIndex} className="w-full h-4 bg-gaming-border rounded animate-pulse" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Character stats loading skeleton
export function StatsLoader() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="bg-gaming-bg border border-gaming-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="w-32 h-5 bg-gaming-border rounded animate-pulse" />
            <div className="w-12 h-5 bg-gaming-border rounded animate-pulse" />
          </div>
          <div className="w-full bg-gaming-border rounded-full h-2">
            <div className="h-2 bg-primary-500/30 rounded-full w-3/4 animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  )
}