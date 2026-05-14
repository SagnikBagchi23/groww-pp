import React from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '@/constants/theme';
import { textStyles, spacing, radius } from '@/constants/tokens';

interface ButtonProps {
  onPress?: () => void;
  children: string;
  disabled?: boolean;
}

export function Button({ onPress, children, disabled = false }: ButtonProps) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
      style={[styles.btn, { backgroundColor: disabled ? colors.contentDisabled : colors.contentAccent }]}
    >
      <Text style={styles.label}>{children}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 52,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
  },
  label: {
    ...textStyles.bodyLargeHeavy,
    color: '#FFFFFF',
  },
});
