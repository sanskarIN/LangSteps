'use strict';
/**
 * Extract first uniquely addressable concept IDs and titles from legacy TAGS literals.
 * This scanner never evaluates the legacy JS or runs exercises; it skips strings/comments.
 * Duplicate IDs are intentionally excluded from global search until their URLs are resolved.
 */
const fs = require('node:fs');
const path = require('node:path');
const COURSES = ["HTML","CSS","JavaScript","React","Python","TypeScript","Rust"];
const extractLegacy = function extractLegacy(source,course){
const marker=source.indexOf("const TAGS = [");if(marker<0)throw Error(course+" has no TAGS data");
let i=source.indexOf("[",marker)+1,arrayDepth=1,objDepth=0,start=-1,quote="",comment="",rawCount=0;const items=[],dups=[],seen=new Set();
function prop(head,key){
const m=key==="id"?head.match(/(?:^|[,{]\s*)["']?id["']?\s*:\s*(['"])/s):head.match(/(?:^|[,{]\s*)["']?title["']?\s*:\s*(['"])/s);
if(!m)return null;const q=m[1];let j=m.index+m[0].length,raw="",ended=false;
for(;j<head.length;j++){const c=head[j];if(c==="\\"){raw+=c+(head[j+1]||"");j++;continue}if(c===q){ended=true;break}raw+=c}
if(!ended)return null;if(q==='"'){try{return JSON.parse('"'+raw+'"')}catch{return null}}
return raw.replace(/\\u([0-9a-f]{4})/gi,(_,h)=>String.fromCharCode(parseInt(h,16))).replace(/\\x([0-9a-f]{2})/gi,(_,h)=>String.fromCharCode(parseInt(h,16))).replace(/\\(['"\\])/g,"$1");
}
for(;i<source.length&&arrayDepth>0;i++){const c=source[i],n=source[i+1];
if(comment==="line"){if(c==="\n")comment="";continue}if(comment==="block"){if(c==="*"&&n==="/"){i++;comment=""}continue}
if(quote){if(c==="\\"){i++;continue}if(c===quote)quote="";continue}
if(c==="/"&&n==="/"){comment="line";i++;continue}if(c==="/"&&n==="*"){comment="block";i++;continue}
if(c==="'"||c==='"'||c==="`"){quote=c;continue}
if(c==="["){arrayDepth++;continue}if(c==="]"){arrayDepth--;continue}
if(c==="{"){if(arrayDepth===1&&objDepth===0)start=i;objDepth++;continue}
if(c==="}"){objDepth--;if(arrayDepth===1&&objDepth===0){rawCount++;const head=source.slice(start,Math.min(i+1,start+1600)),id=prop(head,"id"),title=prop(head,"title");if(!id||!title||!(/^[a-z0-9_-]{1,100}$/).test(id)||title.length>220)throw Error(course+" invalid record "+rawCount+" id="+id+" title="+title);
if(seen.has(id))dups.push(id);else{seen.add(id);items.push({course,id,title,href:course+"/index.html#"+encodeURIComponent(id)})}}}
}
if(arrayDepth!==0||objDepth!==0)throw Error("Unbalanced TAGS in "+course);return {items,duplicates:dups,rawCount}
};
function generate(root = path.resolve(__dirname, '..')) {
  const entries = [];
  const duplicates = {};
  for (const course of COURSES) {
    const data = fs.readFileSync(path.join(root, course, 'script.js'), 'utf8');
    const parsed = extractLegacy(data, course);
    duplicates[course] = parsed.duplicates.length;
    entries.push(...parsed.items);
  }
  return { payload: JSON.stringify({ schema: 1, entries }, null, 2) + '\n', entries, duplicates };
}
if (require.main === module) {
  const output = path.resolve(__dirname, '../site/concept-index.json');
  const current = generate();
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(output) || fs.readFileSync(output, 'utf8') !== current.payload) {
      console.error('Concept search index is out of date. Run npm run build:search');
      process.exitCode = 1;
    } else console.log('Concept index verified: ' + current.entries.length + ' unique routes');
  } else {
    fs.writeFileSync(output, current.payload);
    console.log('Generated ' + current.entries.length + ' unique concept routes');
  }
}
module.exports = { COURSES, extractLegacy, generate };
