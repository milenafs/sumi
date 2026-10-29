import { useLocalSearchParams, useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SubjectForm } from '@/components/subject/SubjectForm';
import { AppText } from '@/components/ui/AppText';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Palette, Spacing } from '@/constants/theme';
import { useSubjects } from '@/store/subjects';

export default function EditSubjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getSubject, updateSubject } = useSubjects();
  const subject = getSubject(id);

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Editar Matéria" />
      {!subject ? (
        <View style={styles.missing}>
          <AppText style={styles.missingText}>Matéria não encontrada.</AppText>
        </View>
      ) : (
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
              initial={subject}
              submitLabel="Salvar"
              onSubmit={(draft) => {
                updateSubject(subject.id, draft);
                router.back();
              }}
              onCancel={() => router.back()}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      )}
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
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missingText: {
    fontSize: 14,
    color: Palette.textMuted,
  },
});
