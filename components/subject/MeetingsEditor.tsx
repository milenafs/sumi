import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { TextButton } from '@/components/ui/TextButton';
import { TimePickerDialog } from '@/components/ui/TimePickerDialog';
import { CardShadow, Fonts, InputReset, Palette, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { WEEKDAY_NAMES, WEEKDAY_SHORT, addMinutesToTime, timeToMinutes } from '@/lib/date';
import type { Meeting, Weekday } from '@/lib/types';

export type MeetingsEditorProps = {
  meetings: Meeting[];
  onChange: (meetings: Meeting[]) => void;
};

const emptyMeeting: Meeting = { weekday: 1, start: '08:00', end: '10:00', location: '' };

export function MeetingsEditor({ meetings, onChange }: MeetingsEditorProps) {
  const theme = useTheme();
  const [pendingIndex, setPendingIndex] = useState<number | null>(null);
  const pending = pendingIndex === null ? null : meetings[pendingIndex];

  // Which time field is being picked, if any.
  const [picker, setPicker] = useState<{ index: number; field: 'start' | 'end' } | null>(null);
  const pickerMeeting = picker ? meetings[picker.index] : undefined;

  const update = (index: number, patch: Partial<Meeting>) => {
    onChange(meetings.map((meeting, i) => (i === index ? { ...meeting, ...patch } : meeting)));
  };

  const chooseTime = (index: number, field: 'start' | 'end', time: string) => {
    const meeting = meetings[index];
    if (field === 'end') {
      update(index, { end: time });
      return;
    }
    // Moving the start past the end would leave a class that ends before it
    // begins — push the end along, keeping the usual two-hour length.
    const endsTooEarly = timeToMinutes(meeting.end) <= timeToMinutes(time);
    update(
      index,
      endsTooEarly ? { start: time, end: addMinutesToTime(time, 120) } : { start: time },
    );
  };

  return (
    <View style={styles.wrapper}>
      {meetings.map((meeting, index) => (
        <View key={index} style={styles.card}>
          <View style={styles.cardHeader}>
            <AppText weight="semibold" style={styles.summary}>
              {`${WEEKDAY_NAMES[meeting.weekday]} · ${meeting.start}–${meeting.end}`}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Remover horário"
              hitSlop={10}
              onPress={() => setPendingIndex(index)}>
              <IconSymbol name="trash" size={18} color={Palette.danger} />
            </Pressable>
          </View>

          <View style={styles.weekdays}>
            {WEEKDAY_SHORT.map((name, day) => {
              const selected = meeting.weekday === day;
              return (
                <Pressable
                  key={name}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => update(index, { weekday: day as Weekday })}
                  style={[styles.day, selected && { backgroundColor: theme.brand }]}>
                  <AppText
                    weight="bold"
                    style={[styles.dayLabel, selected && styles.dayLabelSelected]}>
                    {name}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.row}>
            <TimeField
              label="Início"
              value={meeting.start}
              onPress={() => setPicker({ index, field: 'start' })}
            />
            <TimeField
              label="Fim"
              value={meeting.end}
              onPress={() => setPicker({ index, field: 'end' })}
            />
            <View style={styles.place}>
              <AppText style={styles.label}>Local</AppText>
              <TextInput
                value={meeting.location}
                onChangeText={(text) => update(index, { location: text })}
                placeholder="PB01"
                placeholderTextColor={Palette.textMuted}
                underlineColorAndroid="transparent"
                autoCapitalize="characters"
                style={[styles.input, InputReset]}
              />
            </View>
          </View>
        </View>
      ))}

      <TimePickerDialog
        // Keyed so each opening starts from the time being edited.
        key={picker ? `${picker.index}-${picker.field}` : 'closed'}
        visible={picker !== null}
        title={picker?.field === 'end' ? 'Horário de término' : 'Horário de início'}
        value={pickerMeeting ? pickerMeeting[picker!.field] : '08:00'}
        after={picker?.field === 'end' && pickerMeeting ? pickerMeeting.start : undefined}
        onCancel={() => setPicker(null)}
        onSelect={(time) => {
          if (picker) chooseTime(picker.index, picker.field, time);
          setPicker(null);
        }}
      />

      <ConfirmDialog
        visible={pending != null}
        title="Excluir horário"
        message={
          pending
            ? `A aula de ${WEEKDAY_NAMES[pending.weekday]} às ${pending.start} será removida.`
            : ''
        }
        onCancel={() => setPendingIndex(null)}
        onConfirm={() => {
          if (pendingIndex !== null) {
            onChange(meetings.filter((_, i) => i !== pendingIndex));
          }
          setPendingIndex(null);
        }}
      />

      <TextButton
        label="Adicionar horário"
        icon="plus"
        onPress={() => onChange([...meetings, { ...emptyMeeting }])}
      />
    </View>
  );
}

/** Looks like the other fields, but a tap opens the time picker instead of the keyboard. */
function TimeField({
  label,
  value,
  onPress,
}: {
  label: string;
  value: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}. Toque para mudar`}
      onPress={onPress}
      style={({ pressed }) => [styles.time, pressed && styles.timePressed]}>
      <AppText style={styles.label}>{label}</AppText>
      <View style={styles.timeValue}>
        <AppText style={styles.timeText}>{value}</AppText>
        <IconSymbol name="clock" size={14} color={Palette.muted} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: 12,
  },
  card: {
    gap: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: Palette.surface,
    ...CardShadow,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  summary: {
    flex: 1,
    fontSize: 12,
    color: Palette.text,
  },
  weekdays: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  day: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: Radius.card,
    backgroundColor: Palette.background,
  },
  dayLabel: {
    fontSize: 10,
    textTransform: 'uppercase',
    color: Palette.textMuted,
  },
  dayLabelSelected: {
    color: Palette.onBrand,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  time: {
    width: 78,
  },
  timePressed: {
    opacity: 0.6,
  },
  timeValue: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.muted,
  },
  timeText: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Palette.text,
  },
  place: {
    flex: 1,
  },
  label: {
    fontSize: 10,
    color: Palette.textMuted,
  },
  input: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Palette.text,
    paddingVertical: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.muted,
  },
});
