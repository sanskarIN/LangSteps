'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root,name),'utf8');
test('all ten existing course routes appear in the directory', () => {
  const page = read('languages.html');
  for (const name of ['HTML','CSS','JavaScript','React','Python','TypeScript','Rust','Go','SQL','CSharp']) assert.ok(page.includes('href="'+name+'/index.html"'));
});
test('search includes every guided lesson with its original fragment', () => {
  const search = read('search.html');
  for (const name of ['Go','SQL','CSharp']) {
    const course = JSON.parse(read(name+'/data.js').match(/^window\.LANGSTEPS_COURSE\s*=\s*(\{[\s\S]*\})\s*;\s*$/)[1]);
    for (const lesson of course.lessons) assert.ok(search.includes('href="'+name+'/index.html#'+encodeURIComponent(lesson.id)+'"'));
  }
  assert.equal((search.match(/<li data-ls-item/g)||[]).length,72);
});
test('study pages have local routes, landmarks and valid runtime syntax', () => {
  for (const page of ['languages.html','learning-paths.html','search.html']) {
    const html = read(page);
    assert.match(html,/id="study-main"/);
    assert.match(html,/aria-current="page"/);
    for (const [,ref] of html.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)) {
      if (/^[a-z]+:/i.test(ref)) continue;
      assert.ok(fs.existsSync(path.resolve(root,ref)),page+': '+ref);
    }
  }
  for (const f of ['site/discovery.js','site/reader.js','site/theme-init.js']) assert.doesNotThrow(()=>new vm.Script(read(f)));
});

test('study pages and reader assets remain available in offline caches', () => {
  for (const f of ['src/sw.ts','sw.js']) for (const asset of ['site/study.css','site/reader.js','site/theme-init.js','site/discovery.js','languages.html','learning-paths.html','search.html']) assert.ok(read(f).includes(asset),f+': '+asset);
  for (const f of ['src/curriculum/offline-library.ts','curriculum/offline-library.js']) for (const asset of ['site/study.css','site/reader.js','site/theme-init.js']) assert.ok(read(f).includes(asset),f+': '+asset);
});

test('all ten course entry pages link to shared course discovery', () => {
  for (const name of ['HTML','CSS','JavaScript','React','Python','TypeScript','Rust','Go','SQL','CSharp']) {
    const html = read(name+'/index.html');
    assert.match(html,/\.\.\/site\/study\.css/);
    assert.match(html,/\.\.\/languages\.html/);
    assert.match(html,/\.\.\/search\.html/);
  }
});

test('offline registration resolves from script URL, not the current page', async () => {
  const calls = [];
  class Script { constructor(src) { this.src = src; } }
  for (const page of ['https://example.test/LangSteps/search.html','https://example.test/LangSteps/Go/index.html']) {
    let load;
    vm.runInNewContext(read('curriculum/offline-register.js'), {
      URL, HTMLScriptElement: Script,
      document: { currentScript: new Script('https://example.test/LangSteps/curriculum/offline-register.js') },
      navigator: { serviceWorker: { register: async (url, options) => calls.push([url, options.scope]) } },
      window: { location: { href: page }, isSecureContext: true, addEventListener: (event, fn) => { if(event==='load') load=fn; } }
    });
    load();
  }
  assert.deepEqual(calls, Array.from({length:2},()=>['https://example.test/LangSteps/sw.js','https://example.test/LangSteps/']));
});
