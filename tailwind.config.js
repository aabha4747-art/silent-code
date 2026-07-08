/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Clinical navy/blue theme
        'navy': {
          50: '#f0f4f9',
          100: '#e1e8f4',
          200: '#c3d2e8',
          300: '#a5bbdd',
          400: '#87a5d1',
          500: '#4a6fa5',  // Primary navy
          600: '#3d5885',
          700: '#304166',
          800: '#232b46',
          900: '#0f1419',  // Very dark navy
        },
        'cyan': {
          300: '#06d6d6',
          400: '#00d9ff',
          500: '#00e5ff',
          600: '#00d1ff',
        }
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
        'mono': ['JetBrains Mono', 'Courier New', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 20px rgba(0, 213, 255, 0.3)',
        'glow-red': '0 0 20px rgba(239, 68, 68, 0.3)',
        'glow-amber': '0 0 20px rgba(251, 146, 60, 0.3)',
        'glow-green': '0 0 20px rgba(34, 197, 94, 0.3)',
      },
      keyframes: {
        pulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '.5' },
        },
        glow: {
          '0%, 100%': { 
            'box-shadow': '0 0 20px rgba(0, 213, 255, 0.5)',
            opacity: '1'
          },
          '50%': { 
            'box-shadow': '0 0 30px rgba(0, 213, 255, 0.8)',
            opacity: '0.8'
          },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-10px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        glow: 'glow 3s ease-in-out infinite',
        shimmer: 'shimmer 2s infinite',
        slideIn: 'slideIn 0.3s ease-out',
        fadeIn: 'fadeIn 0.3s ease-out',
      },
    },
  },
  plugins: [],
}
