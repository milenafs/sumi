import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { TextButton } from '@/components/ui/TextButton';
import { Palette, Spacing } from '@/constants/theme';
import { useSubjects } from '@/store/subjects';

export default function EditProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, updateProfile } = useSubjects();

  // Held locally so Cancelar really cancels.
  const [ra, setRa] = useState(profile.ra);
  const [name, setName] = useState(profile.name);
  const [course, setCourse] = useState(profile.course);
  const [entryYear, setEntryYear] = useState(profile.entryYear);

  const save = () => {
    updateProfile({
      ra: ra.trim(),
      name: name.trim(),
      course: course.trim(),
      entryYear: entryYear.trim(),
    });
    router.back();
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Editar Perfil" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
        bounces
        alwaysBounceVertical
        overScrollMode="always"
          contentContainerStyle={[styles.body, { paddingBottom: 48 + insets.bottom }]}
          keyboardShouldPersistTaps="handled">
          <View style={styles.form}>
            <SectionLabel>INFORMAÇÕES</SectionLabel>

            <Field label="Nome" value={name} onChangeText={setName} placeholder="Seu nome" />
            <Field
              label="RA"
              value={ra}
              onChangeText={setRa}
              keyboardType="numeric"
              placeholder="000000"
            />
            <Field
              label="Curso"
              value={course}
              onChangeText={setCourse}
              placeholder="Ciência da Computação"
            />
            <Field
              label="Ano de ingresso"
              value={entryYear}
              onChangeText={setEntryYear}
              keyboardType="numeric"
              placeholder="2026"
            />

            <Button label="Salvar" onPress={save} style={styles.submit} />
            <TextButton label="Cancelar" tone="muted" onPress={() => router.back()} />
          </View>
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
  form: {
    width: '100%',
    gap: Spacing.md,
  },
  submit: {
    marginTop: Spacing.lg,
  },
});
