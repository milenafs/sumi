import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Palette, Radius, Type, withAlpha } from '@/constants/theme';

export type AgendaRowProps = {
  start: string;
  end: string;
  /** The class is on right now. */
  live?: boolean;
  /** How far through the class it is (0–1) — set while it is under way, and the red line is drawn there. */
  progress?: number;
  children: React.ReactNode;
};

/** One entry of the agenda: the time on the left, the class card beside it. */
export function AgendaRow({ start, end, live = false, progress, children }: AgendaRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.time}>
        <AppText weight="semibold" style={[styles.start, live && styles.startLive]}>
          {start}
        </AppText>
        <AppText style={styles.end}>{end}</AppText>
        {live ? (
          <View style={styles.live}>
            <AppText weight="bold" style={styles.liveLabel}>
              AGORA
            </AppText>
          </View>
        ) : null}
      </View>
      <View style={styles.card}>
        {children}
        {progress !== undefined ? (
          <View pointerEvents="none" style={[styles.nowLine, { top: `${progress * 100}%` }]}>
            <View style={styles.nowDot} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  // Lines up with the card's first row of text rather than its top edge.
  time: {
    width: 44,
    alignItems: 'center',
    paddingTop: 14,
    gap: 1,
  },
  start: {
    ...Type.titleSmall,
    color: Palette.text,
  },
  startLive: {
    color: Palette.brandDeep,
  },
  end: {
    ...Type.labelSmall,
    color: Palette.textMuted,
  },
  live: {
    marginTop: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: Radius.chip,
    backgroundColor: withAlpha(Palette.brand, 0.14),
  },
  liveLabel: {
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 0.5,
    color: Palette.brandDeep,
  },
  card: {
    flex: 1,
  },
  // Drawn over the card at the current moment of the class, like a calendar.
  nowLine: {
    position: 'absolute',
    left: -6,
    right: 0,
    height: 2,
    marginTop: -1,
    backgroundColor: Palette.danger,
  },
  nowDot: {
    position: 'absolute',
    left: 0,
    top: -3,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.danger,
  },
});
