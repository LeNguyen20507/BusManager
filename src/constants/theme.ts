/**
 * Shared design tokens — Rainscales-inspired visual direction.
 *
 * Color lives in `colors.ts`; this file holds the rest of the design system
 * (spacing scale, corner radii, typography, shadows) so every screen and
 * component pulls from one source of truth. The look is intentionally clean and
 * understated: generous spacing, soft rounded cards, a calm navy + indigo base,
 * cyan only as a small positive accent, and red/amber reserved for status.
 *
 * Future agents: extend these scales rather than hard-coding pixel values inside
 * components, so spacing and typography stay consistent across the app.
 */
import { colors, palette } from './colors';

/** 4pt spacing scale. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

/** Corner radii — cards use `lg`, pills/badges use `pill`. */
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

/** Typography scale. Keep weights and sizes consistent across screens. */
export const typography = {
  // Section / screen titles
  title: { fontSize: 22, fontWeight: '700', color: colors.textPrimary },
  // Card / group headings
  heading: { fontSize: 17, fontWeight: '700', color: colors.textPrimary },
  subheading: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  // Body copy
  body: { fontSize: 15, fontWeight: '400', color: colors.textPrimary },
  bodyMuted: { fontSize: 14, fontWeight: '400', color: colors.textSecondary },
  // Small labels / captions
  label: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  caption: { fontSize: 12, fontWeight: '400', color: colors.textMuted },
  // Large stat numbers on the dashboard
  stat: { fontSize: 28, fontWeight: '800', color: colors.textPrimary },
} as const;

/** Soft elevation for cards. Subtle on purpose — no heavy drop shadows. */
export const shadow = {
  card: {
    shadowColor: palette.navy900,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
} as const;

export const theme = {
  colors,
  palette,
  spacing,
  radius,
  typography,
  shadow,
} as const;

export type Theme = typeof theme;
