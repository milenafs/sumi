import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Palette, Type } from '@/constants/theme';

export type ChoiceOption = { label: string; value: string };

export type ChoiceDialogProps = {
  visible: boolean;
  title: string;
  message?: string;
  options: ChoiceOption[];
  onSelect: (value: string) => void;
  onCancel: () => void;
};

/** Pick one of a few options: a title, the options as rows, Cancelar. */
export function ChoiceDialog({
  visible,
  title,
  message,
  options,
  onSelect,
  onCancel,
}: ChoiceDialogProps) {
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
          {message ? <AppText style={styles.message}>{message}</AppText> : null}

          <View style={styles.options}>
            {options.map((option) => (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                onPress={() => onSelect(option.value)}
                style={({ pressed }) => [styles.option, pressed && styles.pressed]}>
                <AppText weight="medium" style={styles.optionLabel}>
                  {option.label}
                </AppText>
              </Pressable>
            ))}
          </View>

          <Button label="Cancelar" variant="outline" onPress={onCancel} />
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
  title: {
    fontSize: 20,
    lineHeight: 26,
    color: Palette.text,
  },
  message: {
    ...Type.bodyMedium,
    color: Palette.textMuted,
  },
  options: {
    gap: 8,
  },
  option: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: Palette.background,
  },
  optionLabel: {
    ...Type.bodyMedium,
    color: Palette.text,
  },
  pressed: {
    opacity: 0.6,
  },
});
