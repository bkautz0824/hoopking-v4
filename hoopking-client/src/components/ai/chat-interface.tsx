'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAICoach } from '../../hooks/useAICoach'
import { LoadingSpinner } from '../ui/loading-states'
import type { Character } from '../../types'

interface ChatInterfaceProps {
  character: Character
  className?: string
}

export function ChatInterface({ character, className = '' }: ChatInterfaceProps) {
  const [inputMessage, setInputMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const {
    messages,
    isLoading,
    sendMessage,
    clearChat,
    error,
    clearError
  } = useAICoach(character)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputMessage.trim() || isLoading) return

    const message = inputMessage.trim()
    setInputMessage('')
    await sendMessage(message)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e as any)
    }
  }

  return (
    <div className={`flex flex-col h-full bg-gaming-card border-2 border-gaming-border rounded-lg ${className}`}>
      {/* Gaming Header */}
      <div className="flex items-center justify-between border-b border-gaming-border p-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary-500 rounded border border-white/20 flex items-center justify-center text-xs font-bold">
            AI
          </div>
          <div>
            <div className="text-white font-gaming font-bold">COACH ANALYSIS</div>
            <div className="text-gray-400 text-xs">Athletic Intelligence System</div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-xs">
            <div className="w-2 h-2 bg-neon-green rounded-full animate-pulse-medium" />
            <span className="text-neon-green font-bold">ONLINE</span>
          </div>

          <button
            onClick={clearChat}
            className="px-3 py-1 bg-gaming-bg border border-gaming-border hover:border-gray-600 text-gray-400 hover:text-white text-xs font-bold rounded transition-all"
          >
            CLEAR
          </button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-4 mt-4 p-3 bg-red-500/20 border border-red-500 rounded text-red-400 text-sm"
        >
          <div className="flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={clearError}
              className="text-red-400 hover:text-red-300 ml-2"
            >
              ✕
            </button>
          </div>
        </motion.div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 mt-8">
            <div className="text-4xl mb-4">🏀</div>
            <div className="text-lg font-gaming font-bold text-white mb-2">
              COACH READY
            </div>
            <p className="text-sm">
              Ask about training, get workout advice, or discuss your basketball goals
            </p>
          </div>
        )}

        <AnimatePresence>
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                {/* Message Bubble */}
                <div
                  className={`p-4 rounded-lg ${
                    message.role === 'user'
                      ? 'bg-primary-500 text-white ml-auto'
                      : 'bg-gaming-bg border border-gaming-border text-white'
                  }`}
                >
                  <div className="text-sm leading-relaxed whitespace-pre-wrap">
                    {message.content}
                  </div>
                </div>

                {/* Message Meta */}
                <div className={`mt-1 text-xs text-gray-500 ${message.role === 'user' ? 'text-right' : 'text-left'}`}>
                  <span className="font-bold">
                    {message.role === 'user' ? character.name : 'AI Coach'}
                  </span>
                  <span className="ml-2">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              {/* Avatar */}
              <div className={`w-8 h-8 rounded border border-gaming-border flex items-center justify-center text-xs font-bold ${
                message.role === 'user'
                  ? 'bg-primary-500 text-white order-1 ml-3'
                  : 'bg-gaming-bg text-primary-500 order-2 mr-3'
              }`}>
                {message.role === 'user' ? character.name.charAt(0).toUpperCase() : 'AI'}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Loading Indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gaming-bg border border-gaming-border rounded flex items-center justify-center text-xs font-bold text-primary-500">
                AI
              </div>
              <div className="bg-gaming-bg border border-gaming-border rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <LoadingSpinner size="sm" />
                  <span className="text-gray-400 text-sm">Coach is analyzing...</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gaming-border p-4">
        <form onSubmit={handleSubmit} className="flex space-x-3">
          <input
            ref={inputRef}
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask your AI coach anything..."
            disabled={isLoading}
            className="flex-1 bg-gaming-bg border border-gaming-border hover:border-primary-500/50 focus:border-primary-500 rounded-lg px-4 py-3 text-white placeholder-gray-500 transition-colors focus:outline-none"
          />

          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="group px-6 py-3 bg-gradient-to-r from-primary-500 to-neon-green hover:from-primary-600 hover:to-neon-green/80 disabled:from-gaming-border disabled:to-gaming-border text-white font-gaming font-bold rounded-lg transition-all duration-300 transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed"
          >
            <div className="flex items-center space-x-2">
              <span>SEND</span>
              <div className="w-2 h-2 bg-white rounded-full group-hover:animate-pulse-fast group-disabled:bg-gray-600" />
            </div>
          </button>
        </form>

        {/* Quick Actions */}
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            "How can I improve my shooting?",
            "What should I work on today?",
            "Analyze my last workout",
            "Create a training plan"
          ].map((quickAction, index) => (
            <button
              key={index}
              onClick={() => setInputMessage(quickAction)}
              disabled={isLoading}
              className="px-3 py-1 bg-gaming-bg border border-gaming-border hover:border-primary-500/50 text-gray-400 hover:text-white text-xs rounded transition-all disabled:cursor-not-allowed"
            >
              {quickAction}
            </button>
          ))}
        </div>
      </div>

      {/* Gaming UI Element */}
      <div className="border-t border-gaming-border px-4 py-2">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>AI COACHING SYSTEM ACTIVE</span>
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

// Standalone chat page component
export function ChatPage({ character }: { character: Character }) {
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

      {/* Header */}
      <header className="relative z-10 p-6">
        <nav className="flex justify-between items-center max-w-7xl mx-auto">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary-500 rounded border-2 border-court-line animate-pulse-medium" />
            <span className="text-white font-gaming text-xl tracking-wide">HOOPKING</span>
          </div>
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3 text-primary-500 text-sm font-bold tracking-wider">
              <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse-fast" />
              <span>AI COACH</span>
            </div>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <div className="relative z-10 flex-1 p-6">
        <div className="max-w-4xl mx-auto h-[calc(100vh-12rem)]">
          <ChatInterface character={character} className="h-full" />
        </div>
      </div>
    </div>
  )
}