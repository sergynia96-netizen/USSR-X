// ╔════════════════════════════════════════════════════════════════════════════╗
// ║                     USSR X - SOVIET CARD COMPONENT                            ║
// ║                      Unified Design System Component                         ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import React from 'react';
import { cn } from './utils';

export interface SovietCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'outlined' | 'neon';
  hover?: boolean;
  doubleBorder?: boolean;
}

/**
 * Soviet Card Component
 * 
 * @example
 * ```tsx
 * <SovietCard variant="default" hover>
 *   <SovietCardHeader>Заголовок</SovietCardHeader>
 *   <SovietCardContent>Содержание</SovietCardContent>
 * </SovietCard>
 * ```
 */
export const SovietCard = React.forwardRef<HTMLDivElement, SovietCardProps>(
  (
    {
      variant = 'default',
      hover = false,
      doubleBorder = false,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles = 'bg-surface border-2 rounded-sm transition-all duration-200';
    
    const variantStyles = {
      default: 'border-soviet-red-600 bg-black-100',
      elevated: 'border-soviet-red-600 bg-black-100 shadow-lg',
      outlined: 'border-soviet-red-600 bg-transparent',
      neon: 'border-soviet-red-600 bg-black-100 shadow-neon-red',
    };
    
    const hoverStyles = hover
      ? 'hover:border-soviet-gold-600 hover:shadow-lg hover:shadow-neon-gold hover:-translate-y-1'
      : '';
    
    const doubleBorderStyles = doubleBorder
      ? 'before:absolute before:inset-0 before:border-2 before:border-soviet-red-600 before:border-t-0 before:border-r-0 before:border-b-0 before:border-l-0 before:shadow-[inset_0_0_0_2px_black,inset_0_0_0_4px_#DC2626]'
      : '';

    return (
      <div
        ref={ref}
        className={cn(
          baseStyles,
          variantStyles[variant],
          hoverStyles,
          doubleBorderStyles && 'relative',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

SovietCard.displayName = 'SovietCard';

// ═══════════════════════════════════════════════════════════════════════════════
// Card Subcomponents
// ═══════════════════════════════════════════════════════════════════════════════

export interface SovietCardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export const SovietCardHeader = React.forwardRef<HTMLDivElement, SovietCardHeaderProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'p-6 border-b-2 border-soviet-red-600',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

SovietCardHeader.displayName = 'SovietCardHeader';

export interface SovietCardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export const SovietCardContent = React.forwardRef<HTMLDivElement, SovietCardContentProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('p-6', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

SovietCardContent.displayName = 'SovietCardContent';

export interface SovietCardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export const SovietCardFooter = React.forwardRef<HTMLDivElement, SovietCardFooterProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'p-6 border-t-2 border-soviet-red-600 flex items-center justify-between',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

SovietCardFooter.displayName = 'SovietCardFooter';

export interface SovietCardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  className?: string;
}

export const SovietCardTitle = React.forwardRef<HTMLHeadingElement, SovietCardTitleProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <h3
        ref={ref}
        className={cn(
          'text-2xl font-bold uppercase tracking-wide text-soviet-red-600',
          className
        )}
        {...props}
      >
        {children}
      </h3>
    );
  }
);

SovietCardTitle.displayName = 'SovietCardTitle';

export interface SovietCardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
  className?: string;
}

export const SovietCardDescription = React.forwardRef<HTMLParagraphElement, SovietCardDescriptionProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <p
        ref={ref}
        className={cn(
          'text-text-secondary text-sm mt-2',
          className
        )}
        {...props}
      >
        {children}
      </p>
    );
  }
);

SovietCardDescription.displayName = 'SovietCardDescription';
