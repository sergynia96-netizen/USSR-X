// ╔════════════════════════════════════════════════════════════════════════════╗
// ║                   USSR X - TYPOGRAPHY SYSTEM                                 ║
// ║                    Soviet Propaganda Style Typography                        ║
// ╚════════════════════════════════════════════════════════════════════════════╝

export const typography = {
  // ====== FONT FAMILIES ======
  fonts: {
    sans: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto Mono', monospace",
    serif: "Georgia, 'Times New Roman', serif",
    mono: "'Courier New', Courier, monospace",
    communist: "'Courier New', monospace", // Soviet poster style
  },

  // ====== HEADING SCALE ======
  heading1: {
    fontSize: '3.5rem', // 56px
    fontWeight: 900,
    lineHeight: 1.1,
    letterSpacing: '0.02em',
    textTransform: 'uppercase' as const,
    fontFamily: "'Courier New', monospace",
    
    // Mobile variant
    '@media (max-width: 640px)': {
      fontSize: '2.5rem', // 40px
    },
  },

  heading2: {
    fontSize: '2.8rem', // 44px
    fontWeight: 800,
    lineHeight: 1.2,
    letterSpacing: '0.01em',
    textTransform: 'uppercase' as const,
    
    '@media (max-width: 640px)': {
      fontSize: '2rem', // 32px
    },
  },

  heading3: {
    fontSize: '2rem', // 32px
    fontWeight: 700,
    lineHeight: 1.3,
    letterSpacing: '0.005em',
    
    '@media (max-width: 640px)': {
      fontSize: '1.5rem', // 24px
    },
  },

  heading4: {
    fontSize: '1.5rem', // 24px
    fontWeight: 700,
    lineHeight: 1.4,
    letterSpacing: 0,
  },

  heading5: {
    fontSize: '1.25rem', // 20px
    fontWeight: 600,
    lineHeight: 1.5,
  },

  heading6: {
    fontSize: '1rem', // 16px
    fontWeight: 600,
    lineHeight: 1.6,
  },

  // ====== BODY TEXT ======
  body: {
    lg: {
      fontSize: '1.125rem', // 18px
      lineHeight: 1.75,
      fontWeight: 400,
      letterSpacing: '-0.005em',
    },

    md: {
      fontSize: '1rem', // 16px
      lineHeight: 1.6,
      fontWeight: 400,
      letterSpacing: 0,
    },

    sm: {
      fontSize: '0.875rem', // 14px
      lineHeight: 1.5,
      fontWeight: 400,
      letterSpacing: '0.002em',
    },

    xs: {
      fontSize: '0.75rem', // 12px
      lineHeight: 1.4,
      fontWeight: 400,
      letterSpacing: '0.01em',
    },
  },

  // ====== CAPTIONS (PROPAGANDA STYLE) ======
  caption: {
    fontSize: '0.75rem', // 12px
    lineHeight: 1.4,
    fontWeight: 500,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
    fontFamily: "'Courier New', monospace",
  },

  // ====== LABELS ======
  label: {
    fontSize: '0.875rem', // 14px
    lineHeight: 1.5,
    fontWeight: 600,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.02em',
  },

  // ====== CODE ======
  code: {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: '0.875rem', // 14px
    lineHeight: 1.5,
    fontWeight: 400,
    letterSpacing: '0.01em',
  },

  // ====== OVERLINE (SECTION LABELS) ======
  overline: {
    fontSize: '0.75rem', // 12px
    fontWeight: 700,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.1em',
  },
} as const;
