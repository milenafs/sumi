import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Palette, Spacing, StaticCard, Type, withAlpha } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { WEEKDAY_NAMES } from '@/lib/date';
import { splitDays } from '@/lib/faults';
import type { FaultMode, Meeting } from '@/lib/types';

export type FaultModeQuestionProps = {
  meetings: Meeting[];
  value?: FaultMode;
  onChange: (mode: FaultMode) => void;
};

const OPTIONS: { value: FaultMode; title: string; text: string }[] = [
  {
    value: 'class',
    title: 'Uma falta por aula',
    text: 'Cada aula do dia tem a sua falta: dá para faltar só uma delas.',
  },
  {
    value: 'day',
    title: 'Uma falta por dia',
    text: 'Faltar o dia conta uma falta só, não importa quantas aulas tenha.',
  },
];

/**
 * Asked when a subject has classes in different places on the same day
 * (back-to-back blocks in different rooms): the student decides whether each
 * class has its own fault or the whole day counts as one.
 */
export function FaultModeQuestion({ meetings, value, onChange }: FaultModeQuestionProps) {
  const theme = useTheme();
  const days = splitDays(meetings);
  if (days.length === 0) return null;

  return (
    <View style={styles.card}>
      <AppText weight="semibold" style={styles.title}>
        Mais de uma aula em lugares diferentes no mesmo dia
      </AppText>
      {days.map((day) => (
        <AppText key={day[0].weekday} style={styles.body}>
          {`${WEEKDAY_NAMES[day[0].weekday]}: ${day
            .map((m) => `${m.start}–${m.end}${m.location ? ` (${m.location})` : ''}`)
            .join(' e ')}`}
        </AppText>
      ))}
      <AppText style={styles.question}>Como você quer contar as faltas?</AppText>

      {OPTIONS.map((option) => {
        const selected = value === option.value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[
              styles.option,
              selected && {
                borderColor: theme.brand,
                backgroundColor: withAlpha(theme.brand, 0.08),
              },
            ]}>
            <View style={[styles.radio, selected && { borderColor: theme.brand }]}>
              {selected ? <View style={[styles.radioDot, { backgroundColor: theme.brand }]} /> : null}
            </View>
            <View style={styles.optionText}>
              <AppText weight="semibold" style={styles.optionTitle}>
                {option.title}
              </AppText>
              <AppText style={styles.optionBody}>{option.text}</AppText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    gap: Spacing.sm,
    padding: 16,
    borderRadius: 12,
    backgroundColor: Palette.surface,
    ...StaticCard,
  },
  title: {
    ...Type.titleSmall,
    color: Palette.text,
  },
  body: {
    ...Type.bodySmall,
    color: Palette.textMuted,
  },
  question: {
    ...Type.labelLarge,
    marginTop: Spacing.sm,
    color: Palette.text,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Palette.divider,
  },
  radio: {
    width: 20,
    height: 20,
    marginTop: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Palette.muted,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    ...Type.bodyMedium,
    color: Palette.text,
  },
  optionBody: {
    ...Type.bodySmall,
    color: Palette.textMuted,
  },
});
