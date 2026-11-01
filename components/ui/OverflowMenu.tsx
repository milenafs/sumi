import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { IconSymbol, type IconSymbolName } from '@/components/ui/IconSymbol';
import { Palette, Type } from '@/constants/theme';

export type OverflowMenuItem = {
  label: string;
  icon: IconSymbolName;
  onPress: () => void;
};

/**
 * The three-dot button of a screen header and the small menu it opens,
 * anchored under the button like Android's overflow menu.
 */
export function OverflowMenu({ items }: { items: OverflowMenuItem[] }) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Mais opções"
        hitSlop={8}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <IconSymbol name="ellipsis.vertical" size={24} color={Palette.onBrand} />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.scrim} onPress={() => setOpen(false)}>
          <View style={[styles.menu, { top: insets.top + 8 }]}>
            {items.map((item) => (
              <Pressable
                key={item.label}
                accessibilityRole="menuitem"
                onPress={() => {
                  setOpen(false);
                  item.onPress();
                }}
                style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
                <IconSymbol name={item.icon} size={20} color={Palette.textMuted} />
                <AppText style={styles.label}>{item.label}</AppText>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  pressed: {
    opacity: 0.6,
  },
  scrim: {
    flex: 1,
  },
  menu: {
    position: 'absolute',
    right: 12,
    minWidth: 200,
    paddingVertical: 8,
    borderRadius: 4,
    backgroundColor: Palette.surface,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 48,
    paddingHorizontal: 16,
  },
  label: {
    ...Type.bodyLarge,
    color: Palette.text,
  },
});
