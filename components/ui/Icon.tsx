import React from 'react';
import { TouchableOpacity, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

const NAME_MAP: Record<string, IoniconsName> = {
  arrowUp: 'chevron-up',
  arrowDown: 'chevron-down',
  arrowRight: 'chevron-forward',
  arrowLeft: 'chevron-back',
  arrowExpand: 'expand-outline',
  informationCircle: 'information-circle-outline',
  close: 'close',
};

interface IconProps {
  name: string;
  size?: number;
  color?: string;
}

export function Icon({ name, size = 20, color = '#000' }: IconProps) {
  const ionName = NAME_MAP[name] ?? 'help-circle-outline';
  return <Ionicons name={ionName} size={size} color={color} />;
}

interface IconButtonProps {
  name: string;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}

export function IconButton({ name, size = 20, color, style, onPress }: IconButtonProps) {
  const ionName = (NAME_MAP[name] ?? 'help-circle-outline') as IoniconsName;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[{ alignItems: 'center', justifyContent: 'center' }, style]}
    >
      <Ionicons name={ionName} size={size} color={color ?? '#989EA0'} />
    </TouchableOpacity>
  );
}
