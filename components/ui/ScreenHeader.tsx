import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Palette, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type ScreenHeaderProps = {
  title: string;
  /** Sits at the right edge, e.g. an `OverflowMenu`. */
  action?: ReactNode;
};

export function ScreenHeader({ title, action }: ScreenHeaderProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 12, backgroundColor: theme.brand }]}>
      {/* Mirrors the action's width so the title stays centred. */}
      {action ? <View style={styles.side} /> : null}
      <AppText style={styles.title}>{title}</AppText>
      {action ? <View style={styles.side}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomLeftRadius: Radius.header,
    borderBottomRightRadius: Radius.header,
    flexDirection: 'row',
    alignItems: 'center',
  },
  side: {
    width: 40,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 20,
    color: Palette.onBrand,
  },
});
