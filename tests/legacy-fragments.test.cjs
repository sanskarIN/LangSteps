'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname,'..',name),'utf8');
test('legacy concept engines preserve direct URL fragment navigation', () => {
  for (const course of ['JavaScript','React','Rust']) {
    const source=read(course+'/script.js');
    assert.match(source,/window\.addEventListener\('hashchange'/);
    assert.match(source,/window\.history\.replaceState\(null, '', targetHash\)/);
    assert.match(source,/decodeURIComponent\(window\.location\.hash\.slice\(1\)\)/);
  }
});
test('document-style courses restore dynamically rendered fragment targets', () => {
  for (const course of ['HTML','CSS','TypeScript']) {
    const source=read(course+'/script.js');
    assert.match(source,/section\.closest\('#content'\)/);
    assert.match(source,/window\.addEventListener\('load'/);
  }
});
