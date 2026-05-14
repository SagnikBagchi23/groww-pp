import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import Animated, {
  useAnimatedScrollHandler,
  useDerivedValue,
  useSharedValue,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/constants/theme';
import { easing, motion } from '@/constants/tokens';
import { fmtInr, fmtChange } from '@/utils/format';
import { generateSeries, hashTf, type Timeframe } from '@/utils/chart';

import { StatusBar } from '@/components/ui/StatusBar';
import { ProductAppBar } from '@/components/ui/ProductAppBar';
import { Button } from '@/components/ui/Button';
import { StockHeader } from '@/components/product/StockHeader';
import { StockChart } from '@/components/product/Chart';
import { TimeframePills } from '@/components/product/TimeframePills';
import { HoldingsCard } from '@/components/product/HoldingsCard';
import { PerformanceSection } from '@/components/product/PerformanceSection';
import { AboutSection } from '@/components/product/AboutSection';
import { StickyCTA } from '@/components/product/StickyCTA';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { ActivateSheetContent, ACTIVATE_SHEET_HEIGHT } from '@/components/product/ActivateSheetContent';
import { IPhoneMockup } from '@/components/product/IPhoneMockup';

const SYMBOL = 'RELIANCE.NS';
const YF_QUOTE_URL = `https://query2.finance.yahoo.com/v8/finance/chart/${SYMBOL}?interval=1m&range=1d&includePrePost=false`;

const COLLAPSE_THRESHOLD = 80;

// Simulated iPhone 15 status bar / Dynamic Island clearance
const SIMULATED_TOP_INSET = 59;

// Static fallback while the API loads
const FALLBACK = {
  ticker: 'RELIANCE',
  name: 'Alphabet Class A',
  initialPrice: 175.98,
  sharesHeld: 10,
  avgBuy: 163.50,
  limitPrice: 165.00,
  performance: {
    todayLow: 173.60,
    todayHigh: 177.42,
    todayLowPct: 40,
    week52Low: 140.53,
    week52High: 207.05,
    week52Pct: 55,
    openPrice: 174.80,
    previousClose: 174.12,
    todayVolume: '18,24,300',
  },
  about: {
    rows: [
      { label: 'CEO', value: 'Sundar Pichai' },
      { label: 'Founded', value: '1998' },
      { label: 'Symbol', value: 'RELIANCE' },
      { label: 'Employees', value: '181,269' },
    ] as const,
    description:
      'Alphabet Inc. is a multinational technology conglomerate and the parent company of Google. ' +
      'Founded in 1998 by Larry Page and Sergey Brin and headquartered in Mountain View, California, ' +
      'Alphabet is one of the world\'s most valuable companies.',
  },
};

interface QuoteMeta {
  price: number;
  prevClose: number;
  open: number;
  dayLow: number;
  dayHigh: number;
  week52Low: number;
  week52High: number;
  volume: number;
}

function fmtVolume(n: number): string {
  if (n >= 1_00_00_000) return `${(n / 1_00_00_000).toFixed(2)} Cr`;
  if (n >= 1_00_000) return `${(n / 1_00_000).toFixed(2)} L`;
  return n.toLocaleString('en-IN');
}

function clamp01(low: number, high: number, val: number): number {
  const range = high - low;
  if (range <= 0) return 50;
  return Math.round(Math.min(1, Math.max(0, (val - low) / range)) * 100);
}

export default function ProductScreen() {
  const { colors } = useTheme();
  const { back, push } = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const isWide = width > 480;

  const [activeTf, setActiveTf] = useState<Timeframe>('1D');
  const [sheetOpen, setSheetOpen] = useState(false);

  const [hasOverflow, setHasOverflow] = useState(false);
  const [atBottom, setAtBottom] = useState(false);
  const scrollViewHeight = useRef(0);
  const scrollContentHeight = useRef(0);

  // ── Quote meta from Yahoo Finance
  const [quoteMeta, setQuoteMeta] = useState<QuoteMeta | null>(null);

  useEffect(() => {
    fetch(YF_QUOTE_URL, { headers: { 'User-Agent': 'Mozilla/5.0' } })
      .then((r) => r.json())
      .then((json) => {
        const m = json.chart?.result?.[0]?.meta;
        if (!m) return;
        setQuoteMeta({
          price: m.regularMarketPrice ?? FALLBACK.initialPrice,
          prevClose: m.chartPreviousClose ?? m.previousClose ?? FALLBACK.performance.previousClose,
          open: m.regularMarketOpen ?? FALLBACK.performance.openPrice,
          dayLow: m.regularMarketDayLow ?? FALLBACK.performance.todayLow,
          dayHigh: m.regularMarketDayHigh ?? FALLBACK.performance.todayHigh,
          week52Low: m.fiftyTwoWeekLow ?? FALLBACK.performance.week52Low,
          week52High: m.fiftyTwoWeekHigh ?? FALLBACK.performance.week52High,
          volume: m.regularMarketVolume ?? 0,
        });
      })
      .catch(() => { /* silently use fallback */ });
  }, []);

  // ── Series state — updated by chart via onSeriesChange
  const [series, setSeries] = useState<number[]>(() =>
    generateSeries('1D', FALLBACK.initialPrice, hashTf('1D')),
  );

  const handleSeriesChange = useCallback((s: number[], _tf: Timeframe) => {
    setSeries(s);
  }, []);

  // ── Derived price display
  const livePrice = quoteMeta?.price ?? series[series.length - 1];
  const start = series[0];
  const end = series[series.length - 1];
  const diff = end - start;
  const pct = (diff / start) * 100;
  const positive = diff >= 0;
  const priceStr = fmtInr(livePrice);
  const changeStr = fmtChange(diff, pct);

  // ── Holdings
  const holdValue = livePrice * FALLBACK.sharesHeld;
  const holdDiff = (livePrice - FALLBACK.avgBuy) * FALLBACK.sharesHeld;
  const holdPct = ((livePrice - FALLBACK.avgBuy) / FALLBACK.avgBuy) * 100;

  // ── Performance values (prefer live meta over fallback)
  const perf = quoteMeta
    ? {
        todayLow: quoteMeta.dayLow,
        todayHigh: quoteMeta.dayHigh,
        todayMarkerPct: clamp01(quoteMeta.dayLow, quoteMeta.dayHigh, livePrice),
        week52Low: quoteMeta.week52Low,
        week52High: quoteMeta.week52High,
        week52MarkerPct: clamp01(quoteMeta.week52Low, quoteMeta.week52High, livePrice),
        openPrice: quoteMeta.open,
        previousClose: quoteMeta.prevClose,
        todayVolume: fmtVolume(quoteMeta.volume),
      }
    : {
        todayLow: FALLBACK.performance.todayLow,
        todayHigh: FALLBACK.performance.todayHigh,
        todayMarkerPct: FALLBACK.performance.todayLowPct,
        week52Low: FALLBACK.performance.week52Low,
        week52High: FALLBACK.performance.week52High,
        week52MarkerPct: FALLBACK.performance.week52Pct,
        openPrice: FALLBACK.performance.openPrice,
        previousClose: FALLBACK.performance.previousClose,
        todayVolume: FALLBACK.performance.todayVolume,
      };

  // ── Scroll → collapsing app bar
  const scrollY = useSharedValue(0);
  const scrolled = useDerivedValue<number>(() => {
    const target = scrollY.value > COLLAPSE_THRESHOLD ? 1 : 0;
    return withTiming(target, { duration: motion.appbarFade, easing: easing.out });
  });

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y;
      runOnJS(setAtBottom)(
        e.contentOffset.y + e.layoutMeasurement.height >= e.contentSize.height - 20,
      );
    },
  });

  // On wide screens the safe-area inset is meaningless inside the mockup;
  // use a fixed value that matches the iPhone 15 Dynamic Island clearance.
  const topInset = isWide ? SIMULATED_TOP_INSET : insets.top;

  const phoneContent = (
    <View style={[styles.container, { backgroundColor: colors.backgroundPrimary, paddingTop: topInset }]}>
      <StatusBar scrolled={scrolled} />

      <ProductAppBar
        scrolled={scrolled}
        name={FALLBACK.name}
        price={priceStr}
        change={changeStr}
        changePositive={positive}
        onLeadingPress={back}
      />

      <Animated.ScrollView
        style={{ flex: 1 }}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        onLayout={({ nativeEvent: { layout } }) => {
          scrollViewHeight.current = layout.height;
          setHasOverflow(scrollContentHeight.current > layout.height + 1);
        }}
        onContentSizeChange={(_w, contentHeight) => {
          scrollContentHeight.current = contentHeight;
          if (scrollViewHeight.current > 0) {
            setHasOverflow(contentHeight > scrollViewHeight.current + 1);
          }
        }}
      >
        <StockHeader
          ticker={FALLBACK.ticker}
          name={FALLBACK.name}
          price={priceStr}
          change={changeStr}
          changePositive={positive}
          period={activeTf}
        />

        <StockChart
          initialPrice={quoteMeta?.price ?? FALLBACK.initialPrice}
          activeTf={activeTf}
          positive={positive}
          symbol={SYMBOL}
          onSeriesChange={handleSeriesChange}
        />

        <TimeframePills active={activeTf} onChange={setActiveTf} />

        <HoldingsCard
          shares={FALLBACK.sharesHeld}
          limitPrice={fmtInr(FALLBACK.limitPrice)}
          value={fmtInr(holdValue)}
          change={fmtChange(holdDiff, holdPct)}
          changePositive={holdDiff >= 0}
        />

        <PerformanceSection
          todayLow={perf.todayLow}
          todayHigh={perf.todayHigh}
          todayMarkerPct={perf.todayMarkerPct}
          week52Low={perf.week52Low}
          week52High={perf.week52High}
          week52MarkerPct={perf.week52MarkerPct}
          openPrice={perf.openPrice}
          previousClose={perf.previousClose}
          todayVolume={perf.todayVolume}
        />

        <AboutSection rows={FALLBACK.about.rows} description={FALLBACK.about.description} />

        <View style={{ height: 8 }} />
      </Animated.ScrollView>

      <StickyCTA atBottom={!hasOverflow || atBottom}>
        <Button onPress={() => setSheetOpen(true)}>Activate US Stocks</Button>
      </StickyCTA>

      <BottomSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        sheetHeight={ACTIVATE_SHEET_HEIGHT}
      >
        <ActivateSheetContent
          onStart={() => {
            setSheetOpen(false);
            push('/activate');
          }}
        />
      </BottomSheet>
    </View>
  );

  if (isWide) {
    return (
      <View style={styles.desktopWrapper}>
        <IPhoneMockup>{phoneContent}</IPhoneMockup>
      </View>
    );
  }

  return phoneContent;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  desktopWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8EAED',
  },
});
