/**
 * WebOptionItem — draggable web option list item
 */
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { truncate } from '../../utils/rankUtils';

export function WebOptionItem({ item, index, onRemove, drag, isActive }) {
  const { theme } = useTheme();

  return (
    <View style={[
      styles.container,
      {
        backgroundColor: isActive ? theme.bgElevated : theme.bgCard,
        borderColor: isActive ? theme.colors.primary : theme.border,
        ...theme.shadows[isActive ? 'lg' : 'sm'],
      },
    ]}>
      {/* Rank Number */}
      <View style={[styles.rankBadge, { backgroundColor: theme.colors.primary + '20' }]}>
        <Text style={[styles.rankNum, { color: theme.colors.primary }]}>{index + 1}</Text>
      </View>

      {/* College Info */}
      <View style={styles.info}>
        <Text style={[styles.collegeName, { color: theme.text }]} numberOfLines={1}>
          {truncate(item.collegeName, 24)}
        </Text>
        <Text style={[styles.branchName, { color: theme.textSecondary }]} numberOfLines={1}>
          {truncate(item.branchName, 26)}
        </Text>
        <Text style={[styles.code, { color: theme.textMuted }]}>
          {item.instCode} · {item.branchCode}
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          onPressIn={drag}
          style={styles.dragHandle}
          activeOpacity={0.7}
        >
          <Ionicons name="reorder-three" size={24} color={theme.textMuted} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => onRemove(item.id)}
          style={[styles.removeBtn, { backgroundColor: theme.isDark ? '#F43F5E18' : '#F43F5E12' }]}
          activeOpacity={0.7}
        >
          <Ionicons name="trash-outline" size={16} color="#F43F5E" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 12,
    marginBottom: 8,
    gap: 12,
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNum: {
    fontSize: 14,
    fontWeight: '800',
  },
  info: { flex: 1 },
  collegeName: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  branchName: { fontSize: 12, marginBottom: 2 },
  code: { fontSize: 11, fontWeight: '500' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dragHandle: {
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtn: {
    padding: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
