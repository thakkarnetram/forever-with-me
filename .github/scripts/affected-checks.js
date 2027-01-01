// Reads changed file paths (one per line) and prints what CI should run:
//   tests=ALL | NONE | <files, for Jest to find the tests that use them>
//   android=true | false
//
// A file this script doesn't recognise runs everything, so forgetting one
// costs time, not coverage.
const fs = require('fs');
const path = require('path');

const CODE = /^(src\/|test\/|App\.js$|index\.js$)/;
const SAFE_NAME = /^[\w./-]+$/;
const ANDROID_ONLY = /^android\//;
const NOTHING = [
  /\.md$/,
  /^design\//,
  /^ios\//, // there is no iOS check yet
  /^Gemfile$/,
  /^\.(gitignore|prettierrc\.js|eslintrc\.js|watchmanconfig)$/, // lint always runs
];

const root = path.join(__dirname, '../..');
const changed = fs.readFileSync(0, 'utf8').split(/\r?\n/).filter(Boolean);

const files = [];
let all = false;
let android = false;
for (const file of changed) {
  if (NOTHING.some(pattern => pattern.test(file))) {
    continue;
  }
  if (ANDROID_ONLY.test(file)) {
    android = true;
  } else if (CODE.test(file) && SAFE_NAME.test(file)) {
    if (fs.existsSync(path.join(root, file))) {
      files.push(file);
    } else if (!/\.test\.js$/.test(file)) {
      all = true; // Jest can't look up what used a deleted file
    }
  } else {
    all = true;
    android = true;
  }
}

console.log(`tests=${all ? 'ALL' : files.join(' ') || 'NONE'}`);
console.log(`android=${android}`);
