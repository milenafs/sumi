import { useState } from 'react';
import { Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Fonts, InputReset, Palette } from '@/constants/theme';

export type PromptDialogProps = {
  visible: boolean;
  title: string;
  message?: string;
  placeholder?: string;
  /** The text the field opens with. */
  initialValue?: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: (value: string) => void;
};

/** A dialog with one text field — used to write an absence's note. */
export function PromptDialog({ visible, onCancel, ...card }: PromptDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}>
      {/* The card only exists while the dialog is open, so its field starts
          from the stored text every time instead of what was typed and
          abandoned — no effect needed to reset it. */}
      <PromptCard onCancel={onCancel} {...card} />
    </Modal>
  );
}

function PromptCard({
  title,
  message,
  placeholder,
  initialValue = '',
  confirmLabel = 'Salvar',
  onCancel,
  onConfirm,
}: Omit<PromptDialogProps, 'visible'>) {
  const [value, setValue] = useState(initialValue);

  return (
    <Pressable style={styles.scrim} onPress={onCancel}>
      <Pressable style={styles.card} onPress={() => {}}>
        <AppText weight="bold" style={styles.title}>
          {title}
        </AppText>
        {message ? <AppText style={styles.message}>{message}</AppText> : null}

        <TextInput
          value={value}
          onChangeText={setValue}
          placeholder={placeholder}
          placeholderTextColor={Palette.textMuted}
          underlineColorAndroid="transparent"
          multiline
          autoFocus
          style={[styles.input, InputReset]}
        />

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={onCancel}
            style={({ pressed }) => [styles.button, styles.cancel, pressed && styles.pressed]}>
            <AppText weight="semibold" style={[styles.buttonLabel, styles.cancelLabel]}>
              Cancelar
            </AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => onConfirm(value)}
            style={({ pressed }) => [styles.button, styles.confirm, pressed && styles.pressed]}>
            <AppText weight="semibold" style={[styles.buttonLabel, styles.confirmLabel]}>
              {confirmLabel}
            </AppText>
          </Pressable>
        </View>
      </Pressable>
    </Pressable>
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
    maxWidth: 340,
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
  input: {
    minHeight: 72,
    padding: 12,
    borderRadius: 10,
    textAlignVertical: 'top',
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Palette.text,
    backgroundColor: Palette.background,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 2,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Palette.brand,
  },
  cancel: {
    backgroundColor: Palette.surface,
  },
  confirm: {
    backgroundColor: Palette.brand,
  },
  pressed: {
    opacity: 0.7,
  },
  buttonLabel: {
    fontSize: 14,
  },
  cancelLabel: {
    color: Palette.brand,
  },
  confirmLabel: {
    color: Palette.onBrand,
  },
});
