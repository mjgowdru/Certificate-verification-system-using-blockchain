/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        luxury: {
          black: '#050505',
          charcoal: '#111111',
          gray: '#1A1A1A',
          gold: '#FFD700',
          royalgold: '#FFC300',
        },
        cyber: {
          green: '#39FF14',
          red: '#FF003C',
        }
      },
      animation: {
        'scan': 'scan 2s linear infinite',
        'pulse-gold': 'pulse-gold 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' }
        },
        'pulse-gold': {
          '0%, 100%': { opacity: 1, boxShadow: '0 0 15px rgba(255, 215, 0, 0.5)' },
          '50%': { opacity: .5, boxShadow: '0 0 5px rgba(255, 215, 0, 0.2)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        }
      }
    },
  },
  plugins: [],
}
