import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';

import { IMAGE_EXTENSIONS as EXTENSIONS, shareImage, type ShareResult } from '@/lib/shareImage';

/** What a drawn signature looks like: a PNG in a data URI. */
export { PNG_PREFIX as SIGNATURE_PREFIX, svgToPng } from '@/lib/shareImage';

const MAX_UPLOAD_BYTES = 1_500_000;

const SHARE_MESSAGE = 'Minha Assinatura';

export type { ShareResult };

export type UploadResult =
  { status: 'picked'; dataUri: string } | { status: 'cancelled' } | { status: 'too-big' };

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

/** Shares the signature, captioned "Minha Assinatura". */
export function shareSignature(dataUri: string): Promise<ShareResult> {
  return shareImage(dataUri, { baseName: 'minha-assinatura', caption: SHARE_MESSAGE });
}
