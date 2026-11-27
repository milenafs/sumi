import { useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import type Svg from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RecapCard } from '@/components/recap/RecapCard';
import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Palette, Spacing } from '@/constants/theme';
import { fromISODate, todayISO } from '@/lib/date';
import { buildRecap, lastSemesterSubjects } from '@/lib/recap';
import { saveImage, shareImage, svgToPng } from '@/lib/shareImage';
import { semesterLabel } from '@/lib/semester';
import { useSubjects } from '@/store/subjects';

export default function RecapScreen() {
  const { ids } = useLocalSearchParams<{ ids?: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { subjects, absences } = useSubjects();
  const card = useRef<Svg>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);

  // The subjects just closed, when coming from "Encerrar semestre"; otherwise
  // the current semester, or the last one closed.
  const picked = useMemo(() => {
    const wanted = ids ? new Set(ids.split(',')) : null;
    return wanted
      ? subjects.filter((subject) => wanted.has(subject.id))
      : lastSemesterSubjects(subjects);
  }, [ids, subjects]);

  const recap = useMemo(() => buildRecap(picked, absences), [picked, absences]);

  const period = useMemo(() => {
    const dates = picked.map((subject) => subject.archivedAt).filter(Boolean) as string[];
    const date = fromISODate(dates.sort().pop() ?? todayISO());
    return semesterLabel(date);
  }, [picked]);

  // Both buttons draw the card to a PNG first; one at a time.
  const withImage = async (action: (png: string) => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await action(await svgToPng(card.current));
    } catch {
      setNotice({ text: 'Não foi possível gerar a imagem.', error: true });
    } finally {
      setBusy(false);
    }
  };

  const share = () =>
    withImage(async (png) => {
      const result = await shareImage(png, { baseName: 'meu-semestre', caption: 'Meu semestre' });
      setNotice(
        result === 'shared'
          ? null
          : { text: 'Compartilhar só funciona no aplicativo do celular.', error: true },
      );
    });

  const save = () =>
    withImage(async (png) => {
      const result = await saveImage(png, 'meu-semestre');
      setNotice(
        result === 'saved'
          ? { text: 'Imagem salva nas suas fotos.', error: false }
          : { text: 'Permita o acesso às fotos para salvar a imagem.', error: true },
      );
    });

  const cardWidth = Math.min(width - Spacing.lg * 2, 420);

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Meu semestre" />

      {picked.length === 0 ? (
        <View style={styles.empty}>
          <AppText style={styles.emptyText}>
            Adicione matérias e marque suas faltas para ver o resumo do semestre.
          </AppText>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.body, { paddingBottom: 32 + insets.bottom }]}
          showsVerticalScrollIndicator={false}>
          <View style={styles.cardShadow}>
            <RecapCard ref={card} recap={recap} period={period} width={cardWidth} />
          </View>

          <View style={styles.actions}>
            <IconButton
              icon="tray.and.arrow.down"
              label="Salvar imagem"
              onPress={save}
              color={Palette.text}
              size={24}
              style={[styles.action, busy && styles.busy]}
            />
            <IconButton
              icon="square.and.arrow.up"
              label="Compartilhar"
              onPress={share}
              color={Palette.text}
              size={24}
              style={[styles.action, busy && styles.busy]}
            />
          </View>
          {notice ? (
            <AppText style={[styles.notice, notice.error && styles.noticeError]}>
              {notice.text}
            </AppText>
          ) : null}
        </ScrollView>
      )}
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
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
    alignItems: 'center',
  },
  cardShadow: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    backgroundColor: Palette.brandDeep,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  action: {
    width: 52,
    height: 52,
    borderRadius: 26,
    // Grey, so the card stays the colourful part of the screen.
    backgroundColor: 'rgba(30,30,30,0.07)',
  },
  busy: {
    opacity: 0.5,
  },
  notice: {
    fontSize: 12,
    color: Palette.textMuted,
    textAlign: 'center',
  },
  noticeError: {
    color: Palette.danger,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    color: Palette.textMuted,
  },
});
