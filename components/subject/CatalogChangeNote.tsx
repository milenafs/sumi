import { useSyncExternalStore } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { TextButton } from '@/components/ui/TextButton';
import { Palette, Radius, withAlpha } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { catalogRevision, subscribeCatalog } from '@/lib/catalog';
import { catalogUpdateFor, catalogUpdatePatch } from '@/lib/catalogChanges';
import { formatFaults } from '@/lib/faults';
import type { Subject } from '@/lib/types';
import { useSubjects } from '@/store/subjects';

/**
 * Shown on a subject when DAC changed its turma after the student added it:
 * a new room, time or professor. Nothing changes until they say so, and
 * "Ignorar" keeps it quiet until the catalogue changes again.
 */
export function CatalogChangeNote({ subject }: { subject: Subject }) {
  const theme = useTheme();
  const { settings, updateSubject } = useSubjects();
  // Redraw when a download swaps the catalogue in.
  useSyncExternalStore(subscribeCatalog, catalogRevision);

  const offer = catalogUpdateFor(subject);
  if (!offer) return null;

  const patch = catalogUpdatePatch(subject, offer, settings.maxFaultPercent);
  const changes = [...offer.changes];
  if (patch.allowedFaults !== undefined && patch.allowedFaults !== subject.allowedFaults) {
    changes.push({
      label: 'Faltas permitidas',
      from: formatFaults(subject.allowedFaults),
      to: formatFaults(patch.allowedFaults),
    });
  }

  return (
    <View style={[styles.note, { backgroundColor: withAlpha(theme.brand, 0.12) }]}>
      <View style={styles.header}>
        <IconSymbol name="arrow.down.circle" size={18} color={theme.brandDeep} />
        <AppText weight="semibold" style={[styles.title, { color: theme.brandDeep }]}>
          O catálogo mudou esta turma
        </AppText>
      </View>

      {changes.map((change) => (
        <View key={change.label} style={styles.change}>
          <AppText weight="medium" style={styles.label}>
            {change.label}
          </AppText>
          <AppText style={styles.from}>{change.from}</AppText>
          <AppText style={styles.to}>{change.to}</AppText>
        </View>
      ))}

      <View style={styles.actions}>
        <TextButton
          label="Ignorar"
          tone="muted"
          compact
          onPress={() =>
            updateSubject(subject.id, { catalog: { ...subject.catalog!, seen: offer.fingerprint } })
          }
        />
        <Button label="Atualizar" onPress={() => updateSubject(subject.id, patch)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    gap: 10,
    padding: 14,
    borderRadius: Radius.cardLg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 13,
  },
  change: {
    gap: 1,
  },
  label: {
    fontSize: 11,
    color: Palette.textMuted,
  },
  from: {
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textMuted,
    textDecorationLine: 'line-through',
  },
  to: {
    fontSize: 12,
    lineHeight: 17,
    color: Palette.text,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 12,
    marginTop: 2,
  },
});
