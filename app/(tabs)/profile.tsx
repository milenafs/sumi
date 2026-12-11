import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { SignatureField } from '@/components/profile/SignatureField';
import { WeekSchedule } from '@/components/profile/WeekSchedule';
import { InfoCard } from '@/components/subject/InfoCard';
import { AppText } from '@/components/ui/AppText';
import { IconSymbol, type IconSymbolName } from '@/components/ui/IconSymbol';
import { OverflowMenu } from '@/components/ui/OverflowMenu';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { TextButton } from '@/components/ui/TextButton';
import { Palette, Spacing, withAlpha } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { formatFaults } from '@/lib/faults';
import { recapTerm } from '@/lib/recap';
import { subjectTerm, termLabel } from '@/lib/semester';
import { subjectColor } from '@/lib/subjectColors';
import type { Subject } from '@/lib/types';
import { useSubjects } from '@/store/subjects';

/** A tappable row inside a card: icon and title, then a chevron. */
function ActionRow({
  icon,
  title,
  onPress,
}: {
  icon: IconSymbolName;
  title: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}>
      <View style={[styles.actionIcon, { backgroundColor: withAlpha(theme.brand, 0.12) }]}>
        <IconSymbol name={icon} size={18} color={theme.brandDeep} />
      </View>
      <AppText weight="medium" style={styles.actionTitle}>
        {title}
      </AppText>
      <IconSymbol name="chevron.right" size={20} color={Palette.muted} />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, subjects, faultsOf, updateProfile, setArchived, findSubjectByCode } =
    useSubjects();

  const active = useMemo(() => subjects.filter((subject) => !subject.archived), [subjects]);
  // Which semesters under "Matérias concluídas" are open. All start closed.
  const [openSemesters, setOpenSemesters] = useState<Set<string>>(() => new Set());
  const toggleSemester = (semester: string) =>
    setOpenSemesters((current) => {
      const next = new Set(current);
      if (next.has(semester)) next.delete(semester);
      else next.add(semester);
      return next;
    });

  // A new semester has begun once a subject of a newer one exists.
  const newestTerm = useMemo(() => recapTerm(subjects), [subjects]);

  // Closed subjects, grouped by the semester they belong to, most recent first.
  const archivedBySemester = useMemo(() => {
    const groups = new Map<string, Subject[]>();
    const closed = subjects
      .filter((subject) => subject.archived)
      .sort(
        (a, b) =>
          subjectTerm(b).localeCompare(subjectTerm(a)) ||
          (b.archivedAt ?? '').localeCompare(a.archivedAt ?? ''),
      );
    for (const subject of closed) {
      const term = subjectTerm(subject);
      groups.set(term, [...(groups.get(term) ?? []), subject]);
    }
    return [...groups.entries()];
  }, [subjects]);

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Perfil"
        action={
          <OverflowMenu
            items={[
              {
                label: 'Configurações',
                icon: 'gearshape',
                onPress: () => router.push('/settings'),
              },
            ]}
          />
        }
      />

      <ScrollView
        bounces
        alwaysBounceVertical
        overScrollMode="always"
        contentContainerStyle={styles.body}>
        <SectionLabel help="Salve sua assinatura única para compartilhar com os amigos depois.">
          ASSINATURA
        </SectionLabel>
        <InfoCard>
          <SignatureField
            value={profile.signature}
            onChange={(signature) => updateProfile({ signature })}
          />
        </InfoCard>

        {subjects.length > 0 ? (
          <>
            <SectionLabel>SEMESTRE</SectionLabel>
            <InfoCard style={styles.semesterCard}>
              <ActionRow
                icon="sparkles"
                title="Meu semestre"
                onPress={() => router.push('/semester/recap')}
              />
              {active.length > 0 ? (
                <ActionRow
                  icon="flag.checkered"
                  title="Encerrar semestre"
                  onPress={() => router.push('/semester/end')}
                />
              ) : null}
            </InfoCard>
          </>
        ) : null}

        <SectionLabel>MATÉRIAS</SectionLabel>
        {active.length === 0 ? (
          <AppText style={styles.empty}>
            Nenhuma matéria cadastrada. Adicione suas matérias e os horários das aulas.
          </AppText>
        ) : (
          <WeekSchedule
            subjects={active}
            faultsOf={faultsOf}
            onSelect={(subject) =>
              router.push({ pathname: '/subject/[id]', params: { id: subject.id } })
            }
          />
        )}

        <TextButton
          label="Adicionar matéria"
          icon="plus"
          onPress={() => router.push('/subject/new')}
        />

        {archivedBySemester.length > 0 ? (
          <>
            <SectionLabel>MATÉRIAS CONCLUÍDAS</SectionLabel>
            {archivedBySemester.map(([term, group]) => (
              <InfoCard key={term}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: openSemesters.has(term) }}
                  onPress={() => toggleSemester(term)}
                  style={({ pressed }) => [styles.semesterHeader, pressed && styles.pressed]}>
                  <AppText weight="semibold" style={styles.semesterTitle}>
                    {termLabel(term)}
                  </AppText>
                  <AppText style={styles.semesterCount}>
                    {`${group.length} ${group.length === 1 ? 'matéria' : 'matérias'}`}
                  </AppText>
                  <IconSymbol
                    name="chevron.right"
                    size={20}
                    color={Palette.muted}
                    style={openSemesters.has(term) && styles.chevronOpen}
                  />
                </Pressable>
                {openSemesters.has(term) ? (
                  <TextButton
                    compact
                    label="Resumo do semestre"
                    icon="sparkles"
                    onPress={() =>
                      router.push({ pathname: '/semester/recap', params: { term } })
                    }
                    style={styles.recapLink}
                  />
                ) : null}
                {openSemesters.has(term) &&
                  group.map((subject) => (
                    <View key={subject.id} style={styles.archivedRow}>
                      <View style={[styles.dot, { backgroundColor: subjectColor(subject) }]} />
                      <View style={styles.archivedText}>
                        <AppText weight="medium" style={styles.archivedCode}>
                          {subject.code}
                        </AppText>
                        <AppText numberOfLines={1} style={styles.archivedName}>
                          {subject.name}
                        </AppText>
                      </View>
                      {/* A subject closed by mistake can come back, until a newer semester
                          has begun (one from a semester that is over would just sit on
                          Home as last semester's) or its code is running again. */}
                      {subjectTerm(subject) >= newestTerm &&
                      !findSubjectByCode(subject.code, subject.id) ? (
                        <TextButton
                          compact
                          label="Reativar"
                          icon="arrow.uturn.backward"
                          onPress={() => setArchived(subject.id, false)}
                        />
                      ) : (
                        <AppText style={styles.archivedFaults}>
                          {`${formatFaults(faultsOf(subject.id))}/${formatFaults(subject.allowedFaults)} faltas`}
                        </AppText>
                      )}
                    </View>
                  ))}
              </InfoCard>
            ))}
          </>
        ) : null}
      </ScrollView>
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
    paddingBottom: 48,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  empty: {
    fontSize: 12,
    color: Palette.textMuted,
  },
  semesterCard: {
    paddingVertical: 4,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  pressed: {
    opacity: 0.6,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTitle: {
    flex: 1,
    fontSize: 14,
    color: Palette.text,
  },
  semesterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 32,
  },
  semesterTitle: {
    flex: 1,
    fontSize: 13,
    color: Palette.text,
  },
  semesterCount: {
    fontSize: 11,
    color: Palette.textMuted,
  },
  chevronOpen: {
    transform: [{ rotate: '90deg' }],
  },
  archivedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  archivedText: {
    flex: 1,
    gap: 1,
  },
  archivedCode: {
    fontSize: 13,
    color: Palette.text,
  },
  recapLink: {
    alignSelf: 'flex-start',
  },
  archivedFaults: {
    fontSize: 11,
    color: Palette.textMuted,
  },
  archivedName: {
    fontSize: 11,
    color: Palette.textMuted,
  },
});
