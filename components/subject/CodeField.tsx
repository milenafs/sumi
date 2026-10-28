import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Field } from '@/components/ui/Field';
import { CardShadow, Palette } from '@/constants/theme';
import { CATALOG_SEMESTER, searchCatalog, type CatalogSubject } from '@/lib/catalog';

export type CodeFieldProps = {
  value: string;
  onChangeText: (code: string) => void;
  /** Fired when one of the semester's subjects is picked from the list. */
  onSelect: (subject: CatalogSubject) => void;
};

export function CodeField({ value, onChangeText, onSelect }: CodeFieldProps) {
  // Picking collapses the list; typing again brings it back. A field that
  // already has a code (editing a subject) starts collapsed too.
  const [picked, setPicked] = useState(() => value.trim().length > 0);

  const suggestions = useMemo(() => (picked ? [] : searchCatalog(value)), [value, picked]);

  return (
    <View style={styles.wrapper}>
      <Field
        label="Código"
        hint={`Ex: MC000 — matérias do semestre ${CATALOG_SEMESTER}`}
        value={value}
        onChangeText={(text) => {
          setPicked(false);
          onChangeText(text);
        }}
        autoCapitalize="characters"
        autoCorrect={false}
        placeholder="MC358"
      />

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
                  <AppText weight="bold" style={styles.turma}>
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
    color: Palette.brand,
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
    color: Palette.textMuted,
  },
});
