import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DatePickerDialog } from '@/components/ui/DatePickerDialog';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { PromptDialog } from '@/components/ui/PromptDialog';
import { TextButton } from '@/components/ui/TextButton';
import { Palette } from '@/constants/theme';
import { formatDayMonth, formatWeekdayDayMonth } from '@/lib/date';
import type { Absence } from '@/lib/types';

export type FaultHistoryProps = {
  absences: Absence[];
  onAdd: (date: string) => void;
  onRemove: (absenceId: string) => void;
  /** Writes (or clears, when empty) the note on one absence. */
  onNote: (absenceId: string, note: string) => void;
};

export function FaultHistory({ absences, onAdd, onRemove, onNote }: FaultHistoryProps) {
  const [picking, setPicking] = useState(false);
  const [pending, setPending] = useState<Absence | null>(null);
  const [noting, setNoting] = useState<Absence | null>(null);
  // A day can only be missed once, so days with a fault are off the calendar.
  const takenDates = useMemo(() => new Set(absences.map((absence) => absence.date)), [absences]);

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
                <AppText style={styles.date}>{formatWeekdayDayMonth(absence.date)}</AppText>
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
                  color={absence.note ? Palette.brand : Palette.muted}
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
          onAdd(date);
        }}
      />
    </View>
  );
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
