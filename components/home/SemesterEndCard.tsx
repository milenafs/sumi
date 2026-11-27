import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Palette, Radius, Type } from '@/constants/theme';
import { semesterEndWindow } from '@/lib/semester';
import { useSubjects } from '@/store/subjects';

/**
 * At the end of June and of November, Home asks whether the semester is over
 * and offers to close it and show the recap. Answering either way — closing
 * it or "Agora não" — keeps it quiet until the next semester ends.
 */
export function SemesterEndCard() {
  const router = useRouter();
  const { ready, subjects, settings, updateSettings } = useSubjects();

  const window = semesterEndWindow();
  const hasActive = subjects.some((subject) => !subject.archived);
  if (!ready || !window || !hasActive || settings.semesterPromptDone === window) return null;

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.icon}>
          <IconSymbol name="flag.checkered" size={18} color={Palette.textMuted} />
        </View>
        <View style={styles.text}>
          <AppText weight="semibold" style={styles.title}>
            O semestre acabou?
          </AppText>
          <AppText style={styles.body}>
            Encerre as matérias que terminaram e veja o resumo do seu semestre, pronto para
            compartilhar.
          </AppText>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => updateSettings({ semesterPromptDone: window })}
          style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
          <AppText weight="medium" style={styles.secondaryLabel}>
            Agora não
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/semester/end')}
          style={({ pressed }) => [styles.primary, pressed && styles.pressed]}>
          <AppText weight="medium" style={styles.primaryLabel}>
            Encerrar semestre
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Grey and quiet: a question for later, not something competing with today's classes.
  card: {
    gap: 10,
    padding: 14,
    marginBottom: 16,
    borderRadius: Radius.cardLg,
    backgroundColor: 'rgba(30,30,30,0.05)',
  },
  top: {
    flexDirection: 'row',
    gap: 12,
  },
  icon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(30,30,30,0.07)',
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...Type.titleSmall,
    color: Palette.text,
  },
  body: {
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textMuted,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 8,
  },
  secondary: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  secondaryLabel: {
    ...Type.labelLarge,
    color: Palette.textMuted,
  },
  primary: {
    minHeight: 36,
    paddingHorizontal: 18,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Palette.muted,
  },
  primaryLabel: {
    ...Type.labelLarge,
    color: Palette.text,
  },
  pressed: {
    opacity: 0.8,
  },
});
