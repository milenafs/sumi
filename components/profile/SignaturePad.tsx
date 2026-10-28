import { useMemo, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';
import { TextButton } from '@/components/ui/TextButton';
import { Palette } from '@/constants/theme';
import { svgToPng } from '@/lib/signature';

export type SignaturePadProps = {
  visible: boolean;
  onCancel: () => void;
  /** Receives the signature as a `data:image/png;base64,…` string. */
  onSave: (dataUri: string) => void;
};

const STROKE_COLOR = '#1e1e1e';
const STROKE_WIDTH = 3;

/**
 * A sheet of paper to sign on. Uses PanResponder rather than
 * react-native-gesture-handler because the pad lives inside a Modal, which
 * sits outside the app's GestureHandlerRootView.
 */
export function SignaturePad({ visible, onCancel, onSave }: SignaturePadProps) {
  const [strokes, setStrokes] = useState<string[]>([]);
  const [current, setCurrent] = useState('');
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [saving, setSaving] = useState(false);
  // The responder callbacks are created once, so the live stroke is a ref.
  const drawing = useRef('');
  const canvas = useRef<React.ElementRef<typeof Svg>>(null);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (event) => {
          const { locationX, locationY } = event.nativeEvent;
          drawing.current = `M${locationX.toFixed(1)} ${locationY.toFixed(1)}`;
          setCurrent(drawing.current);
        },
        onPanResponderMove: (event) => {
          const { locationX, locationY } = event.nativeEvent;
          drawing.current += ` L${locationX.toFixed(1)} ${locationY.toFixed(1)}`;
          setCurrent(drawing.current);
        },
        onPanResponderRelease: () => {
          const finished = drawing.current;
          drawing.current = '';
          setCurrent('');
          // A tap with no movement would draw nothing — keep it as a dot.
          setStrokes((previous) => [...previous, finished.includes('L') ? finished : `${finished} L${finished.slice(1)}`]);
        },
      }),
    [],
  );

  const reset = () => {
    drawing.current = '';
    setStrokes([]);
    setCurrent('');
  };

  const close = () => {
    reset();
    onCancel();
  };

  const save = async () => {
    if (strokes.length === 0 || saving) return;
    setSaving(true);
    try {
      const dataUri = await svgToPng(canvas.current, size.width, size.height);
      reset();
      onSave(dataUri);
    } finally {
      setSaving(false);
    }
  };

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  };

  const paths = current ? [...strokes, current] : strokes;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <View style={styles.scrim}>
        <View style={styles.card}>
          <AppText weight="bold" style={styles.title}>
            Assinatura
          </AppText>
          <AppText style={styles.hint}>Assine no espaço abaixo com o dedo.</AppText>

          <View style={styles.canvas} onLayout={onLayout} {...panResponder.panHandlers}>
            <Svg ref={canvas} width="100%" height="100%">
              {/* Exported PNGs are transparent without this, which reads as
                  black ink on black in some chat apps. */}
              <Rect x={0} y={0} width="100%" height="100%" fill={Palette.surface} />
              {paths.map((d, index) => (
                <Path
                  key={index}
                  d={d}
                  stroke={STROKE_COLOR}
                  strokeWidth={STROKE_WIDTH}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ))}
            </Svg>
            <View pointerEvents="none" style={styles.baseline} />
          </View>

          <View style={styles.actions}>
            <TextButton label="Limpar" tone="muted" onPress={reset} />
            <TextButton label="Cancelar" tone="muted" onPress={close} />
            <Pressable
              accessibilityRole="button"
              disabled={strokes.length === 0 || saving}
              onPress={save}
              style={({ pressed }) => [
                styles.save,
                (pressed || strokes.length === 0 || saving) && styles.saveDimmed,
              ]}>
              <AppText weight="semibold" style={styles.saveLabel}>
                Salvar
              </AppText>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: 'rgba(30,30,30,0.6)',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    gap: 8,
    padding: 20,
    borderRadius: 16,
    backgroundColor: Palette.surface,
  },
  title: {
    fontSize: 16,
    textAlign: 'center',
    color: Palette.text,
  },
  hint: {
    fontSize: 12,
    textAlign: 'center',
    color: Palette.textMuted,
  },
  canvas: {
    width: '100%',
    height: 200,
    marginTop: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.divider,
    backgroundColor: Palette.surface,
    overflow: 'hidden',
  },
  baseline: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 44,
    height: StyleSheet.hairlineWidth,
    backgroundColor: Palette.divider,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 4,
  },
  save: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    paddingHorizontal: 22,
    borderRadius: 10,
    backgroundColor: Palette.brandDeep,
  },
  saveDimmed: {
    opacity: 0.5,
  },
  saveLabel: {
    fontSize: 14,
    color: Palette.onBrand,
  },
});
