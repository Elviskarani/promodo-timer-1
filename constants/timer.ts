// Timer durations in minutes
export const WORK_TIME = 25;
export const SHORT_BREAK = 5;
export const LONG_BREAK = 15;

// Timer modes
export type TimerMode = 'work' | 'shortBreak' | 'longBreak';

// Theme types
export type Theme = 'cyberpunk' | 'ocean' | 'forest' | 'sunset' | 'midnight' | 'neon' | 'aurora';

// Theme names for display
export const THEME_NAMES: Record<Theme, string> = {
  cyberpunk: 'Cyberpunk',
  ocean: 'Ocean Deep',
  forest: 'Forest',
  sunset: 'Sunset',
  midnight: 'Midnight',
  neon: 'Neon',
  aurora: 'Aurora',
};

// Color schemes for different modes and themes
export const THEMES: Record<Theme, Record<TimerMode, { gradient: string[]; accent: string }>> = {
  cyberpunk: {
    work: {
      gradient: ['#0f2027', '#203a43', '#2c5364'],
      accent: '#00d4ff',
    },
    shortBreak: {
      gradient: ['#1a2a6c', '#b21f1f', '#fdbb2d'],
      accent: '#ff6b6b',
    },
    longBreak: {
      gradient: ['#134e5e', '#71b280'],
      accent: '#51cf66',
    },
  },
  ocean: {
    work: {
      gradient: ['#000428', '#004e92'],
      accent: '#00b4db',
    },
    shortBreak: {
      gradient: ['#0f2027', '#2c5364'],
      accent: '#4facfe',
    },
    longBreak: {
      gradient: ['#1e3c72', '#2a5298'],
      accent: '#00f2fe',
    },
  },
  forest: {
    work: {
      gradient: ['#134e5e', '#71b280'],
      accent: '#4ade80',
    },
    shortBreak: {
      gradient: ['#0f2027', '#203a43', '#2c5364'],
      accent: '#86efac',
    },
    longBreak: {
      gradient: ['#2c5364', '#0f2027'],
      accent: '#10b981',
    },
  },
  sunset: {
    work: {
      gradient: ['#ff512f', '#dd2476'],
      accent: '#fbbf24',
    },
    shortBreak: {
      gradient: ['#ee0979', '#ff6a00'],
      accent: '#fb923c',
    },
    longBreak: {
      gradient: ['#fc4a1a', '#f7b733'],
      accent: '#fdba74',
    },
  },
  midnight: {
    work: {
      gradient: ['#000000', '#0f2027', '#203a43'],
      accent: '#818cf8',
    },
    shortBreak: {
      gradient: ['#2c3e50', '#3498db'],
      accent: '#a78bfa',
    },
    longBreak: {
      gradient: ['#141e30', '#243b55'],
      accent: '#c4b5fd',
    },
  },
  neon: {
    work: {
      gradient: ['#ff00cc', '#333399'],
      accent: '#00ff88',
    },
    shortBreak: {
      gradient: ['#7f00ff', '#e100ff'],
      accent: '#00ffff',
    },
    longBreak: {
      gradient: ['#4776e6', '#8e54e9'],
      accent: '#ff00ff',
    },
  },
  aurora: {
    work: {
      gradient: ['#00c6ff', '#0072ff'],
      accent: '#00ffaa',
    },
    shortBreak: {
      gradient: ['#4facfe', '#00f2fe'],
      accent: '#ff6ec7',
    },
    longBreak: {
      gradient: ['#a8edea', '#fed6e3'],
      accent: '#667eea',
    },
  },
};