/**
 * GradientButton — premium gradient button with press animation
 */
import React, { useRef } from 'react';
import {
  TouchableOpacity, Text, StyleSheet, Animated, View, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

export function GradientButton({
  onPress,
  title,
  icon,
  loading = false,
  disabled = false,
  variant = 'primary', // 'primary' | 'success' | 'danger' | 'outline'
  size = 'md', // 'sm' | 'md' | 'lg'
  style,
  textStyle,
  fullWidth = true,
}) {
  const { theme } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const gradients = {
    primary: theme.gradientPrimary,
    success: theme.gradientSuccess,
    danger: theme.gradientDanger,
    warning: theme.gradientWarning,
  };

  const heights = { sm: 40, md: 52, lg: 60 };
  const fontSizes = { sm: 13, md: 15, lg: 17 };

  if (variant === 'outline') {
    return (
      <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, fullWidth && { width: '100%' }, style]}>
        <TouchableOpacity
          onPress={onPress}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          disabled={disabled || loading}
          style={[
            styles.outlineBtn,
            {
              height: heights[size],
              borderColor: theme.colors.primary,
              backgroundColor: 'transparent',
              opacity: disabled ? 0.5 : 1,
            },
          ]}
          activeOpacity={0.85}
        >
          {icon && <View style={styles.iconWrap}>{icon}</View>}
          {loading ? (
            <ActivityIndicator color={theme.colors.primary} size="small" />
          ) : (
            <Text style={[styles.outlineText, { color: theme.colors.primary, fontSize: fontSizes[size] }, textStyle]}>
              {title}
            </Text>
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[
      { transform: [{ scale: scaleAnim }] },
      fullWidth && { width: '100%' },
      style,
    ]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        disabled={disabled || loading}
        activeOpacity={0.9}
        style={{ opacity: disabled ? 0.5 : 1 }}
      >
        <LinearGradient
          colors={gradients[variant] || gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.gradient, { height: heights[size], borderRadius: heights[size] / 2 }]}
        >
          {icon && <View style={styles.iconWrap}>{icon}</View>}
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={[styles.text, { fontSize: fontSizes[size] }, textStyle]}>
              {title}
            </Text>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  text: {
    color: '#fff',
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 30,
    borderWidth: 2,
    paddingHorizontal: 24,
  },
  outlineText: {
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  iconWrap: {
    marginRight: 8,
  },
});
