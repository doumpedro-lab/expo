import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../types';

// NIDALUM Official Theme Colors
export const NIDALUM_COLORS = {
  // Core colors
  background: '#0A0A0F',        // Noir profond AMOLED avec teinte bleu nuit
  surface: '#12121A',           // Surface légèrement plus claire
  surfaceLight: '#1A1A22',      // Pour les éléments surélevés
  
  // Accent colors
  primary: '#00FFAA',           // Néon vert-cyan très lumineux
  secondary: '#FF00FF',         // Néon magenta pour boutons IA
  
  // Text colors
  text: '#FFFFFF',              // Blanc pur
  textSecondary: '#AAAAAA',     // Texte secondaire
  
  // UI elements
  border: '#1F1F2E',
  seekbarBg: '#1A1A22',
  
  // Status colors
  error: '#FF4444',
  success: '#00FFAA',
  warning: '#FFAA00',
  
  // Glow colors (avec opacité)
  glowPrimary: 'rgba(0, 255, 170, 0.3)',
  glowSecondary: 'rgba(255, 0, 255, 0.3)',
  glowIntense: 'rgba(0, 255, 170, 0.5)',
};

// Alternative accent colors for customization
export const THEME_COLORS = [
  '#00FFAA', // Default Neon Cyan-Green
  '#FF00FF', // Neon Magenta
  '#00AAFF', // Neon Blue
  '#FFAA00', // Neon Orange
  '#FF0055', // Neon Red
  '#AA00FF', // Neon Purple
];

const darkTheme: Colors = {
  primary: NIDALUM_COLORS.primary,
  secondary: NIDALUM_COLORS.secondary,
  background: NIDALUM_COLORS.background,
  surface: NIDALUM_COLORS.surface,
  surfaceLight: NIDALUM_COLORS.surfaceLight,
  text: NIDALUM_COLORS.text,
  textSecondary: NIDALUM_COLORS.textSecondary,
  border: NIDALUM_COLORS.border,
  error: NIDALUM_COLORS.error,
  success: NIDALUM_COLORS.success,
  glowPrimary: NIDALUM_COLORS.glowPrimary,
  glowSecondary: NIDALUM_COLORS.glowSecondary,
};

const lightTheme: Colors = {
  primary: '#00CC88',
  secondary: '#CC00CC',
  background: '#F0F0F5',
  surface: '#FFFFFF',
  surfaceLight: '#F8F8FA',
  text: '#0A0A0F',
  textSecondary: '#666666',
  border: '#E0E0E5',
  error: '#FF4444',
  success: '#00CC88',
  glowPrimary: 'rgba(0, 204, 136, 0.2)',
  glowSecondary: 'rgba(204, 0, 204, 0.2)',
};

interface ThemeContextType {
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  colors: Colors;
  accentColor: string;
  setAccentColor: (color: string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<'dark' | 'light'>('dark');
  const [accentColor, setAccentColorState] = useState(NIDALUM_COLORS.primary);

  useEffect(() => {
    loadThemeSettings();
  }, []);

  const loadThemeSettings = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('theme');
      const savedAccent = await AsyncStorage.getItem('accentColor');
      
      if (savedTheme) setThemeState(savedTheme as 'dark' | 'light');
      if (savedAccent) setAccentColorState(savedAccent);
    } catch (error) {
      console.error('Error loading theme:', error);
    }
  };

  const setTheme = async (newTheme: 'dark' | 'light') => {
    setThemeState(newTheme);
    await AsyncStorage.setItem('theme', newTheme);
  };

  const setAccentColor = async (color: string) => {
    setAccentColorState(color);
    await AsyncStorage.setItem('accentColor', color);
  };

  const baseColors = theme === 'dark' ? darkTheme : lightTheme;
  const colors: Colors = {
    ...baseColors,
    primary: accentColor,
    glowPrimary: `${accentColor}4D`, // 30% opacity
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        colors,
        accentColor,
        setAccentColor,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
