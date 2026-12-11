import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  ZoomIn,
} from 'react-native-reanimated';

import { IconSymbol, type IconSymbolName } from '@/components/ui/IconSymbol';
import { FabShadow, Palette } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type FloatingActionButtonProps = {
  icon: IconSymbolName;
  /** Spoken label — the button shows only the icon. */
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

/** Material 3 sizes: a 56 dp container with a 16 dp corner and a 24 dp icon. */
const SIZE = 56;
const SPRING = { damping: 14, stiffness: 260, mass: 0.7 };

/**
 * The screen's primary action, floating over its content. The caller places
 * it — 16 dp from the edges, clear of the navigation bar.
 */
export function FloatingActionButton({ icon, label, onPress, style }: FloatingActionButtonProps) {
  const theme = useTheme();
  const scale = useSharedValue(1);
  const press = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View entering={ZoomIn.springify().delay(250)} style={[styles.anchor, style]}>
      <Animated.View style={press}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          onPressIn={() => scale.set(withSpring(0.92, SPRING))}
          onPressOut={() => scale.set(withSpring(1, SPRING))}
          onPress={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onPress();
          }}
          style={[styles.button, { backgroundColor: theme.brandDeep }]}>
          <IconSymbol name={icon} size={24} color={Palette.onBrand} />
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
  },
  button: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    ...FabShadow,
  },
});
