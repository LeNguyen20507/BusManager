/**
 * Color system — Rainscales-inspired visual direction.
 *
 * The palette is deliberately restrained so the app reads as a calm, professional
 * "safety operations platform" rather than a colorful student app:
 *
 *  - Dark navy / deep blue        base for headers and primary surfaces
 *  - White / light gray           page and card surfaces
 *  - Muted indigo / purple        brand accent (primary actions, highlights)
 *  - Cyan / teal                  used SPARINGLY for selected states / positive
 *  - Red                          critical alerts only
 *  - Amber / yellow               warning / pending states only
 *
 * Rule of thumb for future agents: do not introduce new hues. Reuse these tokens
 * so every screen stays visually consistent.
 */

export const palette = {
  // Navy base (headers, dark surfaces)
  navy900: '#0B1B3B',
  navy800: '#102449',
  navy700: '#152A52',
  navy600: '#1E376B',

  // Brand indigo / purple (primary actions, brand accents)
  indigo600: '#4F46E5',
  indigo500: '#6366F1',
  indigo100: '#E0E2FB',

  // Cyan / teal accent (selected + positive highlight — use sparingly)
  cyan500: '#0EA5B7',
  cyan100: '#D5F2F5',

  // Neutral surfaces & text
  white: '#FFFFFF',
  gray50: '#F5F7FA',
  gray100: '#EDF1F6',
  gray200: '#DCE2EA',
  gray300: '#C2CBD6',
  gray500: '#8A95A5',
  gray700: '#4A5568',
  gray900: '#1A2233',

  // Status colors (restrained)
  red600: '#DC2626',
  red100: '#FCE4E4',
  amber600: '#D97706',
  amber100: '#FCF0DA',
  green600: '#15803D',
  green100: '#DCF2E3',
} as const;

/**
 * Semantic color tokens. Components should reference these (not raw palette
 * values) wherever a meaning is attached to the color.
 */
export const colors = {
  // Surfaces
  background: palette.gray50,
  surface: palette.white,
  surfaceMuted: palette.gray100,
  border: palette.gray200,

  // Headers / dark areas
  headerBackground: palette.navy900,
  headerText: palette.white,
  headerSubtle: '#A9B6D6',

  // Brand / primary
  primary: palette.indigo600,
  primaryPressed: palette.indigo500,
  primarySoft: palette.indigo100,
  onPrimary: palette.white,

  // Accent (selected / positive highlight)
  accent: palette.cyan500,
  accentSoft: palette.cyan100,

  // Text
  textPrimary: palette.gray900,
  textSecondary: palette.gray700,
  textMuted: palette.gray500,
  textInverse: palette.white,

  // Status — kept minimal and meaningful
  danger: palette.red600,
  dangerSoft: palette.red100,
  warning: palette.amber600,
  warningSoft: palette.amber100,
  success: palette.green600,
  successSoft: palette.green100,
} as const;

export type ColorToken = keyof typeof colors;
