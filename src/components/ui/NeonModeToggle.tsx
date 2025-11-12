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
      variant={isNeonMode ? 'ghost' : 'outline'}
      size={size}
      onClick={toggleNeonMode}
      className={cn(
        'relative !border-0 hover:!border-0 focus:!border-0 focus-visible:!border-0 active:!border-0',
        'hover:!shadow-none focus:!shadow-none focus-visible:!ring-0 focus-visible:!outline-none',
        className
      )}
      aria-label={isNeonMode ? 'Выключить Neon Mode' : 'Включить Neon Mode'}
    >
      <span className="inline-flex items-center gap-2">
        <span className={cn(
          'transition-all duration-300 hammer-sickle',
          isNeonMode ? 'text-red-500 neon-icon' : 'text-gray-500'
        )}>
          ☭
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
