import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SubjectWizard } from '@/components/subject/SubjectWizard';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Palette, Spacing } from '@/constants/theme';
import { soonestWeekday } from '@/lib/agenda';
import { useSubjects } from '@/store/subjects';

export default function NewSubjectScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addSubject } = useSubjects();

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Adicionar Matéria" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          bounces
          alwaysBounceVertical
          overScrollMode="always"
          contentContainerStyle={[styles.body, { paddingBottom: 48 + insets.bottom }]}
          keyboardShouldPersistTaps="handled">
          <SubjectWizard
            onSubmit={(draft) => {
              const subject = addSubject(draft);
              // Back to Home, opened on the day the new subject meets — a
              // subject that isn't today would otherwise seem to vanish.
              const weekday = soonestWeekday(subject.meetings, new Date());
              router.replace(
                weekday === null ? '/' : { pathname: '/', params: { day: String(weekday) } },
              );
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
  },
});
