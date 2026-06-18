/**
 * Onboarding Screen — 3 slides introducing the app
 */
import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, Dimensions, FlatList, TouchableOpacity, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import APP_CONFIG from '../src/constants/config';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    icon: '🎓',
    title: 'EAPCET College\nPredictor',
    subtitle: 'Know exactly which college you\'ll get based on your rank and category using official TG EAPCET 2025 cutoff data.',
    gradient: ['#0A0F1E', '#141829'],
    accent: '#3b66ff',
  },
  {
    id: '2',
    icon: '🤖',
    title: 'AI-Powered\nPredictions',
    subtitle: 'Our hybrid engine combines official counseling simulation with machine learning confidence scoring for accurate results.',
    gradient: ['#0A0F1E', '#1a1035'],
    accent: '#7C3AED',
  },
  {
    id: '3',
    icon: '📱',
    title: '100% Offline.\nAlways Available.',
    subtitle: 'All data is bundled in the app. No internet required. Works anywhere, anytime — even in remote areas.',
    gradient: ['#0A0F1E', '#001528'],
    accent: '#06B6D4',
  },
];

export default function Onboarding() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false }
  );

  const goNext = async () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(i => i + 1);
    } else {
      await AsyncStorage.setItem(APP_CONFIG.CACHE_KEYS.ONBOARDING_DONE, 'true');
      router.replace('/(tabs)');
    }
  };

  const skip = async () => {
    await AsyncStorage.setItem(APP_CONFIG.CACHE_KEYS.ONBOARDING_DONE, 'true');
    router.replace('/(tabs)');
  };

  const slide = SLIDES[currentIndex];

  return (
    <LinearGradient colors={slide.gradient} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        {/* Skip */}
        <TouchableOpacity onPress={skip} style={styles.skipBtn}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>

        {/* Slides */}
        <Animated.FlatList
          ref={flatListRef}
          data={SLIDES}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          onMomentumScrollEnd={e => {
            const calculatedIndex = Math.round(e.nativeEvent.contentOffset.x / width);
            const clamped = Math.max(0, Math.min(SLIDES.length - 1, calculatedIndex));
            setCurrentIndex(clamped);
          }}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={[styles.slide, { width }]}>
              {/* Icon */}
              <View style={[styles.iconCircle, { backgroundColor: item.accent + '20', borderColor: item.accent + '40' }]}>
                <Text style={styles.emoji}>{item.icon}</Text>
              </View>

              <Text style={[styles.title, { color: '#F0F4FF' }]}>{item.title}</Text>
              <Text style={[styles.subtitle, { color: '#9AA5C4' }]}>{item.subtitle}</Text>

              {/* Decorative dots */}
              <View style={[styles.bgDot, { backgroundColor: item.accent + '12', top: 60, right: 30 }]} />
              <View style={[styles.bgDot2, { backgroundColor: item.accent + '08', bottom: 200, left: 20 }]} />
            </View>
          )}
        />

        {/* Pagination dots */}
        <View style={styles.dots}>
          {SLIDES.map((_, i) => {
            const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
            const dotWidth = scrollX.interpolate({
              inputRange, outputRange: [8, 24, 8], extrapolate: 'clamp',
            });
            const opacity = scrollX.interpolate({
              inputRange, outputRange: [0.4, 1, 0.4], extrapolate: 'clamp',
            });
            return (
              <Animated.View
                key={i}
                style={[styles.dot, {
                  width: dotWidth,
                  opacity,
                  backgroundColor: slide.accent,
                }]}
              />
            );
          })}
        </View>

        {/* CTA Button */}
        <TouchableOpacity onPress={goNext} style={styles.btnWrap}>
          <LinearGradient
            colors={['#1a45ff', '#7C3AED']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={styles.btn}
          >
            <Text style={styles.btnText}>
              {currentIndex === SLIDES.length - 1 ? 'Get Started' : 'Continue'}
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 8 }} />
          </LinearGradient>
        </TouchableOpacity>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  skipBtn: { alignSelf: 'flex-end', padding: 20 },
  skipText: { color: '#9AA5C4', fontSize: 14, fontWeight: '600' },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingBottom: 80,
  },
  iconCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    marginBottom: 40,
  },
  emoji: { fontSize: 64 },
  title: {
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 20,
    letterSpacing: -0.8,
    lineHeight: 40,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 26,
  },
  bgDot: { position: 'absolute', width: 200, height: 200, borderRadius: 100 },
  bgDot2: { position: 'absolute', width: 120, height: 120, borderRadius: 60 },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
  },
  dot: { height: 8, borderRadius: 4 },
  btnWrap: { marginHorizontal: 24, marginBottom: 24 },
  btn: {
    height: 56,
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
