// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - DESIGN TOKENS EXPORT                                 ║
// ║                  Single Source of Truth                                    ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { colors } from './colors';
import { typography } from './typography';
import { spacing } from './spacing';
import { breakpoints } from './breakpoints';

export const designTokens = {
  colors,
  typography,
  spacing,
  breakpoints,
  shadows: {
    sm: '0 1px 2px 0 rgba(220, 38, 38, 0.05)',
    md: '0 4px 6px -1px rgba(220, 38, 38, 0.1)',
    lg: '0 10px 15px -3px rgba(220, 38, 38, 0.15)',
    xl: '0 20px 25px -5px rgba(220, 38, 38, 0.2)',
    neon: '0 0 20px rgba(255, 16, 240, 0.5)',
  },
  transitions: {
    fast: '150ms cubic-bezier(0.34, 1.56, 0.64, 1)',
    base: '200ms cubic-bezier(0.34, 1.56, 0.64, 1)',
    slow: '300ms cubic-bezier(0.34, 1.56, 0.64, 1)',
  },
  zIndex: {
    base: 0,
    dropdown: 1000,
    sticky: 1020,
    fixed: 1030,
    modalBackdrop: 1040,
    modal: 1050,
    popover: 1060,
    tooltip: 1070,
  },
} as const;

export default designTokens;
