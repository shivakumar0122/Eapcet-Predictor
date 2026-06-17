/**
 * Home Dashboard — main landing screen
 */
import React, { useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Animated, Dimensions, RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { useData } from '../../src/context/DataContext';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { CardSkeleton } from '../../src/components/ui/LoadingSkeleton';
import APP_CONFIG from '../../src/constants/config';

const { width } = Dimensions.get('window');

export default function Home() {
  const { theme, isDark } = useTheme();
  const { loading, stats, progress, progressMessage, error, reload } = useData();
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    if (!loading) {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]).start();
    }
  }, [loading]);

  if (loading) {
    return (
      <LinearGradient colors={theme.gradientBg} style={styles.container}>
        <SafeAreaView style={styles.safe}>
          <View style={styles.loadingCenter}>
            <Text style={styles.loadEmoji}>⚡</Text>
            <Text style={[styles.loadTitle, { color: theme.text }]}>Loading Data</Text>
            <Text style={[styles.loadMsg, { color: theme.textSecondary }]}>{progressMessage}</Text>
            <View style={[styles.progressTrack, { backgroundColor: theme.border }]}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={[styles.progressPct, { color: theme.textMuted }]}>{progress}%</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (error) {
    return (
      <LinearGradient colors={theme.gradientBg} style={styles.container}>
        <SafeAreaView style={[styles.safe, styles.errorCenter]}>
          <Ionicons name="warning" size={48} color="#F43F5E" />
          <Text style={[styles.errorTitle, { color: theme.text }]}>Failed to Load</Text>
          <Text style={[styles.errorMsg, { color: theme.textSecondary }]}>{error}</Text>
          <TouchableOpacity onPress={reload} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const features = [
    {
      id: 'predict',
      icon: 'flash',
      title: 'College Predictor',
      desc: 'Simulate counseling allotment',
      gradient: ['#1a45ff', '#3b66ff'],
      route: '/(tabs)/predictor',
    },
    {
      id: 'optimize',
      icon: 'bulb',
      title: 'Web Options Optimizer',
      desc: 'Get DREAM / MODERATE / SAFE',
      gradient: ['#7C3AED', '#8B5CF6'],
      route: '/(tabs)/optimizer',
    },
    {
      id: 'rank',
      icon: 'trending-up',
      title: 'Rank Predictor',
      desc: 'Required rank for a college',
      gradient: ['#059669', '#10B981'],
      route: '/rank-predictor',
    },
    {
      id: 'compare',
      icon: 'git-compare',
      title: 'Compare Colleges',
      desc: 'Side-by-side cutoff analysis',
      gradient: ['#D97706', '#F59E0B'],
      route: '/comparison',
    },
  ];

  return (
    <LinearGradient colors={theme.gradientBg} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          refreshControl={<RefreshControl refreshing={false} onRefresh={reload} />}
        >
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

            {/* Header */}
            <View style={styles.header}>
              <View>
                <Text style={[styles.greeting, { color: theme.textSecondary }]}>TG EAPCET 2025</Text>
                <Text style={[styles.headerTitle, { color: theme.text }]}>College Predictor</Text>
              </View>
              <TouchableOpacity
                onPress={() => router.push('/settings')}
                style={[styles.settingsBtn, { backgroundColor: theme.glass }]}
              >
                <Ionicons name="settings-outline" size={22} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Hero Card */}
            <LinearGradient
              colors={theme.gradientPrimary}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.heroCard}
            >
              <View style={styles.heroContent}>
                <Text style={styles.heroTitle}>Predict Your{'\n'}College Now ⚡</Text>
                <Text style={styles.heroSub}>
                  Enter your rank and web options to simulate TG EAPCET counseling.
                </Text>
                <TouchableOpacity
                  onPress={() => router.push('/(tabs)/predictor')}
                  style={styles.heroCta}
                >
                  <Text style={styles.heroCtaText}>Start Prediction</Text>
                  <Ionicons name="arrow-forward" size={16} color="#1a45ff" />
                </TouchableOpacity>
              </View>
              {/* Decorative circles */}
              <View style={[styles.heroDeco1]} />
              <View style={[styles.heroDeco2]} />
            </LinearGradient>

            {/* Stats Row */}
            {stats && (
              <View style={styles.statsRow}>
                <StatItem
                  icon="school"
                  value={stats.supportedColleges}
                  label="Top Colleges"
                  color="#3b66ff"
                  theme={theme}
                />
                <StatItem
                  icon="git-branch"
                  value={stats.totalBranches}
                  label="Branches"
                  color="#7C3AED"
                  theme={theme}
                />
                <StatItem
                  icon="layers"
                  value={3}
                  label="Phases"
                  color="#10B981"
                  theme={theme}
                />
              </View>
            )}

            {/* Feature Cards */}
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Features</Text>
            <View style={styles.featuresGrid}>
              {features.map((f, i) => (
                <TouchableOpacity
                  key={f.id}
                  onPress={() => router.push(f.route)}
                  activeOpacity={0.85}
                  style={[styles.featureCard, {
                    backgroundColor: theme.bgCard,
                    borderColor: theme.border,
                  }]}
                >
                  <LinearGradient
                    colors={f.gradient}
                    style={styles.featureIcon}
                  >
                    <Ionicons name={f.icon} size={22} color="#fff" />
                  </LinearGradient>
                  <Text style={[styles.featureTitle, { color: theme.text }]}>{f.title}</Text>
                  <Text style={[styles.featureDesc, { color: theme.textMuted }]}>{f.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Quick Tip */}
            <GlassCard style={styles.tipCard} variant="elevated">
              <View style={styles.tipRow}>
                <View style={[styles.tipIcon, { backgroundColor: '#06B6D4' + '20' }]}>
                  <Ionicons name="information-circle" size={24} color="#06B6D4" />
                </View>
                <View style={styles.tipContent}>
                  <Text style={[styles.tipTitle, { color: theme.text }]}>Quick Tip</Text>
                  <Text style={[styles.tipText, { color: theme.textSecondary }]}>
                    Add your web options in the exact order you submitted to the counseling portal for the most accurate prediction.
                  </Text>
                </View>
              </View>
            </GlassCard>

            {/* Data Info */}
            {stats && (
              <GlassCard style={styles.dataInfo} variant="surface">
                <View style={{ gap: 6 }}>
                  <View style={styles.dataRow}>
                    <Ionicons name="cloud-offline" size={18} color="#10B981" />
                    <Text style={[styles.dataText, { color: theme.textSecondary }]}>
                      All data offline · {stats.phase1Rows + stats.phase2Rows + stats.finalRows} cutoff entries
                    </Text>
                  </View>
                  <Text style={{ fontSize: 11, color: theme.textMuted, marginLeft: 26 }}>
                    Dataset: {APP_CONFIG.datasetYear} (v{APP_CONFIG.datasetVersion}) · Updated: {APP_CONFIG.datasetLastUpdated}
                  </Text>
                </View>
              </GlassCard>
            )}

          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

function StatItem({ icon, value, label, color, theme }) {
  return (
    <View style={[styles.statItem, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <View style={[styles.statIcon, { backgroundColor: color + '18' }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={[styles.statValue, { color: theme.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 24 },
  // Loading
  loadingCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  loadEmoji: { fontSize: 56, marginBottom: 16 },
  loadTitle: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  loadMsg: { fontSize: 14, marginBottom: 20 },
  progressTrack: { width: '100%', height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3, backgroundColor: '#3b66ff' },
  progressPct: { fontSize: 12, marginTop: 8 },
  // Error
  errorCenter: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  errorTitle: { fontSize: 20, fontWeight: '700', marginTop: 12 },
  errorMsg: { fontSize: 14, textAlign: 'center', marginTop: 8 },
  retryBtn: { marginTop: 20, backgroundColor: '#3b66ff', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  retryText: { color: '#fff', fontWeight: '700' },
  // Header
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, marginBottom: 20 },
  greeting: { fontSize: 13, fontWeight: '600', letterSpacing: 0.5, marginBottom: 4 },
  headerTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  settingsBtn: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  // Hero
  heroCard: { borderRadius: 24, padding: 24, marginBottom: 20, overflow: 'hidden', position: 'relative' },
  heroContent: { position: 'relative', zIndex: 2 },
  heroTitle: { color: '#fff', fontSize: 26, fontWeight: '800', letterSpacing: -0.5, lineHeight: 34, marginBottom: 10 },
  heroSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14, lineHeight: 22, marginBottom: 20 },
  heroCta: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', alignSelf: 'flex-start', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 999, gap: 6 },
  heroCtaText: { color: '#1a45ff', fontSize: 14, fontWeight: '700' },
  heroDeco1: { position: 'absolute', top: -40, right: -40, width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.1)' },
  heroDeco2: { position: 'absolute', bottom: -30, right: 60, width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.06)' },
  // Stats
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statItem: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 14, alignItems: 'center', gap: 6 },
  statIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 0.3 },
  // Features
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 14, letterSpacing: -0.2 },
  featuresGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  featureCard: { width: (width - 50) / 2, borderRadius: 18, borderWidth: 1, padding: 16, gap: 10 },
  featureIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  featureTitle: { fontSize: 14, fontWeight: '700' },
  featureDesc: { fontSize: 12, lineHeight: 18 },
  // Tip
  tipCard: { marginBottom: 16 },
  tipRow: { flexDirection: 'row', gap: 12 },
  tipIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tipContent: { flex: 1 },
  tipTitle: { fontSize: 14, fontWeight: '700', marginBottom: 4 },
  tipText: { fontSize: 13, lineHeight: 20 },
  // Data info
  dataInfo: { marginBottom: 8 },
  dataRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dataText: { fontSize: 13 },
});
