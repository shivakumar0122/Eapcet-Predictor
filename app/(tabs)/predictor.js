/**
 * Predictor Screen — College Predictor with web options
 */
import React, { useState, useMemo, useCallback } from 'react';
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
import { predictConfidence } from '../../src/engine/mlEngine';
import { getCutoffKey } from '../../src/utils/rankUtils';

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

  // Filter colleges that are supported
  const supportedColleges = useMemo(() => {
    return colleges.filter(c => c.isSupported);
  }, [colleges]);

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

  // Search colleges
  const filteredColleges = useMemo(() => {
    if (!searchQuery.trim()) return supportedColleges.slice(0, 30);
    const q = searchQuery.toLowerCase();
    return supportedColleges.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.instCode.toLowerCase().includes(q) ||
      (c.place && c.place.toLowerCase().includes(q))
    ).slice(0, 30);
  }, [searchQuery, supportedColleges]);

  const handlePredict = () => {
    if (!rank || isNaN(parseInt(rank))) {
      Alert.alert('Enter Rank', 'Please enter a valid EAPCET rank.');
      return;
    }
    if (webOptions.length === 0) {
      Alert.alert('Add Options', 'Add at least one web option to predict.');
      return;
    }

    const studentRank = parseInt(rank);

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
                    onChangeText={setRank}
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
                            <Text style={[styles.modalItemName, { color: theme.text }]}>{item.name}</Text>
                            <Text style={[styles.modalItemSub, { color: theme.textMuted }]}>
                              {item.instCode} · {item.place}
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
                            onPress={() => {
                              if (!isAdded) {
                                addWebOption(item);
                              }
                            }}
                            disabled={isAdded}
                            style={[
                              styles.modalItem,
                              { borderBottomColor: theme.border, opacity: isAdded ? 0.5 : 1 },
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
                              <Ionicons name="checkmark-circle" size={22} color="#10B981" />
                            ) : (
                              <Ionicons name="add-circle-outline" size={22} color={theme.colors.primary} />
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
  modalItemName: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  modalItemSub: { fontSize: 12 },
  emptySearch: { textAlign: 'center', padding: 40, fontSize: 14 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 20, marginBottom: 12 },
  backText: { fontSize: 14, fontWeight: '600' },
});
