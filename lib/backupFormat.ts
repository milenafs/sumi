import { emptyData } from '@/lib/storage';
import type { AppData } from '@/lib/types';

const FORMAT = 'sumi-backup';
const FORMAT_VERSION = 1;

export type BackupFile = {
  format: typeof FORMAT;
  version: number;
  exportedAt: string;
  data: AppData;
};

export function buildBackup(data: AppData): string {
  const backup: BackupFile = {
    format: FORMAT,
    version: FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
  return JSON.stringify(backup, null, 2);
}

export function backupFileName(today = new Date()): string {
  return `sumi-${today.toISOString().slice(0, 10)}.json`;
}

/**
 * Anything unexpected is rejected: importing replaces everything the student
 * has, so a file that is merely *shaped* like JSON must not get through.
 */
export function parseBackup(raw: string): AppData {
  let parsed: Partial<BackupFile>;
  try {
    parsed = JSON.parse(raw) as Partial<BackupFile>;
  } catch {
    throw new Error('Esse arquivo não é um backup do Sumi.');
  }

  const data = parsed?.data;
  if (parsed?.format !== FORMAT || !data) throw new Error('Esse arquivo não é um backup do Sumi.');
  if (!Array.isArray(data.subjects) || !Array.isArray(data.absences)) {
    throw new Error('O backup está incompleto.');
  }

  return {
    subjects: data.subjects,
    absences: data.absences,
    profile: { ...emptyData.profile, ...data.profile },
    settings: { ...emptyData.settings, ...data.settings },
  };
}
