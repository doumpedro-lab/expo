import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, NIDALUM_COLORS } from '../../src/contexts/ThemeContext';
import { View, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MiniPlayer from '../../src/components/MiniPlayer';

export default function TabLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  // Ensure enough bottom padding for system nav (at least 20px on Android)
  const bottomPad = Math.max(insets.bottom, Platform.OS === 'android' ? 20 : 25);

  const getTabBarIcon = (name: string, focused: boolean) => {
    const iconColor = focused ? colors.primary : colors.textSecondary;
    const iconSize = 24;
    
    return (
      <View style={[
        styles.iconContainer,
        focused && { 
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.8,
          shadowRadius: 8,
          elevation: 8,
        }
      ]}>
        <Ionicons name={name as any} size={iconSize} color={iconColor} />
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: NIDALUM_COLORS.surface,
            borderTopColor: NIDALUM_COLORS.border,
            borderTopWidth: 1,
            height: Platform.OS === 'ios' ? 85 : 70 + bottomPad,
            paddingBottom: bottomPad,
            paddingTop: 10,
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '700',
            letterSpacing: 0.5,
            textTransform: 'uppercase',
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Library',
            tabBarIcon: ({ focused }) => getTabBarIcon('library', focused),
          }}
        />
        <Tabs.Screen
          name="player-tab"
          options={{
            title: 'Player',
            tabBarIcon: ({ focused }) => getTabBarIcon('play-circle', focused),
          }}
        />
        <Tabs.Screen
          name="equalizer-tab"
          options={{
            title: 'Equalizer',
            tabBarIcon: ({ focused }) => getTabBarIcon('options', focused),
          }}
        />
        <Tabs.Screen
          name="ai-studio"
          options={{
            title: 'IA Studio',
            tabBarIcon: ({ focused }) => (
              <View style={[
                styles.iconContainer,
                focused && { 
                  shadowColor: NIDALUM_COLORS.secondary,
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.8,
                  shadowRadius: 8,
                  elevation: 8,
                }
              ]}>
                <Ionicons 
                  name="sparkles" 
                  size={24} 
                  color={focused ? NIDALUM_COLORS.secondary : colors.textSecondary} 
                />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="search"
          options={{
            title: 'Search',
            tabBarIcon: ({ focused }) => getTabBarIcon('search', focused),
          }}
        />
        {/* Hidden tabs */}
        <Tabs.Screen
          name="playlists"
          options={{
            href: null,
          }}
        />
        <Tabs.Screen
          name="discover"
          options={{
            href: null,
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            href: null,
          }}
        />
      </Tabs>
      <MiniPlayer />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
