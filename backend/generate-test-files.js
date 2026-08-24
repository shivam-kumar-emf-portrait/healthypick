const fs = require('fs');
const path = require('path');

// Create dummy files for testing
const testDir = path.join(__dirname, 'test-images');
if (!fs.existsSync(testDir)) fs.mkdirSync(testDir);

// 1. Valid image (under 5MB)
fs.writeFileSync(path.join(testDir, 'valid.jpg'), Buffer.alloc(1024 * 1024, 'a')); // 1MB

// 2. Large image (over 5MB)
fs.writeFileSync(path.join(testDir, 'large.jpg'), Buffer.alloc(6 * 1024 * 1024, 'a')); // 6MB

// 3. Invalid format
fs.writeFileSync(path.join(testDir, 'invalid.txt'), Buffer.from('not an image'));

console.log('Test files generated.');
