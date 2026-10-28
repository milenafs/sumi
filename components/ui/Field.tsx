import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { CardShadow, Fonts, InputReset, Palette, Radius } from '@/constants/theme';

export type FieldProps = TextInputProps & {
  label: string;
  /** Small grey hint under the field, e.g. "Ex: MC000". */
  hint?: string;
};

export function Field({ label, hint, style, ...rest }: FieldProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.box}>
        <AppText style={styles.label}>{label}</AppText>
        <TextInput
          placeholderTextColor={Palette.textMuted}
          // Android would otherwise draw the theme's accent underline on focus.
          underlineColorAndroid="transparent"
          {...rest}
          style={[styles.input, InputReset, style]}
        />
      </View>
      {hint ? <AppText style={styles.hint}>{hint}</AppText> : null}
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
    ...CardShadow,
  },
  label: {
    fontSize: 10,
    color: Palette.textMuted,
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
});
