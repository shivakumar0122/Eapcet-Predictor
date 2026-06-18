const XLSX = require('xlsx');
const path = require('path');

const files = [
  path.join(__dirname, '..', 'assets', 'data', 'phase1.xlsx'),
  path.join(__dirname, '..', 'assets', 'data', 'phase2.xlsx'),
  path.join(__dirname, '..', 'assets', 'data', 'finalphase.xlsx')
];

files.forEach(file => {
  console.log('--- Inspecting file:', path.basename(file));
  try {
    const workbook = XLSX.readFile(file);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const aoa = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: '' });
    
    // Print first 5 rows
    console.log('First 5 rows:');
    console.log(aoa.slice(0, 5));
    
    // Find rows that look like disclaimer/note
    const rows = XLSX.utils.sheet_to_json(sheet, { raw: false, defval: '' });
    console.log('Total parsed rows:', rows.length);
    
    // Search for rows that mention disclaimer, note, or have unusual columns
    const suspicious = [];
    rows.forEach((row, index) => {
      const rowStr = JSON.stringify(row).toLowerCase();
      if (rowStr.includes('disclaimer') || rowStr.includes('declam') || rowStr.includes('note:') || rowStr.includes('this is') || rowStr.includes('counseling') || rowStr.includes('allotment')) {
        suspicious.push({ index, row });
      }
    });
    
    console.log('Suspicious rows count:', suspicious.length);
    suspicious.slice(0, 10).forEach(s => {
      console.log(`Row ${s.index}:`, s.row);
    });
    
  } catch (err) {
    console.error('Error reading file:', file, err.message);
  }
});
