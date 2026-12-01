import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Palette, Radius, Type } from '@/constants/theme';
import { semesterEndWindow, staleSubjects, termLabel, termOf, subjectTerm } from '@/lib/semester';
import { useSubjects } from '@/store/subjects';

type PromptProps = {
  title: string;
  body: string;
  dismissLabel: string;
  actionLabel: string;
  onDismiss: () => void;
  onAction: () => void;
};

/** The quiet grey question both cards share. */
function Prompt({ title, body, dismissLabel, actionLabel, onDismiss, onAction }: PromptProps) {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.icon}>
          <IconSymbol name="flag.checkered" size={18} color={Palette.textMuted} />
        </View>
        <View style={styles.text}>
          <AppText weight="semibold" style={styles.title}>
            {title}
          </AppText>
          <AppText style={styles.body}>{body}</AppText>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={onDismiss}
          style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
          <AppText weight="medium" style={styles.secondaryLabel}>
            {dismissLabel}
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={({ pressed }) => [styles.primary, pressed && styles.pressed]}>
          <AppText weight="medium" style={styles.primaryLabel}>
            {actionLabel}
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

/**
 * Asks whether a semester is over, in two situations. A new semester has begun
 * and subjects from the one before are still running: "Essas matérias já
 * terminaram?". Or it is the end of June or of November: "O semestre acabou?".
 * Either way it only asks — nothing is closed until the student says so — and
 * answering or dismissing keeps it quiet until the next time.
 */
export function SemesterEndCard() {
  const router = useRouter();
  const { ready, subjects, settings, updateSettings } = useSubjects();
  if (!ready) return null;

  const now = termOf();
  const stale = staleSubjects(subjects);
  if (stale.length > 0 && settings.stalePromptDone !== now) {
    const terms = [...new Set(stale.map(subjectTerm))].sort();
    const codes = stale.slice(0, 3).map((subject) => subject.code);
    const more = stale.length - codes.length;
    return (
      <Prompt
        title="Essas matérias já terminaram?"
        body={`${codes.join(', ')}${more > 0 ? ` e mais ${more}` : ''} ${
          stale.length === 1 ? 'é' : 'são'
        } do ${terms.map(termLabel).join(' e do ')}. Encerre para ver o resumo e deixar a Home só com o semestre atual.`}
        dismissLabel="Ainda não"
        actionLabel="Encerrar"
        onDismiss={() => updateSettings({ stalePromptDone: now })}
        onAction={() => router.push({ pathname: '/semester/end', params: { before: now } })}
      />
    );
  }

  const window = semesterEndWindow();
  const hasActive = subjects.some((subject) => !subject.archived);
  if (!window || !hasActive || settings.semesterPromptDone === window) return null;

  return (
    <Prompt
      title="O semestre acabou?"
      body="Encerre as matérias que terminaram e veja o resumo do seu semestre, pronto para compartilhar."
      dismissLabel="Agora não"
      actionLabel="Encerrar semestre"
      onDismiss={() => updateSettings({ semesterPromptDone: window })}
      onAction={() => router.push('/semester/end')}
    />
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
