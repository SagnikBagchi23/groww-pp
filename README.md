# Groww Stock Product Page

A pixel-faithful prototype of Groww's stock product page, built with Expo React Native. Displays live BSE data for Groww (GROWW.BO) with chart, holdings, performance stats, and an invest CTA.

## Preview

| Mobile | Desktop |
|--------|---------|
| Full-screen layout with real safe area insets | Phone mockup centered on a grey canvas |

## Features

- **Live data** — Fetches real-time price, volume, and 52-week range from Yahoo Finance (`GROWW.BO`)
- **Animated app bar** — Collapses to show name + price on scroll; alarm, bookmark, search icons always visible
- **Groww Huge Icons** — All icons rendered from the custom `GrowwHuge-Rounded` icon font
- **Figma-matched layout** — Name lockup and app bar match Figma specs exactly
- **Responsive** — Mobile (full-screen) and wide viewport (iPhone mockup wrapper)
- **Bottom sheet CTA** — "Invest now" triggers an animated sheet with an activate flow

## Stack

- [Expo SDK 54](https://expo.dev) (managed workflow)
- [Expo Router v6](https://docs.expo.dev/router/introduction)
- [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated)
- [React Native Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler)
- TypeScript

## Getting Started

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (iOS/Android) or press `w` to open in browser.

## Project Structure

```
app/
  _layout.tsx       # Font loading, providers
  index.tsx         # Main product screen
  activate.tsx      # Activate flow screen
components/
  product/          # StockHeader, Chart, TimeframePills, HoldingsCard, etc.
  ui/               # ProductAppBar, BottomSheet, Button, Icon, etc.
constants/
  theme.tsx         # Color tokens (light/dark)
  tokens.ts         # Text styles, spacing, motion
utils/
  format.ts         # INR formatting, change string
  chart.ts          # Series generation per timeframe
assets/
  groww-logo.png
  GrowwHuge-Rounded.ttf
  Sohne-Kraftig.otf
  GrowwSans-Regular.otf
  GrowwSans-Medium.otf
```

## Data

Live data is fetched from Yahoo Finance on mount. If the fetch fails, accurate fallback values are used so the UI always renders correctly.

| Field | Value |
|-------|-------|
| Ticker | GROWW.BO (BSE) |
| Fallback price | ₹190.00 |
| 52-week range | ₹100 – ₹227 |
| Shares held (demo) | 50 @ ₹148 avg |
