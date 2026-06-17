/**
 * College Comparison Screen — compare two colleges side-by-side
 */
import React, { useState, useMemo, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, FlatList, Modal, Alert,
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

  const [slots, setSlots] = useState([
    { id: '1', college: null, branch: null, cutoffs: null },
    { id: '2', college: null, branch: null, cutoffs: null },
  ]);
  const [activeSlotId, setActiveSlotId] = useState(null);
  const [showPicker, setShowPicker] = useState(null); // 'college' | 'branch' | null
  const [search, setSearch] = useState('');

  const getBranchesForCollege = useCallback((college) => {
    if (!college) return [];
    const branches = new Map();
    for (const row of phase1) {
      const code = (row['INST CODE'] || row['INSTCODE'] || '').trim().toUpperCase();
      if (code === college.instCode) {
        const bCode = (row['BRANCH CODE'] || row['BRANCHCODE'] || '').trim().toUpperCase();
        const bName = (row['BRANCH NAME'] || row['BRANCH'] || '').trim();
        if (!branches.has(bCode)) {
          branches.set(bCode, { branchCode: bCode, branchName: bName });
        }
      }
    }
    return Array.from(branches.values());
  }, [phase1]);

  const activeSlot = slots.find(s => s.id === activeSlotId);
  const activeBranches = useMemo(() => {
    if (!activeSlot || !activeSlot.college) return [];
    return getBranchesForCollege(activeSlot.college);
  }, [activeSlot, getBranchesForCollege]);

  const filteredColleges = useMemo(() => {
    if (!search.trim()) return colleges.slice(0, 40);
    const q = normalizeString(search);
    return colleges.filter(c =>
      normalizeString(c.name).includes(q) || normalizeString(c.instCode).includes(q)
    ).slice(0, 40);
  }, [search, colleges]);

  const configuredSlots = useMemo(() => {
    return slots.filter(s => s.college && s.branch && s.cutoffs);
  }, [slots]);

  const canCompare = configuredSlots.length >= 2;

  const getPickerData = () => {
    if (showPicker === 'branch') return activeBranches;
    return filteredColleges;
  };

  const handlePickerSelect = (item) => {
    if (!activeSlotId || !showPicker) return;

    setSlots(current =>
      current.map(s => {
        if (s.id !== activeSlotId) return s;

        if (showPicker === 'college') {
          return { ...s, college: item, branch: null, cutoffs: null };
        } else {
          const cutoffs = getAllCutoffs({
            instCode: s.college.instCode,
            branchCode: item.branchCode,
            indexes,
          });
          return { ...s, branch: item, cutoffs };
        }
      })
    );

    setShowPicker(null);
    setActiveSlotId(null);
  };

  const handleAddSlot = () => {
    if (slots.length >= 4) {
      Alert.alert('Limit Reached', 'You can compare at most 4 colleges at once.');
      return;
    }
    const nextId = (Math.max(...slots.map(s => parseInt(s.id))) + 1).toString();
    setSlots(current => [
      ...current,
      { id: nextId, college: null, branch: null, cutoffs: null },
    ]);
  };

  const handleRemoveSlot = (id) => {
    if (slots.length <= 2) {
      setSlots(current =>
        current.map(s => (s.id === id ? { ...s, college: null, branch: null, cutoffs: null } : s))
      );
    } else {
      setSlots(current => current.filter(s => s.id !== id));
    }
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
          {/* Slots List */}
          {slots.map((slot, idx) => (
            <React.Fragment key={slot.id}>
              {idx > 0 && (
                <View style={styles.vsRow}>
                  <View style={[styles.vsLine, { backgroundColor: theme.border }]} />
                  <View style={[styles.vsBadge, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
                    <Text style={[styles.vsText, { color: theme.textSecondary }]}>VS</Text>
                  </View>
                  <View style={[styles.vsLine, { backgroundColor: theme.border }]} />
                </View>
              )}
              
              <GlassCard style={styles.pickerCard} variant="elevated">
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <Text style={[styles.pickerLabel, { color: idx === 0 ? '#3b66ff' : idx === 1 ? '#7C3AED' : idx === 2 ? '#EC4899' : '#F59E0B' }]}>
                    COLLEGE {idx + 1}
                  </Text>
                  {(slots.length > 2 || slot.college) && (
                    <TouchableOpacity onPress={() => handleRemoveSlot(slot.id)}>
                      <Ionicons name="close-circle-outline" size={20} color="#F43F5E" />
                    </TouchableOpacity>
                  )}
                </View>
                
                <TouchableOpacity
                  onPress={() => { setActiveSlotId(slot.id); setShowPicker('college'); setSearch(''); }}
                  style={[styles.picker, { borderColor: theme.border, backgroundColor: theme.inputBg }]}
                >
                  <Text style={[styles.pickerText, { color: slot.college ? theme.text : theme.textMuted }]} numberOfLines={1}>
                    {slot.college ? slot.college.name : 'Select College'}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color={theme.textMuted} />
                </TouchableOpacity>
                
                {slot.college && (
                  <TouchableOpacity
                    onPress={() => { setActiveSlotId(slot.id); setShowPicker('branch'); }}
                    style={[styles.picker, { borderColor: theme.border, backgroundColor: theme.inputBg, marginBottom: 4 }]}
                  >
                    <Text style={[styles.pickerText, { color: slot.branch ? theme.text : theme.textMuted }]} numberOfLines={1}>
                      {slot.branch ? slot.branch.branchName : 'Select Branch'}
                    </Text>
                    <Ionicons name="chevron-down" size={16} color={theme.textMuted} />
                  </TouchableOpacity>
                )}
              </GlassCard>
            </React.Fragment>
          ))}

          {/* Add Slot Button */}
          {slots.length < 4 && (
            <TouchableOpacity
              onPress={handleAddSlot}
              style={[
                styles.picker,
                {
                  borderColor: theme.colors.primary + '50',
                  borderStyle: 'dashed',
                  borderWidth: 1.5,
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 16,
                  marginTop: 12,
                  marginBottom: 10,
                  flexDirection: 'row',
                  gap: 8,
                }
              ]}
            >
              <Ionicons name="add-circle" size={20} color={theme.colors.primary} />
              <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>Add College to Compare</Text>
            </TouchableOpacity>
          )}

          {/* Comparison Table */}
          {canCompare && (
            <View style={styles.compareSection}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Cutoff Comparison (Phase 1)</Text>
              
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
                <GlassCard noPadding style={{ minWidth: 320 }}>
                  {/* Header */}
                  <View style={[styles.tableHeader, { backgroundColor: theme.glass }]}>
                    <Text style={[styles.tableHeaderText, { color: theme.textMuted, width: 100 }]}>Category</Text>
                    {configuredSlots.map(slot => (
                      <Text key={slot.id} style={[styles.tableHeaderText, { color: theme.colors.primary, width: 110, textAlign: 'center' }]} numberOfLines={1}>
                        {slot.college.instCode} - {slot.branch.branchCode}
                      </Text>
                    ))}
                  </View>

                  {/* Rows */}
                  {CATEGORY_COLUMNS.map(col => {
                    const hasData = configuredSlots.some(s => s.cutoffs?.phase1?.[col] != null);
                    if (!hasData) return null;

                    let minRank = Infinity;
                    let bestSlotId = null;

                    configuredSlots.forEach(s => {
                      const val = s.cutoffs?.phase1?.[col];
                      if (val != null && val < minRank) {
                        minRank = val;
                        bestSlotId = s.id;
                      }
                    });

                    return (
                      <View key={col} style={[styles.tableRow, { borderTopColor: theme.border }]}>
                        <Text style={[styles.catText, { color: theme.textSecondary, width: 100 }]}>{col}</Text>
                        {configuredSlots.map(slot => {
                          const val = slot.cutoffs?.phase1?.[col];
                          const isBest = slot.id === bestSlotId && minRank !== Infinity;
                          return (
                            <Text
                              key={slot.id}
                              style={[
                                styles.valText,
                                {
                                  width: 110,
                                  textAlign: 'center',
                                  color: isBest ? '#10B981' : theme.text,
                                  fontWeight: isBest ? '800' : '600',
                                }
                              ]}
                            >
                              {val ? formatRank(val) : '—'}
                            </Text>
                          );
                        })}
                      </View>
                    );
                  })}
                </GlassCard>
              </ScrollView>

              {/* College Details cards */}
              <Text style={[styles.sectionTitle, { color: theme.text }]}>College Details</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  {configuredSlots.map((slot, idx) => (
                    <GlassCard key={slot.id} style={[styles.detailCard, { width: 180 }]}>
                      <Badge label={`College ${idx + 1}`} variant="primary" small />
                      <Text style={[styles.detailName, { color: theme.text }]} numberOfLines={2}>
                        {slot.college.name}
                      </Text>
                      <Text style={[styles.detailSub, { color: theme.textMuted }]}>{slot.college.instCode}</Text>
                      <Text style={[styles.detailSub, { color: theme.textMuted }]}>
                        {slot.college.place || slot.college.district}
                      </Text>
                      <Text style={[styles.detailSub, { color: theme.textSecondary }]} numberOfLines={1}>
                        {slot.branch.branchName}
                      </Text>
                    </GlassCard>
                  ))}
                </View>
              </ScrollView>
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
                  <TouchableOpacity onPress={() => { setShowPicker(null); setActiveSlotId(null); }}>
                    <Ionicons name="close" size={24} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>
                {showPicker === 'college' && (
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
