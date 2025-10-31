// ╔════════════════════════════════════════════════════════════════════════════╗
// ║                  USSR X - SOVIET TYPOGRAPHY COMPONENT                         ║
// ║                      Unified Design System Component                         ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import React from 'react';
import { cn } from './utils';

export interface SovietHeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  variant?: 'h1' | 'h2' | 'h3' | 'h4';
  neon?: boolean;
}

/**
 * Soviet Heading Component
 * 
 * @example
 * ```tsx
 * <SovietHeading variant="h1" neon>
 *   СССР X
 * </SovietHeading>
 * ```
 */
export const SovietHeading = React.forwardRef<HTMLHeadingElement, SovietHeadingProps>(
  (
    {
      as,
      variant = 'h1',
      neon = false,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const Component = as || variant;
    
    const variantStyles = {
      h1: 'text-5xl font-black uppercase tracking-wide font-mono heading-soviet-lg',
      h2: 'text-4xl font-extrabold uppercase tracking-wide font-mono heading-soviet-md',
      h3: 'text-3xl font-bold uppercase tracking-normal heading-soviet-sm',
      h4: 'text-2xl font-bold uppercase tracking-normal',
    };
    
    return (
      <Component
        ref={ref}
        className={cn(
          variantStyles[variant],
          'text-soviet-red-600',
          neon && 'text-neon',
          className
        )}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

SovietHeading.displayName = 'SovietHeading';

// ═══════════════════════════════════════════════════════════════════════════════
// Body Text
// ═══════════════════════════════════════════════════════════════════════════════

export interface SovietBodyProps extends React.HTMLAttributes<HTMLParagraphElement> {
  variant?: 'lg' | 'md' | 'sm';
  as?: 'p' | 'span' | 'div';
  color?: 'default' | 'secondary' | 'muted';
}

export const SovietBody = React.forwardRef<HTMLParagraphElement, SovietBodyProps>(
  (
    {
      variant = 'md',
      as: Component = 'p',
      color = 'default',
      className,
      children,
      ...props
    },
    ref
  ) => {
    const variantStyles = {
      lg: 'text-lg leading-loose',
      md: 'text-base leading-relaxed',
      sm: 'text-sm leading-normal',
    };
    
    const colorStyles = {
      default: 'text-white',
      secondary: 'text-gray-400',
      muted: 'text-gray-500',
    };

    return (
      <Component
        ref={ref}
        className={cn(
          variantStyles[variant],
          colorStyles[color],
          className
        )}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

SovietBody.displayName = 'SovietBody';

// ═══════════════════════════════════════════════════════════════════════════════
// Caption
// ═══════════════════════════════════════════════════════════════════════════════

export interface SovietCaptionProps extends React.HTMLAttributes<HTMLSpanElement> {
  as?: 'span' | 'p' | 'div';
}

export const SovietCaption = React.forwardRef<HTMLSpanElement, SovietCaptionProps>(
  ({ as: Component = 'span', className, children, ...props }, ref) => {
    return (
      <Component
        ref={ref}
        className={cn(
          'text-xs uppercase tracking-widest text-gray-400',
          className
        )}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

SovietCaption.displayName = 'SovietCaption';
