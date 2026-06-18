const XLSX = require('xlsx');
const path = require('path');

const files = [
  path.join(__dirname, '..', 'assets', 'data', 'phase1.xlsx'),
  path.join(__dirname, '..', 'assets', 'data', 'phase2.xlsx'),
  path.join(__dirname, '..', 'assets', 'data', 'finalphase.xlsx')
];

const allCodes = new Set();
const allBranches = new Set();

files.forEach(file => {
  try {
    const workbook = XLSX.readFile(file);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { raw: false, defval: '' });
    
    rows.forEach(row => {
      // Find keys for Inst Code and Branch Code
      let instCode = '';
      let branchCode = '';
      for (const [k, v] of Object.entries(row)) {
        const keyUpper = k.trim().replace(/\s+/g, '').toUpperCase();
        if (keyUpper === 'INSTCODE' || keyUpper === 'INSTITUTECODE') {
          instCode = String(v).trim();
        }
        if (keyUpper === 'BRANCHCODE') {
          branchCode = String(v).trim();
        }
      }
      
      if (instCode && branchCode) {
        allCodes.add(instCode);
        allBranches.add(branchCode);
      }
    });
  } catch (err) {
    console.error(err);
  }
});

console.log('Unique Inst Codes count:', allCodes.size);
const codeList = Array.from(allCodes);
const codeLengths = {};
codeList.forEach(c => {
  const len = c.length;
  codeLengths[len] = (codeLengths[len] || 0) + 1;
});
console.log('Inst Code lengths distribution:', codeLengths);
console.log('Sample Inst Codes:', codeList.slice(0, 20));

console.log('\nUnique Branch Codes count:', allBranches.size);
const branchList = Array.from(allBranches);
const branchLengths = {};
branchList.forEach(b => {
  const len = b.length;
  branchLengths[len] = (branchLengths[len] || 0) + 1;
});
console.log('Branch Code lengths distribution:', branchLengths);
console.log('Sample Branch Codes:', branchList.slice(0, 20));
