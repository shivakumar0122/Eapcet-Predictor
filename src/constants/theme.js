// Theme system — dark and light palettes

export const COLORS = {
  // Primary brand
  primary: '#3b66ff',
  primaryDark: '#1a45ff',
  primaryLight: '#638aff',

  // Accent
  purple: '#7C3AED',
  violet: '#8B5CF6',
  cyan: '#06B6D4',
  emerald: '#10B981',
  amber: '#F59E0B',
  rose: '#F43F5E',
  orange: '#F97316',

  // Status
  success: '#10B981',
  warning: '#F59E0B',
  error: '#F43F5E',
  info: '#06B6D4',

  // Confidence
  safe: '#10B981',
  moderate: '#F59E0B',
  dream: '#F43F5E',
};

export const DARK_THEME = {
  bg: '#0A0F1E',
  bgCard: '#141829',
  bgElevated: '#1a1f35',
  surface: '#1e2540',
  surfaceLight: '#252c47',

  text: '#F0F4FF',
  textSecondary: '#9AA5C4',
  textMuted: '#5A6482',
  textInverse: '#0A0F1E',

  border: 'rgba(255,255,255,0.08)',
  borderLight: 'rgba(255,255,255,0.05)',

  glass: 'rgba(255,255,255,0.06)',
  glassMedium: 'rgba(255,255,255,0.10)',
  glassHeavy: 'rgba(255,255,255,0.16)',

  shadow: 'rgba(0,0,0,0.6)',
  shadowLight: 'rgba(0,0,0,0.3)',

  gradientBg: ['#0A0F1E', '#141829'],
  gradientPrimary: ['#1a45ff', '#7C3AED'],
  gradientCard: ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)'],
  gradientSuccess: ['#059669', '#10B981'],
  gradientWarning: ['#D97706', '#F59E0B'],
  gradientDanger: ['#DC2626', '#F43F5E'],

  tabBar: '#0e1220',
  tabBarBorder: 'rgba(255,255,255,0.06)',
  tabActive: '#3b66ff',
  tabInactive: '#5A6482',

  inputBg: 'rgba(255,255,255,0.06)',
  inputBorder: 'rgba(255,255,255,0.12)',
  inputText: '#F0F4FF',
  inputPlaceholder: '#5A6482',

  skeleton: '#1e2540',
  skeletonShimmer: '#252c47',
};

export const LIGHT_THEME = {
  bg: '#F8FAFF',
  bgCard: '#FFFFFF',
  bgElevated: '#EEF2FF',
  surface: '#F0F4FF',
  surfaceLight: '#E8EDFF',

  text: '#0A0F1E',
  textSecondary: '#4B5680',
  textMuted: '#8A95B5',
  textInverse: '#FFFFFF',

  border: 'rgba(0,0,0,0.08)',
  borderLight: 'rgba(0,0,0,0.05)',

  glass: 'rgba(255,255,255,0.7)',
  glassMedium: 'rgba(255,255,255,0.85)',
  glassHeavy: 'rgba(255,255,255,0.95)',

  shadow: 'rgba(0,0,0,0.12)',
  shadowLight: 'rgba(0,0,0,0.06)',

  gradientBg: ['#F8FAFF', '#EEF2FF'],
  gradientPrimary: ['#1a45ff', '#7C3AED'],
  gradientCard: ['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.7)'],
  gradientSuccess: ['#059669', '#10B981'],
  gradientWarning: ['#D97706', '#F59E0B'],
  gradientDanger: ['#DC2626', '#F43F5E'],

  tabBar: '#FFFFFF',
  tabBarBorder: 'rgba(0,0,0,0.06)',
  tabActive: '#1a45ff',
  tabInactive: '#8A95B5',

  inputBg: 'rgba(0,0,0,0.04)',
  inputBorder: 'rgba(0,0,0,0.10)',
  inputText: '#0A0F1E',
  inputPlaceholder: '#8A95B5',

  skeleton: '#E8EDFF',
  skeletonShimmer: '#F0F4FF',
};

export const TYPOGRAPHY = {
  h1: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  h2: { fontSize: 22, fontWeight: '700', letterSpacing: -0.3 },
  h3: { fontSize: 18, fontWeight: '600', letterSpacing: -0.2 },
  h4: { fontSize: 16, fontWeight: '600' },
  body: { fontSize: 14, fontWeight: '400', lineHeight: 22 },
  bodySmall: { fontSize: 12, fontWeight: '400', lineHeight: 18 },
  label: { fontSize: 11, fontWeight: '600', letterSpacing: 0.8, textTransform: 'uppercase' },
  caption: { fontSize: 10, fontWeight: '500', letterSpacing: 0.4 },
  number: { fontSize: 32, fontWeight: '800', letterSpacing: -1 },
  numberSmall: { fontSize: 20, fontWeight: '700' },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  round: 999,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  primary: {
    shadowColor: '#3b66ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
};
