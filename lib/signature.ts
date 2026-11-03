import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform, Share } from 'react-native';

/** What a drawn signature looks like: a PNG in a data URI. */
export const SIGNATURE_PREFIX = 'data:image/png;base64,';

/** An uploaded image is kept as is, so it is stored as a data URI of its own type. */
const DATA_URI = /^data:(image\/[a-z0-9.+-]+);base64,/i;
const MAX_UPLOAD_BYTES = 1_500_000;

const EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

const SHARE_MESSAGE = 'Minha Assinatura';

type SvgRef = { toDataURL: (callback: (base64: string) => void, options?: object) => void } | null;

/**
 * Rasterises the drawing to a PNG. react-native-svg implements `toDataURL` on
 * iOS, Android and web, so the stored format is the same everywhere.
 *
 * No size is passed on purpose. The option is not a scale: Android allocates a
 * bitmap of exactly that many *pixels* and draws the canvas into it at its own
 * density, and iOS renders into a rect of that size — so asking for the pad's
 * size in dp returns the top-left corner of the drawing, blown up. Left alone,
 * each platform uses the view's real size and the whole signature comes back.
 */
export function svgToPng(ref: SvgRef): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!ref) {
      reject(new Error('signature canvas is not mounted'));
      return;
    }
    const timeout = setTimeout(() => reject(new Error('signature export timed out')), 5000);
    ref.toDataURL((base64) => {
      clearTimeout(timeout);
      resolve(`${SIGNATURE_PREFIX}${base64}`);
    });
  });
}

export type UploadResult =
  | { status: 'picked'; dataUri: string }
  | { status: 'cancelled' }
  | { status: 'too-big' };

function readAsDataUri(uri: string): Promise<string> {
  return fetch(uri)
    .then((response) => response.blob())
    .then(
      (blob) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(blob);
        }),
    );
}

/** Lets the student pick a picture of their signature instead of drawing it. */
export async function pickSignatureImage(): Promise<UploadResult> {
  const picked = await DocumentPicker.getDocumentAsync({
    type: ['image/png', 'image/jpeg', 'image/webp'],
    copyToCacheDirectory: true,
  });
  const asset = picked.assets?.[0];
  if (picked.canceled || !asset) return { status: 'cancelled' };

  if (asset.size !== undefined && asset.size > MAX_UPLOAD_BYTES) return { status: 'too-big' };

  const mime = asset.mimeType && asset.mimeType in EXTENSIONS ? asset.mimeType : 'image/png';
  const dataUri =
    Platform.OS === 'web'
      ? await readAsDataUri(asset.uri)
      : `data:${mime};base64,${await new File(asset.uri).base64()}`;
  return { status: 'picked', dataUri };
}

export type ShareResult = 'shared' | 'unavailable';

/**
 * Hands the signature to the phone's share sheet — WhatsApp, Instagram, mail,
 * whatever is installed — captioned "Minha Assinatura".
 *
 * iOS takes the caption and the image together; Android's share intent only
 * carries the image, so the caption rides along as the sheet's title and the
 * app the student picks is where they type it.
 */
export async function shareSignature(dataUri: string): Promise<ShareResult> {
  if (Platform.OS === 'web') return 'unavailable';

  const mime = DATA_URI.exec(dataUri)?.[1].toLowerCase() ?? 'image/png';
  const file = new File(Paths.cache, `minha-assinatura.${EXTENSIONS[mime] ?? 'png'}`);
  file.create({ overwrite: true });
  await file.write(dataUri.replace(DATA_URI, ''), { encoding: 'base64' });
  const uri = file.uri;

  if (Platform.OS === 'ios') {
    await Share.share({ message: SHARE_MESSAGE, url: uri });
    return 'shared';
  }

  if (!(await Sharing.isAvailableAsync())) return 'unavailable';
  await Sharing.shareAsync(uri, {
    mimeType: mime,
    dialogTitle: SHARE_MESSAGE,
    UTI: mime === 'image/png' ? 'public.png' : 'public.image',
  });
  return 'shared';
}
