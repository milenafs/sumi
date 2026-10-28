import { StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, Palette } from '@/constants/theme';

export type AppTextProps = TextProps & {
  weight?: keyof typeof Fonts;
};

export function AppText({ weight = 'regular', style, ...rest }: AppTextProps) {
  return <Text {...rest} style={[styles.base, { fontFamily: Fonts[weight] }, style]} />;
}

const styles = StyleSheet.create({
  base: {
    color: Palette.text,
    fontSize: 14,
  },
});
