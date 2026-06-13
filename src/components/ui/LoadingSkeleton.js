/**
 * LoadingSkeleton — animated shimmer placeholder
 */
import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

export function LoadingSkeleton({ width = '100%', height = 20, borderRadius = 8, style }) {
  const { theme } = useTheme();
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, { toValue: 1, duration: 900, useNativeDriver: false }),
        Animated.timing(shimmerAnim, { toValue: 0, duration: 900, useNativeDriver: false }),
      ])
    ).start();
  }, []);

  const bgColor = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [theme.skeleton, theme.skeletonShimmer],
  });

  return (
    <Animated.View style={[
      { width, height, borderRadius, backgroundColor: bgColor },
      style,
    ]} />
  );
}

export function CardSkeleton() {
  const { theme } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <LoadingSkeleton width="60%" height={16} />
      <View style={{ height: 8 }} />
      <LoadingSkeleton width="40%" height={12} />
      <View style={{ height: 12 }} />
      <LoadingSkeleton width="100%" height={36} borderRadius={8} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
});
