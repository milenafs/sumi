import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Palette, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { MONTH_NAMES, WEEKDAY_SHORT, toISODate } from '@/lib/date';

export type DatePickerDialogProps = {
  visible: boolean;
  title: string;
  /** Month to open on, and the day shown as selected. Defaults to today. */
  value?: Date;
  /** Days after this are not selectable. */
  maxDate?: Date;
  /** "YYYY-MM-DD" days that already carry a fault: shown with a marker, not selectable. */
  takenDates?: ReadonlySet<string>;
  onSelect: (iso: string) => void;
  onCancel: () => void;
};

const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);
const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();

/**
 * Calendar in a Modal, so picking a past fault works the same on iOS, Android
 * and web — @react-native-community/datetimepicker has no web implementation
 * and simply never opened in the browser.
 */
export function DatePickerDialog({ visible, onCancel, ...calendar }: DatePickerDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}>
      {/* The calendar only exists while the dialog is open, so it always
          opens on the relevant month rather than wherever the user last
          browsed — no effect needed to reset it. */}
      <Calendar onCancel={onCancel} {...calendar} />
    </Modal>
  );
}

function Calendar({
  title,
  value,
  maxDate,
  takenDates,
  onSelect,
  onCancel,
}: Omit<DatePickerDialogProps, 'visible'>) {
  const theme = useTheme();
  const [month, setMonth] = useState(() => startOfMonth(value ?? new Date()));

  const selectedISO = value ? toISODate(value) : null;
  const maxISO = maxDate ? toISODate(maxDate) : null;

  const leading = month.getDay();
  const total = daysInMonth(month);
  const cells: (number | null)[] = [
    ...Array.from({ length: leading }, () => null),
    ...Array.from({ length: total }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const shiftMonth = (delta: number) =>
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));

  return (
    <>
      <Pressable style={styles.scrim} onPress={onCancel}>
        {/* Swallow presses inside the card so they don't dismiss it. */}
        <Pressable style={styles.card} onPress={() => {}}>
          <AppText weight="bold" style={styles.title}>
            {title}
          </AppText>

          <View style={styles.monthRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mês anterior"
              hitSlop={10}
              onPress={() => shiftMonth(-1)}>
              <IconSymbol name="chevron.left" size={22} color={theme.brand} />
            </Pressable>
            <AppText weight="semibold" style={styles.monthLabel}>
              {`${MONTH_NAMES[month.getMonth()]} ${month.getFullYear()}`}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Próximo mês"
              hitSlop={10}
              onPress={() => shiftMonth(1)}>
              <IconSymbol name="chevron.right" size={22} color={theme.brand} />
            </Pressable>
          </View>

          <View style={styles.week}>
            {WEEKDAY_SHORT.map((name) => (
              <AppText key={name} style={styles.weekLabel}>
                {name}
              </AppText>
            ))}
          </View>

          <View style={styles.grid}>
            {cells.map((day, index) => {
              if (day === null) return <View key={`empty-${index}`} style={styles.cell} />;

              const iso = toISODate(new Date(month.getFullYear(), month.getMonth(), day));
              const taken = takenDates?.has(iso) ?? false;
              const disabled = taken || (maxISO !== null && iso > maxISO);
              const selected = iso === selectedISO;

              return (
                <Pressable
                  key={iso}
                  accessibilityRole="button"
                  accessibilityLabel={taken ? `${day}, já tem falta registrada` : undefined}
                  accessibilityState={{ disabled, selected }}
                  disabled={disabled}
                  onPress={() => onSelect(iso)}
                  style={({ pressed }) => [
                    styles.cell,
                    styles.day,
                    selected && { backgroundColor: theme.brand },
                    pressed && !selected && styles.dayPressed,
                  ]}>
                  <AppText
                    style={[
                      styles.dayLabel,
                      disabled && styles.dayLabelDisabled,
                      selected && styles.dayLabelSelected,
                    ]}>
                    {day}
                  </AppText>
                  {taken ? <View style={styles.takenDot} /> : null}
                </Pressable>
              );
            })}
          </View>

          {takenDates && takenDates.size > 0 ? (
            <View style={styles.legend}>
              <View style={styles.takenDot} />
              <AppText style={styles.legendText}>Dia com falta já registrada</AppText>
            </View>
          ) : null}

          <Button label="Cancelar" variant="outline" onPress={onCancel} style={styles.cancel} />
        </Pressable>
      </Pressable>
    </>
  );
}

const CELL = 36;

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
    maxWidth: 7 * CELL + 40,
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
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthLabel: {
    fontSize: 14,
    color: Palette.text,
  },
  week: {
    flexDirection: 'row',
  },
  weekLabel: {
    width: CELL,
    fontSize: 10,
    textAlign: 'center',
    color: Palette.textMuted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: CELL,
    height: CELL,
  },
  day: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    borderRadius: Radius.chip,
  },
  dayPressed: {
    backgroundColor: Palette.background,
  },
  dayLabel: {
    fontSize: 13,
    color: Palette.text,
  },
  dayLabelDisabled: {
    color: Palette.muted,
  },
  dayLabelSelected: {
    color: Palette.onBrand,
  },
  cancel: {
    marginTop: 2,
  },
  // Marks a day that already has a fault: a small dot under its number.
  takenDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: Palette.danger,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  legendText: {
    fontSize: 11,
    color: Palette.textMuted,
  },
});
