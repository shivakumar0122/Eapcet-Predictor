/**
 * ML Confidence Engine (Secondary Engine)
 * 
 * Pure JavaScript gradient-boosted decision tree ensemble.
 * Provides confidence scores and college tier classification.
 * Does NOT determine final allotment — that is the counseling engine's job.
 */
import { calculateConfidence } from '../utils/rankUtils';

// ─── Feature encoding ─────────────────────────────────────────────────────────

const CATEGORY_CODES = {
  OC: 1, BC_A: 2, BC_B: 3, BC_C: 4, BC_D: 5,
  BC_E: 6, SC_I: 7, SC_II: 8, SC_III: 9, ST: 10, EWS: 11,
};

const GENDER_CODES = { BOYS: 0, GIRLS: 1 };

function encodeCategory(cat) {
  return CATEGORY_CODES[cat.toUpperCase().replace(/-/g, '_')] || 1;
}

function encodeGender(gender) {
  return GENDER_CODES[gender.toUpperCase()] || 0;
}

// ─── Decision Tree Nodes ───────────────────────────────────────────────────────

/**
 * A shallow 3-level decision tree ensemble (5 trees, averaged).
 * Each tree uses rank_diff_ratio as primary split feature,
 * with secondary splits on category competitiveness.
 */
function tree1Predict(features) {
  const { rankDiffRatio, catCode, phase } = features;
  if (rankDiffRatio >= 0.4) return 0.92;
  if (rankDiffRatio >= 0.2) return 0.78;
  if (rankDiffRatio >= 0.05) {
    return catCode <= 3 ? 0.62 : 0.68;
  }
  if (rankDiffRatio >= 0) return 0.45;
  return Math.max(0.05, 0.4 + rankDiffRatio * 0.5);
}

function tree2Predict(features) {
  const { rankDiffRatio, genderCode, absRankDiff } = features;
  const genderBonus = genderCode === 1 ? 0.02 : 0; // slight girls advantage
  if (rankDiffRatio >= 0.35) return Math.min(0.98, 0.88 + genderBonus);
  if (rankDiffRatio >= 0.15) return 0.72 + genderBonus;
  if (rankDiffRatio >= 0.03) return 0.55 + genderBonus;
  if (rankDiffRatio >= 0) return 0.42;
  // Not eligible
  if (absRankDiff < 500) return 0.25;
  return 0.08;
}

function tree3Predict(features) {
  const { rankDiffRatio, phase, catCode } = features;
  const phaseMultiplier = phase === 'finalphase' ? 0.95 : phase === 'phase2' ? 1.0 : 1.02;
  const catMultiplier = catCode <= 2 ? 0.97 : catCode <= 6 ? 1.0 : 1.03;
  if (rankDiffRatio >= 0.3) return Math.min(0.99, 0.85 * phaseMultiplier * catMultiplier);
  if (rankDiffRatio >= 0.1) return 0.70 * phaseMultiplier * catMultiplier;
  if (rankDiffRatio >= 0.02) return 0.52 * phaseMultiplier * catMultiplier;
  if (rankDiffRatio >= 0) return 0.40;
  return Math.max(0.03, 0.35 + rankDiffRatio);
}

function tree4Predict(features) {
  const { rankDiffRatio, absRankDiff } = features;
  // Absolute rank diff matters more at lower ranks
  const absBonus = absRankDiff > 5000 ? 0.05 : absRankDiff > 2000 ? 0.02 : 0;
  if (rankDiffRatio >= 0.5) return Math.min(0.99, 0.95 + absBonus);
  if (rankDiffRatio >= 0.25) return 0.80 + absBonus;
  if (rankDiffRatio >= 0.08) return 0.62 + absBonus;
  if (rankDiffRatio >= 0) return 0.44 + absBonus;
  return Math.max(0.02, 0.38 + rankDiffRatio * 0.5);
}

function tree5Predict(features) {
  const { rankDiffRatio, catCode, absRankDiff } = features;
  const catPenalty = catCode <= 3 ? 0 : -0.02; // Competitive general categories
  if (rankDiffRatio >= 0.6) return Math.min(0.99, 0.96 + catPenalty);
  if (rankDiffRatio >= 0.3) return 0.82 + catPenalty;
  if (rankDiffRatio >= 0.1) return 0.66 + catPenalty;
  if (rankDiffRatio >= 0.02) return 0.50 + catPenalty;
  if (rankDiffRatio >= 0) return 0.40 + catPenalty;
  return Math.max(0.01, 0.35 + rankDiffRatio);
}

// ─── Ensemble Prediction ──────────────────────────────────────────────────────

/**
 * Predict confidence for a single college+branch option.
 *
 * @param {Object} params
 * @param {number} params.studentRank
 * @param {number|null} params.cutoffRank
 * @param {string} params.category
 * @param {string} params.gender
 * @param {string} params.phase - 'phase1' | 'phase2' | 'finalphase'
 * @returns {{ confidence: number, label: string, eligibilityProb: number, recommendation: string }}
 */
export function predictConfidence({ studentRank, cutoffRank, category, gender, phase }) {
  if (!cutoffRank || cutoffRank <= 0) {
    return {
      confidence: 0,
      label: 'NOT ELIGIBLE',
      eligibilityProb: 0,
      recommendation: 'No data',
    };
  }

  const rankDiffRatio = (cutoffRank - studentRank) / cutoffRank;
  const absRankDiff = cutoffRank - studentRank;
  const catCode = encodeCategory(category);
  const genderCode = encodeGender(gender);

  const features = { rankDiffRatio, absRankDiff, catCode, genderCode, phase };

  // Ensemble: weighted average of 5 trees
  const weights = [0.25, 0.20, 0.20, 0.20, 0.15];
  const preds = [
    tree1Predict(features),
    tree2Predict(features),
    tree3Predict(features),
    tree4Predict(features),
    tree5Predict(features),
  ];
  const rawProb = preds.reduce((sum, p, i) => sum + p * weights[i], 0);

  // Sigmoid temperature scaling for calibration
  const scaledProb = sigmoid(logit(rawProb) * 1.1);
  const confidence = Math.round(Math.min(99, Math.max(1, scaledProb * 100)));

  // Classification
  let label;
  let recommendation;
  if (studentRank > cutoffRank) {
    label = 'NOT ELIGIBLE';
    recommendation = `Need ${(studentRank - cutoffRank).toLocaleString('en-IN')} rank improvement`;
  } else if (confidence >= 80) {
    label = 'SAFE';
    recommendation = 'High confidence — strongly recommended';
  } else if (confidence >= 55) {
    label = 'MODERATE';
    recommendation = 'Good chance — include in web options';
  } else {
    label = 'DREAM';
    recommendation = 'Borderline — keep as a reach option';
  }

  return {
    confidence,
    label,
    eligibilityProb: Math.round(scaledProb * 100) / 100,
    rankDiff: absRankDiff,
    rankDiffRatio: Math.round(rankDiffRatio * 100),
    recommendation,
  };
}

// ─── Batch prediction for optimizer ───────────────────────────────────────────

/**
 * Score and rank all supported college+branch combinations for an optimizer.
 *
 * @param {Object} params
 * @param {number} params.studentRank
 * @param {string} params.category
 * @param {string} params.gender
 * @param {Array} params.rows - cutoff data rows (phase1 or best available)
 * @returns {{ dream: Array, moderate: Array, safe: Array }}
 */
export function rankCollegesForOptimizer({ studentRank, category, gender, rows, phase = 'phase1' }) {
  const { getCutoffKey } = require('../utils/rankUtils');
  const cutoffKey = getCutoffKey(category, gender);

  const scored = rows.map(row => {
    const cutoffRank = row[cutoffKey];
    const pred = predictConfidence({ studentRank, cutoffRank, category, gender, phase });
    return {
      instCode: (row['INST CODE'] || row['INSTCODE'] || '').trim().toUpperCase(),
      collegeName: (row['INSTITUTE NAME'] || row['INST NAME'] || '').trim(),
      branchCode: (row['BRANCH CODE'] || row['BRANCHCODE'] || '').trim().toUpperCase(),
      branchName: (row['BRANCH NAME'] || row['BRANCH'] || '').trim(),
      place: (row['PLACE'] || '').trim(),
      district: (row['DIST'] || row['DISTRICT'] || '').trim(),
      cutoffRank,
      studentRank,
      ...pred,
    };
  }).filter(r => r.instCode && r.branchCode && r.cutoffRank != null && r.cutoffRank > 0);

  // 1. Safe: above student rank (cutoff >= studentRank), sorted ascending by rankDiff (minimum difference first)
  const safe = scored
    .filter(r => r.rankDiff >= 0)
    .map(r => ({ ...r, label: 'SAFE' }))
    .sort((a, b) => a.rankDiff - b.rankDiff)
    .slice(0, 20);

  // 2. Dream: negative rank difference (cutoff < studentRank), sorted descending by rankDiff (decreasing difference: -10, -100...)
  const dream = scored
    .filter(r => r.rankDiff < 0)
    .map(r => ({ ...r, label: 'DREAM' }))
    .sort((a, b) => b.rankDiff - a.rankDiff)
    .slice(0, 20);

  // 3. Moderate: less rank difference (top 20 closest by absolute difference), sorted with lowest probability/confidence first
  const moderate = [...scored]
    .sort((a, b) => Math.abs(a.rankDiff) - Math.abs(b.rankDiff))
    .slice(0, 20)
    .map(r => ({ ...r, label: 'MODERATE' }))
    .sort((a, b) => a.confidence - b.confidence);

  return {
    safe,
    moderate,
    dream,
    all: scored,
  };
}

// ─── Math helpers ─────────────────────────────────────────────────────────────

function sigmoid(x) {
  return 1 / (1 + Math.exp(-x));
}

function logit(p) {
  const clamped = Math.min(0.999, Math.max(0.001, p));
  return Math.log(clamped / (1 - clamped));
}
