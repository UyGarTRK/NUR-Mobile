const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{const server=require('http').createServer((q,r)=>{try{const f=path.resolve('www','.'+(q.url==='/'?'/index.html':q.url.split('?')[0]));r.setHeader('Content-Type',f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css':'text/javascript');r.end(fs.readFileSync(f));}catch{r.statusCode=404;r.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage({viewport:{width:390,height:844}});await page.route('https://**/*',r=>r.abort());await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.NurFasting&&window.NurAppBridge);await page.evaluate(()=>{NurAppBridge.navigate({page:'fasting'});document.querySelectorAll('[id*="onboarding"],[id*="splash"]').forEach(e=>e.remove());});await page.locator('#fasting-page').waitFor({state:'visible'});
page.setDefaultTimeout(5000);
const extra=await page.evaluate(()=>{
 const options=()=>[...document.querySelector('#fasting-season').options].map(o=>o.text);
 const labels=options().filter(s=>s.includes('2030'));
 const rows=[['2036-01-01',0,1,1458],['2036-01-29',2,29,1458]];
 syncCalendarView(rows);syncCalendarView(rows);
 return [labels,options().filter(s=>s.includes('2036')).length,document.getElementById('salat-calendar-range').textContent,specialDays.filter(d=>d.date==='2035-12-03').length];
});
assert.deepEqual(extra,[['Ocak 2030 Ramazanı','Aralık 2030 Ramazanı'],1,'2036',1]);
await page.evaluate(()=>syncCalendarView([]));
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.evaluate(()=>{
 window.NurRamadanCalendar.prayerToday=()=>new Date(2026,11,14,12);
 localStorage.setItem('nurFastingProgressV1',JSON.stringify({'2026-03-19':{type:'ramadan',status:'completed',note:'Eski kayıt'},'2026-07-14':{type:'makeup',status:'completed',note:'Kaza'}}));
 NurFasting.refresh();
});
async function checkRamadan(page){
 const panel=page.locator('#fasting-ramadan'),days=panel.locator('button[data-ramadan]'),times=page.locator('#fasting-times');
 await panel.locator(':scope > summary').click();
 await times.getByText(/konum seçin/).waitFor({timeout:3000});
 await page.evaluate(()=>localStorage.setItem('nurLocation',JSON.stringify({type:'manual',province:'Burdur',district:'Bucak'})));
 await page.route('**/calendarByCity/**',r=>{
   const [,year,m]=r.request().url().match(/calendarByCity\/(\d+)\/(\d+)/);
   if(year==='2028')return r.abort();
   return r.fulfill({json:{data:Array.from({length:new Date(year,m,0).getDate()},(_,i)=>({date:{gregorian:{date:`${i+1}-${m}-${year}`}},timings:{Fajr:`05:${String(i+1).padStart(2,'0')}`,Sunrise:'07:00',Dhuhr:'12:00',Asr:'16:00',Maghrib:'18:00',Isha:'20:00'}}))}});
 });
 for(const [first,last] of [['2026-02-19','2026-03-19'],['2027-02-08','2027-03-08'],['2028-01-28','2028-02-25']]){
   await page.selectOption('#fasting-season',first);
   assert.equal(await days.count(),29);assert.equal(await days.first().getAttribute('data-ramadan'),first);assert.equal(await days.last().getAttribute('data-ramadan'),last);
   await days.last().click();
   if(first.startsWith('2028')){await page.waitForSelector('#fasting-retry',{timeout:3500});assert.equal(await times.locator('strong').count(),0);continue;}
   await times.locator('strong').first().waitFor({timeout:3500});assert.equal(await times.locator('strong').count(),6);assert.equal(await times.locator('strong').first().textContent(),'05:'+last.slice(-2));
   assert.match(await times.textContent(),/İftar.*18:00/);
   for(const width of [320,390,768]){await page.setViewportSize({width,height:900});assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));}
 }
 const quick=status=>panel.locator('[data-status="'+status+'"]');
 await quick('planned').click();
 assert.equal(await quick('completed').isVisible(),false);
 await page.selectOption('#fasting-season','2026-02-19');
 await days.first().click();
 await quick('completed').click();
 assert.equal(await page.locator('#fasting-page .fasting-days').count(),1);
 assert.match(await page.textContent('#fasting-summary'),/2 gün tutuldu/);
 assert.match(await page.textContent('#fasting-history'),/Eski kayıt/);
 await page.click('#fasting-records > summary');
 await page.locator('#fasting-history button').last().click();
 assert.equal(await page.inputValue('#fasting-note'),'Eski kayıt');
 assert.equal(await days.last().getAttribute('aria-pressed'),'true');
 await days.first().click();
 assert.match(await page.locator('#fasting-history').textContent(),/Ramazan · Tutuldu/);
 await page.fill('#fasting-note','Notum');
 await page.selectOption('#fasting-status','missed');
 await page.evaluate(()=>document.getElementById('fasting-form').requestSubmit());
 assert.equal(await quick('missed').getAttribute('aria-pressed'),'true');
 await quick('completed').click();
 assert.match(await page.locator('#fasting-history').textContent(),/Tutuldu — Notum/);
 await page.evaluate(()=>document.getElementById('fasting-delete').click());
 assert.match(await panel.locator('#fasting-check-state').textContent(),/Henüz/);
 await page.selectOption('#fasting-season','other');
 assert.match(await page.textContent('#fasting-history'),/Kaza/);
 await page.fill('#fasting-date','2026-02-20');
 assert.equal(await page.inputValue('#fasting-season'),'2026-02-19');
 assert.equal(await days.nth(1).getAttribute('aria-pressed'),'true');
 await page.selectOption('#fasting-season','other');
 await page.click('#fasting-today');
 console.log('PASS Ramadan');
}
for(const [id,count] of [['rules',4],['health',4],['verses',5]]){
 const section=page.locator('#fasting-'+id);
 await section.locator(':scope > summary').click();
 const items=section.locator('.guide-item');
 assert.equal(await items.count(),count);
 assert.ok(await items.first().evaluate(e=>e.open));
 await items.last().locator('summary').click();
 await page.waitForFunction(id=>document.querySelectorAll('#fasting-'+id+' .guide-item[open]').length===1,id,{timeout:3000});
 assert.ok(await items.last().evaluate(e=>e.open));
 await items.first().locator('summary').click();
 for(const width of [320,768,390]){
   await page.setViewportSize({width,height:844});
   assert.ok(await section.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 }
 await section.locator(':scope > summary').click();
}
await page.click('#fasting-rules > summary');
await page.click('#fasting-rules button');
await page.click('#fasting-health button');
await page.waitForSelector('#fasting-verses[open] [data-ayah="184"]',{timeout:3000});
assert.deepEqual(await page.evaluate(()=>{
 const calls=[],old=window.NurAppBridge;
 window.NurAppBridge={navigate:e=>calls.push([e.page,e.kind,e.surah,e.ayah])};
 document.querySelectorAll('#fasting-verses [data-ayah]').forEach(b=>b.click());
 window.NurAppBridge=old;
 return calls;
}),[183,184,185,187,186].map(n=>['quran','quran-verse',2,n]));
await page.evaluate(()=>document.querySelectorAll('#fasting-guide details').forEach(d=>d.open=false));
await checkRamadan(page);
const submit=()=>page.evaluate(()=>document.getElementById('fasting-form').requestSubmit());
await page.locator('#fasting-type').selectOption('voluntary');await page.locator('#fasting-note').fill('Kişisel not');await submit();assert.match(await page.locator('#fasting-summary').textContent(),/2 gün tutuldu/);await page.reload();await page.waitForFunction(()=>window.NurFasting);await page.evaluate(()=>{window.NurRamadanCalendar.prayerToday=()=>new Date(2026,11,14,12);NurAppBridge.navigate({page:'fasting'});document.querySelectorAll('[id*="onboarding"],[id*="splash"]').forEach(e=>e.remove())});
await page.click('#fasting-ramadan > summary');await page.selectOption('#fasting-season','other');await page.click('#fasting-editor > summary');assert.equal(await page.locator('#fasting-note').inputValue(),'Kişisel not');
await page.fill('#fasting-date','2027-01-12');await page.locator('#fasting-status').selectOption('completed');await submit();assert.match(await page.locator('#fasting-message').textContent(),/yalnızca/);await page.locator('#fasting-status').selectOption('planned');await submit();assert.match(await page.locator('#fasting-summary').textContent(),/1 gün planlandı/);
for(const width of [320,390,768]){await page.setViewportSize({width,height:900});assert.ok(await page.locator('.fasting-shell').evaluate(e=>e.scrollWidth<=e.clientWidth+1));}
await page.evaluate(()=>document.getElementById('fasting-delete').click());assert.match(await page.locator('#fasting-summary').textContent(),/0 gün planlandı/);
await page.evaluate(()=>{localStorage.setItem('nurFastingProgressV1','broken');NurFasting.refresh();});await submit();assert.equal(await page.evaluate(()=>localStorage.getItem('nurFastingProgressV1')),'broken');
const {merge}=await import('../../src/account/progress.mjs');const key='nurFastingProgressV1',rec={type:'ramadan',status:'completed',note:''};const result=merge({},{[key]:JSON.stringify({'2026-11-01':rec})},{[key]:JSON.stringify({'2026-11-02':rec})});assert.equal(Object.keys(JSON.parse(result.values[key])).length,2);assert.equal(result.conflicts.length,0);await page.evaluate(()=>localStorage.setItem('nurQuranPreferences',JSON.stringify({source:'tr.diyanet'})));
await page.reload();
await page.waitForFunction(()=>window.NurFasting&&window.NurAppBridge);
await page.evaluate(()=>{NurAppBridge.navigate({page:'fasting'});document.getElementById('fasting-verses').open=true;document.getElementById('fasting-topic').click()});
await page.waitForFunction(()=>document.getElementById('quran-topic-reader-title').textContent==='Oruç'&&!document.getElementById('quran-topic-reader').hidden,null,{timeout:4000});
assert.deepEqual(errors,[]);console.log('PASS: guide, topic reader');
console.log('PASS: navigation, persistence, future-date guard, deletion, 320/390/768 layout, corrupt-data protection, cloud date merge.');}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});



