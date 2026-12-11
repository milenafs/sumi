import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InfoCard } from '@/components/subject/InfoCard';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Palette, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { formatFaults } from '@/lib/faults';
import { activeBefore, semesterEndWindow, subjectTerm } from '@/lib/semester';
import { subjectColor } from '@/lib/subjectColors';
import { useSubjects } from '@/store/subjects';

function Checkbox({ checked }: { checked: boolean }) {
  const theme = useTheme();
  return (
    <View style={[
        styles.box,
        checked && { borderColor: theme.brandDeep, backgroundColor: theme.brandDeep },
      ]}>
      {checked ? <IconSymbol name="checkmark" size={16} color={Palette.onBrand} /> : null}
    </View>
  );
}

/**
 * The end of a semester: the student ticks the subjects that are over and they
 * are archived together — off Home, the schedule and the reminders, with their
 * faults kept for the recap and for Perfil.
 */
export default function EndSemesterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { subjects, faultsOf, archiveSubjects, updateSettings } = useSubjects();
  const active = useMemo(() => subjects.filter((subject) => !subject.archived), [subjects]);
  // From a prompt about subjects of a semester that is over ("before 2027/1"):
  // only those start ticked.
  const { before } = useLocalSearchParams<{ before?: string }>();

  // Everything starts ticked: at the end of a semester that is the usual case.
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set((before ? activeBefore(active, before) : active).map((subject) => subject.id)),
  );
  const [confirming, setConfirming] = useState(false);

  const chosen = active.filter((subject) => selected.has(subject.id));
  const allChosen = active.length > 0 && chosen.length === active.length;

  const toggle = (id: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleAll = () =>
    setSelected(allChosen ? new Set() : new Set(active.map((subject) => subject.id)));

  const count = chosen.length;
  const label =
    count === 0
      ? 'Selecione as matérias'
      : `Encerrar ${count} ${count === 1 ? 'matéria' : 'matérias'}`;

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Encerrar semestre" />

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {active.length === 0 ? (
          <AppText style={styles.intro}>Nenhuma matéria em andamento.</AppText>
        ) : (
          <>
            <SectionLabel help="Marque as matérias que já terminaram. Elas saem da agenda e dos lembretes, mas as faltas ficam guardadas para o seu resumo do semestre.">
              MATÉRIAS
            </SectionLabel>
            <InfoCard style={styles.list}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: allChosen }}
                onPress={toggleAll}
                style={({ pressed }) => [styles.row, styles.allRow, pressed && styles.pressed]}>
                <AppText weight="medium" style={styles.allLabel}>
                  Selecionar todas
                </AppText>
                <Checkbox checked={allChosen} />
              </Pressable>

              {active.map((subject) => {
                const faults = faultsOf(subject.id);
                const checked = selected.has(subject.id);
                return (
                  <Pressable
                    key={subject.id}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked }}
                    accessibilityLabel={`${subject.code} ${subject.name}`}
                    onPress={() => toggle(subject.id)}
                    style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
                    <View style={[styles.dot, { backgroundColor: subjectColor(subject) }]} />
                    <View style={styles.text}>
                      <AppText weight="medium" style={styles.code}>
                        {subject.code}
                      </AppText>
                      <AppText numberOfLines={1} style={styles.name}>
                        {subject.name}
                      </AppText>
                    </View>
                    <AppText style={styles.faults}>
                      {`${formatFaults(faults)}/${formatFaults(subject.allowedFaults)} faltas`}
                    </AppText>
                    <Checkbox checked={checked} />
                  </Pressable>
                );
              })}
            </InfoCard>
          </>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: 16 + insets.bottom }]}>
        <Button label={label} disabled={count === 0} onPress={() => setConfirming(true)} />
      </View>

      <ConfirmDialog
        visible={confirming}
        title="Encerrar semestre"
        message={`${count === 1 ? 'A matéria selecionada sai' : `As ${count} matérias selecionadas saem`} da agenda e dos lembretes. As faltas ficam guardadas e você pode reativar uma matéria no Perfil.`}
        confirmLabel="Encerrar"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          const ids = chosen.map((subject) => subject.id);
          setConfirming(false);
          archiveSubjects(ids);
          const window = semesterEndWindow();
          if (window) updateSettings({ semesterPromptDone: window });
          // Closing every subject ends the semester: show its recap, to share.
          // Closing only some is just tidying up, so back to where they were.
          if (allChosen) {
            const term = chosen.map(subjectTerm).sort().at(-1) as string;
            router.replace({ pathname: '/semester/recap', params: { term } });
          } else {
            router.back();
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  body: {
    paddingTop: 24,
    paddingBottom: 24,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  intro: {
    fontSize: 13,
    lineHeight: 19,
    color: Palette.textMuted,
  },
  list: {
    paddingVertical: 4,
    gap: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    paddingVertical: 8,
  },
  allRow: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.divider,
  },
  allLabel: {
    flex: 1,
    fontSize: 13,
    color: Palette.text,
  },
  pressed: {
    opacity: 0.6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  text: {
    flex: 1,
    gap: 1,
  },
  code: {
    fontSize: 14,
    color: Palette.text,
  },
  name: {
    fontSize: 11,
    color: Palette.textMuted,
  },
  faults: {
    fontSize: 11,
    color: Palette.textMuted,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: Palette.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    paddingTop: 12,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Palette.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.divider,
  },
});
