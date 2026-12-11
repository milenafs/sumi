import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { Palette, withAlpha } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export const WHEEL_ITEM_HEIGHT = 44;
/** Rows on screen at once — the selected one in the middle, two above and two below. */
const VISIBLE_ROWS = 5;
const PADDING = WHEEL_ITEM_HEIGHT * Math.floor(VISIBLE_ROWS / 2);

export type WheelPickerProps = {
  /** What each row says, in order. */
  labels: string[];
  /** Index of the selected row. */
  index: number;
  onChange: (index: number) => void;
  /** Spoken name of the wheel, e.g. "Hora". */
  accessibilityLabel: string;
  width?: number;
};

/**
 * A scrolling wheel: the rows glide past a highlighted band in the middle and
 * the one that comes to rest in it is the choice — the same gesture as the
 * time spinner Android apps use. Rows fade and shrink away from the centre,
 * and a tap on any row scrolls it into place.
 */
export function WheelPicker({
  labels,
  index,
  onChange,
  accessibilityLabel,
  width = 76,
}: WheelPickerProps) {
  const theme = useTheme();
  const scroll = useRef<Animated.ScrollView>(null);
  const scrollY = useSharedValue(index * WHEEL_ITEM_HEIGHT);
  const last = labels.length - 1;

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  // Whichever row is nearest the middle is the selected one, while it is being
  // scrolled as much as when it settles.
  useAnimatedReaction(
    () => Math.min(Math.max(Math.round(scrollY.value / WHEEL_ITEM_HEIGHT), 0), last),
    (nearest, previous) => {
      if (previous !== null && nearest !== previous) runOnJS(onChange)(nearest);
    },
  );

  // Start on the current value, without animating there.
  useEffect(() => {
    scroll.current?.scrollTo({ y: index * WHEEL_ITEM_HEIGHT, animated: false });
    // Only on mount: later changes come from the wheel itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goTo = (target: number) => {
    scroll.current?.scrollTo({ y: target * WHEEL_ITEM_HEIGHT, animated: true });
  };

  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: labels[index] }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'increment') goTo(Math.min(index + 1, last));
        if (event.nativeEvent.actionName === 'decrement') goTo(Math.max(index - 1, 0));
      }}
      style={[styles.wheel, { width }]}>
      <View pointerEvents="none" style={[styles.band, { backgroundColor: withAlpha(theme.brand, 0.14) }]} />

      <Animated.ScrollView
        ref={scroll}
        onScroll={onScroll}
        scrollEventThrottle={16}
        snapToInterval={WHEEL_ITEM_HEIGHT}
        snapToAlignment="start"
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: PADDING }}>
        {labels.map((label, row) => (
          <Row key={label} label={label} row={row} scrollY={scrollY} onPress={() => goTo(row)} />
        ))}
      </Animated.ScrollView>
    </View>
  );
}

function Row({
  label,
  row,
  scrollY,
  onPress,
}: {
  label: string;
  row: number;
  scrollY: SharedValue<number>;
  onPress: () => void;
}) {
  const style = useAnimatedStyle(() => {
    // 0 when this row sits in the middle, 1 one row away, and so on.
    const distance = Math.abs(scrollY.value / WHEEL_ITEM_HEIGHT - row);
    return {
      opacity: interpolate(distance, [0, 1, 2, 3], [1, 0.5, 0.25, 0.1], 'clamp'),
      transform: [{ scale: interpolate(distance, [0, 1, 2], [1, 0.86, 0.74], 'clamp') }],
    };
  });

  return (
    <Pressable accessible={false} onPress={onPress} style={styles.row}>
      <Animated.View style={style}>
        <AppText weight="semibold" style={styles.label}>
          {label}
        </AppText>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wheel: {
    height: WHEEL_ITEM_HEIGHT * VISIBLE_ROWS,
    overflow: 'hidden',
  },
  // The highlighted strip the chosen row rests in.
  band: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: PADDING,
    height: WHEEL_ITEM_HEIGHT,
    borderRadius: 12,
  },
  row: {
    height: WHEEL_ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 24,
    lineHeight: 30,
    color: Palette.text,
  },
});
