import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { backupFileName, buildBackup, parseBackup } from '@/lib/backupFormat';
import type { AppData } from '@/lib/types';

/** Writes the whole app state to a file and opens the share sheet. */
export async function exportBackup(data: AppData): Promise<'shared' | 'unavailable'> {
  if (!FileSystem.cacheDirectory) return 'unavailable';

  const uri = `${FileSystem.cacheDirectory}${backupFileName()}`;
  await FileSystem.writeAsStringAsync(uri, buildBackup(data));

  if (!(await Sharing.isAvailableAsync())) return 'unavailable';
  await Sharing.shareAsync(uri, {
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

  const raw = await FileSystem.readAsStringAsync(picked.assets[0].uri);
  return { status: 'imported', data: parseBackup(raw) };
}
