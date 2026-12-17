const assert=require('node:assert/strict'),{chromium}=require('playwright'),path=require('path');
(async()=>{const root=path.resolve(process.env.NUR_TEST_WEB_DIR||path.join(__dirname,'../../www'));const server=require('http').createServer((req,res)=>{const file=path.resolve(root,'.'+decodeURIComponent(req.url.split('?')[0]));if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}try{const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.mp3':'audio/mpeg'};res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(require('fs').readFileSync(file));}catch{res.writeHead(404);res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({channel:'msedge',headless:true});try{
const page=await browser.newPage({viewport:{width:320,height:700},hasTouch:true,isMobile:true,timezoneId:'America/Los_Angeles'}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**/*',r=>r.abort());await page.clock.setFixedTime(new Date('2030-02-01T00:30:00+03:00'));await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
page.setDefaultTimeout(5000);
await page.waitForFunction(()=>window.NurAppBridge);
await page.evaluate(async()=>{
 document.getElementById('location-onboarding').hidden=true;document.body.style.overflow='';
 document.getElementById('nur-greeting').hidden=true;document.getElementById('nur-native-splash')?.remove();
 NurAppBridge.navigate({page:'home'});
 await prayerRefreshPromise;
 localStorage.setItem(STORAGE_KEYS.location,JSON.stringify({type:'manual',province:'Burdur',district:'Bucak'}));
 prayerLastRefresh=Date.now();
 restorePrayerData();
 window.hits=0;window.connected=false;
 fetchPrayerMonthData=async (place,year,month)=>{
   hits++;
   if(!connected)throw Error('offline');
   return [{date:year+'-'+String(month).padStart(2,'0')+'-01',schedule:prayerSchedule.map((row,i)=>({...row,time:['05:30','07:00','13:00','16:00','18:00','20:00'][i]}))}];
 };
 window.scrollTo(0,0);
});
let pointer=0;const session=await page.context().newCDPSession(page);
async function swipe(dx,dy){
 if(pointer){
   await page.evaluate(([dx,dy])=>{
     const target=document.querySelector('#dynamic-prayer-hero');
     for(const type of ['touchstart','touchmove','touchend']){
       const p=new Touch({identifier:8,target,clientX:100+(type==='touchmove'?dx:0),clientY:80+(type==='touchmove'?dy:0)});
       target.dispatchEvent(new TouchEvent(type,{bubbles:true,touches:type==='touchend'?[]:[p]}));
     }
   },[dx,dy]);
   await page.waitForTimeout(120);return;
 }
 pointer++;for(let i=0;i<=7;i++){
   const type=i===0?'touchStart':i===7?'touchEnd':'touchMove';
   await page.waitForTimeout(30);await session.send('Input.dispatchTouchEvent',{type,touchPoints:i===7?[]:[{id:pointer,x:125+dx*i/6,y:87+dy*i/6}]});
 }
 await page.waitForTimeout(350);
}

assert.equal(await page.evaluate(()=>hits),0);
await swipe(0,128);
await swipe(0,38);await swipe(110,10);const n=await page.evaluate(()=>hits);assert(n>0);
assert.match(await page.textContent('#location-status'),/bağlantısı/);
await page.evaluate(()=>{connected=true;window.dispatchEvent(new Event('online'));});
await page.waitForFunction(()=>!prayerRefreshPromise);
assert.equal(await page.textContent('#location-status'),'');
assert.equal(await page.evaluate(()=>hits),2*n);
await page.evaluate(()=>{connected=false;window.scrollTo(0,0)});
await swipe(0,128);
assert.equal(await page.evaluate(()=>prayerCalendarDays.get('2030-02-01')[0].time),'05:30');
assert.match(await page.textContent('#location-status'),/bağlantısı/);
await page.evaluate(()=>{connected=true;window.scrollTo(0,0)});
await swipe(0,128);
assert.equal(await page.evaluate(()=>hits),4*n);
assert.equal(await page.textContent('#location-status'),'');
assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem(STORAGE_KEYS.prayers)).date),'2030-02-01');
await page.evaluate(()=>window.scrollTo(0,300));
assert(await page.evaluate(()=>scrollY>0));
await swipe(0,128);assert.equal(await page.evaluate(()=>hits),4*n);
await page.evaluate(()=>{window.scrollTo(0,0);const orig=fetchPrayerMonthData;fetchPrayerMonthData=(p,y,m)=>m===2?Promise.resolve([]):orig(p,y,m)});
await swipe(0,128);
assert.match(await page.textContent('#location-status'),/bağlantısı/);
const partialHits=await page.evaluate(()=>hits);
assert(partialHits>4*n);
await page.evaluate(()=>{NurAppBridge.navigate({page:'settings'});window.scrollTo(0,0)});
await swipe(0,128);
assert.equal(await page.evaluate(()=>hits),partialHits);assert.deepEqual(errors,[]);
console.log('PASS: touch pulls, short and horizontal gestures, offline cache, online recovery, immediate retry, settings exclusion');
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});