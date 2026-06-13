/**
 * Cache Service — AsyncStorage wrapper with versioning
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import APP_CONFIG from '../constants/config';

export async function getCache(key) {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function setCache(key, data) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn('[cacheService] setCache failed:', err);
  }
}

export async function removeCache(key) {
  try {
    await AsyncStorage.removeItem(key);
  } catch {}
}

export async function clearAllCache() {
  try {
    const keys = Object.values(APP_CONFIG.CACHE_KEYS);
    await AsyncStorage.multiRemove(keys);
  } catch {}
}

export async function isCacheValid() {
  try {
    const version = await AsyncStorage.getItem(APP_CONFIG.CACHE_KEYS.DATA_VERSION);
    return version === APP_CONFIG.DATA_VERSION;
  } catch {
    return false;
  }
}

export async function markCacheVersion() {
  await AsyncStorage.setItem(APP_CONFIG.CACHE_KEYS.DATA_VERSION, APP_CONFIG.DATA_VERSION);
}
