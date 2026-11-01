import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { CardShadow, Fonts, InputReset, Palette, Radius } from '@/constants/theme';

export type FieldProps = TextInputProps & {
  label: string;
  /** Small grey hint under the field, e.g. "Ex: MC000". */
  hint?: string;
  /** Why the value can't be used. Replaces the hint, in red, and outlines the field. */
  error?: string;
};

export function Field({ label, hint, error, style, ...rest }: FieldProps) {
  return (
    <View style={styles.wrapper}>
      <View style={[styles.box, error ? styles.boxError : null]}>
        <AppText style={[styles.label, error ? styles.labelError : null]}>{label}</AppText>
        <TextInput
          placeholderTextColor={Palette.textMuted}
          // Android would otherwise draw the theme's accent underline on focus.
          underlineColorAndroid="transparent"
          accessibilityLabel={label}
          accessibilityHint={error}
          {...rest}
          style={[styles.input, InputReset, style]}
        />
      </View>
      {error ? (
        <AppText accessibilityLiveRegion="polite" style={[styles.hint, styles.error]}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText style={styles.hint}>{hint}</AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: 2,
  },
  box: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.chip,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'transparent',
    ...CardShadow,
  },
  boxError: {
    borderColor: Palette.danger,
  },
  label: {
    fontSize: 10,
    color: Palette.textMuted,
  },
  labelError: {
    color: Palette.danger,
  },
  input: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Palette.text,
    paddingVertical: 4,
  },
  hint: {
    fontSize: 10,
    color: Palette.textMuted,
    paddingLeft: 4,
  },
  error: {
    color: Palette.danger,
  },
});
