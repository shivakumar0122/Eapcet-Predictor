/**
 * Settings Screen with About section
 */
import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { useData } from '../src/context/DataContext';
import { GlassCard } from '../src/components/ui/GlassCard';
import { clearAllCache } from '../src/services/cacheService';
import APP_CONFIG from '../src/constants/config';

export default function Settings() {
  const { theme, isDark, themeMode, toggleTheme, setTheme } = useTheme();
  const { stats, reload } = useData();
  const router = useRouter();

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will clear all cached data. The app will re-parse XLSX files on next launch.',
      [
        { text: 'Cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await clearAllCache();
            Alert.alert('Done', 'Cache cleared. Reloading data...', [
              { text: 'OK', onPress: reload },
            ]);
          },
        },
      ]
    );
  };

  return (
    <LinearGradient colors={theme.gradientBg} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Settings</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

          {/* Appearance */}
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>APPEARANCE</Text>
          <GlassCard noPadding>
            {[
              { label: 'Dark', icon: 'moon', mode: 'dark' },
              { label: 'Light', icon: 'sunny', mode: 'light' },
              { label: 'System', icon: 'phone-portrait', mode: 'system' },
            ].map((item, i) => (
              <TouchableOpacity
                key={item.mode}
                onPress={() => setTheme(item.mode)}
                style={[
                  styles.settingItem,
                  i < 2 && { borderBottomWidth: 1, borderBottomColor: theme.border },
                ]}
              >
                <View style={styles.settingLeft}>
                  <Ionicons name={item.icon} size={20} color={themeMode === item.mode ? theme.colors.primary : theme.textMuted} />
                  <Text style={[styles.settingLabel, {
                    color: themeMode === item.mode ? theme.text : theme.textSecondary,
                  }]}>{item.label}</Text>
                </View>
                {themeMode === item.mode && (
                  <Ionicons name="checkmark-circle" size={22} color={theme.colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </GlassCard>

          {/* Data */}
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>DATA</Text>
          <GlassCard noPadding>
            <TouchableOpacity onPress={handleClearCache} style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="trash-outline" size={20} color="#F43F5E" />
                <Text style={[styles.settingLabel, { color: '#F43F5E' }]}>Clear Cache</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
            </TouchableOpacity>
          </GlassCard>

          {stats && (
            <GlassCard style={styles.statsCard}>
              <Text style={[styles.statsTitle, { color: theme.text }]}>Data Statistics</Text>
              {[
                { label: 'Total Colleges', value: stats.totalColleges },
                { label: 'Supported Colleges', value: stats.supportedColleges },
                { label: 'Total Branches', value: stats.totalBranches },
                { label: 'Phase 1 Entries', value: stats.phase1Rows },
                { label: 'Phase 2 Entries', value: stats.phase2Rows },
                { label: 'Final Phase Entries', value: stats.finalRows },
                { label: 'Dataset Year', value: APP_CONFIG.datasetYear || 2025 },
                { label: 'Dataset Version', value: APP_CONFIG.datasetVersion || '1.0.4' },
                { label: 'Last Updated', value: APP_CONFIG.datasetLastUpdated || 'June 2026' },
              ].map(item => (
                <View key={item.label} style={styles.statRow}>
                  <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{item.label}</Text>
                  <Text style={[styles.statValue, { color: theme.text }]}>{item.value ? item.value.toLocaleString() : 'N/A'}</Text>
                </View>
              ))}
            </GlassCard>
          )}

          {/* About */}
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>ABOUT</Text>
          <GlassCard style={styles.aboutCard}>
            <View style={styles.aboutHeader}>
              <LinearGradient colors={theme.gradientPrimary} style={styles.aboutIcon}>
                <Text style={styles.aboutEmoji}>⚡</Text>
              </LinearGradient>
              <View>
                <Text style={[styles.aboutName, { color: theme.text }]}>{APP_CONFIG.name}</Text>
                <Text style={[styles.aboutVersion, { color: theme.textMuted }]}>
                  Version {APP_CONFIG.version}
                </Text>
              </View>
            </View>
            <Text style={[styles.aboutDesc, { color: theme.textSecondary }]}>
              An offline TG EAPCET counseling assistant that predicts college allotment using official {APP_CONFIG.year} cutoff data. Built with ❤️ for Telangana EAPCET aspirants.
            </Text>

            <View style={styles.aboutFeatures}>
              {[
                { icon: 'cloud-offline', text: '100% Offline' },
                { icon: 'shield-checkmark', text: 'Official Data' },
                { icon: 'sparkles', text: 'ML-Powered' },
              ].map(f => (
                <View key={f.text} style={styles.aboutFeature}>
                  <Ionicons name={f.icon} size={18} color={theme.colors.primary} />
                  <Text style={[styles.aboutFeatureText, { color: theme.textSecondary }]}>{f.text}</Text>
                </View>
              ))}
            </View>
          </GlassCard>

          <Text style={[styles.footer, { color: theme.textMuted }]}>
            Data Source: TG EAPCET {APP_CONFIG.year} Official Cutoffs{'\n'}
            © {APP_CONFIG.year} EAPCET Predictor
          </Text>

        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 12,
  },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  sectionTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 8, marginTop: 24 },
  settingItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingLabel: { fontSize: 15, fontWeight: '500' },
  statsCard: { marginTop: 12 },
  statsTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  statLabel: { fontSize: 13 },
  statValue: { fontSize: 14, fontWeight: '700' },
  aboutCard: { marginBottom: 16 },
  aboutHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  aboutIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  aboutEmoji: { fontSize: 28 },
  aboutName: { fontSize: 18, fontWeight: '800' },
  aboutVersion: { fontSize: 12, marginTop: 2 },
  aboutDesc: { fontSize: 14, lineHeight: 22, marginBottom: 14 },
  aboutFeatures: { flexDirection: 'row', gap: 16 },
  aboutFeature: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  aboutFeatureText: { fontSize: 12, fontWeight: '600' },
  footer: { textAlign: 'center', fontSize: 11, lineHeight: 18, marginTop: 16 },
});
