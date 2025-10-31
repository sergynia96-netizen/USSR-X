// ╔════════════════════════════════════════════════════════════════════════════╗
// ║                      USSR X - NEON MODE HOOK                                ║
// ║                         Toggle Cyberpunk Theme                              ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { useEffect, useState } from 'react';

export interface UseNeonModeReturn {
  isNeonMode: boolean;
  toggleNeonMode: () => void;
  setNeonMode: (enabled: boolean) => void;
}

/**
 * Hook для управления Neon Mode темой
 * 
 * @example
 * ```tsx
 * const { isNeonMode, toggleNeonMode } = useNeonMode();
 * 
 * return (
 *   <button onClick={toggleNeonMode}>
 *     {isNeonMode ? 'Выключить' : 'Включить'} Neon Mode
 *   </button>
 * );
 * ```
 */
export function useNeonMode(): UseNeonModeReturn {
  const [isNeonMode, setIsNeonMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('neon-mode') === 'on';
  });

  useEffect(() => {
    const body = document.body;
    
    if (isNeonMode) {
      body.classList.add('neon-mode');
    } else {
      body.classList.remove('neon-mode');
    }
    
    // Сохраняем предпочтение
    localStorage.setItem('neon-mode', isNeonMode ? 'on' : 'off');
  }, [isNeonMode]);

  const toggleNeonMode = () => {
    setIsNeonMode((prev) => !prev);
  };

  const setNeonMode = (enabled: boolean) => {
    setIsNeonMode(enabled);
  };

  return {
    isNeonMode,
    toggleNeonMode,
    setNeonMode,
  };
}
