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

test('syntax display preserves every code character and classifies common tokens', () => {
  const context = { window: {} };
  vm.runInNewContext(read('site/highlight.js'), context);
  const tokenize = context.window.LangStepsSyntax.tokenize;
  const examples = [
    ['Go', 'package main\n// example\nvar x = 0x1f\nfmt.Println(\u0060hello\u0060)'],
    ['SQL', "SELECT 'it''s' FROM students -- note\nWHERE score >= 1.5"],
    ['C#', 'public static void Main() { Console.WriteLine("Hello\\nworld"); }'],
    ['Go','/* incomplete'], ['C#','"unterminated'], ['constructor','plain'], ['SQL','']
  ];
  for (const [language, code] of examples) assert.equal(tokenize(code,language).map(t=>t.text).join(''),code);
  assert.equal(tokenize('SELECT','SQL')[0].kind,'keyword');
  assert.equal(tokenize("'it''s'",'SQL')[0].kind,'string');
  assert.equal(tokenize('// comment','Go')[0].kind,'comment');
  assert.equal(tokenize('/* comment */','C#')[0].kind,'comment');
  assert.equal(tokenize('/* incomplete','Go')[0].kind,'comment');
  assert.equal(tokenize('1.5','C#')[0].kind,'number');
});
test('highlighting is present in each guided page and its offline asset lists', () => {
  for (const name of ['Go','SQL','CSharp']) assert.match(read(name+'/index.html'),/\.\.\/site\/highlight\.js/);
  for (const name of ['src/sw.ts','sw.js','src/curriculum/offline-library.ts','curriculum/offline-library.js']) assert.ok(read(name).includes('site/highlight.js'));
});
