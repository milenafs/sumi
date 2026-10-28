import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { SignatureField } from '@/components/profile/SignatureField';
import { WeekSchedule } from '@/components/profile/WeekSchedule';
import { InfoCard, InfoRow } from '@/components/subject/InfoCard';
import { AppText } from '@/components/ui/AppText';
import { Field } from '@/components/ui/Field';
import { IconButton } from '@/components/ui/IconButton';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { StatTile } from '@/components/ui/StatTile';
import { ToggleRow } from '@/components/ui/ToggleRow';
import { TextButton } from '@/components/ui/TextButton';
import { Palette, Spacing, StatusPalette } from '@/constants/theme';
import { statusFor } from '@/lib/faults';
import { notificationsSupported, requestNotificationPermission } from '@/lib/notifications';
import { useSubjects } from '@/store/subjects';

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, subjects, absences, settings, faultsOf, updateProfile, updateSettings } =
    useSubjects();
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const enableReminders = async (value: boolean) => {
    if (!value) {
      updateSettings({ remindBefore: false });
      return;
    }
    if (!(await requestNotificationPermission())) {
      setNotice('Ative as notificações do Sumi nas configurações do celular.');
      return;
    }
    setNotice(null);
    updateSettings({ remindBefore: true });
  };

  const enableCheckIn = async (value: boolean) => {
    if (!value) {
      updateSettings({ askAfter: false });
      return;
    }
    if (!(await requestNotificationPermission())) {
      setNotice('Ative as notificações do Sumi nas configurações do celular.');
      return;
    }
    setNotice(null);
    updateSettings({ askAfter: true });
  };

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
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <InfoCard style={styles.titleCard}>
            <AppText weight="medium" numberOfLines={1} style={styles.name}>
              {profile.name || 'Seu nome'}
            </AppText>
            <AppText style={styles.ra}>{profile.ra ? `RA ${profile.ra}` : 'Sem RA'}</AppText>
            <IconButton
              icon={editing ? 'checkmark' : 'pencil'}
              label={editing ? 'Concluir edição' : 'Editar perfil'}
              onPress={() => setEditing((current) => !current)}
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

          {editing ? (
            <View style={styles.fields}>
              <Field
                label="RA"
                value={profile.ra}
                onChangeText={(ra) => updateProfile({ ra })}
                keyboardType="numeric"
                placeholder="000000"
              />
              <Field
                label="Nome"
                value={profile.name}
                onChangeText={(name) => updateProfile({ name })}
                placeholder="Seu nome"
              />
              <Field
                label="Curso"
                value={profile.course}
                onChangeText={(course) => updateProfile({ course })}
                placeholder="Ciência da Computação"
              />
              <Field
                label="Ano de ingresso"
                value={profile.entryYear}
                onChangeText={(entryYear) => updateProfile({ entryYear })}
                keyboardType="numeric"
                placeholder="2026"
              />
            </View>
          ) : (
            <InfoCard>
              <InfoRow label="Curso" value={profile.course || '—'} />
              <InfoRow label="Ano de ingresso" value={profile.entryYear || '—'} />
            </InfoCard>
          )}

          <InfoCard>
            <SignatureField
              value={profile.signature}
              onChange={(signature) => updateProfile({ signature })}
            />
          </InfoCard>

          <SectionLabel>NOTIFICAÇÕES</SectionLabel>
          <InfoCard>
            <ToggleRow
              label="Lembrete antes da aula"
              description="Avisa 10 minutos antes de cada aula, com o horário e a sala."
              value={settings.remindBefore}
              disabled={!notificationsSupported}
              onValueChange={enableReminders}
            />
            <ToggleRow
              label="Perguntar se faltei"
              description={
                '15 minutos depois do início da aula, o Sumi pergunta se você faltou. ' +
                'Responda pela própria notificação e a falta é registrada na hora.'
              }
              value={settings.askAfter}
              disabled={!notificationsSupported}
              onValueChange={enableCheckIn}
            />
            {notice ? <AppText style={styles.notice}>{notice}</AppText> : null}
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
  fields: {
    gap: Spacing.md,
  },
  empty: {
    fontSize: 12,
    color: Palette.textMuted,
  },
  notice: {
    fontSize: 11,
    lineHeight: 15,
    paddingTop: 4,
    color: Palette.accent,
  },
});
