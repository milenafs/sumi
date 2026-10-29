import Constants from 'expo-constants';

/**
 * The app asks this file whether a newer build exists. It lives in the
 * repository, so publishing a version is editing three lines — no server.
 */
export const RELEASE_URL = 'https://raw.githubusercontent.com/milenafs/sumi/main/release.json';

export type Release = {
  version: string;
  notes?: string;
  /** Where to send someone who taps "Atualizar" — the store or the release. */
  url: string;
};

export type UpdateCheck =
  | { status: 'current'; version: string }
  | { status: 'available'; version: string; release: Release };

export function installedVersion(): string {
  return Constants.expoConfig?.version ?? '0.0.0';
}

/** "1.10.0" is newer than "1.9.3": compared number by number, not as text. */
export function isNewer(candidate: string, current: string): boolean {
  const a = candidate.split('.').map((part) => Number(part) || 0);
  const b = current.split('.').map((part) => Number(part) || 0);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const left = a[i] ?? 0;
    const right = b[i] ?? 0;
    if (left !== right) return left > right;
  }
  return false;
}

/** Never throws into the UI: no network simply means "nothing to report". */
export async function checkForUpdate(): Promise<UpdateCheck> {
  const current = installedVersion();
  try {
    const response = await fetch(RELEASE_URL, { headers: { 'cache-control': 'no-cache' } });
    if (!response.ok) return { status: 'current', version: current };

    const release = (await response.json()) as Release;
    if (!release?.version || !release.url) return { status: 'current', version: current };

    return isNewer(release.version, current)
      ? { status: 'available', version: current, release }
      : { status: 'current', version: current };
  } catch {
    return { status: 'current', version: current };
  }
}
