import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Palette, Type } from '@/constants/theme';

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
          <AppText weight="semibold" style={styles.title}>
            {title}
          </AppText>
          <AppText style={styles.message}>{message}</AppText>

          <View style={styles.actions}>
            <Button
              label={cancelLabel}
              variant="outline"
              onPress={onCancel}
              style={styles.action}
            />
            <Button
              label={confirmLabel}
              variant="danger"
              onPress={onConfirm}
              style={styles.action}
            />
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
    gap: 12,
    padding: 24,
    borderRadius: 28,
    backgroundColor: Palette.surface,
  },
  // Dialog text: a 20sp title over Body Medium (14sp).
  title: {
    // 20sp: the title size of the usual Android alert dialog.
    fontSize: 20,
    lineHeight: 26,
    color: Palette.text,
  },
  message: {
    ...Type.bodyMedium,
    color: Palette.textMuted,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  action: {
    flex: 1,
    paddingHorizontal: 12,
  },
});
