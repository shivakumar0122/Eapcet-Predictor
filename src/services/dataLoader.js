/**
 * Data Loader Service
 * Parses XLSX assets on first launch, caches in AsyncStorage.
 * Subsequent launches read from cache.
 */
import {
  parseXlsxAsset,
  parseSupportedXlsx,
  normalizeCutoffRow,
  extractSupportedCodes,
  filterBySupportedColleges,
  buildCutoffIndex,
} from '../utils/xlsxParser';
import {
  getCache,
  setCache,
  isCacheValid,
  markCacheVersion,
} from './cacheService';
import APP_CONFIG from '../constants/config';

// Asset requires — bundled XLSX files
const ASSETS = {
  phase1: require('../../assets/data/phase1.xlsx'),
  phase2: require('../../assets/data/phase2.xlsx'),
  finalphase: require('../../assets/data/finalphase.xlsx'),
  supported: require('../../assets/data/supported.xlsx'),
};

// Validates a row to ensure it's a real cutoff row and not a header or disclaimer row
function isValidCutoffRow(row) {
  if (!row) return false;
  const instCode = (row['INST CODE'] || row['INSTCODE'] || '').trim();
  const branchCode = (row['BRANCH CODE'] || row['BRANCHCODE'] || '').trim();
  
  // Real college codes are alphanumeric strings of 3-8 chars
  const isValidInst = /^[A-Z0-9]{3,8}$/i.test(instCode);
  // Real branch codes are alphanumeric strings of 2-5 chars
  const isValidBranch = /^[A-Z0-9]{2,5}$/i.test(branchCode);
  
  return isValidInst && isValidBranch;
}

/**
 * Main data loading function.
 * Returns { phase1, phase2, finalphase, supportedCodes, indexes, stats }
 */
export async function loadAllData(onProgress) {
  try {
    // Check cache validity
    const cacheValid = await isCacheValid();

    if (cacheValid) {
      onProgress?.('Loading from cache...', 10);
      const [phase1, phase2, finalphase, supportedCodes] = await Promise.all([
        getCache(APP_CONFIG.CACHE_KEYS.PHASE1),
        getCache(APP_CONFIG.CACHE_KEYS.PHASE2),
        getCache(APP_CONFIG.CACHE_KEYS.FINAL),
        getCache(APP_CONFIG.CACHE_KEYS.SUPPORTED),
      ]);

      if (phase1 && phase2 && finalphase && supportedCodes) {
        onProgress?.('Building indexes...', 80);
        const indexes = buildIndexes(phase1, phase2, finalphase);
        onProgress?.('Ready!', 100);
        return buildResult(phase1, phase2, finalphase, new Set(supportedCodes), indexes);
      }
    }

    // Parse from XLSX
    onProgress?.('Reading Phase 1 data...', 10);
    const rawPhase1 = await parseXlsxAsset(ASSETS.phase1);

    onProgress?.('Reading Phase 2 data...', 25);
    const rawPhase2 = await parseXlsxAsset(ASSETS.phase2);

    onProgress?.('Reading Final Phase data...', 40);
    const rawFinal = await parseXlsxAsset(ASSETS.finalphase);

    onProgress?.('Reading supported colleges...', 55);
    const rawSupported = await parseSupportedXlsx(ASSETS.supported);

    onProgress?.('Normalizing data...', 65);
    // Normalize and filter out invalid rows (like disclaimers/headers)
    let phase1 = rawPhase1.map(normalizeCutoffRow).filter(isValidCutoffRow);
    let phase2 = rawPhase2.map(normalizeCutoffRow).filter(isValidCutoffRow);
    let finalphase = rawFinal.map(normalizeCutoffRow).filter(isValidCutoffRow);

    // Extract all unique college codes from the datasets to make every college available
    const supportedCodes = new Set();
    [...phase1, ...phase2, ...finalphase].forEach(row => {
      const code = (row['INST CODE'] || row['INSTCODE'] || '').trim().toUpperCase();
      if (code) {
        supportedCodes.add(code);
      }
    });

    onProgress?.('Caching data...', 80);
    await Promise.all([
      setCache(APP_CONFIG.CACHE_KEYS.PHASE1, phase1),
      setCache(APP_CONFIG.CACHE_KEYS.PHASE2, phase2),
      setCache(APP_CONFIG.CACHE_KEYS.FINAL, finalphase),
      setCache(APP_CONFIG.CACHE_KEYS.SUPPORTED, [...supportedCodes]),
    ]);
    await markCacheVersion();

    onProgress?.('Building indexes...', 90);
    const indexes = buildIndexes(phase1, phase2, finalphase);

    onProgress?.('Ready!', 100);
    return buildResult(phase1, phase2, finalphase, supportedCodes, indexes);

  } catch (err) {
    console.error('[dataLoader] Error:', err);
    throw err;
  }
}

function buildIndexes(phase1, phase2, finalphase) {
  return {
    phase1: buildCutoffIndex(phase1),
    phase2: buildCutoffIndex(phase2),
    finalphase: buildCutoffIndex(finalphase),
  };
}

function buildResult(phase1, phase2, finalphase, supportedCodes, indexes) {
  // If supportedCodes is empty (parse failed), treat ALL colleges as supported
  const hasSupportedList = supportedCodes && supportedCodes.size > 0;
  console.log(`[dataLoader] buildResult: supportedCodes size=${supportedCodes?.size ?? 0}, hasSupportedList=${hasSupportedList}`);

  // Get unique colleges list
  const collegeMap = {};
  [...phase1, ...phase2, ...finalphase].forEach(row => {
    const code = (row['INST CODE'] || row['INSTCODE'] || '').trim().toUpperCase();
    if (code && !collegeMap[code]) {
      collegeMap[code] = {
        instCode: code,
        name: (row['INSTITUTE NAME'] || row['INST NAME'] || row['NAME'] || code).trim(),
        place: (row['PLACE'] || '').trim(),
        district: (row['DIST'] || row['DISTRICT'] || '').trim(),
        type: (row['COLLEGE TYPE'] || row['TYPE'] || '').trim(),
        // Mark as supported: true if in the supported list, OR if we have no list (fallback)
        isSupported: !hasSupportedList || supportedCodes.has(code),
      };
    }
  });

  // Get unique branches
  const branchMap = {};
  [...phase1].forEach(row => {
    const bCode = (row['BRANCH CODE'] || row['BRANCHCODE'] || '').trim().toUpperCase();
    if (bCode && !branchMap[bCode]) {
      branchMap[bCode] = {
        branchCode: bCode,
        branchName: (row['BRANCH NAME'] || row['BRANCH'] || bCode).trim(),
      };
    }
  });

  return {
    phase1,
    phase2,
    finalphase,
    supportedCodes,
    indexes,
    colleges: Object.values(collegeMap),
    branches: Object.values(branchMap),
    stats: {
      totalColleges: Object.keys(collegeMap).length,
      supportedColleges: Object.values(collegeMap).filter(c => c.isSupported).length,
      totalBranches: Object.keys(branchMap).length,
      phase1Rows: phase1.length,
      phase2Rows: phase2.length,
      finalRows: finalphase.length,
    },
  };
}
