/**
 * Rank and confidence utilities
 */

export const CONFIDENCE_LABELS = {
  SAFE: 'SAFE',
  MODERATE: 'MODERATE',
  DREAM: 'DREAM',
  NOT_ELIGIBLE: 'NOT ELIGIBLE',
};

/**
 * Calculate confidence score given student rank and cutoff rank.
 * Returns { score, label, color }
 */
export function calculateConfidence(studentRank, cutoffRank) {
  if (!cutoffRank || cutoffRank <= 0) {
    return { score: 0, label: CONFIDENCE_LABELS.NOT_ELIGIBLE, percentile: 0 };
  }
  if (studentRank > cutoffRank) {
    // Not eligible — score based on how far over
    const overRatio = (studentRank - cutoffRank) / cutoffRank;
    const score = Math.max(0, Math.round(40 * Math.exp(-overRatio * 2)));
    return { score, label: CONFIDENCE_LABELS.NOT_ELIGIBLE, percentile: 0 };
  }

  const rankDiff = cutoffRank - studentRank;
  const ratio = rankDiff / cutoffRank;

  let score;
  let label;

  if (ratio >= 0.30) {
    // Very safe — 85-100%
    score = Math.min(99, Math.round(85 + ratio * 50));
    label = CONFIDENCE_LABELS.SAFE;
  } else if (ratio >= 0.10) {
    // Moderate — 65-85%
    score = Math.round(65 + (ratio - 0.10) * 100);
    label = CONFIDENCE_LABELS.MODERATE;
  } else if (ratio >= 0.02) {
    // Dream — 45-65%
    score = Math.round(45 + (ratio - 0.02) * 250);
    label = CONFIDENCE_LABELS.DREAM;
  } else {
    // Borderline — 40-45%
    score = Math.round(40 + ratio * 250);
    label = CONFIDENCE_LABELS.DREAM;
  }

  score = Math.min(99, Math.max(1, score));

  return {
    score,
    label,
    rankDiff,
    ratio: Math.round(ratio * 100),
  };
}

/**
 * Get color for confidence label
 */
export function getConfidenceColor(label, theme) {
  switch (label) {
    case CONFIDENCE_LABELS.SAFE: return '#10B981';
    case CONFIDENCE_LABELS.MODERATE: return '#F59E0B';
    case CONFIDENCE_LABELS.DREAM: return '#F43F5E';
    case CONFIDENCE_LABELS.NOT_ELIGIBLE: return '#6B7280';
    default: return '#6B7280';
  }
}

/**
 * Format a rank number for display
 */
export function formatRank(rank) {
  if (!rank) return '—';
  return rank.toLocaleString('en-IN');
}

/**
 * Get the cutoff column key from category + gender
 */
export function getCutoffKey(category, gender) {
  let cat = category.toUpperCase().replace(/-/g, '_').replace(/ /g, '_');
  let gen = gender.toUpperCase();
  return `${cat} ${gen}`;
}

/**
 * Truncate text to maxLen with ellipsis
 */
export function truncate(text, maxLen = 30) {
  if (!text || text.length <= maxLen) return text;
  return text.substring(0, maxLen - 1) + '…';
}

/**
 * Get college type display label
 */
export function getCollegeTypeLabel(type) {
  const map = {
    'AUTONOMOUS': 'Autonomous',
    'AFFILIATED': 'Affiliated',
    'DEEMED': 'Deemed',
    'GOVERNMENT': 'Government',
    'AIDED': 'Government Aided',
    'PRIVATE': 'Private',
    'NIT': 'NIT',
    'IIT': 'IIT',
    'AU': 'Affiliated (AU)',
    'OU': 'Affiliated (OU)',
    'JU': 'Affiliated (JU)',
    'JNTU': 'JNTU Affiliated',
    'SVU': 'Affiliated (SVU)',
  };
  const key = String(type || '').trim().toUpperCase();
  return map[key] || type || 'Unknown';
}

/**
 * Normalize a string by removing all whitespace and non-alphanumeric characters and casing
 */
export function normalizeString(str) {
  if (!str) return '';
  return str.toString().toLowerCase().replace(/[^a-z0-9]/g, '');
}

