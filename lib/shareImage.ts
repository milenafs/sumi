import { File, Paths } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { Platform, Share } from 'react-native';

/** `data:image/png;base64,…` — captures the image type. */
export const DATA_URI = /^data:(image\/[a-z0-9.+-]+);base64,/i;

export const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

export type ShareResult = 'shared' | 'unavailable';

/** A PNG in a data URI. */
export const PNG_PREFIX = 'data:image/png;base64,';

type SvgRef = { toDataURL: (callback: (base64: string) => void, options?: object) => void } | null;

/**
 * Rasterises an `<Svg>` to a PNG data URI. react-native-svg implements
 * `toDataURL` on iOS, Android and web.
 *
 * No size is passed on purpose. The option is not a scale: Android allocates a
 * bitmap of exactly that many *pixels* and draws the canvas into it at its own
 * density, and iOS renders into a rect of that size — so asking for the view's
 * size in dp returns its top-left corner, blown up. Left alone, each platform
 * uses the view's real size and the whole drawing comes back.
 */
export function svgToPng(ref: SvgRef): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!ref) {
      reject(new Error('svg canvas is not mounted'));
      return;
    }
    const timeout = setTimeout(() => reject(new Error('svg export timed out')), 5000);
    ref.toDataURL((base64) => {
      clearTimeout(timeout);
      resolve(`${PNG_PREFIX}${base64}`);
    });
  });
}

/** Writes a data-URI image to the cache folder, named `baseName` plus its extension. */
async function writeToCache(dataUri: string, baseName: string) {
  const mime = DATA_URI.exec(dataUri)?.[1].toLowerCase() ?? 'image/png';
  const file = new File(Paths.cache, `${baseName}.${IMAGE_EXTENSIONS[mime] ?? 'png'}`);
  file.create({ overwrite: true });
  await file.write(dataUri.replace(DATA_URI, ''), { encoding: 'base64' });
  return { uri: file.uri, mime };
}

export type SaveResult = 'saved' | 'denied';

/**
 * Saves an image to the phone's gallery (Fotos / Galeria). Only permission to
 * *add* photos is asked for, never to read the student's library. On the web
 * the browser downloads the file instead.
 */
export async function saveImage(dataUri: string, baseName: string): Promise<SaveResult> {
  if (Platform.OS === 'web') {
    const link = document.createElement('a');
    link.href = dataUri;
    link.download = `${baseName}.png`;
    link.click();
    return 'saved';
  }

  const permission = await MediaLibrary.requestPermissionsAsync(true, ['photo']);
  if (!permission.granted) return 'denied';

  const { uri } = await writeToCache(dataUri, baseName);
  await MediaLibrary.Asset.create(uri);
  return 'saved';
}

/**
 * Writes an image held as a data URI to the cache and hands it to the phone's
 * share sheet — WhatsApp, Instagram, mail, whatever is installed.
 *
 * iOS takes the caption and the image together; Android's share intent only
 * carries the image, so the caption rides along as the sheet's title.
 */
export async function shareImage(
  dataUri: string,
  { baseName, caption }: { baseName: string; caption: string },
): Promise<ShareResult> {
  if (Platform.OS === 'web') return 'unavailable';

  const { uri, mime } = await writeToCache(dataUri, baseName);

  if (Platform.OS === 'ios') {
    await Share.share({ message: caption, url: uri });
    return 'shared';
  }

  if (!(await Sharing.isAvailableAsync())) return 'unavailable';
  await Sharing.shareAsync(uri, {
    mimeType: mime,
    dialogTitle: caption,
    UTI: mime === 'image/png' ? 'public.png' : 'public.image',
  });
  return 'shared';
}
