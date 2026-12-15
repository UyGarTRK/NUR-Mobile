const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{const root=path.resolve(__dirname,'../..');const server=require('http').createServer((q,r)=>{try{const f=path.join(root,'www',q.url==='/'?'index.html':decodeURIComponent(q.url.split('?')[0]));r.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f));}catch{r.statusCode=404;r.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**/*',r=>r.abort());await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.NurAppBridge);await page.evaluate(()=>{document.getElementById('location-onboarding').hidden=true;document.getElementById('nur-greeting').hidden=true;document.getElementById('nur-native-splash')?.remove();document.body.style.overflow='';});await page.evaluate(()=>document.fonts.ready);
page.setDefaultTimeout(5000);
await page.click('#extra-menu-toggle');
await page.click('[data-menu-id=history-today]');
const section=page.locator('#history-today-page');
await section.waitFor();
async function day(v){await section.locator('input').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('change'));},v);}
await day('2026-12-15');assert.match(await section.innerText(),/Islâhî/);
for(const width of [320,360,390,530]){
 await page.setViewportSize({width,height:800});
 assert.ok(await section.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'overflow '+width);
}
await day('2026-12-31');await section.locator('[data-shift="1"]').evaluate(e=>e.click());
assert.equal(await section.locator('input').inputValue(),'2027-01-01');
assert.match(await section.innerText(),/okuma önerisi/);
const dates=[...fs.readFileSync('src/history-library/today.js','utf8').matchAll(/"(\d\d-\d\d)","\d+"/g)].map(m=>m[1]);
assert.equal(dates.length,28);
for(const k of dates){await day('2026-'+k);assert.ok((await section.locator('article a').first().getAttribute('href')).startsWith('https://islamansiklopedisi.org.tr/'));}
await day('2026-05-29');await section.locator('article button').evaluate(e=>e.click());
await page.locator('#hl-reader-title').waitFor();assert.deepEqual(errors,[]);console.log('PASS 28 dates, menu, year boundary, archive link and four widths');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
