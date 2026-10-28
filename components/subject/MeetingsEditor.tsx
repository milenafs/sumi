import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { TextButton } from '@/components/ui/TextButton';
import { CardShadow, Fonts, InputReset, Palette, Radius } from '@/constants/theme';
import { WEEKDAY_NAMES, WEEKDAY_SHORT, maskTime } from '@/lib/date';
import type { Meeting, Weekday } from '@/lib/types';

export type MeetingsEditorProps = {
  meetings: Meeting[];
  onChange: (meetings: Meeting[]) => void;
};

const emptyMeeting: Meeting = { weekday: 1, start: '08:00', end: '10:00', location: '' };

export function MeetingsEditor({ meetings, onChange }: MeetingsEditorProps) {
  const [pendingIndex, setPendingIndex] = useState<number | null>(null);
  const pending = pendingIndex === null ? null : meetings[pendingIndex];

  const update = (index: number, patch: Partial<Meeting>) => {
    onChange(meetings.map((meeting, i) => (i === index ? { ...meeting, ...patch } : meeting)));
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
                  style={[styles.day, selected && styles.daySelected]}>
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
            <View style={styles.time}>
              <AppText style={styles.label}>Início</AppText>
              <TextInput
                value={meeting.start}
                onChangeText={(text) => update(index, { start: maskTime(text) })}
                placeholder="08:00"
                placeholderTextColor={Palette.textMuted}
                underlineColorAndroid="transparent"
                keyboardType="number-pad"
                maxLength={5}
                style={[styles.input, InputReset]}
              />
            </View>
            <View style={styles.time}>
              <AppText style={styles.label}>Fim</AppText>
              <TextInput
                value={meeting.end}
                onChangeText={(text) => update(index, { end: maskTime(text) })}
                placeholder="10:00"
                placeholderTextColor={Palette.textMuted}
                underlineColorAndroid="transparent"
                keyboardType="number-pad"
                maxLength={5}
                style={[styles.input, InputReset]}
              />
            </View>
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
  daySelected: {
    backgroundColor: Palette.brand,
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
    width: 62,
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
