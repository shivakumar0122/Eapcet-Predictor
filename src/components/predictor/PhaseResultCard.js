/**
 * PhaseResultCard — shows prediction result for a single phase
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { Badge } from '../ui/Badge';
import { ConfidenceBar } from '../ui/ConfidenceBar';
import { formatRank } from '../../utils/rankUtils';

export function PhaseResultCard({ phaseLabel, result, mlResult, onToggleFavorite, isFavorite, style }) {
  const { theme } = useTheme();

  const allocated = result?.allocated;
  const option = result?.allocatedOption;

  const gradientColors = allocated
    ? ['rgba(16,185,129,0.12)', 'rgba(16,185,129,0.04)']
    : ['rgba(244,63,94,0.10)', 'rgba(244,63,94,0.03)'];

  const borderColor = allocated
    ? 'rgba(16,185,129,0.3)'
    : 'rgba(244,63,94,0.2)';

  return (
    <LinearGradient
      colors={gradientColors}
      style={[styles.card, { borderColor }, style]}
    >
      {/* Phase Header */}
      <View style={styles.header}>
        <View style={styles.phaseTag}>
          <LinearGradient
            colors={theme.gradientPrimary}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={styles.phaseTagGrad}
          >
            <Text style={styles.phaseTagText}>{phaseLabel}</Text>
          </LinearGradient>
        </View>
        <View style={[styles.statusDot, { backgroundColor: allocated ? '#10B981' : '#F43F5E' }]} />
      </View>

      {allocated && option ? (
        <>
          {/* Allocated College */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
            <Text style={[styles.collegeName, { color: theme.text, flex: 1 }]} numberOfLines={2}>
              {option.collegeName}
            </Text>
            {onToggleFavorite && (
              <TouchableOpacity onPress={() => onToggleFavorite(option)} style={{ padding: 4 }}>
                <Ionicons
                  name={isFavorite ? 'heart' : 'heart-outline'}
                  size={22}
                  color={isFavorite ? '#F43F5E' : theme.textMuted}
                />
              </TouchableOpacity>
            )}
          </View>
          <Text style={[styles.branchName, { color: theme.textSecondary }]} numberOfLines={1}>
            {option.branchName}
          </Text>

          {/* Rank row */}
          <View style={styles.rankRow}>
            <RankPill label="Your Rank" value={formatRank(option.studentRank)} color="#3b66ff" theme={theme} />
            <Ionicons name="arrow-forward" size={16} color={theme.textMuted} />
            <RankPill label="Cutoff" value={formatRank(option.cutoffRank)} color="#10B981" theme={theme} />
          </View>

          {/* Confidence */}
          {mlResult && (
            <View style={styles.confidence}>
              <ConfidenceBar
                score={mlResult.confidence}
                label={mlResult.label}
                showLabel
              />
            </View>
          )}
        </>
      ) : (
        <View style={styles.noResult}>
          <Ionicons name="close-circle" size={32} color="#F43F5E" />
          <Text style={[styles.noResultText, { color: theme.textSecondary }]}>
            Not allocated in {phaseLabel}
          </Text>
          <Text style={[styles.noResultSub, { color: theme.textMuted }]}>
            No web option matched your rank
          </Text>
        </View>
      )}
    </LinearGradient>
  );
}

function RankPill({ label, value, color, theme }) {
  return (
    <View style={styles.rankPill}>
      <Text style={[styles.rankPillLabel, { color: theme.textMuted }]}>{label}</Text>
      <Text style={[styles.rankPillValue, { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  phaseTag: {},
  phaseTagGrad: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  phaseTagText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  collegeName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  branchName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 16,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  rankPill: { alignItems: 'center' },
  rankPillLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 0.5, marginBottom: 2 },
  rankPillValue: { fontSize: 20, fontWeight: '800' },
  confidence: { marginTop: 4 },
  noResult: {
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  noResultText: { fontSize: 15, fontWeight: '600' },
  noResultSub: { fontSize: 13 },
});
