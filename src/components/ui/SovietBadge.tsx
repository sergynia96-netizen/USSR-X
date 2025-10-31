// ╔════════════════════════════════════════════════════════════════════════════╗
// ║                     USSR X - SOVIET BADGE COMPONENT                           ║
// ║                      Unified Design System Component                         ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import React from 'react';
import { cn } from './utils';

export interface SovietBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  rounded?: boolean;
}

/**
 * Soviet Badge Component
 * 
 * @example
 * ```tsx
 * <SovietBadge variant="primary">Новое</SovietBadge>
 * <SovietBadge variant="success" dot>Активен</SovietBadge>
 * ```
 */
export const SovietBadge = React.forwardRef<HTMLSpanElement, SovietBadgeProps>(
  (
    {
      variant = 'default',
      size = 'md',
      dot = false,
      rounded = false,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles = 'inline-flex items-center justify-center font-semibold uppercase tracking-wide border-2';
    
    const variantStyles = {
      default: 'bg-black-100 text-white border-gray-700',
      primary: 'bg-soviet-red-600 text-white border-soviet-red-600',
      secondary: 'bg-soviet-gold-600 text-black border-soviet-gold-600',
      success: 'bg-success text-white border-success',
      warning: 'bg-warning text-black border-warning',
      error: 'bg-error text-white border-error',
      info: 'bg-info text-white border-info',
    };
    
    const sizeStyles = {
      sm: 'text-xs px-2 py-0.5 gap-1',
      md: 'text-sm px-3 py-1 gap-1.5',
      lg: 'text-base px-4 py-1.5 gap-2',
    };

    return (
      <span
        ref={ref}
        className={cn(
          baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          rounded ? 'rounded-full' : 'rounded-sm',
          className
        )}
        {...props}
      >
        {dot && (
          <span
            className={cn(
              'inline-block rounded-full',
              size === 'sm' ? 'w-1.5 h-1.5' : size === 'md' ? 'w-2 h-2' : 'w-2.5 h-2.5',
              variant === 'primary' && 'bg-white',
              variant === 'secondary' && 'bg-black',
              variant === 'default' && 'bg-white',
            )}
          />
        )}
        {children}
      </span>
    );
  }
);

SovietBadge.displayName = 'SovietBadge';
