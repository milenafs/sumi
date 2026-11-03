import { useState } from 'react';
import { Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Fonts, InputReset, Palette, Type } from '@/constants/theme';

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
        <AppText weight="semibold" style={styles.title}>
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
          <Button label="Cancelar" variant="outline" onPress={onCancel} style={styles.action} />
          <Button label={confirmLabel} onPress={() => onConfirm(value)} style={styles.action} />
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
  input: {
    minHeight: 72,
    padding: 12,
    borderRadius: 12,
    textAlignVertical: 'top',
    fontFamily: Fonts.regular,
    ...Type.bodyMedium,
    color: Palette.text,
    backgroundColor: Palette.background,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  action: {
    flex: 1,
    paddingHorizontal: 12,
  },
});
