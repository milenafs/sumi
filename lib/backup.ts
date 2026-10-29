import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { backupFileName, buildBackup, parseBackup } from '@/lib/backupFormat';
import type { AppData } from '@/lib/types';

/** Writes the whole app state to a file and opens the share sheet. */
export async function exportBackup(data: AppData): Promise<'shared' | 'unavailable'> {
  if (Platform.OS === 'web') return 'unavailable';

  const file = new File(Paths.cache, backupFileName());
  file.create({ overwrite: true });
  await file.write(buildBackup(data));

  if (!(await Sharing.isAvailableAsync())) return 'unavailable';
  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/json',
    dialogTitle: 'Backup do Sumi',
    UTI: 'public.json',
  });
  return 'shared';
}

export type ImportResult = { status: 'imported'; data: AppData } | { status: 'cancelled' };

/** Asks for a file and reads it. The caller decides whether to apply it. */
export async function pickBackup(): Promise<ImportResult> {
  const picked = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain'],
    copyToCacheDirectory: true,
  });
  if (picked.canceled || !picked.assets?.[0]) return { status: 'cancelled' };

  const raw = await new File(picked.assets[0].uri).text();
  return { status: 'imported', data: parseBackup(raw) };
}
