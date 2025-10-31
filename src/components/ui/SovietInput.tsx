// ╔════════════════════════════════════════════════════════════════════════════╗
// ║                     USSR X - SOVIET INPUT COMPONENT                           ║
// ║                      Unified Design System Component                         ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import React from 'react';
import { cn } from './utils';

export interface SovietInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

/**
 * Soviet Input Component
 * 
 * @example
 * ```tsx
 * <SovietInput
 *   label="Имя пользователя"
 *   placeholder="Введите имя"
 *   error={errors.username}
 * />
 * ```
 */
export const SovietInput = React.forwardRef<HTMLInputElement, SovietInputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      fullWidth = false,
      className,
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId = id || `soviet-input-${Math.random().toString(36).substr(2, 9)}`;
    
    const baseStyles = 'bg-black-100 border-2 text-white placeholder:text-gray-500 rounded-sm transition-all duration-200 focus:outline-none';
    
    const stateStyles = {
      default: 'border-gray-700 focus:border-soviet-red-600 focus:ring-2 focus:ring-soviet-red-600 focus:ring-opacity-50',
      error: 'border-red-600 focus:border-red-600 focus:ring-2 focus:ring-red-600 focus:ring-opacity-50',
      disabled: 'opacity-50 cursor-not-allowed bg-black-50',
    };
    
    const currentState = error ? 'error' : disabled ? 'disabled' : 'default';

    return (
      <div className={cn('flex flex-col gap-2', fullWidth && 'w-full')}>
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'text-sm font-semibold uppercase tracking-wide text-white',
              error && 'text-red-600'
            )}
          >
            {label}
            {props.required && <span className="text-red-600 ml-1">*</span>}
          </label>
        )}
        
        <div className="relative">
          {leftIcon && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              {leftIcon}
            </span>
          )}
          
          <input
            ref={ref}
            id={inputId}
            className={cn(
              baseStyles,
              stateStyles[currentState],
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              'px-4 py-2',
              className
            )}
            disabled={disabled}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={
              error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
            }
            {...props}
          />
          
          {rightIcon && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              {rightIcon}
            </span>
          )}
        </div>
        
        {error && (
          <p
            id={`${inputId}-error`}
            className="text-sm text-red-600"
            role="alert"
          >
            {error}
          </p>
        )}
        
        {helperText && !error && (
          <p
            id={`${inputId}-helper`}
            className="text-sm text-gray-400"
          >
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

SovietInput.displayName = 'SovietInput';

// ═══════════════════════════════════════════════════════════════════════════════
// Textarea Component
// ═══════════════════════════════════════════════════════════════════════════════

export interface SovietTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
}

export const SovietTextarea = React.forwardRef<HTMLTextAreaElement, SovietTextareaProps>(
  (
    {
      label,
      error,
      helperText,
      fullWidth = false,
      className,
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const textareaId = id || `soviet-textarea-${Math.random().toString(36).substr(2, 9)}`;
    
    const baseStyles = 'bg-black-100 border-2 text-white placeholder:text-gray-500 rounded-sm transition-all duration-200 focus:outline-none resize-y';
    
    const stateStyles = {
      default: 'border-gray-700 focus:border-soviet-red-600 focus:ring-2 focus:ring-soviet-red-600 focus:ring-opacity-50',
      error: 'border-red-600 focus:border-red-600 focus:ring-2 focus:ring-red-600 focus:ring-opacity-50',
      disabled: 'opacity-50 cursor-not-allowed bg-black-50',
    };
    
    const currentState = error ? 'error' : disabled ? 'disabled' : 'default';

    return (
      <div className={cn('flex flex-col gap-2', fullWidth && 'w-full')}>
        {label && (
          <label
            htmlFor={textareaId}
            className={cn(
              'text-sm font-semibold uppercase tracking-wide text-white',
              error && 'text-red-600'
            )}
          >
            {label}
            {props.required && <span className="text-red-600 ml-1">*</span>}
          </label>
        )}
        
        <textarea
          ref={ref}
          id={textareaId}
          className={cn(
            baseStyles,
            stateStyles[currentState],
            'px-4 py-2 min-h-[100px]',
            className
          )}
          disabled={disabled}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={
            error ? `${textareaId}-error` : helperText ? `${textareaId}-helper` : undefined
          }
          {...props}
        />
        
        {error && (
          <p
            id={`${textareaId}-error`}
            className="text-sm text-red-600"
            role="alert"
          >
            {error}
          </p>
        )}
        
        {helperText && !error && (
          <p
            id={`${textareaId}-helper`}
            className="text-sm text-gray-400"
          >
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

SovietTextarea.displayName = 'SovietTextarea';
