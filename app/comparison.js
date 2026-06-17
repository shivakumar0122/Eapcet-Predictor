/**
 * College Comparison Screen — compare two colleges side-by-side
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
import { getAllCutoffs } from '../src/engine/counselingEngine';
import { formatRank, normalizeString } from '../src/utils/rankUtils';
import { CATEGORY_COLUMNS } from '../src/constants/categories';

export default function Comparison() {
  const { theme } = useTheme();
  const router = useRouter();
  const { phase1, indexes, colleges } = useData();

  const [collegeA, setCollegeA] = useState(null);
  const [collegeB, setCollegeB] = useState(null);
  const [branchA, setBranchA] = useState(null);
  const [branchB, setBranchB] = useState(null);
  const [showPicker, setShowPicker] = useState(null); // 'A_college'|'A_branch'|'B_college'|'B_branch'
  const [search, setSearch] = useState('');

  const getBranches = (college) => {
    if (!college) return [];
    const branches = new Map();
    for (const row of phase1) {
      const code = (row['INST CODE'] || row['INSTCODE'] || '').trim().toUpperCase();
      if (code === college.instCode) {
        const bCode = (row['BRANCH CODE'] || row['BRANCHCODE'] || '').trim().toUpperCase();
        const bName = (row['BRANCH NAME'] || row['BRANCH'] || '').trim();
        if (!branches.has(bCode)) branches.set(bCode, { branchCode: bCode, branchName: bName });
      }
    }
    return Array.from(branches.values());
  };

  const branchesA = useMemo(() => getBranches(collegeA), [collegeA, phase1]);
  const branchesB = useMemo(() => getBranches(collegeB), [collegeB, phase1]);

  const cutoffsA = useMemo(() => {
    if (!collegeA || !branchA) return null;
    return getAllCutoffs({ instCode: collegeA.instCode, branchCode: branchA.branchCode, indexes });
  }, [collegeA, branchA, indexes]);

  const cutoffsB = useMemo(() => {
    if (!collegeB || !branchB) return null;
    return getAllCutoffs({ instCode: collegeB.instCode, branchCode: branchB.branchCode, indexes });
  }, [collegeB, branchB, indexes]);

  const filteredColleges = useMemo(() => {
    if (!search.trim()) return colleges.slice(0, 40);
    const q = normalizeString(search);
    return colleges.filter(c =>
      normalizeString(c.name).includes(q) || normalizeString(c.instCode).includes(q)
    ).slice(0, 40);
  }, [search, colleges]);

  const canCompare = cutoffsA && cutoffsB;

  const getPickerData = () => {
    if (showPicker === 'A_branch') return branchesA;
    if (showPicker === 'B_branch') return branchesB;
    return filteredColleges;
  };

  const handlePickerSelect = (item) => {
    if (showPicker === 'A_college') { setCollegeA(item); setBranchA(null); }
    if (showPicker === 'B_college') { setCollegeB(item); setBranchB(null); }
    if (showPicker === 'A_branch') setBranchA(item);
    if (showPicker === 'B_branch') setBranchB(item);
    setShowPicker(null);
  };

  return (
    <LinearGradient colors={theme.gradientBg} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Compare Colleges</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* College A */}
          <GlassCard style={styles.pickerCard} variant="elevated">
            <Text style={[styles.pickerLabel, { color: '#3b66ff' }]}>COLLEGE A</Text>
            <TouchableOpacity
              onPress={() => { setShowPicker('A_college'); setSearch(''); }}
              style={[styles.picker, { borderColor: theme.border, backgroundColor: theme.inputBg }]}
            >
              <Text style={[styles.pickerText, { color: collegeA ? theme.text : theme.textMuted }]} numberOfLines={1}>
                {collegeA ? collegeA.name : 'Select College'}
              </Text>
              <Ionicons name="chevron-down" size={16} color={theme.textMuted} />
            </TouchableOpacity>
            {collegeA && (
              <TouchableOpacity
                onPress={() => setShowPicker('A_branch')}
                style={[styles.picker, { borderColor: theme.border, backgroundColor: theme.inputBg }]}
              >
                <Text style={[styles.pickerText, { color: branchA ? theme.text : theme.textMuted }]} numberOfLines={1}>
                  {branchA ? branchA.branchName : 'Select Branch'}
                </Text>
                <Ionicons name="chevron-down" size={16} color={theme.textMuted} />
              </TouchableOpacity>
            )}
          </GlassCard>

          {/* VS Divider */}
          <View style={styles.vsRow}>
            <View style={[styles.vsLine, { backgroundColor: theme.border }]} />
            <View style={[styles.vsBadge, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
              <Text style={[styles.vsText, { color: theme.textSecondary }]}>VS</Text>
            </View>
            <View style={[styles.vsLine, { backgroundColor: theme.border }]} />
          </View>

          {/* College B */}
          <GlassCard style={styles.pickerCard} variant="elevated">
            <Text style={[styles.pickerLabel, { color: '#7C3AED' }]}>COLLEGE B</Text>
            <TouchableOpacity
              onPress={() => { setShowPicker('B_college'); setSearch(''); }}
              style={[styles.picker, { borderColor: theme.border, backgroundColor: theme.inputBg }]}
            >
              <Text style={[styles.pickerText, { color: collegeB ? theme.text : theme.textMuted }]} numberOfLines={1}>
                {collegeB ? collegeB.name : 'Select College'}
              </Text>
              <Ionicons name="chevron-down" size={16} color={theme.textMuted} />
            </TouchableOpacity>
            {collegeB && (
              <TouchableOpacity
                onPress={() => setShowPicker('B_branch')}
                style={[styles.picker, { borderColor: theme.border, backgroundColor: theme.inputBg }]}
              >
                <Text style={[styles.pickerText, { color: branchB ? theme.text : theme.textMuted }]} numberOfLines={1}>
                  {branchB ? branchB.branchName : 'Select Branch'}
                </Text>
                <Ionicons name="chevron-down" size={16} color={theme.textMuted} />
              </TouchableOpacity>
            )}
          </GlassCard>

          {/* Comparison Table */}
          {canCompare && (
            <View style={styles.compareSection}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Cutoff Comparison (Phase 1)</Text>
              <GlassCard noPadding>
                {/* Header */}
                <View style={[styles.tableHeader, { backgroundColor: theme.glass }]}>
                  <Text style={[styles.tableHeaderText, { color: theme.textMuted, flex: 1.2 }]}>Category</Text>
                  <Text style={[styles.tableHeaderText, { color: '#3b66ff', flex: 1 }]}>College A</Text>
                  <Text style={[styles.tableHeaderText, { color: '#7C3AED', flex: 1 }]}>College B</Text>
                </View>
                {CATEGORY_COLUMNS.map(col => {
                  const valA = cutoffsA?.phase1?.[col];
                  const valB = cutoffsB?.phase1?.[col];
                  if (valA == null && valB == null) return null;
                  const better = valA && valB ? (valA >= valB ? 'A' : 'B') : null;
                  return (
                    <View key={col} style={[styles.tableRow, { borderTopColor: theme.border }]}>
                      <Text style={[styles.catText, { color: theme.textSecondary, flex: 1.2 }]}>{col}</Text>
                      <Text style={[styles.valText, {
                        color: better === 'A' ? '#10B981' : theme.text, flex: 1,
                        fontWeight: better === 'A' ? '800' : '600',
                      }]}>{valA ? formatRank(valA) : '—'}</Text>
                      <Text style={[styles.valText, {
                        color: better === 'B' ? '#10B981' : theme.text, flex: 1,
                        fontWeight: better === 'B' ? '800' : '600',
                      }]}>{valB ? formatRank(valB) : '—'}</Text>
                    </View>
                  );
                })}
              </GlassCard>

              {/* College Info */}
              <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 20 }]}>College Details</Text>
              <View style={styles.detailsRow}>
                {[
                  { college: collegeA, branch: branchA, color: '#3b66ff', label: 'A' },
                  { college: collegeB, branch: branchB, color: '#7C3AED', label: 'B' },
                ].map(({ college, branch, color, label }) => (
                  <GlassCard key={label} style={styles.detailCard}>
                    <Badge label={label} variant="primary" small />
                    <Text style={[styles.detailName, { color: theme.text }]} numberOfLines={2}>{college.name}</Text>
                    <Text style={[styles.detailSub, { color: theme.textMuted }]}>{college.instCode}</Text>
                    <Text style={[styles.detailSub, { color: theme.textMuted }]}>{college.place || college.district}</Text>
                    <Text style={[styles.detailSub, { color: theme.textSecondary }]}>{branch.branchName}</Text>
                  </GlassCard>
                ))}
              </View>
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
                    {showPicker?.includes('college') ? 'Select College' : 'Select Branch'}
                  </Text>
                  <TouchableOpacity onPress={() => setShowPicker(null)}>
                    <Ionicons name="close" size={24} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>
                {showPicker?.includes('college') && (
                  <SearchBar value={search} onChangeText={setSearch} placeholder="Search..." style={{ marginHorizontal: 20, marginBottom: 10 }} />
                )}
                <FlatList
                  data={getPickerData()}
                  keyExtractor={item => item.instCode || item.branchCode}
                  style={{ paddingHorizontal: 20 }}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      onPress={() => handlePickerSelect(item)}
                      style={[styles.modalItem, { borderBottomColor: theme.border }]}
                    >
                      <Text style={[styles.modalItemName, { color: theme.text }]}>
                        {item.name || item.branchName}
                      </Text>
                      <Text style={[styles.modalItemSub, { color: theme.textMuted }]}>
                        {item.instCode || item.branchCode} {item.place ? `· ${item.place}` : ''}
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  pickerCard: { marginBottom: 4 },
  pickerLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: 10 },
  picker: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
  pickerText: { fontSize: 14, fontWeight: '500', flex: 1 },
  vsRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 12 },
  vsLine: { flex: 1, height: 1 },
  vsBadge: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 999, borderWidth: 1, marginHorizontal: 12 },
  vsText: { fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  compareSection: { marginTop: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  tableHeader: { flexDirection: 'row', padding: 12 },
  tableHeaderText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  tableRow: { flexDirection: 'row', paddingVertical: 10, paddingHorizontal: 12, borderTopWidth: 1 },
  catText: { fontSize: 12 },
  valText: { fontSize: 13 },
  detailsRow: { flexDirection: 'row', gap: 10 },
  detailCard: { flex: 1, gap: 4 },
  detailName: { fontSize: 13, fontWeight: '600' },
  detailSub: { fontSize: 11 },
  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalContent: { height: '80%', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 14 },
  modalTitle: { fontSize: 20, fontWeight: '700' },
  modalItem: { paddingVertical: 14, borderBottomWidth: 1 },
  modalItemName: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  modalItemSub: { fontSize: 12 },
});
