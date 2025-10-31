// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - COMPONENT DESIGN SPECS                               ║
// ║              Button, Card, Input specifications                            ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { colors } from './colors.js';

/**
 * Button Component Specifications
 */
export const buttonSpecs = {
  primary: {
    base: 'bg-[#DC2626] text-white',
    hover: 'hover:bg-[#991C1C]',
    active: 'active:bg-[#660000]',
    disabled: 'disabled:opacity-50 disabled:cursor-not-allowed',
    padding: 'px-4 py-2',
    transition: 'transition-all duration-200',
    shadow: 'shadow-md hover:shadow-lg',
  },

  secondary: {
    base: 'bg-[#FFD700] text-black',
    hover: 'hover:bg-[#DAA520]',
    active: 'active:bg-[#B8860B]',
    disabled: 'disabled:opacity-50',
    padding: 'px-4 py-2',
    transition: 'transition-all duration-200',
    shadow: 'shadow-md hover:shadow-lg',
  },

  outline: {
    base: 'border-2 border-[#DC2626] text-[#DC2626] bg-transparent',
    hover: 'hover:bg-[#DC2626] hover:text-white',
    active: 'active:bg-[#991C1C]',
    padding: 'px-4 py-2',
    transition: 'transition-all duration-200',
    shadow: 'hover:shadow-md',
  },

  ghost: {
    base: 'bg-transparent text-[#DC2626]',
    hover: 'hover:bg-[#FFE5E5]',
    active: 'active:bg-[#FFCCCC]',
    padding: 'px-4 py-2',
    transition: 'transition-all duration-200',
    shadow: '',
  },

  danger: {
    base: 'bg-red-600 text-white',
    hover: 'hover:bg-red-700',
    active: 'active:bg-red-800',
    padding: 'px-4 py-2',
    transition: 'transition-all duration-200',
    shadow: 'shadow-md hover:shadow-lg',
  },

  sizes: {
    sm: 'text-sm px-3 py-1.5',
    md: 'text-base px-4 py-2',
    lg: 'text-lg px-6 py-3',
  },

  // Animation - Soviet propaganda style
  animation: `
    transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
    
    &:hover {
      transform: scale(1.05);
      box-shadow: 0 0 20px rgba(220, 38, 38, 0.4);
    }
    
    &:active {
      transform: scale(0.98);
    }
  `,
};

/**
 * Card Component Specifications
 */
export const cardSpecs = {
  base: `
    bg-black 
    border-2 border-[#DC2626] 
    rounded-sm
  `,
  padding: 'p-4',
  hover: 'hover:border-[#FFD700] hover:shadow-lg transition-all duration-200',

  // Double border effect (propaganda poster style)
  doubleBorder: `
    border-2 border-[#DC2626]
    box-shadow: 
      inset 0 0 0 4px black, 
      inset 0 0 0 6px #DC2626
  `,

  // Usage in Tailwind
  tailwindClasses: `
    bg-black 
    border-2 border-red-600 
    rounded-sm 
    p-4
    hover:border-yellow-500 
    hover:shadow-lg
    transition-all 
    duration-200
  `,
};

/**
 * Input Component Specifications
 */
export const inputSpecs = {
  base: `
    bg-black
    border-2 border-gray-700
    text-white
    placeholder:text-gray-500
    focus:border-[#DC2626]
    focus:ring-2 focus:ring-[#DC2626]
    focus:ring-opacity-50
    rounded-sm
    px-4 py-2
    transition-all duration-200
  `,

  sizes: {
    sm: 'text-sm px-3 py-1',
    md: 'text-base px-4 py-2',
    lg: 'text-lg px-6 py-3',
  },

  states: {
    focus: 'border-[#DC2626] ring-2 ring-[#DC2626] ring-opacity-50',
    error: 'border-red-600 ring-2 ring-red-600 ring-opacity-50',
    disabled: 'opacity-50 cursor-not-allowed',
    valid: 'border-green-600 ring-2 ring-green-600 ring-opacity-50',
  },

  // Tailwind classes
  tailwindClasses: {
    base: `
      bg-black 
      border-2 border-gray-700 
      text-white 
      placeholder:text-gray-500 
      focus:border-red-600 
      focus:ring-2 focus:ring-red-600 
      focus:ring-opacity-50 
      rounded-sm 
      px-4 py-2 
      transition-all 
      duration-200
    `,
  },
};

/**
 * Shadow System
 */
export const shadowSpecs = {
  sm: 'shadow-sm', // 0 1px 2px 0 rgba(220, 38, 38, 0.05)
  md: 'shadow-md', // 0 4px 6px -1px rgba(220, 38, 38, 0.1)
  lg: 'shadow-lg', // 0 10px 15px -3px rgba(220, 38, 38, 0.15)
  xl: 'shadow-xl', // 0 20px 25px -5px rgba(220, 38, 38, 0.2)

  // Neon glow effect (for neon mode)
  neon: `
    box-shadow: 0 0 20px rgba(255, 16, 240, 0.5);
    text-shadow: 0 0 10px rgba(255, 16, 240, 0.5);
  `,
};

/**
 * Component Utilities
 */
export const componentUtils = {
  // Soviet poster style elevation
  elevation: {
    flat: 'shadow-none',
    raised: 'shadow-md',
    elevated: 'shadow-lg',
    floating: 'shadow-xl',
  },

  // Border styles
  borders: {
    default: 'border-2 border-[#DC2626]',
    double: 'border-4 border-[#DC2626] border-double',
    dashed: 'border-2 border-[#DC2626] border-dashed',
    dotted: 'border-2 border-[#DC2626] border-dotted',
  },

  // Animation presets
  animations: {
    hover: 'transition-all duration-200 hover:scale-105',
    active: 'transition-all duration-100 active:scale-95',
    focus: 'transition-all duration-200 focus:outline-none focus:ring-2',
  },
};

