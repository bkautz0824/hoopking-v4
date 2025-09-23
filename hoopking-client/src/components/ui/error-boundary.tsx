'use client'

import React from 'react'
import { motion } from 'framer-motion'

interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
}

interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ComponentType<ErrorFallbackProps>
}

interface ErrorFallbackProps {
  error: Error
  resetError: () => void
}

// Gaming-themed error fallback component
function DefaultErrorFallback({ error, resetError }: ErrorFallbackProps) {
  return (
    <div className="min-h-screen bg-gaming-bg relative overflow-hidden flex items-center justify-center">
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

      <div className="relative z-10 max-w-2xl mx-auto text-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-gaming-card border-2 border-red-500 rounded-lg p-8"
        >
          {/* Error Icon */}
          <div className="text-6xl mb-6">⚠️</div>

          {/* Gaming Header */}
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse-fast" />
            <span className="text-red-500 font-gaming text-sm font-bold tracking-wider">SYSTEM ERROR</span>
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse-fast" />
          </div>

          <h1 className="text-4xl font-black text-white font-gaming tracking-tight mb-4">
            GAME CRASHED
          </h1>

          <p className="text-xl text-gray-300 mb-6">
            Something went wrong with your <span className="text-primary-500 font-bold">athletic training session</span>
          </p>

          {/* Error Details */}
          <div className="bg-gaming-bg border border-gaming-border rounded-lg p-4 mb-6 text-left">
            <div className="text-red-500 font-bold text-sm mb-2">ERROR DETAILS:</div>
            <div className="text-gray-400 text-sm font-mono break-all">
              {error.message || 'Unknown error occurred'}
            </div>
          </div>

          {/* Gaming Actions */}
          <div className="space-y-4">
            <button
              onClick={resetError}
              className="group flex items-center justify-center space-x-3 w-full px-8 py-4 bg-gradient-to-r from-primary-500 to-neon-green hover:from-primary-600 hover:to-neon-green/80 text-white font-gaming font-bold rounded-lg transition-all duration-300 transform hover:scale-105 border-2 border-primary-500/30 hover:border-primary-500"
            >
              <span>RESTART SESSION</span>
              <div className="w-2 h-2 bg-white rounded-full group-hover:animate-pulse-fast" />
            </button>

            <button
              onClick={() => window.location.href = '/'}
              className="group flex items-center justify-center space-x-3 w-full px-8 py-4 bg-gaming-bg border-2 border-gaming-border hover:border-gray-600 text-white font-gaming font-bold rounded-lg transition-all duration-300"
            >
              <div className="w-2 h-2 bg-gray-500 rounded-full group-hover:bg-white transition-colors" />
              <span>RETURN TO MENU</span>
            </button>
          </div>

          {/* Gaming UI Element */}
          <div className="mt-6 pt-4 border-t border-gaming-border">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>ERROR HANDLING SYSTEM</span>
              <div className="flex space-x-1">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="w-1 h-1 bg-red-500 rounded-full animate-pulse-slow" style={{ animationDelay: `${i * 200}ms` }} />
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error
    }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)

    // In production, you might want to log this to an error reporting service
    if (process.env.NODE_ENV === 'production') {
      // Log to error reporting service (e.g., Sentry, LogRocket, etc.)
    }
  }

  resetError = () => {
    this.setState({ hasError: false, error: undefined })
  }

  render() {
    if (this.state.hasError && this.state.error) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback
      return (
        <FallbackComponent
          error={this.state.error}
          resetError={this.resetError}
        />
      )
    }

    return this.props.children
  }
}

// Hook for error boundaries in functional components
export function useErrorHandler() {
  return React.useCallback((error: Error) => {
    console.error('Error caught by useErrorHandler:', error)

    // In production, log to error reporting service
    if (process.env.NODE_ENV === 'production') {
      // Log to error reporting service
    }

    throw error
  }, [])
}