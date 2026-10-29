import AsyncStorage from '@react-native-async-storage/async-storage';

import { DEFAULT_MAX_FAULT_PERCENT } from './faults';
import type { AppData } from './types';

const STORAGE_KEY = 'sumi:v1';

export const emptyData: AppData = {
  subjects: [],
  absences: [],
  profile: { ra: '', name: '', course: '', entryYear: '' },
  settings: {
    remindBefore: false,
    askAfter: false,
    maxFaultPercent: DEFAULT_MAX_FAULT_PERCENT,
    swipeHintSeen: false,
  },
};

export async function loadData(): Promise<AppData> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyData;
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      subjects: parsed.subjects ?? [],
      absences: parsed.absences ?? [],
      profile: { ...emptyData.profile, ...parsed.profile },
      // Blobs written before notifications existed have no settings.
      settings: { ...emptyData.settings, ...parsed.settings },
    };
  } catch {
    // A corrupt blob shouldn't brick the app — start clean instead.
    return emptyData;
  }
}

export async function saveData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
