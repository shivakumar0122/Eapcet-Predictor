/**
 * GlassCard — glassmorphism card component
 */
import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

export function GlassCard({ children, style, noPadding = false, variant = 'default' }) {
  const { theme } = useTheme();

  const bgColor = variant === 'elevated'
    ? theme.bgElevated
    : variant === 'surface'
    ? theme.surface
    : theme.bgCard;

  return (
    <View style={[
      styles.card,
      {
        backgroundColor: bgColor,
        borderColor: theme.border,
        ...theme.shadows.md,
      },
      !noPadding && styles.padding,
      style,
    ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  padding: {
    padding: 16,
  },
});
