import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';
import { Palette } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/**
 * The Sumi ghost, drawn in the same 1000-unit box as assets/icons/ghost.svg
 * (see scripts/generate-icons.py) but as a blue body with a white face, so it
 * reads on the page background — and with the face split out of the body so
 * the eyes can move.
 */
export const GHOST_BODY =
  'M170 440 A330 330 0 0 1 830 440 L830 760 A110 110 0 0 1 610 760 ' +
  'A110 110 0 0 1 390 760 A110 110 0 0 1 170 760 Z';

export const EYE_W = 92;
export const EYE_H = 140;
export const EYE_Y = 400;
export const EYE_LEFT = 378;
export const EYE_RIGHT = 622;

const AnimatedRect = Animated.createAnimatedComponent(Rect);

export type GhostMood =
  /** Eyes wander and blink, head tilts, a question mark floats up. */
  | 'curious'
  /** Eyes shut, slow breathing, a trail of Zs. */
  | 'sleeping';

export type AnimatedGhostProps = {
  mood: GhostMood;
  /** Width in px; the height follows. */
  size?: number;
};

const FLOAT = 10;

export function AnimatedGhost({ mood, size = 72 }: AnimatedGhostProps) {
  const theme = useTheme();
  // Everything that is not the SVG scales with the ghost: 150 was the size the
  // letters were first drawn for.
  const scale = size / 150;
  const float = useSharedValue(0);
  const blink = useSharedValue(1);
  const look = useSharedValue(0);
  const tilt = useSharedValue(0);
  const breath = useSharedValue(0);

  useEffect(() => {
    const sine = Easing.inOut(Easing.sin);

    float.value = withRepeat(
      withSequence(
        withTiming(-FLOAT, {
          duration: mood === 'sleeping' ? 2200 : 1500,
          easing: sine,
        }),
        withTiming(0, {
          duration: mood === 'sleeping' ? 2200 : 1500,
          easing: sine,
        }),
      ),
      -1,
    );

    if (mood === 'curious') {
      // A quick blink every few seconds.
      blink.value = withRepeat(
        withSequence(
          withDelay(2600, withTiming(0.08, { duration: 90 })),
          withTiming(1, { duration: 130 }),
        ),
        -1,
      );
      // Looks left, then right, then back to the middle.
      look.value = withRepeat(
        withSequence(
          withDelay(900, withTiming(-26, { duration: 380, easing: sine })),
          withDelay(1100, withTiming(26, { duration: 520, easing: sine })),
          withDelay(1100, withTiming(0, { duration: 380, easing: sine })),
        ),
        -1,
      );
      tilt.value = withRepeat(
        withSequence(
          withTiming(-4, { duration: 1700, easing: sine }),
          withTiming(4, { duration: 1700, easing: sine }),
        ),
        -1,
      );
    } else {
      breath.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 2200, easing: sine }),
          withTiming(0, { duration: 2200, easing: sine }),
        ),
        -1,
      );
    }
  }, [mood, float, blink, look, tilt, breath]);

  const body = useAnimatedStyle(() => ({
    transform: [
      { translateY: float.value },
      { rotate: `${tilt.value}deg` },
      { scale: 1 + breath.value * 0.035 },
    ],
  }));

  // The shadow shrinks as the ghost rises, which is what sells the float.
  const shadow = useAnimatedStyle(() => ({
    opacity: interpolate(float.value, [-FLOAT, 0], [0.5, 1]),
    transform: [{ scaleX: interpolate(float.value, [-FLOAT, 0], [0.78, 1]) }],
  }));

  const leftEye = useAnimatedProps(() => {
    const h = EYE_H * blink.value;
    return {
      x: EYE_LEFT - EYE_W / 2 + look.value,
      y: EYE_Y - h / 2,
      height: h,
    };
  });
  const rightEye = useAnimatedProps(() => {
    const h = EYE_H * blink.value;
    return {
      x: EYE_RIGHT - EYE_W / 2 + look.value,
      y: EYE_Y - h / 2,
      height: h,
    };
  });

  const width = size;
  const height = size * (820 / 760);

  return (
    <View style={[styles.stage, { width: width * 1.5, height: height + 28 }]}>
      <Animated.View style={[styles.shadow, { width: width * 0.62 }, shadow]} />

      <Animated.View style={body}>
        <Svg width={width} height={height} viewBox="120 80 760 820">
          <Path d={GHOST_BODY} fill={theme.brand} />

          {mood === 'curious' ? (
            <>
              <AnimatedRect
                width={EYE_W}
                rx={EYE_W / 2}
                fill={Palette.onBrand}
                animatedProps={leftEye}
              />
              <AnimatedRect
                width={EYE_W}
                rx={EYE_W / 2}
                fill={Palette.onBrand}
                animatedProps={rightEye}
              />
              <Circle cx={500} cy={590} r={42} fill={Palette.onBrand} />
            </>
          ) : (
            <>
              {/* Closed eyes: two little arcs. */}
              <Path
                d={`M${EYE_LEFT - 44} ${EYE_Y + 6} Q${EYE_LEFT} ${EYE_Y + 52} ${EYE_LEFT + 44} ${EYE_Y + 6}`}
                stroke={Palette.onBrand}
                strokeWidth={22}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d={`M${EYE_RIGHT - 44} ${EYE_Y + 6} Q${EYE_RIGHT} ${EYE_Y + 52} ${EYE_RIGHT + 44} ${EYE_Y + 6}`}
                stroke={Palette.onBrand}
                strokeWidth={22}
                strokeLinecap="round"
                fill="none"
              />
              <Circle cx={500} cy={600} r={26} fill={Palette.onBrand} />
            </>
          )}
        </Svg>
      </Animated.View>

      {mood === 'sleeping' ? (
        <>
          <FloatingLetter
            letter="z"
            delay={0}
            size={22 * scale}
            scale={scale}
          />
          <FloatingLetter
            letter="Z"
            delay={1200}
            size={28 * scale}
            scale={scale}
          />
          <FloatingLetter
            letter="Z"
            delay={2400}
            size={34 * scale}
            scale={scale}
          />
        </>
      ) : (
        <FloatingLetter
          letter="?"
          delay={400}
          size={34 * scale}
          scale={scale}
          wobble
        />
      )}
    </View>
  );
}

/** A letter that drifts up from the ghost's head, fading in and out. */
function FloatingLetter({
  letter,
  delay,
  size,
  scale,
  wobble = false,
}: {
  letter: string;
  delay: number;
  size: number;
  scale: number;
  wobble?: boolean;
}) {
  const theme = useTheme();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, { duration: 3600, easing: Easing.linear }),
        -1,
        false,
      ),
    );
  }, [delay, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.2, 0.75, 1], [0, 1, 1, 0]),
    transform: [
      { translateY: interpolate(progress.value, [0, 1], [0, -92 * scale]) },
      {
        translateX: interpolate(
          progress.value,
          [0, 1],
          [0, (wobble ? 6 : 34) * scale],
        ),
      },
      {
        rotate: wobble
          ? `${interpolate(progress.value, [0, 0.5, 1], [-12, 12, -12])}deg`
          : '0deg',
      },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.letter, { top: 18 * scale, right: 18 * scale }, style]}>
      <AppText
        weight="bold"
        style={{
          fontSize: size,
          color: theme.brand,
          lineHeight: size * 1.1,
        }}>
        {letter}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  shadow: {
    position: 'absolute',
    bottom: 0,
    height: 14,
    borderRadius: 999,
    backgroundColor: 'rgba(30,30,30,0.14)',
  },
  letter: {
    position: 'absolute',
  },
});
