// Design System - NutriTrack
// Based on our development specification

export const colors = {
  // Primary Brand Colors
  primary: {
    green: '#10B981',      // Emerald-500 - Main brand
    orange: '#F59E0B',     // Amber-500 - Energy accent
    blue: '#1E40AF',       // Blue-700 - Trust/stability
  },
  
  // Neutral Foundation
  neutral: {
    black: '#111827',      // Gray-900 - Primary text
    white: '#FFFFFF',      // Pure white - Backgrounds
    gray: '#6B7280',       // Gray-500 - Secondary text
    lightGray: '#F3F4F6',  // Gray-100 - Background tints
  },
  
  // Semantic Colors
  semantic: {
    success: '#059669',    // Emerald-600 - Goals achieved
    warning: '#D97706',    // Amber-600 - Approaching limits
    error: '#DC2626',      // Red-600 - Over limits
    info: '#2563EB',       // Blue-600 - Tips/info
  },
  
  // Dark Mode
  dark: {
    background: '#0F172A', // Slate-900
    surface: '#1E293B',    // Slate-800
    card: '#334155',       // Slate-700
    text: '#F8FAFC',       // Slate-50
  },

  // Gradients
  gradients: {
    primary: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    energy: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    hero: 'linear-gradient(135deg, #10B981 0%, #F59E0B 50%, #1E40AF 100%)',
    card: 'linear-gradient(135deg, #FFFFFF 0%, #F3F4F6 100%)',
  }
};

export const typography = {
  fontFamily: {
    primary: '"Inter", system-ui, -apple-system, sans-serif',
    fallback: 'system-ui, -apple-system, sans-serif',
  },
  
  fontSize: {
    display: '2rem',      // 32px - Hero headlines
    h1: '1.5rem',         // 24px - Page titles
    h2: '1.25rem',        // 20px - Section headers
    h3: '1.125rem',       // 18px - Subsection headers
    body: '1rem',         // 16px - Default text
    caption: '0.875rem',  // 14px - Secondary text
    small: '0.75rem',     // 12px - Fine print
  },
  
  fontWeight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    black: '900',
  },
  
  lineHeight: {
    tight: '1.2',
    normal: '1.4',
    relaxed: '1.5',
  },
};

export const spacing = {
  xs: '0.25rem',    // 4px - Tight spacing
  sm: '0.5rem',     // 8px - Close elements
  md: '0.75rem',    // 12px - Related elements
  lg: '1rem',       // 16px - Section spacing
  xl: '1.5rem',     // 24px - Card padding
  '2xl': '2rem',    // 32px - Major sections
  '3xl': '3rem',    // 48px - Page sections
  '4xl': '4rem',    // 64px - Hero spacing
};

export const borderRadius = {
  sm: '0.375rem',   // 6px
  md: '0.5rem',     // 8px
  lg: '0.75rem',    // 12px
  xl: '1rem',       // 16px
  '2xl': '1.5rem',  // 24px
  full: '9999px',   // Fully rounded
};

export const shadows = {
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
};

export const animations = {
  duration: {
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
  },
  
  easing: {
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
};

// CSS Custom Properties for runtime theme switching
export const cssVariables = `
  :root {
    --color-primary-green: ${colors.primary.green};
    --color-primary-orange: ${colors.primary.orange};
    --color-primary-blue: ${colors.primary.blue};
    
    --color-neutral-black: ${colors.neutral.black};
    --color-neutral-white: ${colors.neutral.white};
    --color-neutral-gray: ${colors.neutral.gray};
    --color-neutral-light-gray: ${colors.neutral.lightGray};
    
    --color-success: ${colors.semantic.success};
    --color-warning: ${colors.semantic.warning};
    --color-error: ${colors.semantic.error};
    --color-info: ${colors.semantic.info};
    
    --font-family-primary: ${typography.fontFamily.primary};
    
    --spacing-xs: ${spacing.xs};
    --spacing-sm: ${spacing.sm};
    --spacing-md: ${spacing.md};
    --spacing-lg: ${spacing.lg};
    --spacing-xl: ${spacing.xl};
    --spacing-2xl: ${spacing['2xl']};
    --spacing-3xl: ${spacing['3xl']};
    --spacing-4xl: ${spacing['4xl']};
    
    --border-radius-sm: ${borderRadius.sm};
    --border-radius-md: ${borderRadius.md};
    --border-radius-lg: ${borderRadius.lg};
    --border-radius-xl: ${borderRadius.xl};
    --border-radius-2xl: ${borderRadius['2xl']};
    --border-radius-full: ${borderRadius.full};
    
    --shadow-sm: ${shadows.sm};
    --shadow-md: ${shadows.md};
    --shadow-lg: ${shadows.lg};
    --shadow-xl: ${shadows.xl};
    --shadow-2xl: ${shadows['2xl']};
  }
  
  @media (prefers-color-scheme: dark) {
    :root {
      --color-background: ${colors.dark.background};
      --color-surface: ${colors.dark.surface};
      --color-card: ${colors.dark.card};
      --color-text: ${colors.dark.text};
    }
  }
`;

// Utility functions for design system
export const getStatusColor = (status: 'under' | 'on_track' | 'over'): string => {
  switch (status) {
    case 'under':
      return colors.semantic.warning;
    case 'on_track':
      return colors.semantic.success;
    case 'over':
      return colors.semantic.error;
    default:
      return colors.neutral.gray;
  }
};

export const getMacroColor = (macro: 'protein' | 'carbs' | 'fat'): string => {
  switch (macro) {
    case 'protein':
      return colors.semantic.info;
    case 'carbs':
      return colors.primary.orange;
    case 'fat':
      return colors.primary.green;
    default:
      return colors.neutral.gray;
  }
};