import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

import {
  applyCatalog,
  catalogSemester,
  catalogSize,
  notifyCatalog,
  type CatalogFile,
} from '@/lib/catalog';

/**
 * Where a fresher catalogue comes from: the same files that ship inside the
 * app, read straight from the repository — no server to keep running.
 *
 * The daily check reads the small one (under 150 bytes). The megabyte and a
 * half is only fetched when its fingerprint says the catalogue really changed.
 */
const RAW = 'https://raw.githubusercontent.com/milenafs/sumi/main/assets/data';
export const CATALOG_URL = `${RAW}/subjects-catalog.json`;
export const CATALOG_VERSION_URL = `${RAW}/catalog-version.json`;

type CatalogVersion = {
  semester: string;
  count: number;
  fingerprint: string;
  generatedAt: string;
};

/** A query string beats cache headers: those make browsers preflight. */
const bust = (url: string) => `${url}?t=${Date.now()}`;

const META_KEY = 'sumi:catalog-meta';
const FILE_NAME = 'subjects-catalog.json';

/** How long to wait before looking again. The catalogue changes once a term. */
const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;

type CatalogMeta = {
  semester: string;
  /** When the file itself last changed. */
  updatedAt: string;
  count: number;
  /** Last time we asked the server, changed or not. */
  checkedAt?: string;
  /** Identifies the catalogue we hold, so we skip identical downloads. */
  fingerprint?: string;
};

export type CatalogInfo = {
  semester: string;
  count: number;
  /** Absent while the app is still on the catalogue it shipped with. */
  updatedAt?: string;
};

const cachePath = () =>
  FileSystem.documentDirectory ? `${FileSystem.documentDirectory}${FILE_NAME}` : null;

async function readMeta(): Promise<CatalogMeta | null> {
  try {
    const raw = await AsyncStorage.getItem(META_KEY);
    return raw ? (JSON.parse(raw) as CatalogMeta) : null;
  } catch {
    return null;
  }
}

async function writeMeta(meta: CatalogMeta): Promise<void> {
  await AsyncStorage.setItem(META_KEY, JSON.stringify(meta));
}

/**
 * Loads the catalogue downloaded earlier, if there is one. Called at startup;
 * a missing or broken file just leaves the bundled catalogue in place.
 */
export async function restoreCatalog(): Promise<void> {
  const path = cachePath();
  if (!path) return;
  try {
    const info = await FileSystem.getInfoAsync(path);
    if (!info.exists) return;
    const raw = await FileSystem.readAsStringAsync(path);
    applyCatalog(JSON.parse(raw) as CatalogFile);
  } catch {
    // The app still has the catalogue it shipped with.
  }
}

export async function getCatalogInfo(): Promise<CatalogInfo> {
  const meta = await readMeta();
  return {
    semester: catalogSemester(),
    count: catalogSize(),
    updatedAt: meta?.semester === catalogSemester() ? meta.updatedAt : undefined,
  };
}

export type CatalogUpdate =
  | { status: 'updated'; semester: string; count: number }
  | { status: 'unchanged'; semester: string }
  | { status: 'skipped' };

/**
 * Fetches the catalogue if the server has a new one.
 *
 * Runs on its own at startup, at most once a day, and says nothing when there
 * is nothing to say — the student should never have to think about this. The
 * conditional request means an unchanged catalogue costs a few hundred bytes
 * instead of a megabyte and a half, and any failure leaves the current
 * catalogue untouched.
 */
export async function syncCatalog({ force = false } = {}): Promise<CatalogUpdate> {
  const meta = await readMeta();

  if (!force && meta?.checkedAt) {
    const age = Date.now() - new Date(meta.checkedAt).getTime();
    if (age >= 0 && age < CHECK_INTERVAL_MS) return { status: 'skipped' };
  }

  const versionResponse = await fetch(bust(CATALOG_VERSION_URL));
  if (!versionResponse.ok) throw new Error(`resposta ${versionResponse.status}`);
  const version = (await versionResponse.json()) as CatalogVersion;
  const checkedAt = new Date().toISOString();

  // The fingerprint only means anything if the catalogue it describes is the
  // one actually loaded — the cached file can be gone (or never written, as on
  // web) while the note about it survives.
  const holdingThatCatalogue =
    meta?.semester === catalogSemester() && meta?.count === catalogSize();

  if (holdingThatCatalogue && meta?.fingerprint === version.fingerprint) {
    await writeMeta({ ...meta, checkedAt });
    return { status: 'unchanged', semester: catalogSemester() };
  }

  const response = await fetch(bust(CATALOG_URL));
  if (!response.ok) throw new Error(`resposta ${response.status}`);

  const file = (await response.json()) as CatalogFile;
  const previous = catalogSemester();
  const count = applyCatalog(file);

  const path = cachePath();
  if (path && Platform.OS !== 'web') {
    await FileSystem.writeAsStringAsync(path, JSON.stringify(file));
  }
  await writeMeta({
    semester: file.semester,
    updatedAt: checkedAt,
    count,
    checkedAt,
    fingerprint: version.fingerprint,
  });
  // Again, now that the "updated at" note is on disk for the screens to read.
  notifyCatalog();

  return file.semester === previous && meta
    ? { status: 'unchanged', semester: file.semester }
    : { status: 'updated', semester: file.semester, count };
}

/** Startup path: restore what was downloaded, then quietly look for newer. */
export async function bootCatalog(): Promise<void> {
  await restoreCatalog();
  try {
    await syncCatalog();
  } catch {
    // Offline, or GitHub is down. The app does not care.
  }
}
