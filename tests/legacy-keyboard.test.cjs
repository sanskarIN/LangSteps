'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=d=>fs.readFileSync(path.join(__dirname,'..',d,'script.js'),'utf8');
test('dynamic sidebar choices use native buttons where supported',()=>{
  assert.match(read('Python'),/item = document\.createElement\('button'\)/);
  assert.match(read('React'),/el = document\.createElement\('button'\)/);
  assert.match(read('JavaScript'),/<button type="button" class="sb-item/);
});
test('Rust topic navigation supports Enter and Space',()=>{
  const source=read('Rust');
  assert.match(source,/li\.tabIndex = 0/);
  assert.match(source,/event\.key === 'Enter' \|\| event\.key === ' '/);
  assert.match(source,/li\.setAttribute\('role', 'button'\)/);
});
