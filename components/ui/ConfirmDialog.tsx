import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Palette } from '@/constants/theme';

export type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * The destructive confirmation from the design: scrim, centred card,
 * Cancelar / Excluir. Used for every delete in the app — unlike Alert, this
 * renders identically on iOS, Android and web.
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Excluir',
  cancelLabel = 'Cancelar',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}>
      <Pressable style={styles.scrim} onPress={onCancel}>
        {/* Swallow presses inside the card so they don't dismiss it. */}
        <Pressable style={styles.card} onPress={() => {}}>
          <AppText weight="bold" style={styles.title}>
            {title}
          </AppText>
          <AppText style={styles.message}>{message}</AppText>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={onCancel}
              style={({ pressed }) => [styles.button, styles.cancel, pressed && styles.pressed]}>
              <AppText weight="semibold" style={[styles.buttonLabel, styles.cancelLabel]}>
                {cancelLabel}
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onConfirm}
              style={({ pressed }) => [styles.button, styles.confirm, pressed && styles.pressed]}>
              <AppText weight="semibold" style={[styles.buttonLabel, styles.confirmLabel]}>
                {confirmLabel}
              </AppText>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
    gap: 10,
    padding: 20,
    borderRadius: 16,
    backgroundColor: Palette.surface,
  },
  title: {
    fontSize: 16,
    textAlign: 'center',
    color: Palette.text,
  },
  message: {
    fontSize: 12,
    textAlign: 'center',
    color: Palette.textMuted,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Palette.danger,
  },
  cancel: {
    backgroundColor: Palette.surface,
  },
  confirm: {
    backgroundColor: Palette.danger,
  },
  pressed: {
    opacity: 0.7,
  },
  buttonLabel: {
    fontSize: 14,
  },
  cancelLabel: {
    color: Palette.danger,
  },
  confirmLabel: {
    color: Palette.onBrand,
  },
});
