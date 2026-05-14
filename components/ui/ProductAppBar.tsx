import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/constants/theme';
import { textStyles, spacing } from '@/constants/tokens';

interface ProductAppBarProps {
  scrolled: SharedValue<number>;
  name: string;
  price: string;
  change: string;
  changePositive: boolean;
  onLeadingPress: () => void;
}

export function ProductAppBar({
  scrolled,
  name,
  price,
  change,
  changePositive,
  onLeadingPress,
}: ProductAppBarProps) {
  const { colors } = useTheme();

  const collapsedStyle = useAnimatedStyle(() => ({ opacity: scrolled.value }));
  const borderStyle = useAnimatedStyle(() => ({ opacity: scrolled.value }));

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundPrimary }]}>
      <Animated.View
        style={[StyleSheet.absoluteFill, styles.border, { borderBottomColor: colors.borderPrimary }, borderStyle]}
        pointerEvents="none"
      />

      <TouchableOpacity onPress={onLeadingPress} style={styles.iconBtn} activeOpacity={0.7}>
        <Feather name="arrow-left" size={22} color={colors.contentPrimary} />
      </TouchableOpacity>

      <Animated.View style={[styles.middle, collapsedStyle]}>
        <Text style={[textStyles.bodySmall, { color: colors.contentPrimary }]} numberOfLines={1}>
          {name}
        </Text>
        <View style={styles.priceRow}>
          <Text style={[textStyles.headingSmall, { color: colors.contentPrimary }]}>{price}</Text>
          <Text style={[textStyles.bodySmallHeavy, { color: changePositive ? colors.contentPositive : colors.contentNegative }]}>
            {change}
          </Text>
        </View>
      </Animated.View>

      <TouchableOpacity style={styles.iconBtn} activeOpacity={0.7}>
        <Feather name="more-vertical" size={22} color={colors.contentPrimary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  border: {
    top: undefined,
    bottom: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middle: {
    flex: 1,
    alignItems: 'center',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
});
