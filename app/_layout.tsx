import React from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider } from '@/constants/theme';

export default function RootLayout() {
  const [loaded] = useFonts({
    Sohne: require('../assets/Sohne-Kraftig.otf'),
    GrowwSans: require('../assets/GrowwSans-Regular.otf'),
    GrowwSansMedium: require('../assets/GrowwSans-Medium.otf'),
    GrowwHugeIcons: require('../assets/GrowwHuge-Rounded.ttf'),
  });

  if (!loaded) {
    return <View style={{ flex: 1, backgroundColor: '#060809' }} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <StatusBar style="light" backgroundColor="#060809" translucent={false} />
          <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
