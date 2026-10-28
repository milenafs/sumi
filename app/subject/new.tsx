import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { SubjectForm } from '@/components/subject/SubjectForm';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Palette, Spacing } from '@/constants/theme';
import { useSubjects } from '@/store/subjects';

export default function NewSubjectScreen() {
  const router = useRouter();
  const { addSubject } = useSubjects();

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Adicionar Matéria" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <SubjectForm
            submitLabel="Criar"
            onSubmit={(draft) => {
              addSubject(draft);
              // Back to Home once the subject exists, per the flow.
              router.replace('/');
            }}
            onCancel={() => router.replace('/')}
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
  },
});
