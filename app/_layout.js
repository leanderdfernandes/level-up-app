import React from 'react';
import { ActivityIndicator, Appearance, LogBox, View } from 'react-native';

LogBox.ignoreAllLogs(true); // demo build: no dev warning toasts over the screens
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from '../src/store';
import { useTheme } from '../src/theme';

function Gate() {
  const { st } = useStore(), c = useTheme();
  // Appearance from Settings: 'system' follows the phone, else forces light or dark app-wide.
  React.useEffect(() => { if (st) Appearance.setColorScheme?.(st.appearance && st.appearance !== 'system' ? st.appearance : 'unspecified'); }, [st?.appearance]);
  if (!st) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.canvas }}><ActivityIndicator color={c.green} /></View>;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.canvas } }} />;
}

export default function Root() {
  const [ok] = useFonts({ Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, ...MaterialIcons.font });
  const c = useTheme();
  return (
    <SafeAreaProvider>
      <StatusBar style={c.dark ? 'light' : 'dark'} />
      {ok ? <StoreProvider><Gate /></StoreProvider> : <View style={{ flex: 1, backgroundColor: c.canvas }} />}
    </SafeAreaProvider>
  );
}
