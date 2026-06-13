/**
 * XLSX Parser Utility
 * Reads bundled XLSX files using expo-asset + pure JavaScript fetch and FileReader
 * and converts them to structured JSON arrays.
 */
import { Asset } from 'expo-asset';
import * as XLSX from 'xlsx';

/**
 * Internal: load asset and return base64 string.
 * Uses fetch() and FileReader to read the asset as binary base64.
 * This is fully platform-agnostic and avoids deprecated native FileSystem methods.
 */
async function assetToBase64(moduleId) {
  const [asset] = await Asset.loadAsync(moduleId);
  const uri = asset.localUri || asset.uri;

  console.log(`[xlsxParser] Loading asset: name=${asset.name}, uri=${uri}`);

  const response = await fetch(uri);
  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      try {
        const result = reader.result;
        if (typeof result !== 'string') {
          throw new Error('FileReader result is not a string');
        }
        // Extract base64 part from Data URL: "data:application/octet-stream;base64,..."
        const parts = result.split(',');
        if (parts.length < 2) {
          throw new Error('Invalid Data URL format');
        }
        resolve(parts[1]);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => {
      reject(reader.error || new Error('FileReader error'));
    };
    reader.readAsDataURL(blob);
  });
}

/**
 * Load an XLSX asset (phase1 / phase2 / finalphase) and return parsed JSON rows.
 * Searches the first 10 rows for the header row containing 'INST CODE'.
 */
export async function parseXlsxAsset(moduleId) {
  const base64 = await assetToBase64(moduleId);

  const workbook = XLSX.read(base64, { type: 'base64' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  // Find the header row (look for INSTCODE in first 10 rows)
  const aoa = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: '' });
  let headerRowIndex = 0;
  for (let i = 0; i < Math.min(10, aoa.length); i++) {
    const row = aoa[i];
    if (row.some(cell =>
      typeof cell === 'string' &&
      cell.replace(/\s+/g, '').toUpperCase() === 'INSTCODE'
    )) {
      headerRowIndex = i;
      break;
    }
  }

  const rows = XLSX.utils.sheet_to_json(sheet, {
    raw: false,
    defval: '',
    range: headerRowIndex,
  });

  return rows;
}

/**
 * Parse the supported colleges XLSX.
 * Simpler format — just reads from row 0 as header with full debug logging.
 */
export async function parseSupportedXlsx(moduleId) {
  const base64 = await assetToBase64(moduleId);

  const workbook = XLSX.read(base64, { type: 'base64' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  // Log raw AoA for debugging
  const aoa = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: '' });
  console.log('[xlsxParser] supported.xlsx first 3 rows (raw):', JSON.stringify(aoa.slice(0, 3)));

  // Parse with first row as header
  const rows = XLSX.utils.sheet_to_json(sheet, { raw: false, defval: '' });
  console.log('[xlsxParser] supported.xlsx row count:', rows.length);
  if (rows.length > 0) {
    console.log('[xlsxParser] supported.xlsx first row:', JSON.stringify(rows[0]));
  }

  return rows;
}

/**
 * Normalize a cutoff data row — uppercase keys, parse numeric cutoff columns.
 */
export function normalizeCutoffRow(row) {
  const normalized = {};
  for (const [key, value] of Object.entries(row)) {
    const cleanKey = key.trim().replace(/\s+/g, ' ').toUpperCase();
    if (isNumericColumn(cleanKey)) {
      const num = parseInt(value, 10);
      normalized[cleanKey] = isNaN(num) ? null : num;
    } else {
      normalized[cleanKey] = String(value).trim();
    }
  }
  return normalized;
}

const CUTOFF_COLUMNS = [
  'OC BOYS', 'OC GIRLS',
  'BC_A BOYS', 'BC_A GIRLS',
  'BC_B BOYS', 'BC_B GIRLS',
  'BC_C BOYS', 'BC_C GIRLS',
  'BC_D BOYS', 'BC_D GIRLS',
  'BC_E BOYS', 'BC_E GIRLS',
  'SC_I BOYS', 'SC_I GIRLS',
  'SC_II BOYS', 'SC_II GIRLS',
  'SC_III BOYS', 'SC_III GIRLS',
  'ST BOYS', 'ST GIRLS',
  'EWS BOYS', 'EWS GIRLS',
];

function isNumericColumn(key) {
  return CUTOFF_COLUMNS.some(col => key.includes(col));
}

// Known column names for institute codes in supported.xlsx
const INST_CODE_COLUMNS = [
  'INST CODE', 'Inst Code', 'INSTCODE', 'inst code', 'InstCode',
  'COLLEGE CODE', 'College Code', 'COLLEGECODE', 'college code',
  'CODE', 'Code', 'INST_CODE', 'INSTITUTE CODE', 'Institute Code',
  'College', 'COLLEGE',
];

// Pattern for a valid TG EAPCET institute code
const INST_CODE_REGEX = /^[A-Z0-9]{4,12}$/i;

/**
 * Extract supported college codes from parsed supported.xlsx rows.
 * Tries known column names first, then scans all columns by pattern.
 */
export function extractSupportedCodes(rows) {
  if (!rows || rows.length === 0) {
    console.warn('[xlsxParser] extractSupportedCodes: no rows!');
    return new Set();
  }

  console.log('[xlsxParser] extractSupportedCodes: keys in first row =',
    Object.keys(rows[0]).join(', '));

  const codes = new Set();

  for (const row of rows) {
    let code = null;

    // 1. Try known column names
    for (const col of INST_CODE_COLUMNS) {
      const v = row[col];
      if (v && String(v).trim()) {
        code = String(v).trim();
        break;
      }
    }

    // 2. Fallback: scan all column values for inst-code pattern
    if (!code) {
      for (const val of Object.values(row)) {
        const v = String(val).trim();
        if (v && INST_CODE_REGEX.test(v) && !/^(YES|NO|TRUE|FALSE)$/i.test(v) && !/^\d{1,3}$/.test(v)) {
          code = v;
          break;
        }
      }
    }

    if (code) {
      codes.add(code.toUpperCase());
    }
  }

  console.log(`[xlsxParser] extractSupportedCodes: found ${codes.size} codes:`,
    [...codes].slice(0, 10).join(', '));
  return codes;
}

/**
 * Filter cutoff rows to only those with an inst code in the supported set.
 */
export function filterBySupportedColleges(rows, supportedCodes) {
  if (!supportedCodes || supportedCodes.size === 0) return rows;
  return rows.filter(row => {
    const code = (
      row['INST CODE'] ||
      row['Inst Code'] ||
      row['INSTCODE'] ||
      row['CODE'] ||
      ''
    ).trim().toUpperCase();
    return supportedCodes.has(code);
  });
}

/**
 * Build an O(1) lookup index: { "INSTCODE__BRANCHCODE": row }
 */
export function buildCutoffIndex(rows) {
  const index = {};
  for (const row of rows) {
    const instCode = (row['INST CODE'] || row['Inst Code'] || row['INSTCODE'] || '').trim().toUpperCase();
    const branchCode = (row['BRANCH CODE'] || row['Branch Code'] || row['BRANCHCODE'] || '').trim().toUpperCase();
    if (instCode && branchCode) {
      index[`${instCode}__${branchCode}`] = row;
    }
  }
  return index;
}
