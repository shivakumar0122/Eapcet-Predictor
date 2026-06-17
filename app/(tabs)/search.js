/**
 * College Search Screen — full-text search with filters
 */
import React, { useState, useMemo, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { useData } from '../../src/context/DataContext';
import { GlassCard } from '../../src/components/ui/GlassCard';
import { SearchBar } from '../../src/components/ui/SearchBar';
import { Badge } from '../../src/components/ui/Badge';
import { getAllCutoffs } from '../../src/engine/counselingEngine';
import { formatRank, normalizeString } from '../../src/utils/rankUtils';
import { CATEGORY_COLUMNS } from '../../src/constants/categories';
import { saveCollege, removeCollege, isCollegeSaved } from '../../src/services/storageService';

const TOP_TEN_COLLEGES = new Set([
  'JNTH', 'OUCE', 'CBIT', 'VJEC', 'VASV',
  'GRRR', 'KMIT', 'BVRI', 'CVRH', 'VMEG'
]);

export default function Search() {
  const { theme } = useTheme();
  const { phase1, colleges, branches, indexes, supportedCodes } = useData();
  const [query, setQuery] = useState('');
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (selectedEntry) {
      isCollegeSaved(selectedEntry.instCode, selectedEntry.branchCode).then(setIsSaved);
    }
  }, [selectedEntry]);

  const handleToggleFavorite = async () => {
    if (!selectedEntry) return;
    if (isSaved) {
      await removeCollege(selectedEntry.instCode, selectedEntry.branchCode);
      setIsSaved(false);
    } else {
      await saveCollege({
        instCode: selectedEntry.instCode,
        collegeName: selectedEntry.instName,
        branchCode: selectedEntry.branchCode,
        branchName: selectedEntry.branchName,
        place: selectedEntry.place,
        district: selectedEntry.district,
        type: selectedEntry.type,
      });
      setIsSaved(true);
    }
  };

  // Search across college+branch combos (normalized)
  const searchResults = useMemo(() => {
    if (!query.trim() || query.length < 2) return [];
    const q = normalizeString(query);
    const results = [];
    const seen = new Set();

    for (const row of phase1) {
      const instCode = (row['INST CODE'] || row['INSTCODE'] || '').trim().toUpperCase();
      const instName = (row['INSTITUTE NAME'] || row['INST NAME'] || '').trim();
      const branchCode = (row['BRANCH CODE'] || row['BRANCHCODE'] || '').trim().toUpperCase();
      const branchName = (row['BRANCH NAME'] || row['BRANCH'] || '').trim();
      const place = (row['PLACE'] || '').trim();
      const district = (row['DIST'] || row['DISTRICT'] || '').trim();

      const key = `${instCode}__${branchCode}`;
      if (seen.has(key)) continue;

      if (
        normalizeString(instName).includes(q) ||
        normalizeString(instCode).includes(q) ||
        normalizeString(branchName).includes(q) ||
        normalizeString(branchCode).includes(q) ||
        normalizeString(place).includes(q) ||
        normalizeString(district).includes(q)
      ) {
        seen.add(key);
        results.push({
          instCode, instName, branchCode, branchName, place, district,
          isSupported: supportedCodes.has(instCode),
          type: (row['COLLEGE TYPE'] || row['TYPE'] || '').trim(),
        });
        if (results.length >= 80) break;
      }
    }
    return results;
  }, [query, phase1, supportedCodes]);

  // Get cutoffs for selected entry
  const cutoffData = useMemo(() => {
    if (!selectedEntry) return null;
    return getAllCutoffs({
      instCode: selectedEntry.instCode,
      branchCode: selectedEntry.branchCode,
      indexes,
    });
  }, [selectedEntry, indexes]);

  if (selectedEntry) {
    return (
      <LinearGradient colors={theme.gradientBg} style={styles.container}>
        <SafeAreaView style={styles.safe}>
          {/* Back header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => setSelectedEntry(null)} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color={theme.text} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: theme.text }]}>College Details</Text>
            <TouchableOpacity onPress={handleToggleFavorite}>
              <Ionicons
                name={isSaved ? 'heart' : 'heart-outline'}
                size={24}
                color={isSaved ? '#F43F5E' : theme.text}
              />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {/* College Header */}
            <GlassCard variant="elevated">
              <View style={styles.detailRow}>
                <LinearGradient colors={theme.gradientPrimary} style={styles.detailIcon}>
                  <Ionicons name="school" size={24} color="#fff" />
                </LinearGradient>
                <View style={styles.detailInfo}>
                  <Text style={[styles.detailName, { color: theme.text }]}>{selectedEntry.instName}</Text>
                  <Text style={[styles.detailMeta, { color: theme.textSecondary }]}>
                    {selectedEntry.instCode} · {selectedEntry.place}
                  </Text>
                  <Text style={[styles.detailMeta, { color: theme.textMuted }]}>
                    District: {selectedEntry.district} · {selectedEntry.type}
                  </Text>
                </View>
              </View>
              <View style={styles.detailBranch}>
                <Badge label={selectedEntry.branchName} variant="primary" />
                <Text style={[styles.branchCode, { color: theme.textMuted }]}>
                  {selectedEntry.branchCode}
                </Text>
              </View>
              {selectedEntry.isSupported && (
                <View style={styles.supportedBadge}>
                  <Ionicons name="star" size={14} color="#F59E0B" />
                  <Text style={styles.supportedText}>Top College</Text>
                </View>
              )}
            </GlassCard>

            {/* Cutoff Tables per Phase */}
            {['phase1', 'phase2', 'finalphase'].map(phaseKey => {
              const phaseLabel = phaseKey === 'phase1' ? 'Phase 1' : phaseKey === 'phase2' ? 'Phase 2' : 'Special Round';
              const row = cutoffData?.[phaseKey];
              if (!row) return (
                <GlassCard key={phaseKey} style={styles.phaseCard}>
                  <Text style={[styles.phaseLabel, { color: theme.text }]}>{phaseLabel}</Text>
                  <Text style={[styles.noData, { color: theme.textMuted }]}>No data available</Text>
                </GlassCard>
              );

              return (
                <GlassCard key={phaseKey} style={styles.phaseCard} noPadding>
                  <View style={styles.phaseHeader}>
                    <LinearGradient colors={theme.gradientPrimary} style={styles.phaseTag}>
                      <Text style={styles.phaseTagText}>{phaseLabel}</Text>
                    </LinearGradient>
                  </View>
                  <View style={styles.cutoffTable}>
                    {CATEGORY_COLUMNS.map(col => {
                      const val = row[col];
                      if (val == null || val === '') return null;
                      return (
                        <View key={col} style={[styles.cutoffRow, { borderBottomColor: theme.border }]}>
                          <Text style={[styles.cutoffCategory, { color: theme.textSecondary }]}>{col}</Text>
                          <Text style={[styles.cutoffValue, { color: theme.text }]}>{formatRank(val)}</Text>
                        </View>
                      );
                    })}
                  </View>
                </GlassCard>
              );
            })}
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={theme.gradientBg} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.searchHeader}>
          <Text style={[styles.title, { color: theme.text }]}>College Search</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Search by name, code, branch, or district
          </Text>
          <SearchBar value={query} onChangeText={setQuery} placeholder="Search colleges..." />
        </View>

        <FlatList
          data={searchResults}
          keyExtractor={item => `${item.instCode}__${item.branchCode}`}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Ionicons name="search" size={40} color={theme.textMuted} />
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                {query.length < 2 ? 'Type at least 2 characters to search' : 'No results found'}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setSelectedEntry(item)}
              activeOpacity={0.85}
            >
              <GlassCard style={styles.resultCard}>
                <View style={styles.resultRow}>
                  <View style={styles.resultInfo}>
                    <Text style={[styles.resultName, { color: theme.text }]} numberOfLines={1}>
                      {item.instName}
                    </Text>
                    <Text style={[styles.resultBranch, { color: theme.textSecondary }]} numberOfLines={1}>
                      {item.branchName}
                    </Text>
                    <Text style={[styles.resultMeta, { color: theme.textMuted }]}>
                      {item.instCode} · {item.branchCode} · {item.place}
                    </Text>
                  </View>
                  <View style={styles.resultRight}>
                    {item.isSupported && (
                      <Ionicons name="star" size={14} color="#F59E0B" />
                    )}
                    <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
                  </View>
                </View>
              </GlassCard>
            </TouchableOpacity>
          )}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  searchHeader: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5, marginBottom: 4 },
  subtitle: { fontSize: 14, marginBottom: 14 },
  listContent: { paddingHorizontal: 20, paddingBottom: 24 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  // Search results
  resultCard: { marginBottom: 6 },
  resultRow: { flexDirection: 'row', alignItems: 'center' },
  resultInfo: { flex: 1 },
  resultName: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  resultBranch: { fontSize: 12, marginBottom: 2 },
  resultMeta: { fontSize: 11 },
  resultRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  emptyWrap: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 14, textAlign: 'center' },
  // Detail view
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 12,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  detailRow: { flexDirection: 'row', gap: 14, marginBottom: 14 },
  detailIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  detailInfo: { flex: 1 },
  detailName: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  detailMeta: { fontSize: 12, marginBottom: 2 },
  detailBranch: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  branchCode: { fontSize: 12 },
  supportedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(245,158,11,0.1)', paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 999, alignSelf: 'flex-start',
  },
  supportedText: { color: '#F59E0B', fontSize: 12, fontWeight: '600' },
  phaseCard: { marginTop: 14 },
  phaseHeader: { padding: 14 },
  phaseTag: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 },
  phaseTagText: { color: '#fff', fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  phaseLabel: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  noData: { fontSize: 13 },
  cutoffTable: {},
  cutoffRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1 },
  cutoffCategory: { fontSize: 13, fontWeight: '500' },
  cutoffValue: { fontSize: 14, fontWeight: '700' },
});
