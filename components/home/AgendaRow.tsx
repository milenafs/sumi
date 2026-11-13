import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Palette, Radius, Type, withAlpha } from '@/constants/theme';

export type AgendaRowProps = {
  start: string;
  end: string;
  /** The class is on right now. */
  live?: boolean;
  children: React.ReactNode;
};

/** One entry of the agenda: the time on the left, the class card beside it. */
export function AgendaRow({ start, end, live = false, children }: AgendaRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.time}>
        <AppText
          weight="semibold"
          numberOfLines={1}
          allowFontScaling={false}
          style={[styles.start, live && styles.startLive]}>
          {start}
        </AppText>
        <AppText numberOfLines={1} allowFontScaling={false} style={styles.end}>
          {end}
        </AppText>
        {live ? (
          <View style={styles.live}>
            <AppText
              weight="bold"
              numberOfLines={1}
              allowFontScaling={false}
              style={styles.liveLabel}>
              AGORA
            </AppText>
          </View>
        ) : null}
      </View>
      <View style={styles.card}>{children}</View>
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
    width: 52,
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
    // Tight sides: the label has to fit the 52 dp time column on one line.
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: Radius.chip,
    backgroundColor: withAlpha(Palette.brand, 0.14),
  },
  liveLabel: {
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 0.3,
    color: Palette.brandDeep,
  },
  card: {
    flex: 1,
  },
});
