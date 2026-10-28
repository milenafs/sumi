import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DatePickerDialog } from '@/components/ui/DatePickerDialog';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { TextButton } from '@/components/ui/TextButton';
import { Palette } from '@/constants/theme';
import { formatDayMonth, formatWeekdayDayMonth } from '@/lib/date';
import type { Absence } from '@/lib/types';

export type FaultHistoryProps = {
  absences: Absence[];
  onAdd: (date: string) => void;
  onRemove: (absenceId: string) => void;
};

export function FaultHistory({ absences, onAdd, onRemove }: FaultHistoryProps) {
  const [picking, setPicking] = useState(false);
  const [pending, setPending] = useState<Absence | null>(null);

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
              <AppText style={styles.date}>{formatWeekdayDayMonth(absence.date)}</AppText>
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
          pending
            ? `A falta registrada em ${formatDayMonth(pending.date)} será removida.`
            : ''
        }
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (pending) onRemove(pending.id);
          setPending(null);
        }}
      />

      <DatePickerDialog
        visible={picking}
        title="Adicionar falta"
        maxDate={new Date()}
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
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: Palette.background,
  },
  date: {
    fontSize: 12,
    color: Palette.text,
  },
  empty: {
    fontSize: 12,
    color: Palette.textMuted,
  },
});
