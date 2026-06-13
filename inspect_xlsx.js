const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

const files = [
  { name: 'phase1.xlsx', path: '../assets/TGEAPCET_2025_LASTRANKS_FirstPhase.xlsx' },
  { name: 'phase2.xlsx', path: '../assets/TGEAPCET_2025_LASTRANKS_SecondPhase.xlsx' },
  { name: 'finalphase.xlsx', path: '../assets/TGEAPCET_2025_FINALPHASE_LASTRANKS.xlsx' },
  { name: 'supported.xlsx', path: '../assets/Supported Colleges.xlsx' }
];

console.log('--- INSPECTING XLSX FILES ---');

files.forEach(file => {
  const filePath = path.resolve(__dirname, file.path);
  if (!fs.existsSync(filePath)) {
    console.log(`[Error] File not found: ${filePath}`);
    return;
  }
  
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
    
    console.log(`\nFile: ${file.name}`);
    console.log(`Sheet name: ${sheetName}`);
    console.log(`Total rows: ${rows.length}`);
    if (rows.length > 0) {
      console.log('Headers (Row 0):', rows[0]);
    }
    if (rows.length > 1) {
      console.log('Sample Data (Row 1):', rows[1]);
    }
  } catch (err) {
    console.log(`Error reading ${file.name}:`, err.message);
  }
});
