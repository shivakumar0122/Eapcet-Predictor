const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

const FILES = [
  { name: 'Phase 1', path: '../assets/TGEAPCET_2025_LASTRANKS_FirstPhase.xlsx' },
  { name: 'Phase 2', path: '../assets/TGEAPCET_2025_LASTRANKS_SecondPhase.xlsx' },
  { name: 'Final Phase', path: '../assets/TGEAPCET_2025_FINALPHASE_LASTRANKS.xlsx' },
  { name: 'Supported Colleges', path: '../assets/Supported Colleges.xlsx' }
];

const REQUIRED_DATA_HEADERS = [
  'INST CODE', 'INSTITUTE NAME', 'BRANCH CODE', 'BRANCH NAME',
  'OC BOYS', 'OC GIRLS', 'SC_I BOYS', 'SC_I GIRLS'
];

console.log('=== STARTING AUTOMATED DATA INTEGRITY VALIDATION ===');
let errorsFound = 0;

FILES.forEach(file => {
  const filePath = path.resolve(__dirname, file.path);
  console.log(`\nChecking: ${file.name} at "${filePath}"`);
  
  if (!fs.existsSync(filePath)) {
    console.error(`❌ ERROR: File does not exist!`);
    errorsFound++;
    return;
  }
  
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
    
    console.log(`✅ Success: Parsed file with ${rows.length} rows`);

    if (file.name === 'Supported Colleges') {
      const jsonRows = XLSX.utils.sheet_to_json(sheet);
      if (jsonRows.length === 0) {
        console.error('❌ ERROR: Supported Colleges list is empty!');
        errorsFound++;
      } else {
        const sample = jsonRows[0];
        if (!sample.College) {
          console.error('❌ ERROR: Missing "College" column in Supported Colleges!');
          errorsFound++;
        } else {
          console.log(`✅ Success: Found ${jsonRows.length} supported colleges.`);
        }
      }
      return;
    }

    // Identify header row
    let headerRow = null;
    for (let i = 0; i < Math.min(10, rows.length); i++) {
      const row = rows[i];
      if (row.some(cell => typeof cell === 'string' && cell.replace(/[\s\n]+/g, '').toUpperCase() === 'INSTCODE')) {
        headerRow = row.map(h => String(h || '').trim().replace(/[\s\n]+/g, ' ').toUpperCase());
        break;
      }
    }

    if (!headerRow) {
      console.error('❌ ERROR: Could not find header row containing "INST CODE"!');
      errorsFound++;
      return;
    }

    console.log('✅ Success: Found header row');
    
    // Check required headers
    const missingHeaders = [];
    REQUIRED_DATA_HEADERS.forEach(h => {
      const match = headerRow.some(col => col.includes(h));
      if (!match) missingHeaders.push(h);
    });

    if (missingHeaders.length > 0) {
      console.error(`❌ ERROR: Missing required columns: ${missingHeaders.join(', ')}`);
      errorsFound++;
    } else {
      console.log('✅ Success: All required columns are present');
    }

  } catch (err) {
    console.error(`❌ ERROR: Exception during processing: ${err.message}`);
    errorsFound++;
  }
});

console.log('\n=================================================');
if (errorsFound > 0) {
  console.error(`❌ FAILURE: Data validation completed with ${errorsFound} errors.`);
  process.exit(1);
} else {
  console.log('🎉 SUCCESS: All data files passed verification!');
  process.exit(0);
}
