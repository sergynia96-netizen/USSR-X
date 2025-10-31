// ╔════════════════════════════════════════════════════════════════════════════╗
// ║                   USSR X - NEON MODE TOGGLE COMPONENT                        ║
// ║                         Toggle Cyberpunk Theme                              ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import React from 'react';
import { useNeonMode } from '../../hooks/useNeonMode';
import { SovietButton } from './SovietButton';
import { cn } from './utils';

export interface NeonModeToggleProps {
  className?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Neon Mode Toggle Component
 * 
 * @example
 * ```tsx
 * <NeonModeToggle showLabel size="md" />
 * ```
 */
export const NeonModeToggle: React.FC<NeonModeToggleProps> = ({
  className,
  showLabel = true,
  size = 'md',
}) => {
  const { isNeonMode, toggleNeonMode } = useNeonMode();

  return (
    <SovietButton
      variant={isNeonMode ? 'secondary' : 'outline'}
      size={size}
      onClick={toggleNeonMode}
      className={cn('relative', className)}
      aria-label={isNeonMode ? 'Выключить Neon Mode' : 'Включить Neon Mode'}
    >
      <span className="inline-flex items-center gap-2">
        <span className={cn(
          'transition-all duration-300',
          isNeonMode && 'text-neon animate-pulse'
        )}>
          {isNeonMode ? '⚡' : '🔆'}
        </span>
        {showLabel && (
          <span>
            {isNeonMode ? 'NEON ON' : 'NEON OFF'}
          </span>
        )}
      </span>
    </SovietButton>
  );
};
