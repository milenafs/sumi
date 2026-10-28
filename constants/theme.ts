/**
 * Design tokens taken from the Sumi Figma file (fiD3zFujUTbZi1p0cla0eG).
 * The app is light-only, matching the design.
 */

import { Platform, type TextStyle } from 'react-native';

export const Palette = {
  brand: '#447dce',
  brandDeep: '#1f41bb',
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

export const CardShadow = {
  shadowColor: '#000000',
  shadowOpacity: 0.25,
  shadowRadius: 2.5,
  shadowOffset: { width: 0, height: 1 },
  elevation: 2,
} as const;

/**
 * react-native-web paints a browser focus ring on a focused input; the design
 * has none. Native never paints one, so this is a no-op there.
 */
export const InputReset = Platform.select({
  web: { outlineStyle: 'none', outlineWidth: 0 } as unknown as TextStyle,
  default: undefined,
});

/** `#447dce` + 0.12 -> `rgba(68,125,206,0.12)`. Non-hex colours pass through. */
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
