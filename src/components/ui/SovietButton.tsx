// ╔════════════════════════════════════════════════════════════════════════════╗
// ║                    USSR X - SOVIET BUTTON COMPONENT                          ║
// ║                      Unified Design System Component                         ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import React from 'react';
import { cn } from './utils';

export interface SovietButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  fullWidth?: boolean;
}

/**
 * Soviet Button Component
 * 
 * @example
 * ```tsx
 * <SovietButton variant="primary" size="md" onClick={handleClick}>
 *   Действие
 * </SovietButton>
 * ```
 */
export const SovietButton = React.forwardRef<HTMLButtonElement, SovietButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      icon,
      iconPosition = 'left',
      loading = false,
      fullWidth = false,
      className,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles = 'font-bold uppercase tracking-wide transition-all duration-200 soviet-button';
    
    const variantStyles = {
      primary: 'bg-soviet-red-600 text-white border-2 border-soviet-red-600 hover:bg-soviet-red-700 hover:border-soviet-red-700 hover:shadow-neon-red active:bg-soviet-red-800 active:scale-95',
      secondary: 'bg-soviet-gold-600 text-black border-2 border-soviet-gold-600 hover:bg-soviet-gold-700 hover:border-soviet-gold-700 hover:shadow-neon-gold active:bg-soviet-gold-800 active:scale-95',
      outline: 'bg-transparent text-soviet-red-600 border-2 border-soviet-red-600 hover:bg-soviet-red-600 hover:text-white hover:shadow-neon-red active:bg-soviet-red-700 active:scale-95',
      ghost: 'bg-transparent text-soviet-red-600 border-2 border-transparent hover:bg-soviet-red-600/10 hover:border-soviet-red-600 active:bg-soviet-red-600/20',
      danger: 'bg-red-600 text-white border-2 border-red-600 hover:bg-red-700 hover:border-red-700 hover:shadow-lg active:bg-red-800 active:scale-95',
    };
    
    const sizeStyles = {
      sm: 'text-sm px-3 py-1.5 gap-2',
      md: 'text-base px-4 py-2 gap-2',
      lg: 'text-lg px-6 py-3 gap-3',
    };
    
    const stateStyles = {
      disabled: 'opacity-50 cursor-not-allowed pointer-events-none',
      loading: 'cursor-wait',
    };

    return (
      <button
        ref={ref}
        className={cn(
          baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && 'w-full',
          (disabled || loading) && stateStyles.disabled,
          loading && stateStyles.loading,
          className
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <span className="inline-block animate-spin mr-2">⏳</span>
        ) : icon && iconPosition === 'left' ? (
          <span className="inline-flex items-center">{icon}</span>
        ) : null}
        {children}
        {!loading && icon && iconPosition === 'right' && (
          <span className="inline-flex items-center">{icon}</span>
        )}
      </button>
    );
  }
);

SovietButton.displayName = 'SovietButton';

// ═══════════════════════════════════════════════════════════════════════════════
// Button Group Component
// ═══════════════════════════════════════════════════════════════════════════════

export interface ButtonGroupProps {
  children: React.ReactNode;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export const SovietButtonGroup: React.FC<ButtonGroupProps> = ({
  children,
  orientation = 'horizontal',
  className,
}) => {
  return (
    <div
      className={cn(
        'inline-flex',
        orientation === 'horizontal' ? 'flex-row' : 'flex-col',
        '[&>*:not(:first-child)]:ml-0',
        '[&>*:not(:first-child)]:border-l-0',
        orientation === 'horizontal'
          ? '[&>*:not(:first-child)]:rounded-l-none'
          : '[&>*:not(:first-child)]:rounded-t-none',
        className
      )}
    >
      {children}
    </div>
  );
};
