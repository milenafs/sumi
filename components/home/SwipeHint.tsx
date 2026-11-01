import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { TextButton } from '@/components/ui/TextButton';
import { Palette, Radius, withAlpha } from '@/constants/theme';

/**
 * Explains the one gesture Home depends on. Swiping a card is invisible until
 * someone tells you about it, so this sits above the first class until the
 * student has used it or says they understood.
 */
export function SwipeHint({ onDismiss }: { onDismiss: () => void }) {
  return (
    <Animated.View
      entering={FadeInDown.duration(320)}
      exiting={FadeOut.duration(180)}
      style={styles.card}>
      <View style={styles.icon}>
        <IconSymbol name="hand.draw" size={22} color={Palette.brand} />
      </View>

      <View style={styles.text}>
        <AppText weight="semibold" style={styles.title}>
          Faltou a uma aula?
        </AppText>
        <AppText style={styles.message}>
          Arraste o card para o lado para marcar a falta. Arraste de novo para desfazer.
        </AppText>
      </View>

      <TextButton label="Entendi" onPress={onDismiss} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: Radius.cardLg,
    backgroundColor: withAlpha(Palette.brand, 0.12),
  },
  icon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: Palette.surface,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 13,
    color: Palette.brandDeep,
  },
  message: {
    fontSize: 11,
    lineHeight: 15,
    color: Palette.textMuted,
  },
});
