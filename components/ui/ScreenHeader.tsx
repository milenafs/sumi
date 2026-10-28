import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Palette, Radius } from '@/constants/theme';

export function ScreenHeader({ title }: { title: string }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <AppText style={styles.title}>{title}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: Palette.brand,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomLeftRadius: Radius.header,
    borderBottomRightRadius: Radius.header,
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 20,
    color: Palette.onBrand,
  },
});
