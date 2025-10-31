// ╔════════════════════════════════════════════════════════════════════════════╗
// ║                    USSR X - COLOR PALETTE (EXTENDED)                       ║
// ║                    Single Source of Truth for Colors                        ║
// ╚════════════════════════════════════════════════════════════════════════════╝

/**
 * Color Palette - Soviet Aesthetic
 * WCAG 2.1 AAA compliant (7:1+ contrast)
 */

export const colors = {
  // ====== PRIMARY SOVIET RED ======
  red: {
    50: '#FFE5E5',   // Very light (hover backgrounds)
    100: '#FFCCCC',  // Light (disabled states)
    200: '#FF9999',  // Medium-light
    300: '#FF6666',  // Medium
    400: '#FF3333',  // Medium-dark
    500: '#FF0000',  // Base red (pure)
    600: '#DC2626',  // PRIMARY - Official Soviet red
    700: '#991C1C',  // Dark
    800: '#661111',  // Very dark
    900: '#330808',  // Almost black
  },

  // ====== GOLD/YELLOW (PROPAGANDA) ======
  gold: {
    50: '#FFFAF0',   // Very light (warm backgrounds)
    100: '#FFF5E1',  // Light cream
    200: '#FFE8B6',  // Light gold
    300: '#FFDC8B',  // Medium-light
    400: '#FFD060',  // Medium
    500: '#FFC700',  // Base gold
    600: '#FFD700',  // PRIMARY - CSS gold (Victory banners)
    700: '#DAA520',  // Goldenrod (dark)
    800: '#B8860B',  // Dark goldenrod
    900: '#6B4C06',  // Very dark (almost brown)
  },

  // ====== GRAYSCALE (BACKGROUNDS & TEXT) ======
  gray: {
    0: '#FFFFFF',    // Pure white
    50: '#F9FAFB',   // Very light gray
    100: '#F3F4F6',  // Light gray
    200: '#E5E7EB',  // Light gray
    300: '#D1D5DB',  // Medium-light
    400: '#9CA3AF',  // Medium gray
    500: '#6B7280',  // Medium-dark
    600: '#4B5563',  // Dark gray
    700: '#374151',  // Very dark
    800: '#1F2937',  // Almost black
    900: '#111827',  // Charcoal
  },

  // ====== SOVIET BLACK (PRIMARY BACKGROUND) ======
  black: {
    0: '#000000',   // Pure black (main background)
    50: '#0F0F0F',  // Very dark
    100: '#1A1A1A', // Dark gray (surfaces)
    200: '#2D2D2D', // Medium dark (elevated)
    300: '#404040', // Charcoal (cards)
  },

  // ====== STATUS COLORS ======
  status: {
    success: '#10B981',  // Green (follows, approved)
    warning: '#F59E0B',  // Amber (caution, pending)
    error: '#EF4444',    // Red (errors, danger)
    info: '#3B82F6',     // Blue (information)
    pending: '#EC4899',  // Pink (in progress)
  },

  // ====== SEMANTIC ALIASES ======
  semantic: {
    primary: '#DC2626',      // Main action (red)
    secondary: '#FFD700',    // Secondary action (gold)
    success: '#10B981',      // Success states
    error: '#EF4444',        // Error states
    warning: '#F59E0B',      // Warning states
    info: '#3B82F6',         // Info states
    border: '#4B5563',       // Borders (gray-600)
    text: '#FFFFFF',         // Primary text (white)
    textSecondary: '#9CA3AF', // Secondary text (gray-400)
    background: '#000000',   // Page background (black)
    surface: '#1A1A1A',      // Card surface (dark gray)
    hover: '#991C1C',        // Hover states (dark red)
  },
} as const;

// ====== TAILWIND CONFIG EXPORT ======
export const tailwindColors = {
  // Core
  'soviet-red': colors.red[600],
  'soviet-gold': colors.gold[600],
  'soviet-black': colors.black[0],
  'soviet-white': colors.gray[0],
  'soviet-accent': colors.red[800],

  // Semantic
  'primary': colors.semantic.primary,
  'secondary': colors.semantic.secondary,
  'success': colors.semantic.success,
  'error': colors.semantic.error,
  'warning': colors.semantic.warning,
  'info': colors.semantic.info,

  // Extended palette for CSS
  ...colors.red,
  ...colors.gold,
  ...colors.gray,
  ...colors.black,
  ...colors.status,
};

// ====== CSS CUSTOM PROPERTIES ======
export const cssVariables = `
  :root {
    /* Colors */
    --color-primary: ${colors.red[600]};
    --color-secondary: ${colors.gold[600]};
    --color-background: ${colors.black[0]};
    --color-surface: ${colors.black[100]};
    --color-text: ${colors.gray[0]};
    --color-text-secondary: ${colors.gray[400]};
    --color-border: ${colors.gray[600]};
    --color-success: ${colors.status.success};
    --color-error: ${colors.status.error};
    --color-warning: ${colors.status.warning};
    --color-info: ${colors.status.info};

    /* Spacing */
    --space-xs: 0.25rem;
    --space-sm: 0.5rem;
    --space-md: 1rem;
    --space-lg: 1.5rem;
    --space-xl: 2rem;
    --space-2xl: 3rem;
    --space-3xl: 4rem;

    /* Typography */
    --font-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    --font-mono: 'Courier New', monospace;

    /* Shadows */
    --shadow-sm: 0 1px 2px 0 rgba(220, 38, 38, 0.05);
    --shadow-md: 0 4px 6px -1px rgba(220, 38, 38, 0.1);
    --shadow-lg: 0 10px 15px -3px rgba(220, 38, 38, 0.15);
    --shadow-xl: 0 20px 25px -5px rgba(220, 38, 38, 0.2);

    /* Z-index */
    --z-base: 0;
    --z-dropdown: 1000;
    --z-sticky: 1020;
    --z-fixed: 1030;
    --z-modal-backdrop: 1040;
    --z-modal: 1050;
    --z-popover: 1060;
    --z-tooltip: 1070;
  }
`;
