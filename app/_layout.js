import React from 'react';
import { ActivityIndicator, Appearance, LogBox, Pressable, Text, View } from 'react-native';

LogBox.ignoreAllLogs(true); // demo build: no dev warning toasts over the screens
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORE_KEY, StoreProvider, useStore } from '../src/store';
import { useTheme } from '../src/theme';

// Any screen that throws lands here instead of closing the app (Expo Router catches render errors per layout).
// Plain RN parts only, so the fallback itself can't fail on a missing font or store.
export function ErrorBoundary({ error, retry }) {
  const c = useTheme(), btn = { minHeight: 48, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 };
  console.error('Screen error', error);
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas, justifyContent: 'center', padding: 24, gap: 12 }}>
      <Text style={{ color: c.ink, fontSize: 22, fontWeight: '600' }}>Something went wrong on this screen</Text>
      <Text style={{ color: c.ink2, fontSize: 14 }}>The rest of the app is fine.</Text>
      <Pressable onPress={retry} style={[btn, { backgroundColor: c.green, marginTop: 12 }]}><Text style={{ color: c.onGreen, fontSize: 16, fontWeight: '600' }}>Try again</Text></Pressable>
      <Pressable onPress={() => { try { router.replace('/courses'); } catch {} retry(); }} style={btn}><Text style={{ color: c.greenText, fontSize: 16, fontWeight: '600' }}>Go to courses</Text></Pressable>
      <Pressable onPress={() => AsyncStorage.removeItem(STORE_KEY).catch(() => {}).then(retry)} style={btn}><Text style={{ color: c.ink2, fontSize: 14 }}>Still stuck? Reset the demo</Text></Pressable>
    </View>
  );
}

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
