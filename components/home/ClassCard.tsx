import * as Haptics from 'expo-haptics';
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
import { CardShadow, Palette, Radius, StatusPalette, Type } from '@/constants/theme';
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
   * Today only: adds a Presente | Faltei selector to the card. Switching it
   * to Faltei records the fault, back to Presente takes it away (the same call
   * does both). Left out, the card is just for reading.
   */
  onToggleMissed?: () => void;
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
  onToggleMissed,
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
  const toggle = () => {
    void Haptics.selectionAsync();
    onToggleMissed?.();
  };

  const fill = useAnimatedStyle(() => ({
    width: `${Math.max(2, Math.round(width.value * 100))}%`,
  }));

  return (
    <Animated.View entering={entering} style={styles.card}>
      {/* On the card itself, so it runs the full height whatever sits inside. */}
      <View style={[styles.stripe, { backgroundColor: accent }]} />

      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => pressed && styles.pressed}>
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
                {!showTime ? null : (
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

        {onToggleMissed ? (
          <View style={styles.selector}>
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel="Presente"
              accessibilityState={{ selected: !missed }}
              onPress={missed ? toggle : undefined}
              style={[styles.option, !missed && styles.optionPresent]}>
              <AppText
                weight="semibold"
                style={[styles.optionLabel, !missed && styles.optionLabelOn]}>
                Presente
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel="Faltei"
              accessibilityState={{ selected: missed }}
              onPress={missed ? undefined : toggle}
              style={[styles.option, missed && styles.optionMissed]}>
              <AppText
                weight="semibold"
                style={[styles.optionLabel, missed && styles.optionLabelOnDark]}>
                Faltei
              </AppText>
            </Pressable>
          </View>
        ) : null}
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
  // Presente | Faltei: both sides always visible, the chosen one lit. Faltei is
  // dark rather than red — red already means how many faults the subject has.
  selector: {
    flexDirection: 'row',
    marginHorizontal: 14,
    marginTop: 12,
    padding: 3,
    borderRadius: 999,
    backgroundColor: Palette.background,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 32,
    borderRadius: 999,
  },
  optionPresent: {
    backgroundColor: Palette.surface,
    ...CardShadow,
  },
  optionMissed: {
    backgroundColor: '#37474f',
  },
  optionLabel: {
    ...Type.labelLarge,
    color: Palette.textMuted,
  },
  optionLabelOn: {
    color: Palette.text,
  },
  optionLabelOnDark: {
    color: Palette.onBrand,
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
