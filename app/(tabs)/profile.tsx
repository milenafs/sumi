import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { SignatureField } from '@/components/profile/SignatureField';
import { WeekSchedule } from '@/components/profile/WeekSchedule';
import { InfoCard } from '@/components/subject/InfoCard';
import { AppText } from '@/components/ui/AppText';
import { OverflowMenu } from '@/components/ui/OverflowMenu';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { TextButton } from '@/components/ui/TextButton';
import { Palette, Spacing } from '@/constants/theme';
import { useSubjects } from '@/store/subjects';

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, subjects, faultsOf, updateProfile } = useSubjects();

  const active = useMemo(() => subjects.filter((subject) => !subject.archived), [subjects]);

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
        <SectionLabel>ASSINATURA</SectionLabel>
        <InfoCard>
          <SignatureField
            value={profile.signature}
            onChange={(signature) => updateProfile({ signature })}
          />
        </InfoCard>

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
});
