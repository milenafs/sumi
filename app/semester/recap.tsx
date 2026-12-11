import { useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import type Svg from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RecapCard } from '@/components/recap/RecapCard';
import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Toast, useToast } from '@/components/ui/Toast';
import { Palette, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { buildRecap, semesterSubjects, termSubjects } from '@/lib/recap';
import { termLabel } from '@/lib/semester';
import { saveImage, shareImage, svgToPng } from '@/lib/shareImage';
import { useSubjects } from '@/store/subjects';

/** Space kept above and below the card. */
const CARD_MARGIN = 16;

export default function RecapScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  // Set when opened for a particular semester ("2026/2"): from Perfil, or right
  // after closing one. Otherwise the current semester, or the latest there is.
  const { term } = useLocalSearchParams<{ term?: string }>();
  const { subjects, absences } = useSubjects();
  const card = useRef<Svg>(null);
  const [busy, setBusy] = useState(false);
  const { toast, show } = useToast();
  // The room between the header and the buttons, so the whole card fits without scrolling.
  const [area, setArea] = useState<{ width: number; height: number } | null>(null);

  // The subjects just closed, when coming from "Encerrar semestre"; otherwise
  // the current semester, or the last one closed.
  // Everything from this semester, running and closed.
  const { label: period, subjects: picked } = useMemo(
    () =>
      term
        ? { label: termLabel(term), subjects: termSubjects(subjects, term) }
        : semesterSubjects(subjects),
    [subjects, term],
  );

  const recap = useMemo(() => buildRecap(picked, absences), [picked, absences]);

  // Both buttons draw the card to a PNG first; one at a time.
  const withImage = async (action: (png: string) => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await action(await svgToPng(card.current));
    } catch {
      show({ text: 'Não foi possível gerar a imagem.', tone: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const share = () =>
    withImage(async (png) => {
      const result = await shareImage(png, { baseName: 'meu-semestre', caption: 'Meu semestre' });
      if (result !== 'shared') {
        show({ text: 'Compartilhar só funciona no aplicativo do celular.', tone: 'error' });
      }
    });

  const save = () =>
    withImage(async (png) => {
      const result = await saveImage(png, 'meu-semestre');
      show(
        result === 'saved'
          ? { text: 'Imagem salva nas suas fotos', tone: 'success' }
          : { text: 'Permita o acesso às fotos para salvar a imagem.', tone: 'error' },
      );
    });

  // As wide as the screen allows, but never taller than the room above the buttons.
  const cardWidth = Math.min(
    width - Spacing.lg * 2,
    420,
    area ? ((area.height - CARD_MARGIN * 2) * 9) / 16 : 0,
  );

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
        <>
          <View style={styles.cardArea} onLayout={(event) => setArea(event.nativeEvent.layout)}>
            {area && cardWidth > 0 ? (
              <View style={[styles.cardShadow, { backgroundColor: theme.brandDeep }]}>
                <RecapCard ref={card} recap={recap} period={period} width={cardWidth} />
              </View>
            ) : null}
          </View>

          {/* Fixed under the card and above the system navigation bar, never scrolled away. */}
          <View style={[styles.footer, { paddingBottom: Spacing.lg + insets.bottom }]}>
            <Toast toast={toast} style={styles.toast} />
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
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  cardArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardShadow: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.lg,
    paddingTop: 4,
  },
  // Floats just above the buttons.
  toast: {
    bottom: '100%',
    marginBottom: 12,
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
