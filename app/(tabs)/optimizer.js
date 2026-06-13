/**
 * Web Options Optimizer — DREAM / MODERATE / SAFE classification
 */
import React, { useState, useMemo, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { useData } from '../../src/context/DataContext';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { GradientButton } from '../../src/components/ui/GradientButton';
import { Badge } from '../../src/components/ui/Badge';
import { ConfidenceBar } from '../../src/components/ui/ConfidenceBar';
import { CATEGORIES, GENDERS } from '../../src/constants/categories';
import { rankCollegesForOptimizer } from '../../src/engine/mlEngine';
import { filterBySupportedColleges } from '../../src/utils/xlsxParser';
import { formatRank } from '../../src/utils/rankUtils';

export default function Optimizer() {
  const { theme } = useTheme();
  const { phase1, supportedCodes } = useData();

  const [rank, setRank] = useState('');
  const [category, setCategory] = useState('OC');
  const [gender, setGender] = useState('BOYS');
  const [results, setResults] = useState(null);
  const [activeTab, setActiveTab] = useState('safe');

  const supportedPhase1 = useMemo(() => {
    return filterBySupportedColleges(phase1, supportedCodes);
  }, [phase1, supportedCodes]);

  const handleOptimize = () => {
    if (!rank || isNaN(parseInt(rank))) return;
    const studentRank = parseInt(rank);
    const scored = rankCollegesForOptimizer({
      studentRank,
      category,
      gender,
      rows: supportedPhase1,
      phase: 'phase1',
    });
    setResults(scored);
  };

  const tabs = [
    { key: 'safe', label: 'Safe', count: results?.safe?.length || 0, color: '#10B981' },
    { key: 'moderate', label: 'Moderate', count: results?.moderate?.length || 0, color: '#F59E0B' },
    { key: 'dream', label: 'Dream', count: results?.dream?.length || 0, color: '#F43F5E' },
  ];

  const activeList = results?.[activeTab] || [];

  return (
    <LinearGradient colors={theme.gradientBg} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <Text style={[styles.title, { color: theme.text }]}>Web Options Optimizer</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Discover best colleges for your rank
          </Text>

          {/* Inputs */}
          <GlassCard style={styles.section}>
            <Text style={[styles.label, { color: theme.textMuted }]}>YOUR RANK</Text>
            <TextInput
              style={[styles.rankInput, {
                color: theme.text, backgroundColor: theme.inputBg, borderColor: theme.inputBorder,
              }]}
              value={rank}
              onChangeText={setRank}
              placeholder="Enter rank"
              placeholderTextColor={theme.inputPlaceholder}
              keyboardType="number-pad"
            />
          </GlassCard>

          <GlassCard style={styles.section}>
            <Text style={[styles.label, { color: theme.textMuted }]}>CATEGORY</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipRow}>
                {CATEGORIES.map(cat => (
                  <TouchableOpacity
                    key={cat.value}
                    onPress={() => setCategory(cat.value)}
                    style={[styles.chip, {
                      backgroundColor: category === cat.value ? theme.colors.primary + '20' : theme.inputBg,
                      borderColor: category === cat.value ? theme.colors.primary : theme.inputBorder,
                    }]}
                  >
                    <Text style={[styles.chipText, {
                      color: category === cat.value ? theme.colors.primary : theme.textSecondary,
                    }]}>{cat.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </GlassCard>

          <GlassCard style={styles.section}>
            <Text style={[styles.label, { color: theme.textMuted }]}>GENDER</Text>
            <View style={styles.genderRow}>
              {GENDERS.map(g => (
                <TouchableOpacity
                  key={g.value}
                  onPress={() => setGender(g.value)}
                  style={[styles.genderBtn, {
                    backgroundColor: gender === g.value ? theme.colors.primary + '15' : theme.inputBg,
                    borderColor: gender === g.value ? theme.colors.primary : theme.inputBorder,
                  }]}
                >
                  <Ionicons name={g.value === 'BOYS' ? 'male' : 'female'} size={18}
                    color={gender === g.value ? theme.colors.primary : theme.textMuted} />
                  <Text style={[styles.genderText, {
                    color: gender === g.value ? theme.colors.primary : theme.textSecondary,
                  }]}>{g.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>

          <GradientButton title="⚡ Analyze Options" onPress={handleOptimize} disabled={!rank} />

          {/* Results */}
          {results && (
            <>
              {/* Tab Buttons */}
              <View style={styles.tabRow}>
                {tabs.map(tab => (
                  <TouchableOpacity
                    key={tab.key}
                    onPress={() => setActiveTab(tab.key)}
                    style={[styles.tab, {
                      backgroundColor: activeTab === tab.key ? tab.color + '20' : theme.inputBg,
                      borderColor: activeTab === tab.key ? tab.color : theme.border,
                    }]}
                  >
                    <Text style={[styles.tabLabel, {
                      color: activeTab === tab.key ? tab.color : theme.textSecondary,
                    }]}>{tab.label}</Text>
                    <View style={[styles.tabCount, { backgroundColor: tab.color + '30' }]}>
                      <Text style={[styles.tabCountText, { color: tab.color }]}>{tab.count}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Results List */}
              <View style={styles.resultsList}>
                {activeList.length === 0 ? (
                  <GlassCard style={styles.emptyCard}>
                    <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                      No colleges in this category
                    </Text>
                  </GlassCard>
                ) : (
                  activeList.map((item, i) => (
                    <GlassCard key={`${item.instCode}__${item.branchCode}__${i}`} style={styles.resultCard}>
                      <View style={styles.resultHeader}>
                        <View style={styles.resultInfo}>
                          <Text style={[styles.resultName, { color: theme.text }]} numberOfLines={1}>
                            {item.collegeName}
                          </Text>
                          <Text style={[styles.resultBranch, { color: theme.textSecondary }]} numberOfLines={1}>
                            <Text style={{ fontWeight: '700' }}>{item.branchCode}</Text> — {item.branchName}
                          </Text>
                          <Text style={[styles.resultMeta, { color: theme.textMuted }]}>
                            {item.instCode} · {item.district}
                          </Text>
                        </View>
                        <Badge label={item.label} variant={item.label} />
                      </View>
                      <View style={styles.resultStats}>
                        <View style={styles.resultStat}>
                          <Text style={[styles.statLabel, { color: theme.textMuted }]}>Cutoff</Text>
                          <Text style={[styles.statValue, { color: '#10B981' }]}>{formatRank(item.cutoffRank)}</Text>
                        </View>
                        <View style={styles.resultStat}>
                          <Text style={[styles.statLabel, { color: theme.textMuted }]}>Rank Diff</Text>
                          <Text style={[styles.statValue, {
                            color: item.rankDiff >= 0 ? '#10B981' : '#F43F5E'
                          }]}>{item.rankDiff >= 0 ? '+' : ''}{formatRank(item.rankDiff)}</Text>
                        </View>
                      </View>
                      <ConfidenceBar score={item.confidence} label={item.label} compact />
                    </GlassCard>
                  ))
                )}
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 12 },
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5, marginBottom: 4 },
  subtitle: { fontSize: 14, marginBottom: 20 },
  section: { marginBottom: 14 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginBottom: 10 },
  rankInput: { fontSize: 20, fontWeight: '700', padding: 14, borderRadius: 14, borderWidth: 1.5, textAlign: 'center' },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1.5 },
  chipText: { fontSize: 13, fontWeight: '600' },
  genderRow: { flexDirection: 'row', gap: 10 },
  genderBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14, borderRadius: 14, borderWidth: 1.5,
  },
  genderText: { fontSize: 14, fontWeight: '600' },
  tabRow: { flexDirection: 'row', gap: 8, marginTop: 20, marginBottom: 14 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
  tabLabel: { fontSize: 12, fontWeight: '700' },
  tabCount: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: 8 },
  tabCountText: { fontSize: 11, fontWeight: '700' },
  resultsList: { gap: 10 },
  resultCard: { marginBottom: 0 },
  resultHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  resultInfo: { flex: 1, marginRight: 8 },
  resultName: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  resultBranch: { fontSize: 12, marginBottom: 2 },
  resultMeta: { fontSize: 11 },
  resultStats: { flexDirection: 'row', gap: 20, marginBottom: 10 },
  resultStat: {},
  statLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 0.4, marginBottom: 2 },
  statValue: { fontSize: 16, fontWeight: '800' },
  emptyCard: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 14 },
  moreText: { textAlign: 'center', fontSize: 13, marginTop: 12 },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginBottom: 10,
    marginTop: 6,
  },
  sortLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  sortButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  sortBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  sortBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
