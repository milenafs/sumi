import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Palette } from '@/constants/theme';

export function SectionLabel({ children }: { children: string }) {
  return (
    <View style={styles.row}>
      <AppText weight="bold" style={styles.text}>
        {children}
      </AppText>
      <View style={styles.rule} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  text: {
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1,
    color: Palette.text,
  },
  rule: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: Palette.divider,
  },
});
