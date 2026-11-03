import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { Palette, Radius, StatusPalette } from '@/constants/theme';
import {
  attendanceRate,
  faultProgress,
  formatFaults,
  remainingFaults,
  statusFor,
} from '@/lib/faults';
import type { FaultMode, Meeting } from '@/lib/types';

export type FaultMeterProps = {
  faults: number;
  allowed: number;
  meetings: Meeting[];
  mode?: FaultMode;
  /** The attendance the course requires, for the legend. */
  minAttendancePercent: number;
};

/** Where the bar changes colour — the thresholds from lib/faults. */
const MARKERS = [0.5, 0.75];

/**
 * The subject's faults at a glance: how many are used, how many are left, and
 * how close the bar is to the yellow / red / limit thresholds.
 */
export function FaultMeter({
  faults,
  allowed,
  meetings,
  mode,
  minAttendancePercent,
}: FaultMeterProps) {
  const status = statusFor(faults, allowed);
  const color = StatusPalette[status];
  const left = remainingFaults(faults, allowed);
  const progress = faultProgress(faults, allowed);
  const frequency = Math.round(attendanceRate(faults, meetings, mode) * 100);

  const width = useSharedValue(progress);
  useEffect(() => {
    width.value = withTiming(progress, { duration: 380 });
  }, [progress, width]);
  const fill = useAnimatedStyle(() => ({ width: `${Math.round(width.value * 100)}%` }));

  const message =
    status === 'black'
      ? 'Você passou do limite de faltas.'
      : left === 0
        ? 'Não pode faltar mais nenhuma vez!'
        : `Você pode faltar mais ${left} ${left === 1 ? 'vez' : 'vezes'}.`;

  return (
    <View style={styles.wrapper}>
      <View style={styles.headline}>
        <AppText weight="bold" style={[styles.count, { color }]}>
          {formatFaults(faults)}
        </AppText>
        <AppText style={styles.total}>{`de ${formatFaults(allowed)} faltas`}</AppText>
      </View>

      <AppText weight="semibold" style={[styles.message, { color }]}>
        {message}
      </AppText>

      <View style={styles.track}>
        <Animated.View style={[styles.fill, fill, { backgroundColor: color }]} />
        {MARKERS.map((marker) => (
          <View key={marker} style={[styles.marker, { left: `${marker * 100}%` }]} />
        ))}
      </View>

      <View style={styles.legend}>
        <AppText style={styles.legendText}>{`Frequência ${frequency}%`}</AppText>
        <AppText style={styles.legendText}>
          {status === 'black'
            ? 'Limite ultrapassado'
            : `Mínimo ${formatFaults(minAttendancePercent)}%`}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: 6,
  },
  headline: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  count: {
    fontSize: 36,
    lineHeight: 40,
  },
  total: {
    fontSize: 13,
    color: Palette.textMuted,
  },
  message: {
    fontSize: 12,
  },
  track: {
    height: 10,
    width: '100%',
    marginTop: 2,
    borderRadius: Radius.bar,
    backgroundColor: Palette.background,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.bar,
  },
  marker: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    marginLeft: -1,
    backgroundColor: Palette.surface,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  legendText: {
    fontSize: 11,
    color: Palette.textMuted,
  },
});
