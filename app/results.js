/**
 * Results Screen — shows prediction results for all phases
 */
import React, { useMemo, useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { PhaseResultCard } from '../src/components/predictor/PhaseResultCard';
import { GlassCard } from '../src/components/ui/GlassCard';
import { Badge } from '../src/components/ui/Badge';
import { ConfidenceBar } from '../src/components/ui/ConfidenceBar';
import { GradientButton } from '../src/components/ui/GradientButton';
import { savePrediction, saveCollege, removeCollege, getSavedColleges } from '../src/services/storageService';
import { formatRank } from '../src/utils/rankUtils';

export default function Results() {
  const { theme } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();

  const [savedColleges, setSavedColleges] = useState([]);

  const loadSavedColleges = useCallback(async () => {
    const cols = await getSavedColleges();
    setSavedColleges(cols);
  }, []);

  useEffect(() => {
    loadSavedColleges();
  }, [loadSavedColleges]);

  const isFavorite = useCallback((instCode, branchCode) => {
    return savedColleges.some(c => c.instCode === instCode && c.branchCode === branchCode);
  }, [savedColleges]);

  const handleToggleFavorite = async (item) => {
    const fav = isFavorite(item.instCode, item.branchCode);
    if (fav) {
      await removeCollege(item.instCode, item.branchCode);
    } else {
      await saveCollege({
        instCode: item.instCode,
        collegeName: item.collegeName || item.instName,
        branchCode: item.branchCode,
        branchName: item.branchName,
      });
    }
    loadSavedColleges();
  };

  const results = useMemo(() => {
    try {
      return JSON.parse(params.data || '{}');
    } catch {
      return {};
    }
  }, [params.data]);

  const { phase1, phase2, finalphase, studentRank, category, gender, webOptions } = results;

  const handleSave = async () => {
    try {
      const saved = await savePrediction({
        studentRank,
        category,
        gender,
        webOptions,
        phase1Result: phase1?.allocatedOption || null,
        phase2Result: phase2?.allocatedOption || null,
        finalResult: finalphase?.allocatedOption || null,
        phase1Allocated: phase1?.allocated,
        phase2Allocated: phase2?.allocated,
        finalAllocated: finalphase?.allocated,
      });
      if (saved) {
        Alert.alert('✅ Saved', 'Prediction saved successfully!');
      }
    } catch {
      Alert.alert('Error', 'Could not save prediction.');
    }
  };

  // Get status icons for option analysis
  const getStatusIcon = (status) => {
    switch (status) {
      case 'ALLOCATED': return { icon: '✅', color: '#10B981' };
      case 'NOT_ELIGIBLE': return { icon: '❌', color: '#F43F5E' };
      case 'SKIPPED': return { icon: '⏭', color: '#6B7280' };
      case 'NOT_FOUND': return { icon: '❓', color: '#F97316' };
      default: return { icon: '•', color: '#6B7280' };
    }
  };

  return (
    <LinearGradient colors={theme.gradientBg} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Prediction Results</Text>
          <TouchableOpacity onPress={handleSave}>
            <Ionicons name="bookmark-outline" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

          {/* Student Info */}
          <GlassCard style={styles.infoCard} variant="elevated">
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Text style={[styles.infoLabel, { color: theme.textMuted }]}>Rank</Text>
                <Text style={[styles.infoValue, { color: theme.text }]}>{formatRank(studentRank)}</Text>
              </View>
              <View style={[styles.infoDivider, { backgroundColor: theme.border }]} />
              <View style={styles.infoItem}>
                <Text style={[styles.infoLabel, { color: theme.textMuted }]}>Category</Text>
                <Text style={[styles.infoValue, { color: theme.text }]}>{category}</Text>
              </View>
              <View style={[styles.infoDivider, { backgroundColor: theme.border }]} />
              <View style={styles.infoItem}>
                <Text style={[styles.infoLabel, { color: theme.textMuted }]}>Gender</Text>
                <Text style={[styles.infoValue, { color: theme.text }]}>{gender}</Text>
              </View>
            </View>
          </GlassCard>

          {/* Phase Results */}
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Phase Results</Text>

          <PhaseResultCard
            phaseLabel="Phase 1"
            result={phase1}
            mlResult={phase1?.allocatedMl}
            onToggleFavorite={handleToggleFavorite}
            isFavorite={phase1?.allocatedOption ? isFavorite(phase1.allocatedOption.instCode, phase1.allocatedOption.branchCode) : false}
          />
          <PhaseResultCard
            phaseLabel="Phase 2"
            result={phase2}
            mlResult={phase2?.allocatedMl}
            onToggleFavorite={handleToggleFavorite}
            isFavorite={phase2?.allocatedOption ? isFavorite(phase2.allocatedOption.instCode, phase2.allocatedOption.branchCode) : false}
          />
          <PhaseResultCard
            phaseLabel="Special Round"
            result={finalphase}
            mlResult={finalphase?.allocatedMl}
            onToggleFavorite={handleToggleFavorite}
            isFavorite={finalphase?.allocatedOption ? isFavorite(finalphase.allocatedOption.instCode, finalphase.allocatedOption.branchCode) : false}
          />

          {/* Option Analysis */}
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Option Analysis (Phase 1)</Text>
          <GlassCard noPadding>
            {phase1?.optionResults?.map((opt, i) => {
              const status = getStatusIcon(opt.status);
              return (
                <View
                  key={`${opt.instCode}__${opt.branchCode}__${i}`}
                  style={[
                    styles.optionRow,
                    i < phase1.optionResults.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border },
                  ]}
                >
                  <Text style={styles.optionIcon}>{status.icon}</Text>
                  <View style={styles.optionInfo}>
                    <Text style={[styles.optionName, { color: theme.text }]} numberOfLines={1}>
                      {opt.collegeName}
                    </Text>
                    <Text style={[styles.optionBranch, { color: theme.textMuted }]} numberOfLines={1}>
                      {opt.branchName}
                    </Text>
                  </View>
                  {opt.status !== 'SKIPPED' && opt.status !== 'NOT_FOUND' && (
                    <TouchableOpacity onPress={() => handleToggleFavorite(opt)} style={{ paddingHorizontal: 6 }}>
                      <Ionicons
                        name={isFavorite(opt.instCode, opt.branchCode) ? 'heart' : 'heart-outline'}
                        size={20}
                        color={isFavorite(opt.instCode, opt.branchCode) ? '#F43F5E' : theme.textMuted}
                      />
                    </TouchableOpacity>
                  )}
                  <View style={styles.optionRight}>
                    {opt.cutoffRank && (
                      <Text style={[styles.optionCutoff, { color: theme.textSecondary }]}>
                        {formatRank(opt.cutoffRank)}
                      </Text>
                    )}
                    {opt.ml && opt.status !== 'SKIPPED' && opt.status !== 'NOT_FOUND' && (
                      <Badge label={`${opt.ml.confidence}%`} variant={opt.ml.label} small />
                    )}
                  </View>
                </View>
              );
            })}

            {/* Skipped notice */}
            {phase1?.allocated && (
              <View style={[styles.skippedNotice, { backgroundColor: theme.glass }]}>
                <Ionicons name="information-circle" size={16} color={theme.textMuted} />
                <Text style={[styles.skippedText, { color: theme.textMuted }]}>
                  Options after allocation are automatically skipped
                </Text>
              </View>
            )}
          </GlassCard>

          {/* Disclaimer */}
          <GlassCard style={{ marginTop: 20 }} variant="surface">
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
              <Ionicons name="information-circle" size={20} color={theme.colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: theme.text, marginBottom: 4 }}>Disclaimer</Text>
                <Text style={{ fontSize: 12, color: theme.textSecondary, lineHeight: 18 }}>
                  This data is extracted from past year cutoffs and should be used only as a reference. Actual admissions may vary due to factors such as fee structures, seat availability, category-wise changes, reservation policies, and other counselling-related factors.
                </Text>
              </View>
            </View>
          </GlassCard>

          {/* Save Button */}
          <View style={styles.saveWrap}>
            <GradientButton
              title="💾 Save Prediction"
              onPress={handleSave}
              variant="success"
            />
          </View>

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
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  infoCard: { marginBottom: 20 },
  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  infoItem: { alignItems: 'center', flex: 1 },
  infoLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 0.5, marginBottom: 4 },
  infoValue: { fontSize: 18, fontWeight: '800' },
  infoDivider: { width: 1, height: 36 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12, marginTop: 8, letterSpacing: -0.2 },
  // Options
  optionRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  optionIcon: { fontSize: 18 },
  optionInfo: { flex: 1 },
  optionName: { fontSize: 13, fontWeight: '600', marginBottom: 2 },
  optionBranch: { fontSize: 11 },
  optionRight: { alignItems: 'flex-end', gap: 4 },
  optionCutoff: { fontSize: 13, fontWeight: '700' },
  skippedNotice: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    padding: 12, borderTopWidth: 0,
  },
  skippedText: { fontSize: 12, flex: 1 },
  saveWrap: { marginTop: 20 },
});
