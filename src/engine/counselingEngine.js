/**
 * Counseling Simulation Engine (Primary Prediction Engine)
 *
 * Simulates TG EAPCET counseling allotment:
 * - Iterates web options in order
 * - Checks cutoff rank for student's category+gender
 * - First option where studentRank <= cutoffRank → ALLOCATED
 */
import { getCutoffKey } from '../utils/rankUtils';

/**
 * Run counseling simulation for a single phase.
 *
 * @param {Object} params
 * @param {number} params.studentRank - Student's EAPCET rank
 * @param {string} params.category - e.g. 'OC', 'BC_A', 'SC_I'
 * @param {string} params.gender - 'BOYS' | 'GIRLS'
 * @param {Array} params.webOptions - [{ instCode, branchCode, collegeName, branchName }]
 * @param {Object} params.index - cutoff index { `${instCode}__${branchCode}`: row }
 * @returns {Object} simulation result
 */
export function simulateCounseling({ studentRank, category, gender, webOptions, index }) {
  if (!webOptions || webOptions.length === 0) {
    return {
      allocated: false,
      allocatedOption: null,
      optionResults: [],
    };
  }

  const cutoffKey = getCutoffKey(category, gender);
  const optionResults = [];
  let allocated = false;
  let allocatedOption = null;

  for (let i = 0; i < webOptions.length; i++) {
    const option = webOptions[i];
    const lookupKey = `${String(option.instCode || '').trim().toUpperCase()}__${String(option.branchCode || '').trim().toUpperCase()}`;
    const row = index?.[lookupKey];

    if (!row) {
      // College/Branch not found in this phase data
      optionResults.push({
        ...option,
        status: 'NOT_FOUND',
        cutoffRank: null,
        studentRank,
        eligible: false,
        skipped: allocated,
      });
      if (!allocated) continue;
      continue;
    }

    const cutoffRank = row[cutoffKey];

    if (allocated) {
      // Already allocated — skip remaining
      optionResults.push({
        ...option,
        status: 'SKIPPED',
        cutoffRank,
        studentRank,
        eligible: cutoffRank ? studentRank <= cutoffRank : false,
        skipped: true,
        row,
      });
      continue;
    }

    const eligible = cutoffRank != null && studentRank <= cutoffRank;

    if (eligible) {
      allocated = true;
      allocatedOption = {
        ...option,
        cutoffRank,
        studentRank,
        row,
      };
      optionResults.push({
        ...option,
        status: 'ALLOCATED',
        cutoffRank,
        studentRank,
        eligible: true,
        skipped: false,
        row,
      });
    } else {
      optionResults.push({
        ...option,
        status: 'NOT_ELIGIBLE',
        cutoffRank,
        studentRank,
        eligible: false,
        skipped: false,
        row,
      });
    }
  }

  return {
    allocated,
    allocatedOption,
    optionResults,
  };
}

/**
 * Run simulation across all three phases.
 */
export function runFullSimulation({ studentRank, category, gender, webOptions, indexes }) {
  const phase1Result = simulateCounseling({
    studentRank, category, gender, webOptions,
    index: indexes?.phase1,
  });

  const phase2Result = simulateCounseling({
    studentRank, category, gender, webOptions,
    index: indexes?.phase2,
  });

  const finalResult = simulateCounseling({
    studentRank, category, gender, webOptions,
    index: indexes?.finalphase,
  });

  return {
    phase1: phase1Result,
    phase2: phase2Result,
    finalphase: finalResult,
  };
}

/**
 * Find required rank for a specific college+branch+category+gender across all phases.
 */
export function getRankRequirement({ instCode, branchCode, category, gender, indexes }) {
  const cutoffKey = getCutoffKey(category, gender);
  const lookupKey = `${String(instCode).trim().toUpperCase()}__${String(branchCode).trim().toUpperCase()}`;

  const getPhaseRank = (index) => {
    const row = index?.[lookupKey];
    if (!row) return null;
    return row[cutoffKey] || null;
  };

  return {
    phase1: getPhaseRank(indexes?.phase1),
    phase2: getPhaseRank(indexes?.phase2),
    finalphase: getPhaseRank(indexes?.finalphase),
  };
}

/**
 * Get all cutoffs for a college+branch across all categories and phases.
 */
export function getAllCutoffs({ instCode, branchCode, indexes }) {
  const lookupKey = `${String(instCode).trim().toUpperCase()}__${String(branchCode).trim().toUpperCase()}`;

  return {
    phase1: indexes?.phase1?.[lookupKey] || null,
    phase2: indexes?.phase2?.[lookupKey] || null,
    finalphase: indexes?.finalphase?.[lookupKey] || null,
  };
}
