import { useState } from 'react';
import { Modal, Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Palette, Type } from '@/constants/theme';

/**
 * A small "?" that opens an explanation, for text that helps the first time
 * but would only be clutter on screen every time after.
 */
export function HelpTip({ message }: { message: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ajuda"
        accessibilityHint={message}
        hitSlop={10}
        onPress={() => setOpen(true)}
        style={({ pressed }) => pressed && styles.pressed}>
        <IconSymbol name="questionmark.circle" size={16} color={Palette.textMuted} />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.scrim} onPress={() => setOpen(false)}>
          <Pressable style={styles.card} onPress={() => {}}>
            <AppText style={styles.message}>{message}</AppText>
            <Button label="Entendi" onPress={() => setOpen(false)} style={styles.button} />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.5,
  },
  scrim: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    backgroundColor: 'rgba(30,30,30,0.6)',
  },
  card: {
    width: '100%',
    maxWidth: 320,
    gap: 16,
    padding: 24,
    borderRadius: 28,
    backgroundColor: Palette.surface,
  },
  message: {
    ...Type.bodyMedium,
    color: Palette.text,
  },
  button: {
    alignSelf: 'flex-end',
  },
});
