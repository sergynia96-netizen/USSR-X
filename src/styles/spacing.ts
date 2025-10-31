// ╔════════════════════════════════════════════════════════════════════════════╗
// ║                     USSR X - SPACING SYSTEM                                ║
// ║                      4px Base Grid System                                  ║
// ╚════════════════════════════════════════════════════════════════════════════╝

export const spacing = {
  // ====== BASE GRID (4px) ======
  xs: '0.25rem',  // 4px - Minimal gaps
  sm: '0.5rem',   // 8px - Small components
  md: '1rem',     // 16px - Standard padding
  lg: '1.5rem',   // 24px - Large sections
  xl: '2rem',     // 32px - Extra large
  '2xl': '3rem',  // 48px - Jumbo
  '3xl': '4rem',  // 64px - Hero sections
  '4xl': '6rem',  // 96px - Page margins
  '5xl': '8rem',  // 128px - Full-width sections

  // ====== RESPONSIVE SIZES ======
  container: {
    xs: '100%',     // Mobile full-width
    sm: '640px',    // Small devices
    md: '768px',    // Tablets
    lg: '1024px',   // Laptops
    xl: '1280px',   // Desktops
    '2xl': '1536px', // Large screens
  },

  // ====== PADDING PRESETS ======
  padding: {
    button: 'px-4 py-2',        // Standard button
    card: 'p-6',                // Card content
    section: 'px-4 md:px-8',    // Section padding
    page: 'px-4 md:px-6 lg:px-8', // Page padding
  },

  // ====== MARGIN PRESETS ======
  margin: {
    section: 'my-8 md:my-12',   // Between sections
    component: 'my-4 md:my-6',  // Between components
    text: 'my-2 md:my-3',       // Between text
  },

  // ====== GAP PRESETS ======
  gap: {
    xs: 'gap-1',   // 4px
    sm: 'gap-2',   // 8px
    md: 'gap-4',   // 16px
    lg: 'gap-6',   // 24px
    xl: 'gap-8',   // 32px
  },
} as const;

// ====== USAGE IN TAILWIND ======
export const tailwindSpacing = {
  0: '0',
  px: '1px',
  0.5: spacing.xs,
  1: spacing.sm,
  2: spacing.md,
  3: spacing.lg,
  4: spacing.xl,
  6: spacing['2xl'],
  8: spacing['3xl'],
  12: spacing['4xl'],
  16: spacing['5xl'],
};
