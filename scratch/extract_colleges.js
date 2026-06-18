const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

const files = [
  path.join(__dirname, '..', 'assets', 'data', 'phase1.xlsx'),
  path.join(__dirname, '..', 'assets', 'data', 'phase2.xlsx'),
  path.join(__dirname, '..', 'assets', 'data', 'finalphase.xlsx')
];

const colleges = {};

function isValidInstCode(code) {
  return /^[A-Z0-9]{3,8}$/i.test(code);
}

files.forEach(file => {
  try {
    const workbook = XLSX.readFile(file);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { raw: false, defval: '' });
    
    rows.forEach(row => {
      let instCode = '';
      let instName = '';
      for (const [k, v] of Object.entries(row)) {
        const keyUpper = k.trim().replace(/\s+/g, '').toUpperCase();
        if (keyUpper === 'INSTCODE' || keyUpper === 'INST CODE') {
          instCode = String(v).trim().toUpperCase();
        }
        if (keyUpper === 'INSTITUTENAME' || keyUpper === 'INSTITUTE NAME' || keyUpper === 'INSTNAME' || keyUpper === 'INST NAME') {
          instName = String(v).trim();
        }
      }
      
      if (instCode && isValidInstCode(instCode) && instName) {
        // If not already in dictionary, or if the stored name is just the code
        if (!colleges[instCode] || colleges[instCode].length < instName.length) {
          colleges[instCode] = instName;
        }
      }
    });
  } catch (err) {
    console.error(err);
  }
});

const sortedColleges = Object.keys(colleges)
  .sort()
  .map(code => ({ instCode: code, name: colleges[code] }));

console.log(JSON.stringify(sortedColleges, null, 2));
console.log('Total unique colleges found:', sortedColleges.length);

// Save to markdown file under scratch
const mdRows = sortedColleges.map(c => `| ${c.instCode} | ${c.name} |`).join('\n');
const mdContent = `# TG EAPCET Colleges List\n\nTotal unique colleges: ${sortedColleges.length}\n\n| Institute Code | College Name |\n| --- | --- |\n${mdRows}\n`;
fs.writeFileSync(path.join(__dirname, 'colleges_list.md'), mdContent);
console.log('Saved to colleges_list.md');
