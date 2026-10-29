import * as Haptics from 'expo-haptics';
import type { Tabs } from 'expo-router';
import { useEffect, useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { Palette, withAlpha } from '@/constants/theme';

/**
 * Expo Router no longer sits on React Navigation, and does not re-export the
 * prop types of a custom tab bar — so they are read off `Tabs` itself.
 */
export type FloatingTabBarProps = Parameters<
  NonNullable<ComponentProps<typeof Tabs>['tabBar']>
>[0];

const BAR_PADDING = 6;
const SPRING = { damping: 17, stiffness: 190, mass: 0.9 };

/**
 * The bottom navigation: a floating capsule instead of a bar glued to the
 * edge of the screen. A soft pill slides under whichever tab is active, the
 * active icon lifts a little, and the capsule clears the system's gesture
 * area on its own.
 */
export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: FloatingTabBarProps) {
  const [innerWidth, setInnerWidth] = useState(0);
  const count = state.routes.length;
  const itemWidth = innerWidth > 0 ? innerWidth / count : 0;

  const offset = useSharedValue(0);
  useEffect(() => {
    offset.value = withSpring(state.index * itemWidth, SPRING);
  }, [state.index, itemWidth, offset]);

  const indicator = useAnimatedStyle(() => ({
    width: itemWidth,
    transform: [{ translateX: offset.value }],
  }));

  const onLayout = (event: LayoutChangeEvent) => {
    setInnerWidth(event.nativeEvent.layout.width);
  };

  return (
    <View style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.bar}>
        <View style={styles.inner} onLayout={onLayout}>
          {itemWidth > 0 ? <Animated.View style={[styles.indicator, indicator]} /> : null}

          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const focused = state.index === index;
            const label = typeof options.title === 'string' ? options.title : route.name;
            const color = focused ? Palette.brandDeep : Palette.textMuted;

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
                <TabIcon focused={focused}>
                  {options.tabBarIcon?.({ focused, color, size: 24 })}
                </TabIcon>
                <AppText
                  weight={focused ? 'semibold' : 'medium'}
                  style={[styles.label, { color }]}>
                  {label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

/** The icon rises and grows slightly while its tab is selected. */
function TabIcon({ focused, children }: { focused: boolean; children: React.ReactNode }) {
  const lift = useSharedValue(focused ? 1 : 0);
  useEffect(() => {
    lift.value = withSpring(focused ? 1 : 0, SPRING);
  }, [focused, lift]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -2 * lift.value }, { scale: 1 + 0.12 * lift.value }],
  }));

  return <Animated.View style={style}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  // Transparent, so the capsule reads as floating over the page.
  wrapper: {
    paddingHorizontal: 20,
    paddingTop: 8,
    backgroundColor: Palette.background,
  },
  bar: {
    padding: BAR_PADDING,
    borderRadius: 30,
    backgroundColor: Palette.surface,
    shadowColor: '#1f41bb',
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  inner: {
    flexDirection: 'row',
  },
  indicator: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: 24,
    backgroundColor: withAlpha(Palette.brand, 0.13),
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 9,
  },
  label: {
    fontSize: 11,
    lineHeight: 15,
  },
});
