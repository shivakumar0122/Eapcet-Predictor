/**
 * Badge — pill-shaped status badge
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const BADGE_COLORS = {
  SAFE: { bg: 'rgba(16,185,129,0.15)', text: '#10B981', border: 'rgba(16,185,129,0.3)' },
  MODERATE: { bg: 'rgba(245,158,11,0.15)', text: '#F59E0B', border: 'rgba(245,158,11,0.3)' },
  DREAM: { bg: 'rgba(244,63,94,0.15)', text: '#F43F5E', border: 'rgba(244,63,94,0.3)' },
  'NOT ELIGIBLE': { bg: 'rgba(107,114,128,0.15)', text: '#9CA3AF', border: 'rgba(107,114,128,0.3)' },
  ALLOCATED: { bg: 'rgba(16,185,129,0.15)', text: '#10B981', border: 'rgba(16,185,129,0.3)' },
  SKIPPED: { bg: 'rgba(107,114,128,0.10)', text: '#6B7280', border: 'rgba(107,114,128,0.2)' },
  NOT_FOUND: { bg: 'rgba(244,63,94,0.10)', text: '#F87171', border: 'rgba(244,63,94,0.2)' },
  primary: { bg: 'rgba(59,102,255,0.15)', text: '#3b66ff', border: 'rgba(59,102,255,0.3)' },
  info: { bg: 'rgba(6,182,212,0.15)', text: '#06B6D4', border: 'rgba(6,182,212,0.3)' },
};

export function Badge({ label, variant, small = false, style }) {
  const { theme } = useTheme();
  const colors = BADGE_COLORS[variant] || BADGE_COLORS[label] || BADGE_COLORS.primary;

  return (
    <View style={[
      styles.badge,
      {
        backgroundColor: colors.bg,
        borderColor: colors.border,
        paddingVertical: small ? 2 : 4,
        paddingHorizontal: small ? 8 : 12,
      },
      style,
    ]}>
      <Text style={[
        styles.text,
        { color: colors.text, fontSize: small ? 10 : 12 },
      ]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
