const XLSX = require('xlsx');
const path = require('path');

const file = path.join(__dirname, '..', 'assets', 'data', 'finalphase.xlsx');
try {
  const workbook = XLSX.readFile(file);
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
  
  console.log('Total parsed rows with header range:', rows.length);
  console.log('Last 20 rows:');
  for (let i = rows.length - 20; i < rows.length; i++) {
    console.log(`Row ${i}:`, JSON.stringify(rows[i], null, 2));
  }
} catch (err) {
  console.error(err);
}
