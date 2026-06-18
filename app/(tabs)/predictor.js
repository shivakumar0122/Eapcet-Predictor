/**
 * Predictor Screen — College Predictor with web options
 */
import React, { useState, useMemo, useCallback, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput,
  FlatList, Alert, KeyboardAvoidingView, Platform, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { useData } from '../../src/context/DataContext';
import { usePredictor } from '../../src/context/PredictorContext';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { GradientButton } from '../../src/components/ui/GradientButton';
import { SearchBar } from '../../src/components/ui/SearchBar';
import { WebOptionItem } from '../../src/components/predictor/WebOptionItem';
import DraggableFlatList, { ScaleDecorator } from 'react-native-draggable-flatlist';
import { CATEGORIES, GENDERS } from '../../src/constants/categories';
import { runFullSimulation } from '../../src/engine/counselingEngine';
import { predictConfidence, rankCollegesForOptimizer } from '../../src/engine/mlEngine';
import { getCutoffKey, normalizeString } from '../../src/utils/rankUtils';
import { Badge } from '../../src/components/ui/Badge';

export default function Predictor() {
  const { theme } = useTheme();
  const { phase1, indexes, colleges, branches, supportedCodes } = useData();
  const {
    rank, category, gender, webOptions,
    setRank, setCategory, setGender,
    addWebOption, removeWebOption, clearWebOptions,
    reorderWebOptions,
  } = usePredictor();
  const router = useRouter();

  const handleBranchPress = useCallback((item, isAdded) => {
    if (isAdded) {
      const found = webOptions.find(o => o.instCode === item.instCode && o.branchCode === item.branchCode);
      if (found) {
        removeWebOption(found.id);
      }
    } else {
      addWebOption(item);
    }
  }, [webOptions, addWebOption, removeWebOption]);

  const handleMoveUp = useCallback((index) => {
    if (index === 0) return;
    const newOptions = [...webOptions];
    const temp = newOptions[index];
    newOptions[index] = newOptions[index - 1];
    newOptions[index - 1] = temp;
    reorderWebOptions(newOptions);
  }, [webOptions, reorderWebOptions]);

  const handleMoveDown = useCallback((index) => {
    if (index === webOptions.length - 1) return;
    const newOptions = [...webOptions];
    const temp = newOptions[index];
    newOptions[index] = newOptions[index + 1];
    newOptions[index + 1] = temp;
    reorderWebOptions(newOptions);
  }, [webOptions, reorderWebOptions]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCollege, setSelectedCollege] = useState(null);

  const [showAutoGenModal, setShowAutoGenModal] = useState(false);
  const [autoGenOptions, setAutoGenOptions] = useState([]);

  // Available college+branch combos for adding
  const availableOptions = useMemo(() => {
    if (!selectedCollege) return [];
    const instCode = selectedCollege.instCode;
    return phase1
      .filter(row => {
        const code = (row['INST CODE'] || row['INSTCODE'] || '').trim().toUpperCase();
        return code === instCode;
      })
      .map(row => ({
        instCode,
        branchCode: (row['BRANCH CODE'] || row['BRANCHCODE'] || '').trim().toUpperCase(),
        branchName: (row['BRANCH NAME'] || row['BRANCH'] || '').trim(),
        collegeName: selectedCollege.name,
      }));
  }, [selectedCollege, phase1]);

  // Search colleges (all colleges, not just supported ones, for transparency)
  const filteredColleges = useMemo(() => {
    if (!searchQuery.trim()) return colleges;
    const q = normalizeString(searchQuery);
    return colleges.filter(c =>
      normalizeString(c.name).includes(q) ||
      normalizeString(c.instCode).includes(q) ||
      (c.place && normalizeString(c.place).includes(q))
    );
  }, [searchQuery, colleges]);

  const handlePredict = () => {
    const studentRank = parseInt(rank);
    if (!rank || isNaN(studentRank) || studentRank <= 0) {
      Alert.alert('Invalid Rank', 'Please enter a valid positive rank (greater than 0).');
      return;
    }
    if (studentRank > 200000) {
      Alert.alert('Invalid Rank', 'Ranks above 200,000 are not valid for TG EAPCET. Please enter a lower rank.');
      return;
    }
    if (webOptions.length === 0) {
      Alert.alert('Add Options', 'Add at least one web option to predict.');
      return;
    }

    // Run counseling simulation
    const results = runFullSimulation({
      studentRank,
      category,
      gender,
      webOptions,
      indexes,
    });

    // Add ML confidence for allocated options
    const cutoffKey = getCutoffKey(category, gender);
    const enrichPhase = (phaseResult, phaseKey) => {
      const enrichedOptions = phaseResult.optionResults.map(opt => {
        const ml = predictConfidence({
          studentRank,
          cutoffRank: opt.cutoffRank,
          category,
          gender,
          phase: phaseKey,
        });
        return { ...opt, ml };
      });

      let allocatedMl = null;
      if (phaseResult.allocated && phaseResult.allocatedOption) {
        allocatedMl = predictConfidence({
          studentRank,
          cutoffRank: phaseResult.allocatedOption.cutoffRank,
          category,
          gender,
          phase: phaseKey,
        });
      }

      return {
        ...phaseResult,
        optionResults: enrichedOptions,
        allocatedMl,
      };
    };

    const enrichedResults = {
      phase1: enrichPhase(results.phase1, 'phase1'),
      phase2: enrichPhase(results.phase2, 'phase2'),
      finalphase: enrichPhase(results.finalphase, 'finalphase'),
      studentRank,
      category,
      gender,
      webOptions,
    };

    // Navigate to results
    router.push({
      pathname: '/results',
      params: { data: JSON.stringify(enrichedResults) },
    });
  };

  const handleAutoGenerate = () => {
    const studentRank = parseInt(rank);
    if (!rank || isNaN(studentRank) || studentRank <= 0) {
      Alert.alert('Enter Rank First', 'Please enter a valid rank to generate tailored options.');
      return;
    }
    if (studentRank > 200000) {
      Alert.alert('Invalid Rank', 'Ranks above 200,000 are not valid for TG EAPCET.');
      return;
    }

    // Run prediction on all phase1 rows
    const scored = rankCollegesForOptimizer({
      studentRank,
      category,
      gender,
      rows: phase1,
      phase: 'phase1',
    });

    // Take top 6 of each group (Safe, Moderate, Dream)
    const ambitiousList = (scored.dream || []).slice(0, 6);
    const moderateList = (scored.moderate || []).slice(0, 6);
    const safeList = (scored.safe || []).slice(0, 6);

    const generated = [
      ...ambitiousList.map(item => ({ ...item, typeLabel: 'Ambitious (Dream)', checked: true })),
      ...moderateList.map(item => ({ ...item, typeLabel: 'Moderate', checked: true })),
      ...safeList.map(item => ({ ...item, typeLabel: 'Safe', checked: true })),
    ];

    if (generated.length === 0) {
      Alert.alert('No Options Found', 'No suitable options were found for your rank and category.');
      return;
    }

    setAutoGenOptions(generated);
    setShowAutoGenModal(true);
  };

  const toggleAutoGenOption = useCallback((index) => {
    setAutoGenOptions(current => {
      const updated = [...current];
      updated[index] = { ...updated[index], checked: !updated[index].checked };
      return updated;
    });
  }, []);

  const importAutoGenOptions = useCallback(() => {
    const selected = autoGenOptions.filter(o => o.checked);
    if (selected.length === 0) {
      Alert.alert('Select Options', 'Please select at least one option to add.');
      return;
    }
    
    selected.forEach(item => {
      addWebOption({
        instCode: item.instCode,
        branchCode: item.branchCode,
        collegeName: item.collegeName,
        branchName: item.branchName,
      });
    });

    setShowAutoGenModal(false);
    Alert.alert('Success', `${selected.length} options added to your Web Options list in priority order.`);
  }, [autoGenOptions, addWebOption]);

  return (
    <LinearGradient colors={theme.gradientBg} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <DraggableFlatList
            data={webOptions}
            onDragEnd={({ data }) => reorderWebOptions(data)}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
            renderItem={({ item, drag, isActive, getIndex }) => (
              <ScaleDecorator>
                <WebOptionItem
                  item={item}
                  index={getIndex()}
                  onRemove={removeWebOption}
                  drag={drag}
                  isActive={isActive}
                />
              </ScaleDecorator>
            )}
            ListHeaderComponent={
              <>
                {/* Header */}
                <Text style={[styles.title, { color: theme.text }]}>College Predictor</Text>
                <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                  Simulate TG EAPCET counseling allotment
                </Text>

                {/* Rank Input */}
                <GlassCard style={styles.section}>
                  <Text style={[styles.label, { color: theme.textMuted }]}>YOUR EAPCET RANK</Text>
                  <TextInput
                    style={[styles.rankInput, {
                      color: theme.text,
                      backgroundColor: theme.inputBg,
                      borderColor: theme.inputBorder,
                    }]}
                    value={rank}
                    onChangeText={(text) => {
                      const cleaned = text.replace(/[^0-9]/g, '');
                      setRank(cleaned);
                    }}
                    placeholder="Enter your rank (e.g. 5000)"
                    placeholderTextColor={theme.inputPlaceholder}
                    keyboardType="number-pad"
                    returnKeyType="done"
                  />
                </GlassCard>

                {/* Category Selector */}
                <GlassCard style={styles.section}>
                  <Text style={[styles.label, { color: theme.textMuted }]}>CATEGORY</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                    <View style={styles.chipRow}>
                      {CATEGORIES.map(cat => (
                        <TouchableOpacity
                          key={cat.value}
                          onPress={() => setCategory(cat.value)}
                          style={[
                            styles.chip,
                            {
                              backgroundColor: category === cat.value ? theme.colors.primary + '20' : theme.inputBg,
                              borderColor: category === cat.value ? theme.colors.primary : theme.inputBorder,
                            },
                          ]}
                        >
                          <Text style={[
                            styles.chipText,
                            { color: category === cat.value ? theme.colors.primary : theme.textSecondary },
                          ]}>
                            {cat.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                </GlassCard>

                {/* Gender Selector */}
                <GlassCard style={styles.section}>
                  <Text style={[styles.label, { color: theme.textMuted }]}>GENDER</Text>
                  <View style={styles.genderRow}>
                    {GENDERS.map(g => (
                      <TouchableOpacity
                        key={g.value}
                        onPress={() => setGender(g.value)}
                        style={[
                          styles.genderBtn,
                          {
                            backgroundColor: gender === g.value ? theme.colors.primary + '15' : theme.inputBg,
                            borderColor: gender === g.value ? theme.colors.primary : theme.inputBorder,
                          },
                        ]}
                      >
                        <Ionicons
                          name={g.value === 'BOYS' ? 'male' : 'female'}
                          size={18}
                          color={gender === g.value ? theme.colors.primary : theme.textMuted}
                        />
                        <Text style={[
                          styles.genderText,
                          { color: gender === g.value ? theme.colors.primary : theme.textSecondary },
                        ]}>
                          {g.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </GlassCard>

                {/* Web Options Section Header */}
                <View style={styles.sectionHeaderContainer}>
                  <View>
                    <Text style={[styles.label, { color: theme.textMuted }]}>WEB OPTIONS</Text>
                    <Text style={[styles.optionCount, { color: theme.textSecondary }]}>
                      {webOptions.length} option{webOptions.length !== 1 ? 's' : ''} added
                    </Text>
                  </View>
                  <View style={styles.optionActions}>
                    <TouchableOpacity
                      onPress={handleAutoGenerate}
                      style={[styles.addBtn, { marginRight: 4, backgroundColor: theme.colors.primary + '15', borderColor: theme.colors.primary + '40' }]}
                    >
                      <Ionicons name="sparkles" size={16} color={theme.colors.primary} />
                      <Text style={[styles.addBtnText, { color: theme.colors.primary }]}>Auto-Gen</Text>
                    </TouchableOpacity>
                    {webOptions.length > 0 && (
                      <TouchableOpacity
                        onPress={() => {
                          Alert.alert('Clear All', 'Remove all web options?', [
                            { text: 'Cancel' },
                            { text: 'Clear', style: 'destructive', onPress: clearWebOptions },
                          ]);
                        }}
                        style={styles.clearBtn}
                      >
                        <Ionicons name="trash-outline" size={16} color="#F43F5E" />
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      onPress={() => { setShowAddModal(true); setSelectedCollege(null); setSearchQuery(''); }}
                      style={[styles.addBtn, { backgroundColor: theme.colors.primary + '15', borderColor: theme.colors.primary + '40' }]}
                    >
                      <Ionicons name="add" size={18} color={theme.colors.primary} />
                      <Text style={[styles.addBtnText, { color: theme.colors.primary }]}>Add</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {webOptions.length === 0 && (
                  <View style={styles.emptyOptions}>
                    <Ionicons name="list-outline" size={36} color={theme.textMuted} />
                    <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                      Add college + branch options in your preferred order
                    </Text>
                  </View>
                )}
              </>
            }
            ListFooterComponent={
              webOptions.length > 0 ? (
                <View style={styles.predictBtnWrap}>
                  <GradientButton
                    title="🔮 Run Prediction"
                    onPress={handlePredict}
                    disabled={!rank || webOptions.length === 0}
                    size="lg"
                  />
                </View>
              ) : null
            }
          />
        </KeyboardAvoidingView>

        {/* Add Option Modal */}
        <Modal visible={showAddModal} animationType="slide" transparent>
          <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.7)' }]}>
            <View style={[styles.modalContent, { backgroundColor: theme.bg }]}>
              <SafeAreaView style={{ flex: 1 }}>
                {/* Modal Header */}
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>
                    {selectedCollege ? 'Select Branch' : 'Select College'}
                  </Text>
                  <TouchableOpacity onPress={() => { setShowAddModal(false); setSelectedCollege(null); }}>
                    <Ionicons name="close" size={24} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>

                {!selectedCollege ? (
                  <>
                    <SearchBar
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                      placeholder="Search colleges..."
                      style={styles.modalSearch}
                    />
                    <FlatList
                      data={filteredColleges}
                      keyExtractor={c => c.instCode}
                      style={styles.modalList}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          onPress={() => setSelectedCollege(item)}
                          style={[styles.modalItem, { borderBottomColor: theme.border }]}
                        >
                          <View style={styles.modalItemInfo}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 2 }}>
                               <Text style={[styles.modalItemName, { color: theme.text, flex: 1, fontSize: 13 }]} numberOfLines={4}>
                                 {item.name}
                               </Text>
                              {item.isSupported && (
                                <Badge label="Verified" variant="primary" small />
                              )}
                            </View>
                            <Text style={[styles.modalItemSub, { color: theme.textMuted }]}>
                              {item.instCode} · {item.place} {!item.isSupported && '(Unverified)'}
                            </Text>
                          </View>
                          <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
                        </TouchableOpacity>
                      )}
                      ListEmptyComponent={
                        <Text style={[styles.emptySearch, { color: theme.textMuted }]}>No colleges found</Text>
                      }
                    />
                  </>
                ) : (
                  <>
                    <TouchableOpacity
                      onPress={() => setSelectedCollege(null)}
                      style={styles.backBtn}
                    >
                      <Ionicons name="arrow-back" size={20} color={theme.colors.primary} />
                      <Text style={[styles.backText, { color: theme.colors.primary }]}>
                        {selectedCollege.name}
                      </Text>
                    </TouchableOpacity>
                    <FlatList
                      data={availableOptions}
                      keyExtractor={b => `${b.instCode}__${b.branchCode}`}
                      style={styles.modalList}
                      renderItem={({ item }) => {
                        const isAdded = webOptions.some(
                          o => o.instCode === item.instCode && o.branchCode === item.branchCode
                        );
                        return (
                          <TouchableOpacity
                            onPress={() => handleBranchPress(item, isAdded)}
                            style={[
                              styles.modalItem,
                              { borderBottomColor: theme.border, opacity: isAdded ? 0.9 : 1 },
                            ]}
                          >
                            <View style={styles.modalItemInfo}>
                              <Text style={[styles.modalItemName, { color: theme.text }]}>
                                {item.branchName}
                              </Text>
                              <Text style={[styles.modalItemSub, { color: theme.textMuted }]}>
                                {item.branchCode}
                              </Text>
                            </View>
                            {isAdded ? (
                              <Ionicons name="remove-circle-outline" size={24} color="#F43F5E" />
                            ) : (
                              <Ionicons name="add-circle-outline" size={24} color={theme.colors.primary} />
                            )}
                          </TouchableOpacity>
                        );
                      }}
                      ListEmptyComponent={
                        <Text style={[styles.emptySearch, { color: theme.textMuted }]}>
                          No branches found for this college
                        </Text>
                      }
                    />
                  </>
                )}
              </SafeAreaView>
            </View>
          </View>
        </Modal>

        {/* Smart Auto-Gen Options Modal */}
        <Modal visible={showAutoGenModal} animationType="slide" transparent>
          <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.7)' }]}>
            <View style={[styles.modalContent, { backgroundColor: theme.bg, height: '80%' }]}>
              <SafeAreaView style={{ flex: 1 }}>
                {/* Modal Header */}
                <View style={styles.modalHeader}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={[styles.modalTitle, { color: theme.text }]}>Smart Recommendations</Text>
                    <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 2 }}>
                      Priority sequence (Ambitious ➔ Moderate ➔ Safe)
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setShowAutoGenModal(false)}>
                    <Ionicons name="close" size={24} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>

                <FlatList
                  data={autoGenOptions}
                  keyExtractor={(item, idx) => `${item.instCode}__${item.branchCode}__${idx}`}
                  style={styles.modalList}
                  renderItem={({ item, index }) => (
                    <TouchableOpacity
                      onPress={() => toggleAutoGenOption(index)}
                      style={[styles.modalItem, { borderBottomColor: theme.border }]}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                        <Ionicons
                          name={item.checked ? 'checkbox' : 'square-outline'}
                          size={22}
                          color={item.checked ? theme.colors.primary : theme.textMuted}
                        />
                        <View style={{ flex: 1, gap: 2 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <Text style={[styles.modalItemName, { color: theme.text, flexShrink: 1 }]} numberOfLines={4}>
                              {item.collegeName}
                            </Text>
                            <Badge
                              label={item.typeLabel}
                              variant={item.typeLabel.includes('Ambitious') ? 'DREAM' : item.typeLabel.toUpperCase()}
                              small
                            />
                          </View>
                          <Text style={[styles.modalItemSub, { color: theme.textSecondary }]} numberOfLines={2}>
                            {item.branchCode} · {item.branchName}
                          </Text>
                          <Text style={{ fontSize: 11, color: theme.textMuted }}>
                            Cutoff: {item.cutoffRank?.toLocaleString('en-IN') || '—'} · Confidence: {item.confidence}%
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  )}
                  ListFooterComponent={<View style={{ height: 20 }} />}
                />

                <View style={{ padding: 20, borderTopWidth: 1, borderTopColor: theme.border }}>
                  <GradientButton
                    title={`Import ${autoGenOptions.filter(o => o.checked).length} Options`}
                    onPress={importAutoGenOptions}
                  />
                </View>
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
  scroll: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 12 },
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5, marginBottom: 4 },
  subtitle: { fontSize: 14, marginBottom: 20 },
  section: { marginBottom: 14 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginBottom: 10 },
  rankInput: {
    fontSize: 20, fontWeight: '700', padding: 14, borderRadius: 14,
    borderWidth: 1.5, textAlign: 'center', letterSpacing: 1,
  },
  chipScroll: { marginHorizontal: -16, paddingHorizontal: 16 },
  chipRow: { flexDirection: 'row', gap: 8, paddingRight: 16 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1.5 },
  chipText: { fontSize: 13, fontWeight: '600' },
  genderRow: { flexDirection: 'row', gap: 10 },
  genderBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14, borderRadius: 14, borderWidth: 1.5,
  },
  genderText: { fontSize: 14, fontWeight: '600' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  optionCount: { fontSize: 13, marginTop: 2 },
  optionActions: { flexDirection: 'row', gap: 8 },
  clearBtn: { padding: 8 },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12,
    paddingVertical: 6, borderRadius: 999, borderWidth: 1, gap: 4,
  },
  addBtnText: { fontSize: 13, fontWeight: '600' },
  emptyOptions: { alignItems: 'center', padding: 24, gap: 10 },
  emptyText: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
  predictBtnWrap: { marginTop: 16, marginBottom: 20 },
  sectionHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 10,
    marginBottom: 14,
  },
  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalContent: { height: '85%', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 20 },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, marginBottom: 14,
  },
  modalTitle: { fontSize: 20, fontWeight: '700' },
  modalSearch: { marginHorizontal: 20, marginBottom: 12 },
  modalList: { flex: 1, paddingHorizontal: 20 },
  modalItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 14, borderBottomWidth: 1,
  },
  modalItemInfo: { flex: 1, marginRight: 12 },
  modalItemName: { fontSize: 13, fontWeight: '600', marginBottom: 2 },
  modalItemSub: { fontSize: 12 },
  emptySearch: { textAlign: 'center', padding: 40, fontSize: 14 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 20, marginBottom: 12 },
  backText: { fontSize: 14, fontWeight: '600' },
});
