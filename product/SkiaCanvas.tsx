import React, { useEffect } from 'react';
import {
  Canvas,
  Path,
  Group,
  Skia,
  BlurMask,
  LinearGradient,
  vec,
  Circle,
  type SkPath,
} from '@shopify/react-native-skia';
import {
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
  type SharedValue,
} from 'react-native-reanimated';
import { CHART_VIEWBOX_W, CHART_VIEWBOX_H, MORPH_N, type ChartPoint } from '@/utils/chart';

interface SkiaCanvasProps {
  currentPoints: SharedValue<ChartPoint[]>;
  scale: number;
  scaledHeight: number;
  positive: boolean;
  colors: { contentPositive: string; contentNegative: string };
  scrubActive: SharedValue<number>;
  scrubIdx: SharedValue<number>;
}

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function SkiaCanvas({
  currentPoints,
  scale,
  scaledHeight,
  positive,
  colors,
  scrubActive,
  scrubIdx,
}: SkiaCanvasProps) {
  const lineColor = positive ? colors.contentPositive : colors.contentNegative;
  const areaTop = hexToRgba(lineColor, 0.14);
  const areaBot = hexToRgba(lineColor, 0);

  // Pulse animation for live tick dot
  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }),
      -1,
      false,
    );
  }, [pulse]);

  // ── Paths (all in viewBox coordinate space; Group scale transforms to screen px)

  const linePath = useDerivedValue<SkPath>(() => {
    const pts = currentPoints.value;
    const p = Skia.Path.Make();
    if (pts.length > 0) {
      p.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) p.lineTo(pts[i].x, pts[i].y);
    }
    return p;
  });

  const areaPath = useDerivedValue<SkPath>(() => {
    const pts = currentPoints.value;
    if (pts.length === 0) return Skia.Path.Make();
    const p = Skia.Path.Make();
    p.moveTo(pts[0].x, CHART_VIEWBOX_H);
    p.lineTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) p.lineTo(pts[i].x, pts[i].y);
    const last = pts[pts.length - 1];
    p.lineTo(last.x, CHART_VIEWBOX_H);
    p.close();
    return p;
  });

  // Scrub vertical line path — empty when not scrubbing (Group opacity also hides it)
  const scrubLinePath = useDerivedValue<SkPath>(() => {
    const pts = currentPoints.value;
    if (pts.length === 0) return Skia.Path.Make();
    const idx = Math.min(Math.max(0, Math.round(scrubIdx.value)), pts.length - 1);
    const pt = pts[idx];
    const p = Skia.Path.Make();
    p.moveTo(pt.x, 0);
    p.lineTo(pt.x, CHART_VIEWBOX_H);
    return p;
  });

  // ── Scrub dot position (viewBox units)
  const scrubCx = useDerivedValue(() => {
    const pts = currentPoints.value;
    if (pts.length === 0) return 0;
    const idx = Math.min(Math.max(0, Math.round(scrubIdx.value)), pts.length - 1);
    return pts[idx].x;
  });
  const scrubCy = useDerivedValue(() => {
    const pts = currentPoints.value;
    if (pts.length === 0) return 0;
    const idx = Math.min(Math.max(0, Math.round(scrubIdx.value)), pts.length - 1);
    return pts[idx].y;
  });

  // ── Live dot position (last point)
  const liveCx = useDerivedValue(() => currentPoints.value[MORPH_N - 1]?.x ?? 0);
  const liveCy = useDerivedValue(() => currentPoints.value[MORPH_N - 1]?.y ?? 0);

  // ── Visibility toggles
  const scrubOpacity = useDerivedValue(() => scrubActive.value);
  const liveOpacity = useDerivedValue(() => 1 - scrubActive.value);

  // ── Pulse ring animation (viewBox units — divide px by scale)
  const dotR = 4 / scale;
  const pulseMaxR = 13 / scale;
  const pulseR = useDerivedValue(() => dotR + pulse.value * (pulseMaxR - dotR));
  const pulseOpacity = useDerivedValue(() => 0.45 * (1 - pulse.value));

  // ── Scrub dot sizes (viewBox units)
  const sDotR = 5 / scale;
  const sInnerR = 2.5 / scale;
  const sGlowR = 11 / scale;

  // ── Stroke/blur widths (viewBox units → screen px after scale transform)
  const glowStroke = 9 / scale;
  const glowBlur = 9 / scale;
  const mainStroke = 1.5 / scale;
  const scrubLineW = 1 / scale;
  const scrubLineGlowW = 5 / scale;
  const scrubLineGlowBlur = 5 / scale;
  const scrubDotGlowBlur = 7 / scale;

  return (
    <Canvas style={{ width: scale * CHART_VIEWBOX_W, height: scaledHeight }}>
      <Group transform={[{ scale }]}>

        {/* 1. Area gradient fill */}
        <Path path={areaPath} style="fill">
          <LinearGradient
            start={vec(0, 0)}
            end={vec(0, CHART_VIEWBOX_H)}
            colors={[areaTop, areaBot]}
          />
        </Path>

        {/* 2. Glow halo behind the line */}
        <Path
          path={linePath}
          style="stroke"
          strokeWidth={glowStroke}
          color={lineColor}
          opacity={0.28}
          strokeJoin="round"
          strokeCap="round"
        >
          <BlurMask blur={glowBlur} style="outer" />
        </Path>

        {/* 3. Crisp main chart line */}
        <Path
          path={linePath}
          style="stroke"
          strokeWidth={mainStroke}
          color={lineColor}
          strokeJoin="round"
          strokeCap="round"
        />

        {/* 4. Scrub overlay — shown when user is touching the chart */}
        <Group opacity={scrubOpacity}>
          {/* Glow behind scrub line */}
          <Path
            path={scrubLinePath}
            style="stroke"
            strokeWidth={scrubLineGlowW}
            color={lineColor}
            opacity={0.22}
          >
            <BlurMask blur={scrubLineGlowBlur} style="outer" />
          </Path>
          {/* Sharp scrub line */}
          <Path
            path={scrubLinePath}
            style="stroke"
            strokeWidth={scrubLineW}
            color={lineColor}
            opacity={0.55}
          />
          {/* Scrub dot — outer glow bloom */}
          <Circle cx={scrubCx} cy={scrubCy} r={sGlowR} color={lineColor} opacity={0.18}>
            <BlurMask blur={scrubDotGlowBlur} style="outer" />
          </Circle>
          {/* Scrub dot — solid fill */}
          <Circle cx={scrubCx} cy={scrubCy} r={sDotR} color={lineColor} />
          {/* Scrub dot — white inner highlight */}
          <Circle cx={scrubCx} cy={scrubCy} r={sInnerR} color="#ffffff" />
        </Group>

        {/* 5. Live tick dot — hidden while scrubbing */}
        <Group opacity={liveOpacity}>
          <Circle cx={liveCx} cy={liveCy} r={pulseR} color={lineColor} opacity={pulseOpacity} />
          <Circle cx={liveCx} cy={liveCy} r={dotR} color={lineColor} />
        </Group>

      </Group>
    </Canvas>
  );
}
