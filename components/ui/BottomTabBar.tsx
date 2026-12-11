import * as Haptics from 'expo-haptics';
import type { Tabs } from 'expo-router';
import { useEffect, type ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { Palette, Type, withAlpha } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/**
 * Expo Router no longer sits on React Navigation, and does not re-export the
 * prop types of a custom tab bar — so they are read off `Tabs` itself.
 */
export type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const SPRING = { damping: 18, stiffness: 220, mass: 0.8 };

/**
 * The bottom navigation: a bar docked to the edge of the screen, in the
 * Material 3 pattern — an icon over a label, with a pill that grows behind
 * the icon of the selected tab. Compact on purpose: a 56 dp bar plus the
 * system's own inset.
 */
export function BottomTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  const theme = useTheme();
  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom }]}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const focused = state.index === index;
        const label = typeof options.title === 'string' ? options.title : route.name;
        const color = focused ? theme.brandDeep : Palette.textMuted;

        const onPress = () => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            void Haptics.selectionAsync();
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
            onPress={onPress}
            onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
            style={styles.item}>
            <TabIcon focused={focused}>{options.tabBarIcon?.({ focused, color, size: 20 })}</TabIcon>
            <AppText weight={focused ? 'semibold' : 'medium'} style={[styles.label, { color }]}>
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** The icon, with the pill that grows in behind it while its tab is selected. */
function TabIcon({ focused, children }: { focused: boolean; children: React.ReactNode }) {
  const theme = useTheme();
  const progress = useSharedValue(focused ? 1 : 0);
  useEffect(() => {
    progress.value = withSpring(focused ? 1 : 0, SPRING);
  }, [focused, progress]);

  const pill = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scaleX: 0.5 + 0.5 * progress.value }],
  }));

  return (
    <View style={styles.iconSlot}>
      <Animated.View style={[styles.pill, { backgroundColor: withAlpha(theme.brand, 0.16) }, pill]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: Palette.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.divider,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingTop: 8,
    paddingBottom: 8,
  },
  // 56 x 28 is the Material 3 active-indicator size at this scale.
  iconSlot: {
    width: 56,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 14,
  },
  label: {
    ...Type.labelSmall,
  },
});
