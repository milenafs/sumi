import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { ChoiceDialog } from '@/components/ui/ChoiceDialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DatePickerDialog } from '@/components/ui/DatePickerDialog';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { PromptDialog } from '@/components/ui/PromptDialog';
import { TextButton } from '@/components/ui/TextButton';
import { Palette } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { formatDayMonth, formatWeekdayDayMonth, fromISODate } from '@/lib/date';
import type { Absence, Meeting } from '@/lib/types';

export type FaultHistoryProps = {
  absences: Absence[];
  /** The subject's classes: each one of a day has its own fault. */
  meetings: Meeting[];
  /** Each class of a day has its own fault; otherwise the day counts as one. */
  perClass: boolean;
  /** `meetingStart` is the class missed; absent for a subject with no schedule that day. */
  onAdd: (date: string, meetingStart?: string) => void;
  onRemove: (absenceId: string) => void;
  /** Writes (or clears, when empty) the note on one absence. */
  onNote: (absenceId: string, note: string) => void;
};

export function FaultHistory({
  absences,
  meetings,
  perClass,
  onAdd,
  onRemove,
  onNote,
}: FaultHistoryProps) {
  const theme = useTheme();
  const [picking, setPicking] = useState(false);
  const [pending, setPending] = useState<Absence | null>(null);
  const [noting, setNoting] = useState<Absence | null>(null);
  // Which day's classes are all taken, so the calendar can rule that day out.
  const takenDates = useMemo(
    () =>
      new Set(
        absences
          .map((absence) => absence.date)
          .filter((date) => !perClass || freeClasses(date, meetings, absences).length === 0),
      ),
    [absences, meetings, perClass],
  );
  // Several classes left on the day picked: ask which one was missed.
  const [choosing, setChoosing] = useState<{ date: string; options: Meeting[] } | null>(null);

  const addOn = (date: string) => {
    const dayClasses = meetings.filter((meeting) => meeting.weekday === fromISODate(date).getDay());
    const free = freeClasses(date, meetings, absences);
    if (!perClass || dayClasses.length === 0) onAdd(date);
    else if (free.length === 1) onAdd(date, free[0].start);
    else setChoosing({ date, options: free });
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <AppText weight="semibold" style={styles.label}>
          Histórico de faltas
        </AppText>
        <TextButton
          label="Adicionar"
          icon="calendar.badge.plus"
          onPress={() => setPicking(true)}
          style={styles.addButton}
        />
      </View>

      {absences.length === 0 ? (
        <AppText style={styles.empty}>Nenhuma falta registrada.</AppText>
      ) : (
        <View style={styles.list}>
          {absences.map((absence) => (
            <View key={absence.id} style={styles.item}>
              <View style={styles.itemText}>
                <AppText style={styles.date}>
                  {formatWeekdayDayMonth(absence.date)}
                  {slotOf(absence, meetings) ? ` · ${slotOf(absence, meetings)}` : ''}
                </AppText>
                {absence.note ? <AppText style={styles.note}>{absence.note}</AppText> : null}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  absence.note
                    ? `Editar observação da falta de ${formatDayMonth(absence.date)}`
                    : `Adicionar observação à falta de ${formatDayMonth(absence.date)}`
                }
                hitSlop={10}
                onPress={() => setNoting(absence)}>
                <IconSymbol
                  name="note.text"
                  size={18}
                  color={absence.note ? theme.brand : Palette.muted}
                />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remover falta de ${formatDayMonth(absence.date)}`}
                hitSlop={10}
                onPress={() => setPending(absence)}>
                <IconSymbol name="trash" size={16} color={Palette.muted} />
              </Pressable>
            </View>
          ))}
        </View>
      )}

      <ConfirmDialog
        visible={pending !== null}
        title="Excluir falta"
        message={
          pending ? `A falta registrada em ${formatDayMonth(pending.date)} será removida.` : ''
        }
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (pending) onRemove(pending.id);
          setPending(null);
        }}
      />

      <PromptDialog
        visible={noting !== null}
        title={noting?.note ? 'Editar observação' : 'Adicionar observação'}
        message={noting ? formatWeekdayDayMonth(noting.date) : ''}
        placeholder="Por que faltou?"
        initialValue={noting?.note ?? ''}
        onCancel={() => setNoting(null)}
        onConfirm={(value) => {
          if (noting) onNote(noting.id, value);
          setNoting(null);
        }}
      />

      <DatePickerDialog
        visible={picking}
        title="Adicionar falta"
        maxDate={new Date()}
        takenDates={takenDates}
        onCancel={() => setPicking(false)}
        onSelect={(date) => {
          setPicking(false);
          addOn(date);
        }}
      />

      <ChoiceDialog
        visible={choosing !== null}
        title="Qual aula você faltou?"
        message={choosing ? formatWeekdayDayMonth(choosing.date) : ''}
        options={(choosing?.options ?? []).map((meeting) => ({
          value: meeting.start,
          label: classLabel(meeting),
        }))}
        onCancel={() => setChoosing(null)}
        onSelect={(start) => {
          if (choosing) onAdd(choosing.date, start);
          setChoosing(null);
        }}
      />
    </View>
  );
}

const classLabel = (meeting: Meeting) =>
  `${meeting.start}–${meeting.end}${meeting.location ? ` · ${meeting.location}` : ''}`;

/** The classes of that day with no fault yet. A fault saved without a class covers them all. */
function freeClasses(date: string, meetings: Meeting[], absences: Absence[]): Meeting[] {
  const onDay = absences.filter((absence) => absence.date === date);
  if (onDay.some((absence) => absence.meetingStart === undefined)) return [];
  const weekday = fromISODate(date).getDay();
  return meetings.filter(
    (meeting) =>
      meeting.weekday === weekday &&
      !onDay.some((absence) => absence.meetingStart === meeting.start),
  );
}

/** Which class a fault was for, shown only when the day had more than one. */
function slotOf(absence: Absence, meetings: Meeting[]): string | null {
  if (!absence.meetingStart) return null;
  const weekday = fromISODate(absence.date).getDay();
  const onDay = meetings.filter((meeting) => meeting.weekday === weekday);
  if (onDay.length < 2) return null;
  const meeting = onDay.find((candidate) => candidate.start === absence.meetingStart);
  return meeting ? classLabel(meeting) : absence.meetingStart;
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: 8,
    paddingTop: 14,
    marginTop: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 12,
    color: Palette.textMuted,
  },
  addButton: {
    paddingVertical: 0,
  },
  list: {
    gap: 6,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: Palette.background,
  },
  itemText: {
    flex: 1,
    gap: 1,
  },
  date: {
    fontSize: 12,
    color: Palette.text,
  },
  note: {
    fontSize: 11,
    lineHeight: 15,
    color: Palette.textMuted,
  },
  empty: {
    fontSize: 12,
    color: Palette.textMuted,
  },
});
