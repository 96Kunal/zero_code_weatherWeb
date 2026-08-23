/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        glass: {
          surface: 'rgba(255, 255, 255, 0.08)',
          'surface-hover': 'rgba(255, 255, 255, 0.14)',
          border: 'rgba(255, 255, 255, 0.16)',
          dark: 'rgba(15, 23, 42, 0.65)',
          'dark-hover': 'rgba(30, 41, 59, 0.8)',
          'dark-border': 'rgba(255, 255, 255, 0.1)',
        },
        weather: {
          sun: '#f59e0b',
          rain: '#38bdf8',
          storm: '#a855f7',
          snow: '#e2e8f0',
          cloud: '#94a3b8',
          accent: '#6366f1',
        }
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'float-slow': 'float 8s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.05)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        }
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glow-primary': '0 0 25px -5px rgba(99, 102, 241, 0.5)',
        'glow-sun': '0 0 35px -5px rgba(245, 158, 11, 0.5)',
        'glow-rain': '0 0 30px -5px rgba(56, 189, 248, 0.5)',
      }
    },
  },
  plugins: [],
}
