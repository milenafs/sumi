import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import {
  runOnJS,
  useAnimatedReaction,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';

import { ClassCard, type ClassCardProps } from '@/components/home/ClassCard';
import { AppText } from '@/components/ui/AppText';
import { Palette, Radius, StatusPalette } from '@/constants/theme';

export type SwipeableClassCardProps = ClassCardProps & {
  /** First swipe, either way. */
  onMarkMissed: () => void;
  /** Second swipe, either way. */
  onUndoMissed: () => void;
  /**
   * Show how the gesture works: the card slides open on its own, reveals the
   * action behind it and slides back. Nothing is recorded.
   */
  peek?: boolean;
};

function buzz() {
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

function Action({
  label,
  color,
  align,
  progress,
}: {
  label: string;
  color: string;
  align: 'left' | 'right';
  progress: SharedValue<number>;
}) {
  // Buzz the moment the drag passes the point where releasing would commit,
  // so the action is felt before the finger lifts.
  const armed = useSharedValue(false);
  useAnimatedReaction(
    () => progress.value,
    (value) => {
      if (value >= 1 && !armed.value) {
        armed.value = true;
        runOnJS(buzz)();
      } else if (value < 0.9 && armed.value) {
        armed.value = false;
      }
    },
  );

  return (
    <View
      style={[
        styles.action,
        { backgroundColor: color, alignItems: align === 'left' ? 'flex-start' : 'flex-end' },
      ]}>
      <AppText weight="bold" style={styles.actionLabel}>
        {label}
      </AppText>
    </View>
  );
}

export function SwipeableClassCard({
  onMarkMissed,
  onUndoMissed,
  onPress,
  peek = false,
  ...cardProps
}: SwipeableClassCardProps) {
  const swipeable = useRef<SwipeableMethods>(null);
  // A finished swipe still lands as a press on the card underneath, which
  // would navigate away the moment you mark a class. Swallow that one press.
  const justSwiped = useRef(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { missed = false } = cardProps;
  // While the demo plays, the card opens by itself — that must not count as
  // the student marking a fault.
  const peeking = useRef(false);

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (!peek) return;
    const timers: ReturnType<typeof setTimeout>[] = [];

    timers.push(
      setTimeout(() => {
        peeking.current = true;
        swipeable.current?.openLeft();
      }, 900),
    );
    timers.push(setTimeout(() => swipeable.current?.close(), 2100));
    timers.push(
      setTimeout(() => {
        peeking.current = false;
      }, 2800),
    );

    return () => {
      timers.forEach(clearTimeout);
      peeking.current = false;
    };
  }, [peek]);

  const markSwiped = useCallback(() => {
    justSwiped.current = true;
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => {
      justSwiped.current = false;
    }, 600);
  }, []);

  const actionLabel = missed ? 'Presente' : 'Faltei';
  const actionColor = missed ? StatusPalette.green : StatusPalette.red;

  const handlePress = useCallback(() => {
    if (justSwiped.current) return;
    onPress?.();
  }, [onPress]);

  // A swipe toggles, whichever side it comes from: the first one records the
  // fault, the next one takes it back. The panel label says which it will be.
  const handleOpen = () => {
    if (peeking.current) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (missed) {
      onUndoMissed();
    } else {
      onMarkMissed();
    }
    // The card re-renders into the other section, so snap it back closed.
    swipeable.current?.close();
  };

  return (
    <ReanimatedSwipeable
      ref={swipeable}
      friction={2}
      leftThreshold={72}
      rightThreshold={72}
      overshootLeft={false}
      overshootRight={false}
      containerStyle={styles.container}
      renderLeftActions={(progress) => (
        <Action label={actionLabel} color={actionColor} align="left" progress={progress} />
      )}
      renderRightActions={(progress) => (
        <Action label={actionLabel} color={actionColor} align="right" progress={progress} />
      )}
      onSwipeableWillOpen={markSwiped}
      onSwipeableOpen={handleOpen}>
      <ClassCard {...cardProps} onPress={handlePress} />
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: Radius.cardLg,
  },
  action: {
    flex: 1,
    width: 120,
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderRadius: Radius.cardLg,
  },
  actionLabel: {
    fontSize: 12,
    color: Palette.onBrand,
  },
});
