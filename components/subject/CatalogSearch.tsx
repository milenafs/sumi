import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Field } from '@/components/ui/Field';
import { TextButton } from '@/components/ui/TextButton';
import { CardShadow, Palette, Spacing, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { WEEKDAY_SHORT } from '@/lib/date';
import { catalogSemester, searchCatalog, type CatalogSubject } from '@/lib/catalog';

export type CatalogSearchProps = {
  /** Which of the results the student already has — shown, but not pickable. */
  isAdded: (code: string) => boolean;
  onPick: (subject: CatalogSubject) => void;
  /** For a subject the catalogue doesn't have. */
  onManual: () => void;
};

const MIN_QUERY = 2;
const MAX_RESULTS = 20;

/** "Seg 08:00–10:00 · Qua 10:00–12:00" — enough to tell two turmas apart. */
function scheduleOf(subject: CatalogSubject): string {
  if (subject.meetings.length === 0) return 'Horário não informado';
  return subject.meetings.map((m) => `${WEEKDAY_SHORT[m.weekday]} ${m.start}–${m.end}`).join(' · ');
}

/**
 * Step one of adding a subject: look it up in the semester's catalogue by code
 * or by name. Picking a result carries everything over, so most students never
 * have to type the rest.
 */
export function CatalogSearch({ isAdded, onPick, onManual }: CatalogSearchProps) {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const trimmed = query.trim();
  const searching = trimmed.length >= MIN_QUERY;

  const results = useMemo(
    () => (searching ? searchCatalog(trimmed, MAX_RESULTS) : []),
    [trimmed, searching],
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.intro}>
        <AppText weight="semibold" style={styles.title}>
          Qual matéria você quer adicionar?
        </AppText>
        <AppText style={styles.subtitle}>
          Busque pelo código ou pelo nome — por exemplo MC102 ou Cálculo. A lista é a do semestre{' '}
          {catalogSemester()}.
        </AppText>
      </View>

      <Field
        label="Código ou nome da matéria"
        value={query}
        onChangeText={setQuery}
        autoFocus
        autoCapitalize="none"
        autoCorrect={false}
        placeholder="MC102, Física, Cálculo…"
      />

      {!searching ? (
        <AppText style={styles.hint}>Digite pelo menos {MIN_QUERY} letras para buscar.</AppText>
      ) : results.length === 0 ? (
        <View style={styles.empty}>
          <AppText weight="semibold" style={styles.emptyTitle}>
            Nada encontrado para “{trimmed}”
          </AppText>
          <AppText style={styles.hint}>
            Confira o código ou tente parte do nome. Se a matéria não está na lista, você pode
            cadastrá-la na mão.
          </AppText>
          {/* Right under the message, where the student is looking. */}
          <TextButton label="Não achei — cadastrar na mão" icon="pencil" onPress={onManual} />
        </View>
      ) : (
        <View style={styles.list}>
          {results.map((subject) => {
            const added = isAdded(subject.code);
            return (
              <Pressable
                key={subject.id}
                accessibilityRole="button"
                accessibilityState={{ disabled: added }}
                disabled={added}
                onPress={() => onPick(subject)}
                style={({ pressed }) => [
                  styles.item,
                  added && styles.itemAdded,
                  pressed && styles.itemPressed,
                ]}>
                <View style={styles.row}>
                  <AppText weight="semibold" style={styles.code}>
                    {subject.code}
                  </AppText>
                  {subject.turma ? (
                    <AppText weight="bold" style={[styles.turma, { color: theme.brand }]}>{`Turma ${subject.turma}`}</AppText>
                  ) : null}
                  {added ? (
                    <AppText weight="bold" style={styles.addedBadge}>
                      Já adicionada
                    </AppText>
                  ) : null}
                </View>
                <AppText numberOfLines={1} style={styles.name}>
                  {subject.name}
                </AppText>
                <AppText numberOfLines={1} style={styles.meta}>
                  {[subject.professor, scheduleOf(subject)].filter(Boolean).join(' · ')}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: Spacing.md,
  },
  intro: {
    gap: 4,
  },
  title: {
    ...Type.titleMedium,
    color: Palette.text,
  },
  subtitle: {
    ...Type.bodySmall,
    color: Palette.textMuted,
  },
  hint: {
    ...Type.bodySmall,
    textAlign: 'center',
    color: Palette.textMuted,
  },
  empty: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: Spacing.md,
  },
  emptyTitle: {
    ...Type.titleSmall,
    textAlign: 'center',
    color: Palette.text,
  },
  list: {
    gap: Spacing.sm,
  },
  // Each result is tappable, so unlike the read-only cards it keeps its shadow.
  item: {
    gap: 2,
    padding: 12,
    borderRadius: 12,
    backgroundColor: Palette.surface,
    ...CardShadow,
  },
  itemPressed: {
    backgroundColor: Palette.background,
  },
  // A subject already in the app: still listed, so it's clear why it can't be added.
  itemAdded: {
    opacity: 0.55,
  },
  addedBadge: {
    marginLeft: 'auto',
    fontSize: 9,
    lineHeight: 14,
    textTransform: 'uppercase',
    color: Palette.textMuted,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  code: {
    ...Type.titleSmall,
    color: Palette.text,
  },
  turma: {
    fontSize: 9,
    lineHeight: 14,
    paddingHorizontal: 5,
    borderRadius: 8,
    overflow: 'hidden',
    textTransform: 'uppercase',
    backgroundColor: Palette.background,
  },
  name: {
    ...Type.bodySmall,
    color: Palette.text,
  },
  meta: {
    ...Type.labelSmall,
    color: Palette.textMuted,
  },
});
