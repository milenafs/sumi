import { useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  View,
} from 'react-native';
import Animated, { SlideInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CatalogSearch } from '@/components/subject/CatalogSearch';
import { FaultModeQuestion } from '@/components/subject/FaultModeQuestion';
import { InfoCard, InfoRow } from '@/components/subject/InfoCard';
import { MeetingsEditor } from '@/components/subject/MeetingsEditor';
import { SemesterField } from '@/components/subject/SemesterField';
import { useSubjectDraft, type SubjectDraft } from '@/components/subject/useSubjectDraft';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { StepIndicator } from '@/components/ui/StepIndicator';
import { Palette, Spacing, Type } from '@/constants/theme';
import type { CatalogSubject } from '@/lib/catalog';
import { WEEKDAY_NAMES } from '@/lib/date';
import { termLabel } from '@/lib/semester';
import {
  SEMESTER_WEEKS,
  faultSlotsPerWeek,
  defaultAllowedFaults,
  formatFaults,
  totalMeetings,
} from '@/lib/faults';
import { useSubjects } from '@/store/subjects';

/**
 * Each step slides in sideways, without fading. The fields and cards carry
 * shadows, and on Android a shadow ignores the opacity of a parent: a fade
 * would show the shadows first and the fields after.
 */
const SLIDE_IN = SlideInRight.duration(220);

const STEPS = ['Buscar', 'Dados', 'Horários', 'Faltas', 'Confirmar'] as const;
type Step = 0 | 1 | 2 | 3 | 4;
const LAST_STEP: Step = 4;

export type SubjectWizardProps = {
  onSubmit: (draft: SubjectDraft) => void;
};

/**
 * Adding a subject, one question at a time: find it in the catalogue, check
 * the data, set the schedule, set the fault limit (which depends on that
 * schedule), then look it over before creating it. Picking from the catalogue
 * fills everything in, so the common path is a search and a few taps on
 * "Continuar".
 *
 * It lays out the whole screen, because the main button, pinned under the
 * scrolling content, depends on the step.
 */
export function SubjectWizard({ onSubmit }: SubjectWizardProps) {
  const { findSubjectByCode } = useSubjects();
  const draft = useSubjectDraft();
  const [step, setStep] = useState<Step>(0);
  const insets = useSafeAreaInsets();
  const scroll = useRef<ScrollViewInstance>(null);
  const keyboardOpen = useKeyboardOpen();

  // Each step starts at its top, wherever the last one was scrolled to.
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [step]);

  const next = () => setStep((current) => Math.min(current + 1, LAST_STEP) as Step);

  // The Android back button steps back through the flow rather than leaving it.
  useEffect(() => {
    if (step === 0) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setStep((current) => Math.max(current - 1, 0) as Step);
      return true;
    });
    return () => subscription.remove();
  }, [step]);

  const pick = (subject: CatalogSubject) => {
    draft.applyCatalogSubject(subject);
    setStep(1);
  };

  const hasMeetings = draft.meetings.length > 0;
  const slots = faultSlotsPerWeek(draft.meetings, draft.effectiveMode);

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Adicionar Matéria" />
      {/* "padding" on Android too: drawn edge to edge, the window does not
          shrink for the keyboard by itself. */}
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          ref={scroll}
          style={styles.flex}
          bounces
          alwaysBounceVertical
          overScrollMode="always"
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">
          <StepIndicator current={step} labels={[...STEPS]} />

          {/* Keyed by step so each one slides in as its own screen. */}
          <Animated.View key={step} entering={SLIDE_IN} style={styles.body}>
            {step === 0 ? (
              <CatalogSearch
                isAdded={(code) => findSubjectByCode(code) !== undefined}
                onPick={pick}
                onManual={() => setStep(1)}
              />
            ) : null}

            {step === 1 ? (
              <View style={styles.fields}>
                <StepTitle
                  title="Confira os dados"
                  hint="Veio do catálogo? Está tudo preenchido — é só conferir. Pode corrigir o que quiser."
                />
                <Field
                  label="Código"
                  error={draft.codeError}
                  value={draft.code}
                  onChangeText={draft.setCode}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  placeholder="MC358"
                />
                <Field
                  label="Nome"
                  value={draft.name}
                  onChangeText={draft.setName}
                  placeholder="Nome da matéria"
                />
                <Field
                  label="Créditos"
                  value={draft.credits}
                  onChangeText={draft.setCredits}
                  keyboardType="numeric"
                  placeholder="6"
                />
                <Field
                  label="Professor"
                  value={draft.professor}
                  onChangeText={draft.setProfessor}
                  placeholder="—"
                />
                <Field
                  label="Turma"
                  value={draft.turma}
                  onChangeText={draft.setTurma}
                  autoCapitalize="characters"
                  placeholder="—"
                />
                <SemesterField value={draft.term} onChange={draft.setTerm} />
              </View>
            ) : null}

            {step === 2 ? (
              <View style={styles.fields}>
                <StepTitle
                  title="Quando são as aulas?"
                  hint="É com os horários que a matéria aparece na sua agenda. Dá para deixar em branco e preencher depois."
                />
                <MeetingsEditor meetings={draft.meetings} onChange={draft.setMeetings} />
              </View>
            ) : null}

            {step === 3 ? (
              <View style={styles.fields}>
                <StepTitle
                  title="Quantas faltas você pode ter?"
                  hint={
                    draft.split
                      ? 'Esta matéria tem aulas em lugares diferentes no mesmo dia. Escolha abaixo como contar as faltas.'
                      : 'A falta é contada por aula: se você falta num dia em que a matéria tem aula, é 1 falta — mesmo que a aula dure duas horas.'
                  }
                />
                {draft.split ? (
                  <FaultModeQuestion
                    meetings={draft.meetings}
                    value={draft.faultMode}
                    onChange={draft.setFaultMode}
                  />
                ) : null}
                <Field
                  label="Faltas permitidas"
                  hint={
                    hasMeetings
                      ? `${slots} ${slots === 1 ? 'aula' : 'aulas'} por semana × ${SEMESTER_WEEKS} semanas = ${totalMeetings(draft.meetings, draft.effectiveMode)} aulas no semestre. ${formatFaults(draft.maxFaultPercent)}% disso dá ${formatFaults(defaultAllowedFaults(draft.meetings, draft.maxFaultPercent, draft.effectiveMode))} faltas. Mude se a sua matéria tiver outro limite.`
                      : `Sem horários não dá para calcular. Digite o limite da sua matéria, se já souber — o padrão é ${formatFaults(draft.maxFaultPercent)}% das aulas.`
                  }
                  value={draft.allowedValue}
                  onChangeText={draft.setAllowedOverride}
                  keyboardType="numeric"
                />
              </View>
            ) : null}

            {step === 4 ? (
              <View style={styles.fields}>
                <StepTitle
                  title="Tudo certo?"
                  hint="Confira antes de criar. Para mudar algo, volte ao passo certo."
                />
                <InfoCard>
                  <InfoRow label="Código" value={draft.code.trim().toUpperCase()} />
                  <InfoRow label="Nome" value={draft.name.trim()} />
                  <InfoRow label="Créditos" value={draft.credits.trim() || '—'} />
                  <InfoRow label="Professor" value={draft.professor.trim() || '—'} />
                  <InfoRow label="Turma" value={draft.turma.trim().toUpperCase() || '—'} />
                  <InfoRow label="Semestre" value={termLabel(draft.term)} />
                  <InfoRow label="Faltas permitidas" value={draft.allowedValue} />
                  {draft.split ? (
                    <InfoRow
                      label="Contagem"
                      value={draft.faultMode === 'class' ? 'Uma falta por aula' : 'Uma falta por dia'}
                    />
                  ) : null}
                </InfoCard>
                <InfoCard>
                  {hasMeetings ? (
                    draft.meetings.map((m, index) => (
                      <InfoRow
                        key={`${m.weekday}-${m.start}-${index}`}
                        label={WEEKDAY_NAMES[m.weekday]}
                        noWrap
                        value={`${m.start}–${m.end}${m.location ? ` · ${m.location}` : ''}`}
                      />
                    ))
                  ) : (
                    <AppText style={styles.noMeetings}>
                      Sem horários — a matéria não vai aparecer na agenda até você adicioná-los.
                    </AppText>
                  )}
                </InfoCard>
              </View>
            ) : null}
          </Animated.View>
        </ScrollView>

        {/* On the first step it waits disabled: picking a result is what moves on. */}
        <View
          style={[
            styles.footer,
            // The keyboard covers the system bar, so its inset is not needed then.
            { paddingBottom: Spacing.md + (keyboardOpen ? 0 : insets.bottom) },
          ]}>
          {step === 0 ? (
            <AppText style={styles.hint}>Escolha uma matéria na lista para continuar.</AppText>
          ) : null}
          {step === 1 && !draft.isComplete ? (
            <AppText style={styles.hint}>
              {draft.codeError
                ? 'Troque o código para continuar.'
                : 'Preencha o código e o nome para continuar.'}
            </AppText>
          ) : null}
          {step === 3 && draft.needsFaultMode ? (
            <AppText style={styles.hint}>Escolha como contar as faltas para continuar.</AppText>
          ) : null}
          {step < LAST_STEP ? (
            <Button
              label="Continuar"
              onPress={next}
              disabled={
                step === 0 ||
                (step === 1 && !draft.isComplete) ||
                (step === 3 && draft.needsFaultMode)
              }
            />
          ) : (
            <Button label="Criar matéria" onPress={() => onSubmit(draft.toDraft())} />
          )}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return open;
}

function StepTitle({ title, hint }: { title: string; hint: string }) {
  return (
    <View style={styles.stepTitle}>
      <AppText weight="semibold" style={styles.title}>
        {title}
      </AppText>
      <AppText style={styles.subtitle}>{hint}</AppText>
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
  content: {
    paddingTop: 24,
    paddingBottom: 24,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },
  body: {
    width: '100%',
  },
  fields: {
    width: '100%',
    gap: Spacing.md,
  },
  stepTitle: {
    gap: 4,
  },
  title: {
    ...Type.titleMedium,
    color: Palette.text,
  },
  subtitle: {
    ...Type.bodySmall,
    color: Palette.textMuted,
  },
  footer: {
    gap: Spacing.sm,
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Palette.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.divider,
  },
  hint: {
    ...Type.bodySmall,
    textAlign: 'center',
    color: Palette.textMuted,
  },
  noMeetings: {
    ...Type.bodySmall,
    color: Palette.textMuted,
  },
});
