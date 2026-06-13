/**
 * Theme Context — provides dark/light mode with persistence
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DARK_THEME, LIGHT_THEME, COLORS, TYPOGRAPHY, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import APP_CONFIG from '../constants/config';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState('system'); // 'light' | 'dark' | 'system'

  useEffect(() => {
    AsyncStorage.getItem(APP_CONFIG.CACHE_KEYS.THEME).then(saved => {
      if (saved) setThemeMode(saved);
    });
  }, []);

  const toggleTheme = async () => {
    const next = isDark ? 'light' : 'dark';
    setThemeMode(next);
    await AsyncStorage.setItem(APP_CONFIG.CACHE_KEYS.THEME, next);
  };

  const setTheme = async (mode) => {
    setThemeMode(mode);
    await AsyncStorage.setItem(APP_CONFIG.CACHE_KEYS.THEME, mode);
  };

  const isDark = themeMode === 'system'
    ? systemScheme === 'dark'
    : themeMode === 'dark';

  const theme = {
    ...(isDark ? DARK_THEME : LIGHT_THEME),
    colors: COLORS,
    typography: TYPOGRAPHY,
    spacing: SPACING,
    radius: RADIUS,
    shadows: SHADOWS,
    isDark,
    themeMode,
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark, themeMode, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
