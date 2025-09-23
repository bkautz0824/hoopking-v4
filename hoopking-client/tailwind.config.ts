import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // HoopKing brand colors (orange/black/purple theme)
        primary: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316', // Main orange
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
          950: '#431407',
        },
        // PS2/Xbox 360 inspired neon colors
        neon: {
          blue: '#00D4FF',
          green: '#39FF14',
          purple: '#BF40BF',
          pink: '#FF1493',
          cyan: '#00FFFF',
        },
        // Basketball court colors
        court: {
          wood: '#D2691E',
          line: '#FFFFFF',
          key: '#FFA500',
        },
        // Gaming UI colors
        gaming: {
          bg: '#0a0a0a',
          card: '#1a1a1a',
          border: '#333333',
          accent: '#f97316',
        }
      },
      animation: {
        // Basketball timing (60-180 BPM = 1s-0.33s per beat)
        'pulse-slow': 'pulse 1s ease-in-out infinite',
        'pulse-medium': 'pulse 0.67s ease-in-out infinite',
        'pulse-fast': 'pulse 0.33s ease-in-out infinite',
        'basketball-bounce': 'bounce 0.6s ease-in-out infinite',
        'stat-gain': 'statGain 0.8s ease-out',
        'level-up': 'levelUp 2s ease-out',
        'shine': 'shine 2s ease-in-out infinite',
        'voice-wave': 'voiceWave 0.4s ease-in-out infinite',
      },
      keyframes: {
        statGain: {
          '0%': { transform: 'scale(1) translateY(0)', opacity: '0' },
          '50%': { transform: 'scale(1.2) translateY(-10px)', opacity: '1' },
          '100%': { transform: 'scale(1) translateY(-20px)', opacity: '0' },
        },
        levelUp: {
          '0%': { transform: 'scale(0) rotate(0deg)', opacity: '0' },
          '50%': { transform: 'scale(1.3) rotate(180deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(360deg)', opacity: '1' },
        },
        shine: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        voiceWave: {
          '0%, 100%': { transform: 'scaleY(1)' },
          '50%': { transform: 'scaleY(1.5)' },
        },
      },
      fontFamily: {
        'gaming': ['Orbitron', 'monospace'],
        'display': ['Exo 2', 'sans-serif'],
      },
      fontSize: {
        '5xl': ['3rem', { lineHeight: '1' }],
        '6xl': ['3.75rem', { lineHeight: '1' }],
        '7xl': ['4.5rem', { lineHeight: '1' }],
        '8xl': ['6rem', { lineHeight: '1' }],
        '9xl': ['8rem', { lineHeight: '1' }],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'neon': '0 0 20px rgb(249 115 22 / 0.5)',
        'neon-strong': '0 0 40px rgb(249 115 22 / 0.8)',
        'card': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -1px rgb(0 0 0 / 0.06)',
        'card-hover': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -2px rgb(0 0 0 / 0.05)',
      },
      gradients: {
        'character': 'linear-gradient(135deg, #f97316 0%, #9333ea 100%)',
        'stat-bar': 'linear-gradient(90deg, #f97316 0%, #eab308 50%, #22c55e 100%)',
      }
    },
  },
  plugins: [],
}

export default config