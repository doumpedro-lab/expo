import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider } from '../src/contexts/ThemeContext';
import { AudioProvider } from '../src/contexts/AudioContext';
import { LicenseProvider } from '../src/contexts/LicenseContext';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet } from 'react-native';
import TrialExpiredScreen from '../src/components/TrialExpiredScreen';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.container}>
      <ThemeProvider>
        <LicenseProvider>
          <AudioProvider>
            <StatusBar style="light" />
            <TrialExpiredScreen />
            <Stack
            screenOptions={{
              headerShown: false,
              animation: 'fade',
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen 
              name="player" 
              options={{ 
                presentation: 'modal',
                animation: 'slide_from_bottom',
              }} 
            />
            <Stack.Screen 
              name="equalizer" 
              options={{ 
                presentation: 'modal',
                animation: 'slide_from_right',
              }} 
            />
          </Stack>
          </AudioProvider>
        </LicenseProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
