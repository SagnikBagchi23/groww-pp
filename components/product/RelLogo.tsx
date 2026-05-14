import React from 'react';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';

export function RelLogo({ size = 32 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Rect width="32" height="32" rx="7" fill="#0C3399" />
      <SvgText
        x="16"
        y="23"
        textAnchor="middle"
        fill="white"
        fontSize="17"
        fontWeight="bold"
      >
        R
      </SvgText>
    </Svg>
  );
}
