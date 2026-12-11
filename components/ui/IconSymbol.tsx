// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type MaterialIconName = ComponentProps<typeof MaterialIcons>['name'];
export type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'chevron.left': 'chevron-left',
  'plus.circle.fill': 'add-circle',
  'person.fill': 'person',
  plus: 'add',
  trash: 'delete-outline',
  xmark: 'close',
  'calendar.badge.plus': 'event',
  pencil: 'edit',
  checkmark: 'check',
  eye: 'visibility',
  'square.and.arrow.up': 'share',
  signature: 'draw',
  'note.text': 'edit-note',
  'exclamationmark.bubble': 'bug-report',
  gearshape: 'settings',
  'photo.badge.plus': 'add-photo-alternate',
  'ellipsis.vertical': 'more-vert',
  clock: 'schedule',
  'hand.draw': 'swipe',
  'arrow.down.circle': 'file-download',
  'tray.and.arrow.up': 'upload',
  'tray.and.arrow.down': 'download',
  'flag.checkered': 'flag',
  sparkles: 'auto-awesome',
  'arrow.uturn.backward': 'undo',
  'questionmark.circle': 'help-outline',
} as const satisfies Record<string, MaterialIconName>;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
