const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{const server=require('http').createServer((q,r)=>{try{const f=path.resolve('www','.'+(q.url==='/'?'/index.html':q.url.split('?')[0]));r.setHeader('Content-Type',f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css':'text/javascript');r.end(fs.readFileSync(f));}catch{r.statusCode=404;r.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage({viewport:{width:390,height:844}});await page.route('https://**/*',r=>r.abort());await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.NurIlmihal&&window.NurAppBridge);await page.evaluate(()=>NurAppBridge.navigate({page:'ilmihal'}));assert.equal(await page.locator('[data-ilmihal-section]').count(),13);
assert.equal(await page.locator('[data-ilmihal-section]').first().textContent().then(t=>t.startsWith('Kur’an İbadetleri')),true);
await page.setViewportSize({width:320,height:820});
const inspected=await page.evaluate(async()=>{
 await document.fonts.ready;
 await Promise.all(['ilmihal.png','ilmihal-topics.png'].map(src=>{const img=new Image();img.src=src;return img.decode()}));
 let count=0;
 for(const section of document.querySelectorAll('[data-ilmihal-section]')){
   section.click();
   const list=document.querySelector('#ilmihal-list');
   if(list.scrollWidth>list.clientWidth+1)throw Error(section.textContent);
   for(const card of list.querySelectorAll('button')){
     const icon=card.querySelector('.ih-icon').outerHTML;
     card.click();
     if(document.querySelector('#ilmihal-title .ih-icon').outerHTML!==icon)throw Error(card.textContent);
     document.querySelector('#ilmihal-back').click();
     count++;
   }
   document.querySelector('#ilmihal-sections-back').click();
 }
 return count;
});
console.log('Matching list and reader icons:',inspected);
await page.setViewportSize({width:390,height:844});
const mental=await page.evaluate(()=>{
 const click=q=>document.querySelector(q).click(),filter=document.querySelector('#ilmihal-kind');
 click('[data-ilmihal-section="psychology"]');
 const all=[];
 for(const option of [...filter.options].slice(1)){
   filter.value=option.value;filter.onchange();
   for(const b of document.querySelectorAll('[data-ilmihal-id]')){
     b.click();
     const body=document.querySelector('#ilmihal-body');
     if(body.textContent.includes('undefined')||body.querySelectorAll(':scope > .ih-piece > p').length!==4||!body.querySelector('.ilmihal-question p'))throw Error(b.textContent);
     all.push(document.querySelector('#ilmihal-source').href);
     click('#ilmihal-back');
   }
 }
 click('#ilmihal-sections-back');return all;
});
assert.equal(mental.length,20);assert.equal(new Set(mental).size,15);
console.log('PASS: 20 psychology articles, 15 sources');
const reports=await page.evaluate(async()=>{
 const click=q=>document.querySelector(q).click();
 click('[data-ilmihal-section="hadith-worship"]');
 const out=[];
 if(document.querySelectorAll('[data-ilmihal-id]').length!==35)throw Error('Hadis konu sayısı');

 for(const card of document.querySelectorAll('[data-ilmihal-id]')){
   card.click();if(!document.querySelector('#ilmihal-body .ilmihal-question p')?.textContent)throw Error(card.textContent);
   for(const b of document.querySelectorAll('#ilmihal-body button')){
     await b.onclick();
     const text=b.nextElementSibling.querySelector('[lang=ar]')?.textContent;
     if(!text)throw Error(b.textContent);
     out.push([b.textContent,text]);
   }
   click('#ilmihal-back');
 }
 click('#ilmihal-sections-back');
 return out;
});
assert.equal(reports.length,48);
for(const [label,text] of reports){
 const n=label.split(' ').pop(),book=label.includes('Müslim')?'muslim':'bukhari';
 const row=require('../../src/hadith-corpus/'+book+'.json').records.find(x=>Number(x.arabicNumber)===Number(n==='1164a'?'1164.01':n));
 assert.equal(text,row.arabic);
}
console.log('PASS: 48 local hadith texts');
const links=await page.evaluate(()=>{
 const click=q=>document.querySelector(q).click(),kind=document.querySelector('#ilmihal-kind');
 click('[data-ilmihal-section="quran-worship"]');
 const refs=[],bridge=window.NurAppBridge;
 window.NurAppBridge={navigate:entry=>refs.push(entry)};
 let total=0;
 for(const option of [...kind.options].slice(1)){
   kind.value=option.value;kind.onchange();
   for(const card of document.querySelectorAll('[data-ilmihal-id]')){
     card.click();if(!document.querySelector('#ilmihal-body .ilmihal-question p')?.textContent)throw Error(card.textContent);total++;
     const buttons=document.querySelectorAll('#ilmihal-body button');
     if(!buttons.length)throw Error(card.textContent);
     buttons.forEach(b=>b.click());click('#ilmihal-back');
   }
 }
 window.NurAppBridge=bridge;
 kind.value='';kind.onchange();
 return {total,refs,options:kind.options.length};
});
assert.equal(links.total,30);assert.equal(links.options,9);
const counts=JSON.parse(fs.readFileSync('src/quran-topics-expanded.json')).ayahCounts;
for(const {page:dest,kind,surah,ayah} of links.refs)assert.ok(dest==='quran'&&kind==='quran-verse'&&ayah>0&&ayah<=counts[surah-1]);
console.log('Validated verse destinations:',links.refs.length);
await page.fill('#ilmihal-search','yeni vadeyi');
assert.equal(await page.locator('[data-ilmihal-id]').count(),1);
await page.fill('#ilmihal-search','Bakara 187');
assert.equal(await page.locator('[data-ilmihal-id]').count(),2);
await page.evaluate(()=>document.querySelector('#ilmihal-sections-back').click());
assert.equal(await page.locator('#ilmihal-topics').isVisible(),false);const seen=new Set();for(const id of ['namaz','oruc','zekat','hac','umre','kurban','abdest','gusul','teyemmum','diger']){await page.evaluate(id=>document.querySelector('[data-ilmihal-section="'+id+'"]').click(),id);assert.equal(await page.locator('#ilmihal-sections').isVisible(),false);const ids=await page.locator('[data-ilmihal-id]').evaluateAll(es=>es.map(e=>e.dataset.ilmihalId));ids.forEach(x=>seen.add(x));assert.ok(ids.length>0);await page.evaluate(()=>document.querySelector('[data-ilmihal-id]').click());assert.ok(await page.locator('#ilmihal-reader').isVisible());assert.equal(await page.locator('#ilmihal-library').isVisible(),false);await page.evaluate(()=>document.getElementById('ilmihal-back').click());assert.ok(await page.locator('#ilmihal-topics').isVisible());await page.locator('#ilmihal-search').fill('xxxxxxxx');assert.ok(await page.locator('#ilmihal-empty').isVisible());await page.evaluate(()=>document.getElementById('ilmihal-sections-back').click());}assert.equal(seen.size,26);for(const width of [320,390,768]){await page.setViewportSize({width,height:900});assert.ok(await page.locator('#ilmihal-sections').evaluate(e=>e.scrollWidth<=e.clientWidth+1));assert.ok(await page.locator('#ilmihal-arches button').evaluateAll(bs=>bs.length===3&&bs.every(b=>b.scrollWidth<=b.clientWidth+1)));}await page.evaluate(()=>document.querySelector('[data-ilmihal-section="namaz"]').click());for(const width of [320,390,768]){await page.setViewportSize({width,height:900});assert.ok(await page.locator('#ilmihal-list').evaluate(e=>e.scrollWidth<=e.clientWidth+1));const cards=await page.locator('#ilmihal-list button').evaluateAll(es=>es.map(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height,overflow:e.scrollHeight>e.clientHeight+1})));assert.ok(cards.every(c=>!c.overflow));assert.ok(cards.every(c=>c.w>c.h&&c.h>=44));}await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{document.querySelector('.location-dialog')?.parentElement.remove();document.querySelectorAll('[id*=splash]').forEach(e=>e.remove());});await page.locator('#ilmihal-list').screenshot({path:'docs/ilmihal-topic-cards.png'});console.log('PASS: 13 headings, all 26 records reachable, reader/back/search, responsive widths.');}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

