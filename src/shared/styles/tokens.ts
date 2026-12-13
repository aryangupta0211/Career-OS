/**
 * CareerOS Design System Tokens
 * Master visual foundation inspired by Reference Images 1 & 4.
 */

export const colors = {
  // Brand Foundation
  background: '#09090F',          // Deep Obsidian
  backgroundSecondary: '#10101A', // Charcoal Surface
  surface: '#171722',              // Elevated Card Surface
  surfaceElevated: '#1F1F2E',      // Raised Popover / Modal
  surfaceInteractive: '#262638',   // Hover / Active Surface
  border: '#292936',               // Default crisp border
  borderSubtle: 'rgba(255, 255, 255, 0.08)',
  borderFocus: '#885CF6',          // Electric Violet Focus Ring

  // Brand Accents
  accentPrimary: '#885CF6',        // Electric Violet
  accentPrimaryHover: '#7C4DF2',
  accentSecondary: '#6386F1',      // Soft Blue / Indigo
  accentSecondaryHover: '#4F72DE',

  // Gradients
  gradientPrimary: 'linear-gradient(135deg, #885CF6 0%, #6386F1 100%)',
  gradientPrimaryHover: 'linear-gradient(135deg, #7C4DF2 0%, #5275E8 100%)',
  gradientCardGlow: 'radial-gradient(ellipse at top, rgba(136, 92, 246, 0.15) 0%, transparent 70%)',
  gradientVioletGlow: 'radial-gradient(circle, rgba(136, 92, 246, 0.25) 0%, rgba(9, 9, 15, 0) 70%)',

  // Typography
  textPrimary: '#F5F3FF',          // Bright white-violet
  textSecondary: '#A1A1AA',        // Soft muted slate
  textMuted: '#71717A',            // Subtle metadata
  textSubtle: '#52525B',

  // Semantic Colors
  success: '#10B981',
  successSurface: 'rgba(16, 185, 129, 0.15)',
  successText: '#34D399',
  successBorder: 'rgba(16, 185, 129, 0.3)',

  warning: '#F59E0B',
  warningSurface: 'rgba(245, 158, 11, 0.15)',
  warningText: '#FBBF24',
  warningBorder: 'rgba(245, 158, 11, 0.3)',

  error: '#EF4444',
  errorSurface: 'rgba(239, 68, 68, 0.15)',
  errorText: '#F87171',
  errorBorder: 'rgba(239, 68, 68, 0.3)',

  info: '#3B82F6',
  infoSurface: 'rgba(59, 130, 246, 0.15)',
  infoText: '#60A5FA',
  infoBorder: 'rgba(59, 130, 246, 0.3)',

  // Status Badges (Pipeline stages)
  status: {
    wishlist: {
      bg: 'rgba(139, 92, 246, 0.15)',
      text: '#C4B5FD',
      border: 'rgba(139, 92, 246, 0.3)',
      dot: '#8B5CF6',
    },
    applied: {
      bg: 'rgba(59, 130, 246, 0.15)',
      text: '#93C5FD',
      border: 'rgba(59, 130, 246, 0.3)',
      dot: '#3B82F6',
    },
    assessment: {
      bg: 'rgba(245, 158, 11, 0.15)',
      text: '#FDE68A',
      border: 'rgba(245, 158, 11, 0.3)',
      dot: '#F59E0B',
    },
    interview: {
      bg: 'rgba(16, 185, 129, 0.15)',
      text: '#A7F3D0',
      border: 'rgba(16, 185, 129, 0.3)',
      dot: '#10B981',
    },
    offer: {
      bg: 'rgba(236, 72, 153, 0.15)',
      text: '#FBCFE8',
      border: 'rgba(236, 72, 153, 0.3)',
      dot: '#EC4899',
    },
    rejected: {
      bg: 'rgba(239, 68, 68, 0.15)',
      text: '#FECACA',
      border: 'rgba(239, 68, 68, 0.3)',
      dot: '#EF4444',
    },
  },

  // Priority Tokens
  priority: {
    high: {
      bg: 'rgba(239, 68, 68, 0.12)',
      text: '#F87171',
      border: 'rgba(239, 68, 68, 0.25)',
      dot: '#EF4444',
    },
    medium: {
      bg: 'rgba(245, 158, 11, 0.12)',
      text: '#FBBF24',
      border: 'rgba(245, 158, 11, 0.25)',
      dot: '#F59E0B',
    },
    low: {
      bg: 'rgba(59, 130, 246, 0.12)',
      text: '#60A5FA',
      border: 'rgba(59, 130, 246, 0.25)',
      dot: '#3B82F6',
    },
  },
} as const

export const typography = {
  fontSans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontDisplay: "'Plus Jakarta Sans', 'Inter', sans-serif",
  scale: {
    display1: { size: '48px', lineHeight: '1.1', weight: '800', letterSpacing: '-0.03em' },
    display2: { size: '38px', lineHeight: '1.15', weight: '700', letterSpacing: '-0.025em' },
    heading1: { size: '24px', lineHeight: '1.25', weight: '700', letterSpacing: '-0.02em' },
    heading2: { size: '18px', lineHeight: '1.35', weight: '600', letterSpacing: '-0.015em' },
    heading3: { size: '15px', lineHeight: '1.4', weight: '600', letterSpacing: '-0.01em' },
    body: { size: '14px', lineHeight: '1.5', weight: '400', letterSpacing: '0' },
    caption: { size: '12px', lineHeight: '1.4', weight: '500', letterSpacing: '0.01em' },
    micro: { size: '10px', lineHeight: '1.3', weight: '600', letterSpacing: '0.02em' },
  },
} as const

export const shadows = {
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.3)',
  md: '0 4px 12px 0 rgba(0, 0, 0, 0.4)',
  lg: '0 8px 24px -4px rgba(0, 0, 0, 0.5)',
  card: '0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05)',
  cardElevated: '0 8px 32px 0 rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.08)',
  glowPrimary: '0 0 20px -4px rgba(136, 92, 246, 0.5)',
  glowSubtle: '0 0 12px -2px rgba(136, 92, 246, 0.3)',
  glowButton: '0 4px 15px rgba(136, 92, 246, 0.4)',
} as const

export const radii = {
  xs: '4px',
  sm: '6px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  '2xl': '20px',
  full: '9999px',
} as const

export const transitions = {
  fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
  normal: '200ms cubic-bezier(0.4, 0, 0.2, 1)',
  slow: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
} as const
