import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { WheelPicker } from '@/components/ui/WheelPicker';
import { Palette, Type } from '@/constants/theme';
import { minutesToTime, timeToMinutes } from '@/lib/date';

export type TimePickerDialogProps = {
  visible: boolean;
  title: string;
  /** The time the dialog opens on, "HH:MM". */
  value: string;
  /** Times at or before this are not selectable — an end can't precede its start. */
  after?: string;
  onSelect: (time: string) => void;
  onCancel: () => void;
};

const pad = (n: number) => String(n).padStart(2, '0');
const HOUR_LABELS = Array.from({ length: 24 }, (_, hour) => pad(hour));
const MINUTE_LABELS = Array.from({ length: 60 }, (_, minute) => pad(minute));

/**
 * Picks a time by scrolling two wheels, hour and minute — the spinner most
 * Android apps use. Whatever rests in the highlighted band is the choice, and
 * OK confirms it.
 */
export function TimePickerDialog({ visible, onCancel, ...picker }: TimePickerDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}>
      {/* Mounted only while open, so the wheels always start from `value`. */}
      <TimeCard onCancel={onCancel} {...picker} />
    </Modal>
  );
}

function TimeCard({
  title,
  value,
  after,
  onSelect,
  onCancel,
}: Omit<TimePickerDialogProps, 'visible'>) {
  const initial = timeToMinutes(value);
  const [hour, setHour] = useState(Math.floor(initial / 60));
  const [minute, setMinute] = useState(initial % 60);

  const chosen = useMemo(() => minutesToTime(hour * 60 + minute), [hour, minute]);
  const valid = after === undefined || hour * 60 + minute > timeToMinutes(after);

  return (
    <Pressable style={styles.scrim} onPress={onCancel}>
      {/* Swallow presses inside the card so they don't dismiss it. */}
      <Pressable style={styles.card} onPress={() => {}}>
        <AppText weight="semibold" style={styles.title}>
          {title}
        </AppText>

        <View style={styles.wheels}>
          <WheelPicker
            labels={HOUR_LABELS}
            index={hour}
            onChange={setHour}
            accessibilityLabel="Hora"
          />
          <AppText weight="bold" style={styles.colon}>
            :
          </AppText>
          <WheelPicker
            labels={MINUTE_LABELS}
            index={minute}
            onChange={setMinute}
            accessibilityLabel="Minutos"
          />
        </View>

        {/* Holds its line even when empty, so the buttons don't jump. */}
        <AppText style={styles.warning}>
          {valid || after === undefined ? ' ' : `Precisa ser depois das ${after}.`}
        </AppText>

        <View style={styles.actions}>
          <Button label="Cancelar" variant="outline" onPress={onCancel} style={styles.action} />
          <Button
            label="OK"
            disabled={!valid}
            onPress={() => onSelect(chosen)}
            style={styles.action}
          />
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
    paddingHorizontal: 24,
    backgroundColor: 'rgba(30,30,30,0.6)',
  },
  card: {
    width: '100%',
    maxWidth: 320,
    gap: 4,
    padding: 24,
    borderRadius: 28,
    backgroundColor: Palette.surface,
  },
  title: {
    ...Type.titleMedium,
    color: Palette.textMuted,
  },
  wheels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 8,
  },
  colon: {
    fontSize: 28,
    lineHeight: 34,
    color: Palette.text,
  },
  warning: {
    ...Type.bodySmall,
    textAlign: 'center',
    color: Palette.danger,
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
