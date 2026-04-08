import React from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider } from '../src/contexts/ThemeContext';
import { AudioProvider } from '../src/contexts/AudioContext';
import { LicenseProvider } from '../src/contexts/LicenseContext';
import { AuthProvider, useAuth } from '../src/contexts/AuthContext';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, ActivityIndicator, View } from 'react-native';
import TrialExpiredScreen from '../src/components/TrialExpiredScreen';
import { NIDALUM_COLORS } from '../src/contexts/ThemeContext';
import { useEffect } from 'react';

function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuth = segments[0] === 'auth';

    if (!isAuthenticated && !inAuth) {
      // Not logged in and not on auth screen → redirect to onboarding
      router.replace('/auth/onboarding');
    } else if (isAuthenticated && inAuth) {
      // Logged in but still on auth screen → go to main app
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isLoading, segments]);

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={NIDALUM_COLORS.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <TrialExpiredScreen />
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="auth/onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="auth/login" options={{ headerShown: false }} />
        <Stack.Screen name="auth/register" options={{ headerShown: false }} />
        <Stack.Screen name="auth/forgot-password" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="player" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="equalizer" options={{ presentation: 'modal', animation: 'slide_from_right' }} />
        <Stack.Screen name="lyrics" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.container}>
      <ThemeProvider>
        <AuthProvider>
          <LicenseProvider>
            <AudioProvider>
              <RootNavigator />
            </AudioProvider>
          </LicenseProvider>
        </AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: {
    flex: 1,
    backgroundColor: NIDALUM_COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
