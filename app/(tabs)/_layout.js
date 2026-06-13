/**
 * Tab Layout — bottom navigation with premium styling
 */
import React from 'react';
import { Tabs } from 'expo-router';
import { View, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { useData } from '../../src/context/DataContext';
import { BlurView } from 'expo-blur';

export default function TabLayout() {
  const { theme, isDark } = useTheme();
  const { loading } = useData();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.tabBar,
          borderTopColor: theme.tabBarBorder,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 88 : 65,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 8,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarActiveTintColor: theme.tabActive,
        tabBarInactiveTintColor: theme.tabInactive,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          letterSpacing: 0.2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused, color, size }) => (
            <TabIcon name={focused ? 'home' : 'home-outline'} color={color} focused={focused} theme={theme} />
          ),
        }}
      />
      <Tabs.Screen
        name="predictor"
        options={{
          title: 'Predict',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'flash' : 'flash-outline'} color={color} focused={focused} theme={theme} />
          ),
        }}
      />
      <Tabs.Screen
        name="optimizer"
        options={{
          title: 'Optimize',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'bulb' : 'bulb-outline'} color={color} focused={focused} theme={theme} />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Search',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'search' : 'search-outline'} color={color} focused={focused} theme={theme} />
          ),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: 'Saved',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'bookmark' : 'bookmark-outline'} color={color} focused={focused} theme={theme} />
          ),
        }}
      />
    </Tabs>
  );
}

function TabIcon({ name, color, focused, theme }) {
  return (
    <View style={styles.iconWrap}>
      {focused && (
        <View style={[styles.activeDot, { backgroundColor: theme.tabActive }]} />
      )}
      <Ionicons name={name} size={22} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  activeDot: {
    position: 'absolute',
    top: -8,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
