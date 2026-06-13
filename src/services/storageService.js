/**
 * Storage Service — Saved predictions, favorites
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import APP_CONFIG from '../constants/config';

// ─── Saved Predictions ────────────────────────────────────────────────────────

export async function getSavedPredictions() {
  try {
    const raw = await AsyncStorage.getItem(APP_CONFIG.CACHE_KEYS.SAVED_PREDICTIONS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function savePrediction(prediction) {
  try {
    const existing = await getSavedPredictions();
    const newEntry = {
      ...prediction,
      id: Date.now().toString(),
      savedAt: new Date().toISOString(),
    };
    const updated = [newEntry, ...existing].slice(0, 50); // max 50
    await AsyncStorage.setItem(
      APP_CONFIG.CACHE_KEYS.SAVED_PREDICTIONS,
      JSON.stringify(updated)
    );
    return newEntry;
  } catch (err) {
    console.warn('[storageService] savePrediction failed:', err);
    return null;
  }
}

export async function deletePrediction(id) {
  try {
    const existing = await getSavedPredictions();
    const updated = existing.filter(p => p.id !== id);
    await AsyncStorage.setItem(
      APP_CONFIG.CACHE_KEYS.SAVED_PREDICTIONS,
      JSON.stringify(updated)
    );
  } catch {}
}

// ─── Saved Colleges ───────────────────────────────────────────────────────────

export async function getSavedColleges() {
  try {
    const raw = await AsyncStorage.getItem(APP_CONFIG.CACHE_KEYS.SAVED_COLLEGES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveCollege(college) {
  try {
    const existing = await getSavedColleges();
    const isDuplicate = existing.some(
      c => c.instCode === college.instCode && c.branchCode === college.branchCode
    );
    if (isDuplicate) return;
    const updated = [college, ...existing].slice(0, 100);
    await AsyncStorage.setItem(
      APP_CONFIG.CACHE_KEYS.SAVED_COLLEGES,
      JSON.stringify(updated)
    );
  } catch {}
}

export async function removeCollege(instCode, branchCode) {
  try {
    const existing = await getSavedColleges();
    const updated = existing.filter(
      c => !(c.instCode === instCode && c.branchCode === branchCode)
    );
    await AsyncStorage.setItem(
      APP_CONFIG.CACHE_KEYS.SAVED_COLLEGES,
      JSON.stringify(updated)
    );
  } catch {}
}

export async function isCollegeSaved(instCode, branchCode) {
  const colleges = await getSavedColleges();
  return colleges.some(c => c.instCode === instCode && c.branchCode === branchCode);
}
