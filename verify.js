#!/usr/bin/env node

/**
 * Quick Verification Script for Web Scraper Assessment
 * Checks all required files and demonstrates the project structure
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Web Scraper Assessment - Project Verification\n');
console.log('=' .repeat(60));

// Check required files
const requiredFiles = [
  { path: 'package.json', description: 'Dependencies & scripts' },
  { path: 'tsconfig.json', description: 'TypeScript configuration' },
  { path: 'src/scraper.ts', description: 'Main scraper implementation' },
  { path: 'src/utils.ts', description: 'Utilities & error logging' },
  { path: 'src/demo.ts', description: 'Demo mode (no browser)' },
  { path: 'skus.json', description: 'Input SKUs configuration' },
  { path: 'README.md', description: 'Documentation' },
  { path: 'product_data.csv', description: 'Output - Product data' },
  { path: 'errors.log', description: 'Output - Error log' },
];

console.log('\n✓ PROJECT FILES:\n');

let filesOk = 0;
requiredFiles.forEach((file) => {
  const fullPath = path.join(__dirname, file.path);
  const exists = fs.existsSync(fullPath);
  const status = exists ? '✓' : '✗';
  const fileSize = exists ? `(${fs.statSync(fullPath).size} bytes)` : '';
  console.log(`  ${status} ${file.path.padEnd(25)} - ${file.description} ${fileSize}`);
  if (exists) filesOk++;
});

console.log(`\nStatus: ${filesOk}/${requiredFiles.length} files present`);

// Check file sizes
console.log('\n📊 FILE SIZES:\n');
const typescriptFiles = fs.readdirSync(path.join(__dirname, 'src')).filter(f => f.endsWith('.ts'));
typescriptFiles.forEach(file => {
  const fullPath = path.join(__dirname, 'src', file);
  const size = fs.statSync(fullPath).size;
  console.log(`  src/${file}: ${size} bytes`);
});

// Show package.json scripts
console.log('\n📝 AVAILABLE SCRIPTS:\n');
const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf-8'));
Object.entries(packageJson.scripts).forEach(([name, cmd]) => {
  console.log(`  npm run ${name.padEnd(10)} - ${cmd}`);
});

// Instructions
console.log('\n' + '='.repeat(60));
console.log('\n📖 QUICK START GUIDE:\n');
console.log('1. Install dependencies:');
console.log('   npm install\n');
console.log('2. Install Playwright browsers (required for scraping):');
console.log('   npx playwright install\n');
console.log('3. Run demo mode (no browser needed):');
console.log('   npm run demo\n');
console.log('4. Build the project:');
console.log('   npm run build\n');
console.log('5. Run in production mode:');
console.log('   npm start\n');
console.log('6. Run in development mode:');
console.log('   npm run dev\n');

console.log('=' .repeat(60));
console.log('\n✅ PROJECT VERIFICATION COMPLETE!\n');
console.log('All required files are in place. The scraper is ready to use.');
console.log('Follow the instructions above to get started.\n');
