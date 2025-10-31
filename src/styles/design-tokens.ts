// ╔════════════════════════════════════════════════════════════════════════════╗
// ║                    USSR X - UNIFIED DESIGN SYSTEM TOKENS                     ║
// ║                        Soviet Aesthetic Design Tokens                        ║
// ╚════════════════════════════════════════════════════════════════════════════╝
//
// AUTHOR: USSR X Design Team
// VERSION: 1.0.0
// TARGET: 50+ pages unified design system

/**
 * Color Palette - Soviet Red, Gold, Black Theme
 */
export const colors = {
  // Primary Soviet Red (Propaganda Red)
  red: {
    50: '#FFE5E5',
    100: '#FFCCCC',
    200: '#FF9999',
    300: '#FF6666',
    400: '#FF3333',
    500: '#FF0000', // Base red
    600: '#DC2626', // Primary Soviet Red
    700: '#991C1C',
    800: '#8B0000', // Dark Red (Accent)
    900: '#660000',
  },

  // Gold/Yellow (Propaganda Gold)
  gold: {
    50: '#FFFAF0',
    100: '#FFF5E1',
    200: '#FFE8B6',
    300: '#FFDC8B',
    400: '#FFD060',
    500: '#FFC700', // Base gold
    600: '#FFD700', // Primary CSS Gold
    700: '#DAA520', // Goldenrod
    800: '#B8860B', // Dark goldenrod
    900: '#6B4C06',
  },

  // Grayscale (Backgrounds & Text)
  gray: {
    0: '#FFFFFF', // White text
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },

  // Soviet Black (Dark backgrounds)
  black: {
    0: '#000000', // Pure black
    50: '#0F0F0F',
    100: '#1A1A1A',
    200: '#2D2D2D',
    300: '#404040',
  },

  // Status Colors (WCAG AAA compliant)
  status: {
    success: '#10B981', // Green
    warning: '#F59E0B', // Amber
    error: '#EF4444', // Red
    info: '#3B82F6', // Blue
  },
} as const;

/**
 * Primary Design Colors (Semantic naming)
 */
export const designColors = {
  primary: colors.red[600], // #DC2626 - Soviet Red
  secondary: colors.gold[600], // #FFD700 - Gold
  accent: colors.red[800], // #8B0000 - Dark Red
  background: colors.black[0], // #000000 - Black
  surface: colors.black[100], // #1A1A1A - Dark gray
  text: colors.gray[0], // #FFFFFF - White
  textSecondary: colors.gray[400], // #9CA3AF - Light gray
} as const;

/**
 * Typography System - Soviet Propaganda Style
 */
export const typography = {
  // Headings - Bold, uppercase, propaganda poster style
  heading1: {
    fontSize: '3.5rem', // 56px
    fontWeight: 900,
    lineHeight: 1.1,
    letterSpacing: '0.02em',
    textTransform: 'uppercase' as const,
    fontFamily: "'Courier New', 'Courier', monospace", // Soviet poster style
  },

  heading2: {
    fontSize: '2.8rem', // 44.8px
    fontWeight: 800,
    lineHeight: 1.2,
    letterSpacing: '0.01em',
    textTransform: 'uppercase' as const,
    fontFamily: "'Courier New', 'Courier', monospace",
  },

  heading3: {
    fontSize: '2rem', // 32px
    fontWeight: 700,
    lineHeight: 1.3,
    letterSpacing: '0.005em',
    textTransform: 'uppercase' as const,
  },

  heading4: {
    fontSize: '1.5rem', // 24px
    fontWeight: 700,
    lineHeight: 1.4,
    letterSpacing: '0.003em',
  },

  // Body text - Clean, readable
  body: {
    lg: {
      fontSize: '1.125rem', // 18px
      lineHeight: 1.75,
      fontWeight: 400,
    },
    md: {
      fontSize: '1rem', // 16px
      lineHeight: 1.6,
      fontWeight: 400,
    },
    sm: {
      fontSize: '0.875rem', // 14px
      lineHeight: 1.5,
      fontWeight: 400,
    },
  },

  // Captions - Small, uppercase
  caption: {
    fontSize: '0.75rem', // 12px
    lineHeight: 1.4,
    fontWeight: 500,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
  },

  // Overline - Extra small
  overline: {
    fontSize: '0.625rem', // 10px
    lineHeight: 1.3,
    fontWeight: 600,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.1em',
  },
} as const;

/**
 * Spacing System - 4px base grid
 */
export const spacing = {
  xs: '0.25rem', // 4px
  sm: '0.5rem', // 8px
  md: '1rem', // 16px
  lg: '1.5rem', // 24px
  xl: '2rem', // 32px
  '2xl': '3rem', // 48px
  '3xl': '4rem', // 64px
  '4xl': '6rem', // 96px
  '5xl': '8rem', // 128px
} as const;

/**
 * Shadow System - Soviet propaganda poster elevation
 */
export const shadows = {
  sm: '0 1px 2px 0 rgba(220, 38, 38, 0.05)',
  md: '0 4px 6px -1px rgba(220, 38, 38, 0.1), 0 2px 4px -1px rgba(220, 38, 38, 0.06)',
  lg: '0 10px 15px -3px rgba(220, 38, 38, 0.15), 0 4px 6px -2px rgba(220, 38, 38, 0.1)',
  xl: '0 20px 25px -5px rgba(220, 38, 38, 0.2), 0 10px 10px -5px rgba(220, 38, 38, 0.1)',
  '2xl': '0 25px 50px -12px rgba(220, 38, 38, 0.3)',
  
  // Neon glow effects
  neon: {
    red: '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3), 0 0 30px rgba(220, 38, 38, 0.2)',
    gold: '0 0 10px rgba(255, 215, 0, 0.5), 0 0 20px rgba(255, 215, 0, 0.3)',
    cyan: '0 0 10px rgba(0, 217, 255, 0.5), 0 0 20px rgba(0, 217, 255, 0.3)',
  },
} as const;

/**
 * Border Radius System - Minimalist, sharp corners
 */
export const borderRadius = {
  none: '0',
  sm: '0.125rem', // 2px
  md: '0.25rem', // 4px
  lg: '0.5rem', // 8px
  xl: '0.75rem', // 12px
  '2xl': '1rem', // 16px
  full: '9999px',
} as const;

/**
 * Breakpoints for Responsive Design
 */
export const breakpoints = {
  xs: '320px', // Extra small devices
  sm: '640px', // Small devices (phone landscape)
  md: '768px', // Tablets
  lg: '1024px', // Laptops
  xl: '1280px', // Large screens
  '2xl': '1536px', // Extra large
} as const;

/**
 * Animation Durations
 */
export const transitions = {
  fast: '150ms',
  normal: '200ms',
  slow: '300ms',
  slower: '500ms',
} as const;

/**
 * Z-Index Scale
 */
export const zIndex = {
  base: 0,
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modalBackdrop: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070,
  toast: 1080,
} as const;

/**
 * Neon Mode Colors (Cyberpunk Soviet theme)
 */
export const neonModeColors = {
  primary: '#FF10F0', // Neon Pink
  secondary: '#00D9FF', // Neon Cyan
  accent: '#39FF14', // Neon Green
  background: '#0A0A0A', // Very dark gray
  surface: '#1A1A1A',
  text: '#FFFFFF',
  textSecondary: '#B0B0B0',
} as const;

/**
 * Export all tokens for easy access
 */
export const designTokens = {
  colors,
  designColors,
  typography,
  spacing,
  shadows,
  borderRadius,
  breakpoints,
  transitions,
  zIndex,
  neonModeColors,
} as const;

export default designTokens;
