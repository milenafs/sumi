/**
 * Design tokens taken from the Sumi Figma file (fiD3zFujUTbZi1p0cla0eG).
 * The app is light-only, matching the design.
 */

import { Platform, type TextStyle } from 'react-native';

/**
 * The app colours the student can pick in Configurações. `brand` and
 * `brandDeep` both carry white text, so each has to stay dark enough for it.
 * None is red, yellow or green: those mean "how close to the fault limit".
 * `appIcon` names the launcher icon declared in app.json (null is the default
 * one), whose background must match `brandDeep`.
 */
export const THEMES = {
  azul: { label: 'Azul', brand: '#4663ce', brandDeep: '#1f41bb', appIcon: null },
  ceu: { label: 'Céu', brand: '#0b74b5', brandDeep: '#075783', appIcon: 'Ceu' },
  petroleo: { label: 'Petróleo', brand: '#1f7a8c', brandDeep: '#0f5a6b', appIcon: 'Petroleo' },
  roxo: { label: 'Roxo', brand: '#7b52c4', brandDeep: '#5a2ea6', appIcon: 'Roxo' },
  magenta: { label: 'Magenta', brand: '#a63a9a', brandDeep: '#7d2273', appIcon: 'Magenta' },
  rosa: { label: 'Rosa', brand: '#c2447e', brandDeep: '#a01f60', appIcon: 'Rosa' },
  ameixa: { label: 'Ameixa', brand: '#74436b', brandDeep: '#55284f', appIcon: 'Ameixa' },
  terracota: { label: 'Terracota', brand: '#a9552f', brandDeep: '#833b1b', appIcon: 'Terracota' },
  cafe: { label: 'Café', brand: '#7a5c4f', brandDeep: '#594035', appIcon: 'Cafe' },
  grafite: { label: 'Grafite', brand: '#546170', brandDeep: '#303b4a', appIcon: 'Grafite' },
} as const;

export type ThemeId = keyof typeof THEMES;
export type Theme = (typeof THEMES)[ThemeId];

/** The picked theme, or the default for data that has none (or one this version doesn't know). */
export const themeOf = (id?: ThemeId): Theme => (id && THEMES[id]) || THEMES.azul;

/** The colours that don't change with the theme. */
export const Palette = {
  background: '#f6f5f9',
  surface: '#ffffff',
  text: 'rgba(30,30,30,0.95)',
  textMuted: 'rgba(30,30,30,0.5)',
  muted: '#a9a9a9',
  accent: '#ce8744',
  danger: '#cd4545',
  sectionLabel: 'rgba(0,0,0,0.12)',
  onBrand: '#ffffff',
  onBrandMuted: 'rgba(255,255,255,0.7)',
  divider: 'rgba(30,30,30,0.1)',
} as const;

/** Card colours for each absence status. See lib/faults.ts for the rule. */
export const StatusPalette = {
  green: '#569b5e',
  yellow: '#ebcc4e',
  red: '#cd4545',
  black: '#1e1e1e',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 36,
} as const;

export const Radius = {
  chip: 10,
  card: 6,
  /** The rounder corner used by cards and dialogs. */
  cardLg: 16,
  bar: 16,
  header: 24,
} as const;

export const Fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
} as const;

/**
 * The Material Design 3 type scale (sp). Poppins replaces Roboto, but the
 * sizes and line heights are the standard ones, so text reads at the sizes
 * Android users expect. Spread one into a style: `...Type.titleLarge`.
 */
export const Type = {
  headlineSmall: { fontSize: 24, lineHeight: 32 },
  titleLarge: { fontSize: 22, lineHeight: 28 },
  titleMedium: { fontSize: 16, lineHeight: 24, letterSpacing: 0.15 },
  titleSmall: { fontSize: 14, lineHeight: 20, letterSpacing: 0.1 },
  bodyLarge: { fontSize: 16, lineHeight: 24, letterSpacing: 0.5 },
  bodyMedium: { fontSize: 14, lineHeight: 20, letterSpacing: 0.25 },
  bodySmall: { fontSize: 12, lineHeight: 16, letterSpacing: 0.4 },
  labelLarge: { fontSize: 14, lineHeight: 20, letterSpacing: 0.1 },
  labelMedium: { fontSize: 12, lineHeight: 16, letterSpacing: 0.5 },
  labelSmall: { fontSize: 11, lineHeight: 16, letterSpacing: 0.5 },
} as const;

/** Resting shadow for cards you can tap. Cards that only show data have none. */
export const CardShadow = {
  shadowColor: '#000000',
  shadowOpacity: 0.25,
  shadowRadius: 2.5,
  shadowOffset: { width: 0, height: 1 },
  elevation: 2,
} as const;

/** The outline a read-only card gets in place of a shadow. */
export const StaticCard = {
  borderWidth: 1,
  borderColor: Palette.divider,
} as const;

/** Material 3 FAB: raised (level 3), above everything on the screen. */
export const FabShadow = {
  shadowColor: '#000000',
  shadowOpacity: 0.28,
  shadowRadius: 6,
  shadowOffset: { width: 0, height: 3 },
  elevation: 6,
} as const;

/**
 * react-native-web paints a browser focus ring on a focused input; the design
 * has none. Native never paints one, so this is a no-op there.
 */
export const InputReset = Platform.select({
  web: { outlineStyle: 'none', outlineWidth: 0 } as unknown as TextStyle,
  default: undefined,
});

/** `#4663ce` + 0.12 -> `rgba(70,99,206,0.12)`. Non-hex colours pass through. */
export function withAlpha(color: string, alpha: number): string {
  const hex = color.replace('#', '');
  if (hex.length !== 3 && hex.length !== 6) return color;
  const full =
    hex.length === 3
      ? hex
          .split('')
          .map((char) => char + char)
          .join('')
      : hex;
  const value = parseInt(full, 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}
