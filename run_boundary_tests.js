const fs = require('fs');
const path = require('path');

console.log('=== STARTING AUTOMATED BOUNDARY TESTING ===');

// 1. Transpile rankUtils.js to CommonJS temp file
let rankUtilsCode = fs.readFileSync(path.resolve(__dirname, 'src/utils/rankUtils.js'), 'utf8');
rankUtilsCode = rankUtilsCode.replace(/export\s+function/g, 'function');
rankUtilsCode = rankUtilsCode.replace(/export\s+const/g, 'const');
rankUtilsCode += '\nmodule.exports = { getCutoffKey };';
fs.writeFileSync(path.resolve(__dirname, 'temp_rankUtils.js'), rankUtilsCode);

// 2. Transpile counselingEngine.js to CommonJS temp file
let engineCode = fs.readFileSync(path.resolve(__dirname, 'src/engine/counselingEngine.js'), 'utf8');
engineCode = engineCode.replace(/import\s+\{\s*getCutoffKey\s*\}\s+from\s+'\.\.\/utils\/rankUtils';/g, "const { getCutoffKey } = require('./temp_rankUtils');");
engineCode = engineCode.replace(/export\s+function/g, 'function');
engineCode += '\nmodule.exports = { simulateCounseling };';
fs.writeFileSync(path.resolve(__dirname, 'temp_counselingEngine.js'), engineCode);

let testsFailed = 0;

try {
  const { simulateCounseling } = require('./temp_counselingEngine');

  const testIndex = {
    'CBIT__CSE': { 'OC BOYS': 5000, 'OC GIRLS': 5200 },
    'VJEC__ECE': { 'OC BOYS': 6000, 'BC_B BOYS': 12000, 'BC_B GIRLS': 12500 }
  };

  const runTest = (name, params, expected) => {
    const res = simulateCounseling(params);
    const allocated = res.allocated;
    const match = allocated === expected.allocated;
    
    if (match) {
      console.log(`✅ TEST PASSED: ${name}`);
    } else {
      console.error(`❌ TEST FAILED: ${name}`);
      console.error(`   Expected allocated: ${expected.allocated}, got: ${allocated}`);
      testsFailed++;
    }
  };

  // Boundary Case 1: Rank exactly below cutoff (eligible)
  runTest('OC BOYS CSE - Rank 4999 (Cutoff 5000)', {
    studentRank: 4999,
    category: 'OC',
    gender: 'BOYS',
    webOptions: [{ instCode: 'CBIT', branchCode: 'CSE', collegeName: 'CBIT', branchName: 'CSE' }],
    index: testIndex
  }, { allocated: true });

  // Boundary Case 2: Rank exactly at cutoff (eligible)
  runTest('OC BOYS CSE - Rank 5000 (Cutoff 5000)', {
    studentRank: 5000,
    category: 'OC',
    gender: 'BOYS',
    webOptions: [{ instCode: 'CBIT', branchCode: 'CSE', collegeName: 'CBIT', branchName: 'CSE' }],
    index: testIndex
  }, { allocated: true });

  // Boundary Case 3: Rank exactly above cutoff (NOT eligible)
  runTest('OC BOYS CSE - Rank 5001 (Cutoff 5000)', {
    studentRank: 5001,
    category: 'OC',
    gender: 'BOYS',
    webOptions: [{ instCode: 'CBIT', branchCode: 'CSE', collegeName: 'CBIT', branchName: 'CSE' }],
    index: testIndex
  }, { allocated: false });

  // Boundary Case 4: Preferred order matching
  const webOptionsOrder = [
    { instCode: 'VJEC', branchCode: 'ECE', collegeName: 'VJEC', branchName: 'ECE' },
    { instCode: 'CBIT', branchCode: 'CSE', collegeName: 'CBIT', branchName: 'CSE' }
  ];
  const resOrder = simulateCounseling({
    studentRank: 4500, // eligible for both
    category: 'OC',
    gender: 'BOYS',
    webOptions: webOptionsOrder,
    index: testIndex
  });

  if (resOrder.allocated && resOrder.allocatedOption.instCode === 'VJEC') {
    console.log('✅ TEST PASSED: Preference order check (first eligible allocated)');
  } else {
    console.error('❌ TEST FAILED: Preference order check did not allocate first choice!');
    testsFailed++;
  }

} catch (err) {
  console.error(`❌ TEST CRASHED: ${err.message}\n${err.stack}`);
  testsFailed++;
} finally {
  // Cleanup temp files
  try {
    fs.unlinkSync(path.resolve(__dirname, 'temp_rankUtils.js'));
    fs.unlinkSync(path.resolve(__dirname, 'temp_counselingEngine.js'));
  } catch (e) {}
}

console.log('\n=================================================');
if (testsFailed > 0) {
  console.error(`❌ FAILURE: Boundary tests completed with ${testsFailed} failures.`);
  process.exit(1);
} else {
  console.log('🎉 SUCCESS: All boundary checks passed successfully!');
  process.exit(0);
}
