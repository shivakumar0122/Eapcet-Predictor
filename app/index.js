/**
 * Entry point — redirect to onboarding or main app
 */
import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SplashScreen from 'expo-splash-screen';
import { View, StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import APP_CONFIG from '../src/constants/config';

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    checkOnboarding();
  }, []);

  const checkOnboarding = async () => {
    try {
      await new Promise(r => setTimeout(r, 1500)); // Show splash
      const done = await AsyncStorage.getItem(APP_CONFIG.CACHE_KEYS.ONBOARDING_DONE);
      await SplashScreen.hideAsync();
      if (done === 'true') {
        router.replace('/(tabs)');
      } else {
        router.replace('/onboarding');
      }
    } catch {
      await SplashScreen.hideAsync();
      router.replace('/(tabs)');
    }
  };

  return (
    <LinearGradient
      colors={['#0A0F1E', '#141829', '#1a1f35']}
      style={styles.container}
    >
      <Text style={styles.logo}>⚡</Text>
      <Text style={styles.title}>EAPCET Predictor</Text>
      <Text style={styles.subtitle}>TG 2025</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { fontSize: 64, marginBottom: 16 },
  title: { color: '#fff', fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { color: '#9AA5C4', fontSize: 14, marginTop: 8 },
});
