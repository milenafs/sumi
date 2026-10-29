import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { SignatureField } from '@/components/profile/SignatureField';
import { WeekSchedule } from '@/components/profile/WeekSchedule';
import { InfoCard, InfoRow } from '@/components/subject/InfoCard';
import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { StatTile } from '@/components/ui/StatTile';
import { TextButton } from '@/components/ui/TextButton';
import { CardShadow, Palette, Spacing, StatusPalette } from '@/constants/theme';
import { statusFor } from '@/lib/faults';
import { useSubjects } from '@/store/subjects';

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, subjects, absences, faultsOf, updateProfile } = useSubjects();

  const active = useMemo(() => subjects.filter((subject) => !subject.archived), [subjects]);
  const atRisk = active.filter((subject) => {
    const status = statusFor(faultsOf(subject.id), subject.allowedFaults);
    return status === 'red' || status === 'black';
  }).length;

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Perfil" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
        bounces
        alwaysBounceVertical
        overScrollMode="always" contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <InfoCard style={styles.titleCard}>
            <AppText weight="medium" numberOfLines={1} style={styles.name}>
              {profile.name || 'Seu nome'}
            </AppText>
            <AppText style={styles.ra}>{profile.ra ? `RA ${profile.ra}` : 'Sem RA'}</AppText>
            <IconButton
              icon="pencil"
              label="Editar perfil"
              onPress={() => router.push('/profile/edit')}
              style={styles.editProfile}
            />
          </InfoCard>

          <View style={styles.stats}>
            <StatTile label="Matérias" value={active.length} />
            <StatTile label="Faltas" value={absences.length} />
            <StatTile
              label="Em risco"
              value={atRisk}
              color={atRisk > 0 ? StatusPalette.red : Palette.text}
            />
          </View>

          <SectionLabel>INFORMAÇÕES</SectionLabel>

          <InfoCard>
            <InfoRow label="Curso" value={profile.course || '—'} />
            <InfoRow label="Ano de ingresso" value={profile.entryYear || '—'} />
          </InfoCard>

          <InfoCard>
            <SignatureField
              value={profile.signature}
              onChange={(signature) => updateProfile({ signature })}
            />
          </InfoCard>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/settings')}
            style={({ pressed }) => [styles.settings, pressed && styles.settingsPressed]}>
            <IconSymbol name="gearshape" size={18} color={Palette.brand} />
            <AppText weight="medium" style={styles.settingsLabel}>
              Configurações
            </AppText>
            <IconSymbol name="chevron.right" size={18} color={Palette.muted} />
          </Pressable>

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
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  flex: {
    flex: 1,
  },
  body: {
    paddingTop: 24,
    paddingBottom: 48,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  titleCard: {
    alignItems: 'center',
    gap: 3,
  },
  editProfile: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  name: {
    fontSize: 24,
    lineHeight: 28,
    textAlign: 'center',
    color: Palette.text,
  },
  ra: {
    fontSize: 12,
    textAlign: 'center',
    color: Palette.textMuted,
  },
  stats: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  empty: {
    fontSize: 12,
    color: Palette.textMuted,
  },
  settings: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: Palette.surface,
    ...CardShadow,
  },
  settingsPressed: {
    opacity: 0.7,
  },
  settingsLabel: {
    flex: 1,
    fontSize: 13,
    color: Palette.text,
  },
});
