const fs=require('fs'),assert=require('assert/strict');
const data=JSON.parse(fs.readFileSync('src/quran-topics-expanded.json','utf8'));
const html=fs.readFileSync('src/index.html','utf8');
assert.deepEqual(JSON.parse(html.match(/<script type="application\/json" id="nur-quran-topics">([\s\S]*?)<\/script>/)[1]),data);
assert.equal(data.ayahCounts.length,114);assert.equal(data.ayahCounts.reduce((a,b)=>a+b,0),6236);
const names=new Set(data.topics.map(t=>t.title)),ids=new Set(data.topics.map(t=>t.id));assert.equal(names.size,data.topics.length);assert.equal(ids.size,names.size);
let total=0;const distinct=new Set();
for(const t of data.topics){assert.ok(t.description&&t.category&&t.verses.length);const refs=new Set();for(const [s,a] of t.verses){assert.ok(Number.isInteger(s)&&s>=1&&s<=114&&Number.isInteger(a)&&a>=1&&a<=data.ayahCounts[s-1],t.title+':'+s+':'+a);assert.ok(!refs.has(s+':'+a),t.title);refs.add(s+':'+a);distinct.add(s+':'+a);total++;}assert.equal(t.references.length,refs.size);for(const ref of t.references){const u=new URL(ref.url);assert.equal(u.hostname,'kuran.diyanet.gov.tr');assert.ok(refs.has(ref.surah+':'+ref.ayah));assert.equal(Number(u.searchParams.get('sure')),ref.surah);assert.equal(Number(u.searchParams.get('ayet')),ref.ayah);}for(const name of t.related)assert.ok(names.has(name),name);if(t.parent)assert.ok(names.has(t.parent));}
assert.equal(data.topics.length,359);assert.equal(total,2561);assert.equal(distinct.size,1371);
assert.equal(data.topics.filter(t=>t.title==='Ashâb-ı Sebt').length,0);assert.ok(data.topics.find(t=>t.title==='Cumartesi Yasağı').aliases.includes('Ashâb-ı Sebt'));
assert.ok(data.topics.find(t=>t.title==="Belkıs'ın İstişaresi").contextNote);
console.log(`PASS: ${data.topics.length} topics, ${total} links (${distinct.size} distinct verses), 114 surah bounds, unique IDs/references, related topics, source URLs and offline embedded parity. Numeric checks do not constitute scholarly review.`);
