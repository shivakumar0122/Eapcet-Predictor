/**
 * ConfidenceBar — animated confidence score display
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Badge } from './Badge';

const COLORS = {
  SAFE: '#10B981',
  MODERATE: '#F59E0B',
  DREAM: '#F43F5E',
  'NOT ELIGIBLE': '#6B7280',
};

export function ConfidenceBar({ score, label, showLabel = true, compact = false }) {
  const { theme } = useTheme();
  const widthAnim = useRef(new Animated.Value(0)).current;
  const color = COLORS[label] || '#6B7280';

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: score,
      duration: 800,
      delay: 200,
      useNativeDriver: false,
    }).start();
  }, [score]);

  const width = widthAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  if (compact) {
    return (
      <View style={styles.compactRow}>
        <View style={[styles.trackCompact, { backgroundColor: theme.border }]}>
          <Animated.View style={[styles.fill, { width, backgroundColor: color }]} />
        </View>
        <Text style={[styles.scoreCompact, { color }]}>{score}%</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.label, { color: theme.textSecondary }]}>Confidence</Text>
        <View style={styles.rightRow}>
          {showLabel && <Badge label={label} variant={label} small />}
          <Text style={[styles.score, { color }]}>{score}%</Text>
        </View>
      </View>
      <View style={[styles.track, { backgroundColor: theme.border }]}>
        <Animated.View style={[
          styles.fill,
          { width, backgroundColor: color },
        ]}>
          <View style={[styles.glow, { backgroundColor: color + '40' }]} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: { fontSize: 12, fontWeight: '500' },
  rightRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  score: { fontSize: 16, fontWeight: '800' },
  track: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
    position: 'relative',
  },
  glow: {
    position: 'absolute',
    right: 0,
    top: -4,
    width: 20,
    height: 16,
    borderRadius: 8,
  },
  compactRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  trackCompact: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  scoreCompact: { fontSize: 13, fontWeight: '700', minWidth: 36, textAlign: 'right' },
});
