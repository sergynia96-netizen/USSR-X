/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // ====== PRIMARY SOVIET RED ======
        'soviet-red': {
          50: '#FFE5E5',
          100: '#FFCCCC',
          200: '#FF9999',
          300: '#FF6666',
          400: '#FF3333',
          500: '#FF0000',
          600: '#DC2626', // PRIMARY - Official Soviet red
          700: '#991C1C',
          800: '#661111', // Very dark
          900: '#330808',
          DEFAULT: '#DC2626',
        },
        
        // ====== GOLD/YELLOW (PROPAGANDA) ======
        'soviet-gold': {
          50: '#FFFAF0',
          100: '#FFF5E1',
          200: '#FFE8B6',
          300: '#FFDC8B',
          400: '#FFD060',
          500: '#FFC700',
          600: '#FFD700', // PRIMARY - CSS gold (Victory banners)
          700: '#DAA520', // Goldenrod
          800: '#B8860B', // Dark goldenrod
          900: '#6B4C06',
          DEFAULT: '#FFD700',
        },
        
        // ====== SOVIET BLACK ======
        'soviet-black': {
          0: '#000000',   // Pure black
          50: '#0F0F0F',
          100: '#1A1A1A', // Surface
          200: '#2D2D2D', // Elevated
          300: '#404040', // Charcoal
          DEFAULT: '#000000',
        },
        
        // ====== SEMANTIC COLORS ======
        primary: '#DC2626',      // Main action
        secondary: '#FFD700',    // Secondary action
        accent: '#8B0000',       // Dark red accent
        background: '#000000',  // Page background
        surface: '#1A1A1A',     // Card surface
        text: '#FFFFFF',         // Primary text
        'text-secondary': '#9CA3AF', // Secondary text
        
        // ====== STATUS COLORS ======
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
        info: '#3B82F6',
        pending: '#EC4899',
      },
      
      fontFamily: {
        mono: ['"Courier New"', 'Courier', 'monospace'],
        sans: ['system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
      },
      
      fontSize: {
        'xs': ['0.625rem', { lineHeight: '1.4' }], // 10px
        'sm': ['0.75rem', { lineHeight: '1.5' }], // 12px
        'base': ['1rem', { lineHeight: '1.6' }], // 16px
        'lg': ['1.125rem', { lineHeight: '1.75' }], // 18px
        'xl': ['1.25rem', { lineHeight: '1.6' }], // 20px
        '2xl': ['1.5rem', { lineHeight: '1.4' }], // 24px
        '3xl': ['2rem', { lineHeight: '1.3' }], // 32px
        '4xl': ['2.8rem', { lineHeight: '1.2', letterSpacing: '0.01em' }], // 44.8px
        '5xl': ['3.5rem', { lineHeight: '1.1', letterSpacing: '0.02em' }], // 56px
      },
      
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800',
        black: '900',
      },
      
      letterSpacing: {
        tighter: '-0.05em',
        tight: '-0.025em',
        normal: '0',
        wide: '0.025em',
        wider: '0.05em',
        widest: '0.1em',
      },
      
      spacing: {
        // 4px base grid system
        '0': '0',
        '1': '0.25rem', // 4px
        '2': '0.5rem', // 8px
        '3': '0.75rem', // 12px
        '4': '1rem', // 16px
        '5': '1.25rem', // 20px
        '6': '1.5rem', // 24px
        '8': '2rem', // 32px
        '10': '2.5rem', // 40px
        '12': '3rem', // 48px
        '16': '4rem', // 64px
        '20': '5rem', // 80px
        '24': '6rem', // 96px
        '32': '8rem', // 128px
      },
      
      borderRadius: {
        'none': '0',
        'sm': '0.125rem', // 2px
        'md': '0.25rem', // 4px
        'lg': '0.5rem', // 8px
        'xl': '0.75rem', // 12px
        '2xl': '1rem', // 16px
        'full': '9999px',
      },
      
      boxShadow: {
        'sm': '0 1px 2px 0 rgba(220, 38, 38, 0.05)',
        'md': '0 4px 6px -1px rgba(220, 38, 38, 0.1), 0 2px 4px -1px rgba(220, 38, 38, 0.06)',
        'lg': '0 10px 15px -3px rgba(220, 38, 38, 0.15), 0 4px 6px -2px rgba(220, 38, 38, 0.1)',
        'xl': '0 20px 25px -5px rgba(220, 38, 38, 0.2), 0 10px 10px -5px rgba(220, 38, 38, 0.1)',
        '2xl': '0 25px 50px -12px rgba(220, 38, 38, 0.3)',
        'neon-red': '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3), 0 0 30px rgba(220, 38, 38, 0.2)',
        'neon-gold': '0 0 10px rgba(255, 215, 0, 0.5), 0 0 20px rgba(255, 215, 0, 0.3)',
        'neon-cyan': '0 0 10px rgba(0, 217, 255, 0.5), 0 0 20px rgba(0, 217, 255, 0.3)',
      },
      
      transitionDuration: {
        'fast': '150ms',
        'normal': '200ms',
        'slow': '300ms',
        'slower': '500ms',
      },
      
      transitionTimingFunction: {
        'soviet': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      
      zIndex: {
        'dropdown': '1000',
        'sticky': '1020',
        'fixed': '1030',
        'modal-backdrop': '1040',
        'modal': '1050',
        'popover': '1060',
        'tooltip': '1070',
        'toast': '1080',
      },
    },
  },
  plugins: [],
};