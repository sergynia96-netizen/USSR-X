// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - NEON MODE THEME                                     ║
// ║              Retro-futuristic Soviet aesthetic                            ║
// ╚════════════════════════════════════════════════════════════════════════════╝

/**
 * Neon Mode Colors - Retro-futuristic Soviet aesthetic
 */
export const neonModeColors = {
  primary: '#FF10F0', // Neon Pink
  secondary: '#00D9FF', // Neon Cyan
  accent: '#39FF14', // Neon Green
  background: '#0A0A0A', // Very dark gray
  surface: '#1A1A1A',
  text: '#FFFFFF',
  textSecondary: '#A0A0A0',
  border: '#00D9FF',
  hover: '#FF10F0',
  error: '#FF1744',
  success: '#39FF14',
  warning: '#FFD700',
  info: '#00D9FF',
};

/**
 * Neon Mode CSS Effects
 */
export const neonModeEffects = `
  /* Text glow */
  .neon-text {
    color: ${neonModeColors.primary};
    text-shadow: 
      0 0 10px ${neonModeColors.primary},
      0 0 20px ${neonModeColors.primary},
      0 0 30px ${neonModeColors.primary};
  }

  .neon-text-secondary {
    color: ${neonModeColors.secondary};
    text-shadow: 
      0 0 10px ${neonModeColors.secondary},
      0 0 20px ${neonModeColors.secondary};
  }

  /* Border glow */
  .neon-border {
    border: 2px solid ${neonModeColors.border};
    box-shadow: 
      0 0 10px ${neonModeColors.border},
      inset 0 0 10px ${neonModeColors.border};
  }

  /* Scanline effect */
  .scanlines::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      0deg,
      transparent 24%,
      rgba(255, 16, 240, 0.05) 25%,
      rgba(255, 16, 240, 0.05) 26%,
      transparent 27%,
      transparent 74%,
      rgba(255, 16, 240, 0.05) 75%,
      rgba(255, 16, 240, 0.05) 76%,
      transparent 77%,
      transparent
    );
    background-size: 100% 4px;
    pointer-events: none;
    z-index: 1;
  }

  /* CRT monitor curve */
  .crt-curve {
    border-radius: 2% 2% 2% 2% / 0.5% 0.5% 0.5% 0.5%;
  }

  /* Flicker animation */
  @keyframes flicker {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.98; }
  }

  .crt-flicker {
    animation: flicker 0.15s infinite;
  }

  /* Glitch effect */
  @keyframes glitch {
    0% { transform: translate(0); }
    20% { transform: translate(-2px, 2px); }
    40% { transform: translate(-2px, -2px); }
    60% { transform: translate(2px, 2px); }
    80% { transform: translate(2px, -2px); }
    100% { transform: translate(0); }
  }

  .glitch {
    animation: glitch 0.3s infinite;
  }

  /* Button glow */
  .neon-button {
    position: relative;
    background: transparent;
    border: 2px solid ${neonModeColors.primary};
    color: ${neonModeColors.primary};
    box-shadow: 
      0 0 10px ${neonModeColors.primary},
      inset 0 0 10px ${neonModeColors.primary};
    transition: all 0.3s ease;
  }

  .neon-button:hover {
    box-shadow: 
      0 0 20px ${neonModeColors.primary},
      0 0 30px ${neonModeColors.primary},
      inset 0 0 20px ${neonModeColors.primary};
    text-shadow: 
      0 0 10px ${neonModeColors.primary},
      0 0 20px ${neonModeColors.primary};
  }

  /* Input glow */
  .neon-input {
    background: ${neonModeColors.background};
    border: 2px solid ${neonModeColors.border};
    color: ${neonModeColors.text};
    box-shadow: 
      0 0 5px ${neonModeColors.border},
      inset 0 0 5px ${neonModeColors.border};
  }

  .neon-input:focus {
    border-color: ${neonModeColors.primary};
    box-shadow: 
      0 0 10px ${neonModeColors.primary},
      inset 0 0 10px ${neonModeColors.primary};
    outline: none;
  }
`;

/**
 * Toggle Neon Mode
 */
export function toggleNeonMode(): void {
  const body = document.body;
  const isNeonMode = body.classList.contains('neon-mode');

  if (isNeonMode) {
    body.classList.remove('neon-mode');
    localStorage.setItem('neon-mode', 'off');
  } else {
    body.classList.add('neon-mode');
    localStorage.setItem('neon-mode', 'on');
  }
}

/**
 * Initialize Neon Mode from localStorage
 */
export function initNeonMode(): void {
  const saved = localStorage.getItem('neon-mode');
  if (saved === 'on') {
    document.body.classList.add('neon-mode');
  }
}

/**
 * CSS Variables for Neon Mode
 */
export const neonModeCSSVariables = `
  .neon-mode {
    --neon-primary: ${neonModeColors.primary};
    --neon-secondary: ${neonModeColors.secondary};
    --neon-accent: ${neonModeColors.accent};
    --neon-background: ${neonModeColors.background};
    --neon-surface: ${neonModeColors.surface};
    --neon-text: ${neonModeColors.text};
    --neon-border: ${neonModeColors.border};
  }
`;

