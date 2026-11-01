import { Image } from 'expo-image';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type EntryOrExitLayoutType,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { Chip } from '@/components/ui/Chip';
import { CardShadow, Palette, Radius, StatusPalette, Type, withAlpha } from '@/constants/theme';
import { faultProgress, formatFaults, statusFor } from '@/lib/faults';
import type { Meeting, Subject } from '@/lib/types';

const ghost = require('@/assets/icons/ghost.svg');
const locationPin = require('@/assets/icons/location-pin.svg');
const clock = require('@/assets/icons/clock.svg');

export type ClassCardProps = {
  subject: Subject;
  faults: number;
  /** The meeting being shown — omitted on screens that list subjects, not classes. */
  meeting?: Meeting;
  /** Marked as missed today: the whole card goes grey, per the design. */
  missed?: boolean;
  /**
   * Show the time chip. The agenda prints the time in its own column beside
   * the card, so it turns the chip off rather than say it twice.
   */
  showTime?: boolean;
  onPress?: () => void;
  /**
   * How the card appears. It lives here, on the view that carries the shadow:
   * fade a parent instead and Android draws the shadow before the card.
   */
  entering?: EntryOrExitLayoutType;
};

export function ClassCard({
  subject,
  faults,
  meeting,
  missed = false,
  showTime = true,
  onPress,
  entering,
}: ClassCardProps) {
  const status = statusFor(faults, subject.allowedFaults);
  // A missed class keeps its real status colour — how close the student is to
  // the limit is exactly what they want to read after marking a fault.
  const accent = StatusPalette[status];
  const progress = faultProgress(faults, subject.allowedFaults);

  // The bar slides to its new length instead of jumping when a fault lands.
  const width = useSharedValue(progress);
  useEffect(() => {
    width.value = withTiming(progress, { duration: 320 });
  }, [progress, width]);
  const fill = useAnimatedStyle(() => ({
    width: `${Math.max(2, Math.round(width.value * 100))}%`,
  }));

  return (
    <Animated.View entering={entering} style={[styles.card, missed && styles.cardMissed]}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => pressed && styles.pressed}>
        {/* The status reads from the edge of the card before anything else. */}
        <View style={[styles.stripe, { backgroundColor: accent }]} />

        <View style={styles.body}>
          <View style={styles.info}>
            <AppText weight="semibold" numberOfLines={1} style={styles.code}>
              {subject.code}
            </AppText>
            <AppText numberOfLines={1} style={styles.name}>
              {subject.name}
            </AppText>
            {meeting ? (
              <View style={styles.chips}>
                {meeting.location ? <Chip label={meeting.location} icon={locationPin} /> : null}
                {missed ? (
                  <View style={styles.missedPill}>
                    <AppText weight="bold" style={styles.missedLabel}>
                      FALTEI
                    </AppText>
                  </View>
                ) : !showTime ? null : (
                  <Chip
                    label={`${meeting.start}–${meeting.end}`}
                    icon={clock}
                    color={Palette.accent}
                  />
                )}
              </View>
            ) : null}
          </View>

          <View style={styles.badge}>
            <View style={[styles.ghostBox, { backgroundColor: accent }]}>
              <Image source={ghost} style={styles.ghost} contentFit="contain" />
            </View>
            <View style={styles.count}>
              <AppText weight="bold" numberOfLines={1} style={[styles.faults, { color: accent }]}>
                {formatFaults(faults)}
              </AppText>
              <AppText weight="medium" numberOfLines={1} style={styles.allowed}>
                {`/ ${formatFaults(subject.allowedFaults)}`}
              </AppText>
            </View>
          </View>
        </View>

        <View style={styles.track}>
          <Animated.View style={[styles.fill, fill, { backgroundColor: accent }]} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    paddingBottom: 12,
    borderRadius: Radius.cardLg,
    backgroundColor: Palette.surface,
    overflow: 'hidden',
    ...CardShadow,
  },
  // Opaque, so the card still casts its shadow on Android.
  cardMissed: {
    backgroundColor: '#fdf2f1',
  },
  missedPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.chip,
    backgroundColor: withAlpha(StatusPalette.red, 0.14),
  },
  missedLabel: {
    ...Type.labelSmall,
    color: StatusPalette.red,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  stripe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingLeft: 18,
    paddingRight: 14,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  code: {
    fontSize: 20,
    lineHeight: 24,
    color: Palette.text,
  },
  name: {
    fontSize: 12,
    color: Palette.textMuted,
  },
  chips: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  badge: {
    alignItems: 'center',
    gap: 4,
  },
  ghostBox: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  ghost: {
    width: 22,
    height: 21,
  },
  count: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  faults: {
    fontSize: 14,
    lineHeight: 16,
  },
  allowed: {
    // A leading space is collapsed on web, so the gap before the slash is set here.
    marginLeft: 3,
    fontSize: 10,
    lineHeight: 14,
    color: Palette.textMuted,
  },
  track: {
    height: 6,
    marginHorizontal: 14,
    borderRadius: Radius.bar,
    backgroundColor: Palette.background,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.bar,
  },
});
