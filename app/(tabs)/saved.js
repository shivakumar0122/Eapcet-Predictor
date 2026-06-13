/**
 * Saved Predictions Screen
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { Badge } from '../../src/components/ui/Badge';
import { getSavedPredictions, deletePrediction, getSavedColleges, removeCollege } from '../../src/services/storageService';
import { formatRank } from '../../src/utils/rankUtils';

export default function Saved() {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState('predictions');
  const [predictions, setPredictions] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const [preds, cols] = await Promise.all([
      getSavedPredictions(),
      getSavedColleges(),
    ]);
    setPredictions(preds);
    setColleges(cols);
  }, []);

  useEffect(() => { loadData(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleDeletePrediction = (id) => {
    Alert.alert('Delete', 'Remove this saved prediction?', [
      { text: 'Cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await deletePrediction(id);
          loadData();
        },
      },
    ]);
  };

  const handleRemoveCollege = (instCode, branchCode) => {
    Alert.alert('Remove', 'Remove from favorites?', [
      { text: 'Cancel' },
      {
        text: 'Remove', style: 'destructive',
        onPress: async () => {
          await removeCollege(instCode, branchCode);
          loadData();
        },
      },
    ]);
  };

  return (
    <LinearGradient colors={theme.gradientBg} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.headerWrap}>
          <Text style={[styles.title, { color: theme.text }]}>Saved</Text>
          <View style={styles.tabRow}>
            <TouchableOpacity
              onPress={() => setActiveTab('predictions')}
              style={[styles.tab, {
                backgroundColor: activeTab === 'predictions' ? theme.colors.primary + '15' : theme.inputBg,
                borderColor: activeTab === 'predictions' ? theme.colors.primary : theme.border,
              }]}
            >
              <Ionicons name="flash" size={16} color={activeTab === 'predictions' ? theme.colors.primary : theme.textMuted} />
              <Text style={[styles.tabText, {
                color: activeTab === 'predictions' ? theme.colors.primary : theme.textSecondary,
              }]}>Predictions ({predictions.length})</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setActiveTab('colleges')}
              style={[styles.tab, {
                backgroundColor: activeTab === 'colleges' ? theme.colors.primary + '15' : theme.inputBg,
                borderColor: activeTab === 'colleges' ? theme.colors.primary : theme.border,
              }]}
            >
              <Ionicons name="heart" size={16} color={activeTab === 'colleges' ? theme.colors.primary : theme.textMuted} />
              <Text style={[styles.tabText, {
                color: activeTab === 'colleges' ? theme.colors.primary : theme.textSecondary,
              }]}>Favorites ({colleges.length})</Text>
            </TouchableOpacity>
          </View>
        </View>

        {activeTab === 'predictions' ? (
          <FlatList
            data={predictions}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <Ionicons name="bookmark-outline" size={48} color={theme.textMuted} />
                <Text style={[styles.emptyTitle, { color: theme.textSecondary }]}>No Saved Predictions</Text>
                <Text style={[styles.emptyDesc, { color: theme.textMuted }]}>
                  Run predictions and save them to view here
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <GlassCard style={styles.predCard}>
                <View style={styles.predHeader}>
                  <View style={styles.predInfo}>
                    <Text style={[styles.predRank, { color: theme.text }]}>
                      Rank: {formatRank(item.studentRank)}
                    </Text>
                    <Text style={[styles.predMeta, { color: theme.textMuted }]}>
                      {item.category} · {item.gender} · {new Date(item.savedAt).toLocaleDateString()}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleDeletePrediction(item.id)}>
                    <Ionicons name="trash-outline" size={20} color="#F43F5E" />
                  </TouchableOpacity>
                </View>

                {/* Phase Results */}
                {[
                  { label: 'P1', result: item.phase1Result, allocated: item.phase1Allocated },
                  { label: 'P2', result: item.phase2Result, allocated: item.phase2Allocated },
                  { label: 'SR', result: item.finalResult, allocated: item.finalAllocated },
                ].map(phase => (
                  <View key={phase.label} style={[styles.phaseRow, { borderTopColor: theme.border }]}>
                    <Badge label={phase.label} variant={phase.allocated ? 'ALLOCATED' : 'NOT ELIGIBLE'} small />
                    <Text style={[styles.phaseName, { color: phase.allocated ? theme.text : theme.textMuted }]} numberOfLines={1}>
                      {phase.allocated ? `${phase.result?.collegeName || 'N/A'} - ${phase.result?.branchName || 'N/A'}` : 'Not allocated'}
                    </Text>
                  </View>
                ))}
              </GlassCard>
            )}
          />
        ) : (
          <FlatList
            data={colleges}
            keyExtractor={(item, i) => `${item.instCode}__${item.branchCode}__${i}`}
            contentContainerStyle={styles.listContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <Ionicons name="heart-outline" size={48} color={theme.textMuted} />
                <Text style={[styles.emptyTitle, { color: theme.textSecondary }]}>No Favorites</Text>
                <Text style={[styles.emptyDesc, { color: theme.textMuted }]}>
                  Save colleges from search results
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <GlassCard style={styles.collegeCard}>
                <View style={styles.collegeRow}>
                  <View style={styles.collegeInfo}>
                    <Text style={[styles.collegeName, { color: theme.text }]} numberOfLines={1}>
                      {item.collegeName || item.instCode}
                    </Text>
                    <Text style={[styles.collegeBranch, { color: theme.textSecondary }]} numberOfLines={1}>
                      {item.branchName || item.branchCode}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleRemoveCollege(item.instCode, item.branchCode)}>
                    <Ionicons name="heart-dislike" size={20} color="#F43F5E" />
                  </TouchableOpacity>
                </View>
              </GlassCard>
            )}
          />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  headerWrap: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5, marginBottom: 14 },
  tabRow: { flexDirection: 'row', gap: 10 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
  tabText: { fontSize: 13, fontWeight: '600' },
  listContent: { paddingHorizontal: 20, paddingBottom: 24, paddingTop: 10 },
  // Predictions
  predCard: { marginBottom: 10 },
  predHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  predInfo: {},
  predRank: { fontSize: 16, fontWeight: '700', marginBottom: 2 },
  predMeta: { fontSize: 12 },
  phaseRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 10, borderTopWidth: 1, marginTop: 6 },
  phaseName: { fontSize: 12, flex: 1 },
  // Colleges
  collegeCard: { marginBottom: 8 },
  collegeRow: { flexDirection: 'row', alignItems: 'center' },
  collegeInfo: { flex: 1, marginRight: 12 },
  collegeName: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  collegeBranch: { fontSize: 12 },
  // Empty
  emptyWrap: { alignItems: 'center', paddingTop: 80, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  emptyDesc: { fontSize: 14, textAlign: 'center' },
});
