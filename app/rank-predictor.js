/**
 * Rank Predictor Screen
 * Shows required rank for a specific college + branch
 */
import React, { useState, useMemo } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, FlatList, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { useData } from '../src/context/DataContext';
import { GlassCard } from '../src/components/ui/GlassCard';
import { SearchBar } from '../src/components/ui/SearchBar';
import { Badge } from '../src/components/ui/Badge';
import { getRankRequirement } from '../src/engine/counselingEngine';
import { formatRank } from '../src/utils/rankUtils';
import { CATEGORIES, GENDERS } from '../src/constants/categories';

export default function RankPredictor() {
  const { theme } = useTheme();
  const router = useRouter();
  const { phase1, indexes, colleges } = useData();

  const [selectedCollege, setSelectedCollege] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [category, setCategory] = useState('OC');
  const [gender, setGender] = useState('BOYS');
  const [showPicker, setShowPicker] = useState(null); // 'college' | 'branch'
  const [search, setSearch] = useState('');

  // Branches for selected college
  const collegeBranches = useMemo(() => {
    if (!selectedCollege) return [];
    const instCode = selectedCollege.instCode;
    const branchSet = new Map();
    for (const row of phase1) {
      const code = (row['INST CODE'] || row['INSTCODE'] || '').trim().toUpperCase();
      if (code === instCode) {
        const bCode = (row['BRANCH CODE'] || row['BRANCHCODE'] || '').trim().toUpperCase();
        const bName = (row['BRANCH NAME'] || row['BRANCH'] || '').trim();
        if (!branchSet.has(bCode)) {
          branchSet.set(bCode, { branchCode: bCode, branchName: bName });
        }
      }
    }
    return Array.from(branchSet.values());
  }, [selectedCollege, phase1]);

  // Compute required rank
  const rankReq = useMemo(() => {
    if (!selectedCollege || !selectedBranch) return null;
    return getRankRequirement({
      instCode: selectedCollege.instCode,
      branchCode: selectedBranch.branchCode,
      category, gender, indexes,
    });
  }, [selectedCollege, selectedBranch, category, gender, indexes]);

  // Search colleges
  const filteredColleges = useMemo(() => {
    if (!search.trim()) return colleges.slice(0, 40);
    const q = search.toLowerCase();
    return colleges.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.instCode.toLowerCase().includes(q)
    ).slice(0, 40);
  }, [search, colleges]);

  return (
    <LinearGradient colors={theme.gradientBg} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Rank Predictor</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Find the minimum rank needed for any college + branch
          </Text>

          {/* College Picker */}
          <TouchableOpacity
            onPress={() => { setShowPicker('college'); setSearch(''); }}
            style={[styles.picker, { backgroundColor: theme.bgCard, borderColor: theme.border }]}
          >
            <Ionicons name="school-outline" size={20} color={theme.textMuted} />
            <Text style={[styles.pickerText, {
              color: selectedCollege ? theme.text : theme.textMuted,
            }]} numberOfLines={1}>
              {selectedCollege ? selectedCollege.name : 'Select College'}
            </Text>
            <Ionicons name="chevron-down" size={18} color={theme.textMuted} />
          </TouchableOpacity>

          {/* Branch Picker */}
          <TouchableOpacity
            onPress={() => selectedCollege && setShowPicker('branch')}
            disabled={!selectedCollege}
            style={[styles.picker, {
              backgroundColor: theme.bgCard, borderColor: theme.border,
              opacity: selectedCollege ? 1 : 0.5,
            }]}
          >
            <Ionicons name="git-branch-outline" size={20} color={theme.textMuted} />
            <Text style={[styles.pickerText, {
              color: selectedBranch ? theme.text : theme.textMuted,
            }]} numberOfLines={1}>
              {selectedBranch ? selectedBranch.branchName : 'Select Branch'}
            </Text>
            <Ionicons name="chevron-down" size={18} color={theme.textMuted} />
          </TouchableOpacity>

          {/* Category */}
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

          {/* Gender */}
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

          {/* Results */}
          {rankReq && (
            <View style={styles.results}>
              <Text style={[styles.resultsTitle, { color: theme.text }]}>Required Rank</Text>
              <Text style={[styles.resultsSubtitle, { color: theme.textSecondary }]}>
                {selectedCollege?.name} · {selectedBranch?.branchName}
              </Text>

              {[
                { label: 'Phase 1', rank: rankReq.phase1, gradient: ['#1a45ff', '#3b66ff'] },
                { label: 'Phase 2', rank: rankReq.phase2, gradient: ['#7C3AED', '#8B5CF6'] },
                { label: 'Special Round', rank: rankReq.finalphase, gradient: ['#059669', '#10B981'] },
              ].map(phase => (
                <GlassCard key={phase.label} style={styles.rankCard}>
                  <View style={styles.rankRow}>
                    <LinearGradient colors={phase.gradient} style={styles.rankTag}>
                      <Text style={styles.rankTagText}>{phase.label}</Text>
                    </LinearGradient>
                    <View style={styles.rankValueWrap}>
                      {phase.rank ? (
                        <>
                          <Text style={[styles.rankLabel, { color: theme.textMuted }]}>Cutoff Rank</Text>
                          <Text style={[styles.rankValue, { color: theme.text }]}>
                            {formatRank(phase.rank)}
                          </Text>
                        </>
                      ) : (
                        <Text style={[styles.noData, { color: theme.textMuted }]}>No data</Text>
                      )}
                    </View>
                  </View>
                </GlassCard>
              ))}
            </View>
          )}
        </ScrollView>

        {/* Picker Modal */}
        <Modal visible={showPicker !== null} animationType="slide" transparent>
          <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.7)' }]}>
            <View style={[styles.modalContent, { backgroundColor: theme.bg }]}>
              <SafeAreaView style={{ flex: 1 }}>
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>
                    {showPicker === 'college' ? 'Select College' : 'Select Branch'}
                  </Text>
                  <TouchableOpacity onPress={() => setShowPicker(null)}>
                    <Ionicons name="close" size={24} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>

                {showPicker === 'college' && (
                  <SearchBar value={search} onChangeText={setSearch} placeholder="Search colleges..." style={{ marginHorizontal: 20, marginBottom: 10 }} />
                )}

                <FlatList
                  data={showPicker === 'college' ? filteredColleges : collegeBranches}
                  keyExtractor={item => showPicker === 'college' ? item.instCode : item.branchCode}
                  style={{ paddingHorizontal: 20 }}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      onPress={() => {
                        if (showPicker === 'college') {
                          setSelectedCollege(item);
                          setSelectedBranch(null);
                        } else {
                          setSelectedBranch(item);
                        }
                        setShowPicker(null);
                      }}
                      style={[styles.modalItem, { borderBottomColor: theme.border }]}
                    >
                      <Text style={[styles.modalItemName, { color: theme.text }]}>
                        {showPicker === 'college' ? item.name : item.branchName}
                      </Text>
                      <Text style={[styles.modalItemSub, { color: theme.textMuted }]}>
                        {showPicker === 'college' ? `${item.instCode} · ${item.place}` : item.branchCode}
                      </Text>
                    </TouchableOpacity>
                  )}
                />
              </SafeAreaView>
            </View>
          </View>
        </Modal>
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
  subtitle: { fontSize: 14, marginBottom: 20 },
  picker: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 16, borderRadius: 14, borderWidth: 1.5, marginBottom: 12,
  },
  pickerText: { flex: 1, fontSize: 15, fontWeight: '500' },
  section: { marginBottom: 12 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginBottom: 10 },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1.5 },
  chipText: { fontSize: 13, fontWeight: '600' },
  genderRow: { flexDirection: 'row', gap: 10 },
  genderBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 14, borderWidth: 1.5 },
  genderText: { fontSize: 14, fontWeight: '600' },
  // Results
  results: { marginTop: 20 },
  resultsTitle: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  resultsSubtitle: { fontSize: 13, marginBottom: 16 },
  rankCard: { marginBottom: 10 },
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  rankTag: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999 },
  rankTagText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  rankValueWrap: { flex: 1 },
  rankLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 0.4, marginBottom: 2 },
  rankValue: { fontSize: 26, fontWeight: '800' },
  noData: { fontSize: 14 },
  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalContent: { height: '80%', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 14 },
  modalTitle: { fontSize: 20, fontWeight: '700' },
  modalItem: { paddingVertical: 14, borderBottomWidth: 1 },
  modalItemName: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  modalItemSub: { fontSize: 12 },
});
