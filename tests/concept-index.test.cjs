'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { generate, extractLegacy } = require('../scripts/build-concept-index.cjs');
const root = path.resolve(__dirname, '..');
test('legacy search metadata is deterministically extracted from source without execution', () => {
  const generated = generate(root);
  assert.equal(generated.entries.length, 703);
  assert.deepEqual(generated.duplicates, {HTML:0,CSS:43,JavaScript:0,React:12,Python:0,TypeScript:0,Rust:0});
  assert.equal(fs.readFileSync(path.join(root,'site/concept-index.json'),'utf8'), generated.payload);
});
test('every indexed concept is unique, local and directly addressable', () => {
  const { entries } = generate(root);
  const urls = new Set();
  for (const entry of entries) {
    assert.match(entry.id,/^[a-z0-9_-]{1,100}$/);
    assert.ok(entry.title.length > 0 && entry.title.length <= 220);
    assert.equal(entry.href,entry.course+'/index.html#'+encodeURIComponent(entry.id));
    assert.ok(fs.existsSync(path.join(root,entry.course,'index.html')));
    assert.ok(!urls.has(entry.href),'duplicate concept route: '+entry.href);
    urls.add(entry.href);
  }
  assert.equal(entries.find(e=>e.id==='tag-a').title,'The <a> (Anchor) Tag');
});
test('source parser rejects malformed or missing concept collections', () => {
  assert.throws(()=>extractLegacy('const items = [];','Fake'),/has no TAGS data/);
  assert.throws(()=>extractLegacy('const TAGS = [{ id: "foo", title: "oops"', 'Fake'),/Unbalanced TAGS/);
});

test('global concept search is loaded on demand and its UI never inserts result HTML', () => {
  const html=fs.readFileSync(path.join(root,'search.html'),'utf8');
  const source=fs.readFileSync(path.join(root,'site/concept-search.js'),'utf8');
  assert.match(html,/data-ls-concepts/);
  assert.match(html,/data-ls-concept-course/);
  assert.match(html,/src="site\/concept-search\.js"/);
  assert.match(source,/fetch\('site\/concept-index\.json'\)/);
  assert.match(source,/link\.textContent = entry\.title/);
  assert.doesNotMatch(source,/innerHTML|eval\(/);
});
