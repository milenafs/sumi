import { Image } from 'expo-image';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { SignaturePad } from '@/components/profile/SignaturePad';
import { AppText } from '@/components/ui/AppText';
import { TextButton } from '@/components/ui/TextButton';
import { CardShadow, Palette } from '@/constants/theme';
import { pickSignatureImage, shareSignature } from '@/lib/signature';

export type SignatureFieldProps = {
  /** The saved signature as a data URI, or undefined when there is none. */
  value?: string;
  onChange: (dataUri: string) => void;
};

export function SignatureField({ value, onChange }: SignatureFieldProps) {
  const [drawing, setDrawing] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const upload = async () => {
    try {
      const result = await pickSignatureImage();
      if (result.status === 'too-big') {
        setNotice('A imagem é grande demais. Use uma de até 1,5 MB.');
      } else if (result.status === 'picked') {
        setNotice(null);
        onChange(result.dataUri);
      }
    } catch {
      setNotice('Não foi possível ler a imagem.');
    }
  };

  const share = async () => {
    if (!value) return;
    try {
      const result = await shareSignature(value);
      setNotice(result === 'shared' ? null : 'Compartilhar só funciona no aplicativo do celular.');
    } catch {
      setNotice('Não foi possível compartilhar a assinatura.');
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <AppText style={styles.label}>
          Salve sua assinatura única para compartilhar com os amigos depois.
        </AppText>
      </View>

      {value ? (
        <Pressable
          accessibilityRole="imagebutton"
          accessibilityLabel="Ver assinatura"
          onPress={() => setViewing(true)}
          style={({ pressed }) => [styles.preview, pressed && styles.pressed]}>
          <Image source={{ uri: value }} style={styles.previewImage} contentFit="contain" />
        </Pressable>
      ) : null}

      <View style={styles.actions}>
        <TextButton hideLabel label="Desenhar" icon="pencil" onPress={() => setDrawing(true)} />
        <TextButton hideLabel label="Enviar imagem" icon="photo.badge.plus" onPress={upload} />
        {value ? (
          <>
            <TextButton hideLabel label="Ver" icon="eye" onPress={() => setViewing(true)} />
            <TextButton hideLabel label="Compartilhar" icon="square.and.arrow.up" onPress={share} />
          </>
        ) : null}
      </View>

      {notice ? <AppText style={styles.notice}>{notice}</AppText> : null}

      <SignaturePad
        visible={drawing}
        onCancel={() => setDrawing(false)}
        onSave={(dataUri) => {
          setDrawing(false);
          setNotice(null);
          onChange(dataUri);
        }}
      />

      <Modal
        visible={viewing}
        transparent
        animationType="fade"
        onRequestClose={() => setViewing(false)}>
        <Pressable style={styles.scrim} onPress={() => setViewing(false)}>
          <View style={styles.sheet}>
            <Image source={{ uri: value }} style={styles.sheetImage} contentFit="contain" />
          </View>
          <AppText style={styles.close}>Toque para fechar</AppText>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  label: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: Palette.textMuted,
  },
  preview: {
    width: '100%',
    height: 92,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.divider,
    backgroundColor: Palette.surface,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.7,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  notice: {
    fontSize: 11,
    lineHeight: 15,
    color: Palette.accent,
  },
  scrim: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(30,30,30,0.8)',
  },
  sheet: {
    width: '100%',
    maxWidth: 420,
    aspectRatio: 16 / 9,
    padding: 12,
    borderRadius: 16,
    backgroundColor: Palette.surface,
    ...CardShadow,
  },
  sheetImage: {
    width: '100%',
    height: '100%',
  },
  close: {
    fontSize: 12,
    color: Palette.onBrandMuted,
  },
});
