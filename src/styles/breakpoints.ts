// ╔════════════════════════════════════════════════════════════════════════════╗
// ║                   USSR X - RESPONSIVE BREAKPOINTS                           ║
// ║                    Mobile-First Design System                              ║
// ╚════════════════════════════════════════════════════════════════════════════╝

export const breakpoints = {
  xs: '320px',    // Extra small (old phones)
  sm: '640px',    // Small (modern phones)
  md: '768px',    // Tablets
  lg: '1024px',   // Laptops
  xl: '1280px',   // Large screens
  '2xl': '1536px', // Extra large
} as const;

// ====== TAILWIND CONFIG ======
export const tailwindBreakpoints = {
  xs: '320px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
};

// ====== MEDIA QUERY HELPERS ======
export const media = {
  xs: (styles: string) => `@media (max-width: ${breakpoints.xs}) { ${styles} }`,
  sm: (styles: string) => `@media (min-width: ${breakpoints.sm}) { ${styles} }`,
  md: (styles: string) => `@media (min-width: ${breakpoints.md}) { ${styles} }`,
  lg: (styles: string) => `@media (min-width: ${breakpoints.lg}) { ${styles} }`,
  xl: (styles: string) => `@media (min-width: ${breakpoints.xl}) { ${styles} }`,
  '2xl': (styles: string) => `@media (min-width: ${breakpoints['2xl']}) { ${styles} }`,
};

// ====== RESPONSIVE UTILITIES ======
export const responsiveUtils = {
  // Hide/show by breakpoint
  hideBelow: (breakpoint: keyof typeof breakpoints) => `
    @media (max-width: ${breakpoints[breakpoint]}) {
      display: none !important;
    }
  `,

  hideAbove: (breakpoint: keyof typeof breakpoints) => `
    @media (min-width: ${breakpoints[breakpoint]}) {
      display: none !important;
    }
  `,

  // Font size responsive
  fontSize: {
    heading1Responsive: `
      font-size: 2rem;
      @media (min-width: ${breakpoints.md}) {
        font-size: 2.5rem;
      }
      @media (min-width: ${breakpoints.lg}) {
        font-size: 3.5rem;
      }
    `,
  },

  // Padding responsive
  paddingResponsive: `
    padding: 1rem;
    @media (min-width: ${breakpoints.md}) {
      padding: 1.5rem;
    }
    @media (min-width: ${breakpoints.lg}) {
      padding: 2rem;
    }
  `,

  // Grid responsive
  gridResponsive: `
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;

    @media (min-width: ${breakpoints.md}) {
      grid-template-columns: repeat(2, 1fr);
      gap: 1.5rem;
    }

    @media (min-width: ${breakpoints.lg}) {
      grid-template-columns: repeat(3, 1fr);
      gap: 2rem;
    }
  `,
};
