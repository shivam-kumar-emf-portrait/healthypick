export const DARK_THEME = {
  // Backgrounds
  background: '#0A0F1E',
  backgroundSecondary: '#0D1B2A',
  surface: '#111827',
  surfaceElevated: '#1A2535',
  surfaceGlass: 'rgba(255,255,255,0.05)',
  surfaceGlassBorder: 'rgba(255,255,255,0.10)',

  // Text
  textPrimary: '#F0F6FF',
  textSecondary: '#8B9DB5',
  textTertiary: '#4A5568',
  textInverse: '#ffffff',

  // Brand
  primary: '#10b981',
  primaryDark: '#059669',
  primaryGlow: 'rgba(16,185,129,0.25)',
  accent: '#34d399',
  accentAlt: '#06b6d4', // cyan

  // AI
  aiAccent: '#0d9488',
  aiGlow: 'rgba(13,148,136,0.3)',

  // Borders
  border: 'rgba(255,255,255,0.08)',
  borderAccent: 'rgba(16,185,129,0.4)',
  borderDark: '#1E293B',

  // Status
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  errorGlass: 'rgba(239,68,68,0.12)',

  // Misc
  tabBar: '#111827',
  tabBarBorder: 'rgba(255,255,255,0.08)',
  skeletonBase: '#1A2535',
  skeletonHighlight: '#243044',
  isDark: true,
};

export const LIGHT_THEME = {
  // Backgrounds
  background: '#F0F4F8',
  backgroundSecondary: '#E8EDF5',
  surface: '#FFFFFF',
  surfaceElevated: '#F8FAFC',
  surfaceGlass: 'rgba(255,255,255,0.8)',
  surfaceGlassBorder: 'rgba(0,0,0,0.07)',

  // Text
  textPrimary: '#0f172a',
  textSecondary: '#64748b',
  textTertiary: '#94a3b8',
  textInverse: '#ffffff',

  // Brand
  primary: '#10b981',
  primaryDark: '#059669',
  primaryGlow: 'rgba(16,185,129,0.18)',
  accent: '#34d399',
  accentAlt: '#06b6d4',

  // AI
  aiAccent: '#0d9488',
  aiGlow: 'rgba(13,148,136,0.15)',

  // Borders
  border: '#e2e8f0',
  borderAccent: 'rgba(16,185,129,0.5)',
  borderDark: '#cbd5e1',

  // Status
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  errorGlass: 'rgba(239,68,68,0.08)',

  // Misc
  tabBar: '#ffffff',
  tabBarBorder: 'rgba(0,0,0,0.06)',
  skeletonBase: '#e2e8f0',
  skeletonHighlight: '#f1f5f9',
  isDark: false,
};

// Legacy COLORS export (dark defaults) for backward compatibility
export const COLORS = {
  primary: DARK_THEME.primary,
  primaryDark: DARK_THEME.primaryDark,
  accent: DARK_THEME.accent,
  background: DARK_THEME.background,
  backgroundDark: '#0f172a',
  surface: DARK_THEME.surface,
  surfaceDark: '#1e293b',
  textPrimary: DARK_THEME.textPrimary,
  textSecondary: DARK_THEME.textSecondary,
  textInverse: DARK_THEME.textInverse,
  success: DARK_THEME.success,
  warning: DARK_THEME.warning,
  error: DARK_THEME.error,
  border: DARK_THEME.border,
  borderDark: DARK_THEME.borderDark,
  aiAccent: DARK_THEME.aiAccent,
};

export const SIZES = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const SHADOWS = {
  light: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  medium: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
  glow: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 8,
  }),
};

export type Theme = typeof DARK_THEME;
