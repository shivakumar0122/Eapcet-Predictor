/**
 * CollegeCard — displays college info with cutoff summary
 */
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';
import { Badge } from '../ui/Badge';
import { truncate } from '../../utils/rankUtils';

export function CollegeCard({ college, onPress, cutoffRank, studentRank, label, style }) {
  const { theme } = useTheme();
  const eligible = cutoffRank && studentRank && studentRank <= cutoffRank;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
      <View style={[
        styles.card,
        {
          backgroundColor: theme.bgCard,
          borderColor: theme.border,
          ...theme.shadows.sm,
        },
        style,
      ]}>
        <View style={styles.topRow}>
          <View style={styles.iconWrap}>
            <LinearGradient
              colors={theme.gradientPrimary}
              style={styles.iconGrad}
            >
              <Ionicons name="school" size={20} color="#fff" />
            </LinearGradient>
          </View>
          <View style={styles.info}>
            <Text style={[styles.name, { color: theme.text }]} numberOfLines={4}>
              {college.name || college.collegeName}
            </Text>
            <Text style={[styles.sub, { color: theme.textMuted }]}>
              {college.place || college.district} · {college.instCode}
            </Text>
          </View>
          {label && <Badge label={label} variant={label} />}
        </View>

        {cutoffRank && (
          <View style={[styles.cutoffRow, { borderTopColor: theme.border }]}>
            <View style={styles.cutoffItem}>
              <Text style={[styles.cutoffLabel, { color: theme.textMuted }]}>Cutoff Rank</Text>
              <Text style={[styles.cutoffValue, { color: '#10B981' }]}>
                {cutoffRank.toLocaleString('en-IN')}
              </Text>
            </View>
            {studentRank && (
              <View style={styles.cutoffItem}>
                <Text style={[styles.cutoffLabel, { color: theme.textMuted }]}>Your Rank</Text>
                <Text style={[styles.cutoffValue, { color: eligible ? '#10B981' : '#F43F5E' }]}>
                  {studentRank.toLocaleString('en-IN')}
                </Text>
              </View>
            )}
            <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    gap: 12,
  },
  iconWrap: {},
  iconGrad: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  name: { fontSize: 13, fontWeight: '600', marginBottom: 4, lineHeight: 20 },
  sub: { fontSize: 12 },
  cutoffRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  cutoffItem: {},
  cutoffLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 0.4, marginBottom: 2 },
  cutoffValue: { fontSize: 16, fontWeight: '800' },
});
