import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform, Share } from 'react-native';

/** What a saved signature looks like: a PNG in a data URI. */
export const SIGNATURE_PREFIX = 'data:image/png;base64,';

const SHARE_MESSAGE = 'Minha Assinatura';
const FILE_NAME = 'minha-assinatura.png';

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
  if (Platform.OS === 'web' || !FileSystem.cacheDirectory) return 'unavailable';

  const uri = `${FileSystem.cacheDirectory}${FILE_NAME}`;
  await FileSystem.writeAsStringAsync(uri, dataUri.replace(SIGNATURE_PREFIX, ''), {
    encoding: FileSystem.EncodingType.Base64,
  });

  if (Platform.OS === 'ios') {
    await Share.share({ message: SHARE_MESSAGE, url: uri });
    return 'shared';
  }

  if (!(await Sharing.isAvailableAsync())) return 'unavailable';
  await Sharing.shareAsync(uri, {
    mimeType: 'image/png',
    dialogTitle: SHARE_MESSAGE,
    UTI: 'public.png',
  });
  return 'shared';
}
