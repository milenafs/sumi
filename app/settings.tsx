import * as Linking from 'expo-linking';
import { useCallback, useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InfoCard, InfoRow } from '@/components/subject/InfoCard';
import { ThemePicker } from '@/components/theme/ThemePicker';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { AppText } from '@/components/ui/AppText';
import { Field } from '@/components/ui/Field';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { TextButton } from '@/components/ui/TextButton';
import { ToggleRow } from '@/components/ui/ToggleRow';
import { Palette, Spacing } from '@/constants/theme';
import { checkForUpdate, installedVersion, type Release } from '@/lib/appUpdate';
import { exportBackup, pickBackup } from '@/lib/backup';
import { subscribeCatalog } from '@/lib/catalog';
import { getCatalogInfo, syncCatalog, type CatalogInfo } from '@/lib/catalogUpdate';
import { formatDayMonthYear } from '@/lib/date';
import { DEFAULT_MAX_FAULT_PERCENT } from '@/lib/faults';
import {
  notificationsGranted,
  notificationsSupported,
  requestNotificationPermission,
} from '@/lib/notifications';
import type { AppData } from '@/lib/types';
import { useSubjects } from '@/store/subjects';

const BUG_REPORT_URL = 'https://forms.gle/hR42zMPvucM31Aqg8';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { subjects, absences, profile, settings, updateSettings, replaceAll } = useSubjects();
  const [notice, setNotice] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<CatalogInfo | null>(null);
  const [catalogState, setCatalogState] = useState<'idle' | 'working' | string>('idle');
  const [release, setRelease] = useState<Release | null>(null);
  const [dataNotice, setDataNotice] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<AppData | null>(null);

  const refreshCatalog = useCallback(() => {
    void getCatalogInfo().then(setCatalog);
  }, []);

  useEffect(() => {
    refreshCatalog();
    // The startup sync may land while this screen is open.
    const unsubscribe = subscribeCatalog(refreshCatalog);
    void checkForUpdate().then((result) => {
      if (result.status === 'available') setRelease(result.release);
    });
    return unsubscribe;
  }, [refreshCatalog]);

  // The switches start on, but the system may have refused the permission —
  // say so rather than show a switch that quietly does nothing.
  useEffect(() => {
    if (!notificationsSupported) return;
    void notificationsGranted().then((granted) => {
      if (!granted && (settings.remindBefore || settings.askAfter)) {
        setNotice('Ative as notificações do Sumi nas configurações do celular para receber os avisos.');
      }
    });
  }, [settings.remindBefore, settings.askAfter]);

  const downloadCatalog = async () => {
    setCatalogState('working');
    try {
      const result = await syncCatalog({ force: true });
      refreshCatalog();
      setCatalogState(
        result.status === 'updated'
          ? `Catálogo do semestre ${result.semester} baixado.`
          : 'Você já está com a versão mais recente.',
      );
    } catch {
      setCatalogState('Não foi possível verificar agora. O app segue com o catálogo atual.');
    }
  };

  const doExport = async () => {
    try {
      const result = await exportBackup({ subjects, absences, profile, settings });
      setDataNotice(result === 'shared' ? null : 'Exportar só funciona no aplicativo do celular.');
    } catch {
      setDataNotice('Não foi possível gerar o backup.');
    }
  };

  const doImport = async () => {
    try {
      const result = await pickBackup();
      if (result.status === 'imported') {
        setDataNotice(null);
        setPendingImport(result.data);
      }
    } catch (error) {
      setDataNotice(error instanceof Error ? error.message : 'Não foi possível ler o arquivo.');
    }
  };
  // Kept as text while typing so the field can be emptied and retyped.
  const [percent, setPercent] = useState(String(settings.maxFaultPercent));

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

  /** Only writes a sane number, so a half-typed field can't wreck the limit. */
  const commitPercent = (text: string) => {
    setPercent(text);
    const parsed = Number(text.replace(',', '.'));
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= 100) {
      updateSettings({ maxFaultPercent: parsed });
    }
  };

  const restorePercent = () => {
    const parsed = Number(percent.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 100) {
      setPercent(String(settings.maxFaultPercent));
    }
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Configurações" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
        bounces
        alwaysBounceVertical
        overScrollMode="always"
          contentContainerStyle={[styles.body, { paddingBottom: 48 + insets.bottom }]}
          keyboardShouldPersistTaps="handled">
          <SectionLabel>APARÊNCIA</SectionLabel>
          <InfoCard>
            <ThemePicker value={settings.theme} onChange={(theme) => updateSettings({ theme })} />
          </InfoCard>

          <SectionLabel>FALTAS</SectionLabel>
          <Field
            label="Limite de faltas padrão (%)"
            hint={`Quanto de uma matéria dá para faltar. Na Unicamp são ${DEFAULT_MAX_FAULT_PERCENT}% — cada matéria ainda pode ter o seu próprio limite.`}
            value={percent}
            onChangeText={commitPercent}
            onBlur={restorePercent}
            keyboardType="numeric"
            placeholder={String(DEFAULT_MAX_FAULT_PERCENT)}
          />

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

          <SectionLabel>CATÁLOGO DE MATÉRIAS</SectionLabel>
          <InfoCard>
            <InfoRow label="Semestre" value={catalog?.semester ?? '—'} />
            <InfoRow label="Turmas" value={catalog?.count ?? '—'} />
            <InfoRow
              label="Atualizado em"
              value={catalog ? formatDayMonthYear(catalog.updatedAt.slice(0, 10)) : '—'}
            />
            <AppText style={styles.about}>
              A lista de matérias vem junto com o app e funciona sem internet. Quando o semestre
              muda, o Sumi busca a lista nova sozinho — você não precisa fazer nada.
            </AppText>
            <TextButton
              label={catalogState === 'working' ? 'Verificando…' : 'Verificar agora'}
              icon="arrow.down.circle"
              onPress={() => {
                if (catalogState !== 'working') void downloadCatalog();
              }}
            />
            {typeof catalogState === 'string' && catalogState !== 'idle' && catalogState !== 'working' ? (
              <AppText style={styles.notice}>{catalogState}</AppText>
            ) : null}
          </InfoCard>

          <SectionLabel>MEUS DADOS</SectionLabel>
          <InfoCard>
            <AppText style={styles.about}>
              Suas faltas ficam só neste celular. Exporte um arquivo antes de trocar de aparelho
              ou de reinstalar o app — depois é só importar de volta.
            </AppText>
            <View style={styles.dataActions}>
              <TextButton label="Exportar" icon="tray.and.arrow.up" onPress={doExport} />
              <TextButton label="Importar" icon="tray.and.arrow.down" onPress={doImport} />
            </View>
            {dataNotice ? <AppText style={styles.notice}>{dataNotice}</AppText> : null}
          </InfoCard>

          <SectionLabel>SOBRE</SectionLabel>
          <InfoCard>
            <InfoRow label="Versão" value={installedVersion()} />
            {release ? (
              <>
                <AppText style={styles.notice}>
                  {`Versão ${release.version} disponível.${release.notes ? ` ${release.notes}` : ''}`}
                </AppText>
                <TextButton
                  label="Atualizar o app"
                  icon="arrow.down.circle"
                  onPress={() => {
                    void Linking.openURL(release.url);
                  }}
                />
              </>
            ) : null}
            <AppText style={styles.about}>
              Encontrou algo errado? Conte no formulário o que aconteceu e o que você
              esperava — ajuda a corrigir mais rápido.
            </AppText>
            <TextButton
              label="Relatar um problema"
              icon="exclamationmark.bubble"
              onPress={() => {
                void Linking.openURL(BUG_REPORT_URL);
              }}
            />
          </InfoCard>

          <ConfirmDialog
            visible={pendingImport !== null}
            title="Importar backup"
            message={
              pendingImport
                ? `O backup tem ${pendingImport.subjects.length} matérias e ${pendingImport.absences.length} faltas. Tudo o que está no app agora será substituído.`
                : ''
            }
            confirmLabel="Importar"
            onCancel={() => setPendingImport(null)}
            onConfirm={() => {
              if (pendingImport) replaceAll(pendingImport);
              setPendingImport(null);
              setDataNotice('Backup importado.');
            }}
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
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  notice: {
    fontSize: 11,
    lineHeight: 15,
    paddingTop: 4,
    color: Palette.accent,
  },
  about: {
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textMuted,
  },
  dataActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
});
