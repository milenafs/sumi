import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SubjectForm } from '@/components/subject/SubjectForm';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Palette, Spacing } from '@/constants/theme';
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
    paddingHorizontal: Spacing.lg,
  },
});
