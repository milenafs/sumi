import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Field } from '@/components/ui/Field';
import { CardShadow, Palette } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { catalogSemester, searchCatalog, type CatalogSubject } from '@/lib/catalog';

export type CodeFieldProps = {
  value: string;
  onChangeText: (code: string) => void;
  /** Fired when one of the semester's subjects is picked from the list. */
  onSelect: (subject: CatalogSubject) => void;
  /** Why the code can't be used, e.g. it belongs to another subject. */
  error?: string;
};

export function CodeField({ value, onChangeText, onSelect, error }: CodeFieldProps) {
  const theme = useTheme();
  // Picking collapses the list; typing again brings it back. A field that
  // already has a code (editing a subject) starts collapsed too.
  const [picked, setPicked] = useState(() => value.trim().length > 0);

  const suggestions = useMemo(() => (picked ? [] : searchCatalog(value)), [value, picked]);
  // Typed something, found nothing: say so, instead of leaving an empty box
  // and the impression that the subject cannot be added.
  const empty = !picked && value.trim().length >= 3 && suggestions.length === 0;

  return (
    <View style={styles.wrapper}>
      <Field
        label="Código"
        error={error}
        hint={`Ex: MC000 — matérias do semestre ${catalogSemester()}`}
        value={value}
        onChangeText={(text) => {
          setPicked(false);
          onChangeText(text);
        }}
        autoCapitalize="characters"
        autoCorrect={false}
        placeholder="MC358"
      />

      {empty ? (
        <View style={styles.list}>
          <View style={styles.item}>
            <AppText weight="semibold" style={styles.code}>
              Não está no catálogo
            </AppText>
            <AppText style={styles.name}>
              Pode ser uma matéria de outro semestre ou que ficou de fora da lista. Preencha o nome,
              os créditos e os horários à mão — funciona igual.
            </AppText>
          </View>
        </View>
      ) : null}

      {suggestions.length > 0 ? (
        <View style={styles.list}>
          {suggestions.map((subject) => (
            <Pressable
              key={subject.id}
              accessibilityRole="button"
              onPress={() => {
                setPicked(true);
                onSelect(subject);
              }}
              style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}>
              <View style={styles.row}>
                <AppText weight="semibold" style={styles.code}>
                  {subject.code}
                </AppText>
                {subject.turma ? (
                  <AppText weight="bold" style={[styles.turma, { color: theme.brand }]}>
                    {`Turma ${subject.turma}`}
                  </AppText>
                ) : null}
              </View>
              <AppText numberOfLines={1} style={styles.name}>
                {subject.name}
              </AppText>
              {subject.professor ? (
                <AppText numberOfLines={1} style={styles.professor}>
                  {subject.professor}
                </AppText>
              ) : null}
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  list: {
    marginTop: 4,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: Palette.surface,
    ...CardShadow,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  turma: {
    fontSize: 9,
    textTransform: 'uppercase',
    lineHeight: 14,
    paddingHorizontal: 5,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: Palette.background,
  },
  professor: {
    fontSize: 10,
    color: Palette.muted,
  },
  item: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.divider,
  },
  itemPressed: {
    backgroundColor: Palette.background,
  },
  code: {
    fontSize: 14,
    color: Palette.text,
  },
  name: {
    fontSize: 11,
    lineHeight: 15,
    color: Palette.textMuted,
  },
});
