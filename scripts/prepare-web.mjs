import {assistantIndex} from './assistant-index.mjs';
import { extractMedia } from "./extract-media.mjs";
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import releaseHistory from "./release-history.cjs";

const root=resolve(import.meta.dirname,"..");
const site=process.argv.includes("--site");
const output=resolve(root,site?"site":process.argv.includes('--ai-preview')?"work/ai-preview":"www");
const source=resolve(root,"src/index.html");
const destination=resolve(output,"index.html");
let html=await readFile(source,"utf8");
// Keep Android's offline launcher calendar in sync with the religious days screen.
if(!site){
 const block=html.split('const religiousDays=[')[1]?.split('];')[0] || '';
 const dates=[];
 for(const [,date,title] of block.matchAll(/\{date:"(\d{4}-\d{2}-\d{2})",title:"([^"]+)"/g)){
  const icon=title==='Ramazan Bayramı'?'Ramazan':title==='Kurban Bayramı'?'Kurban':/Kandili|Kadir Gecesi/.test(title)?'Kandil':null;
  if(!icon)continue;
  const span=icon==='Kurban'?4:icon==='Ramazan'?3:1;
  for(let i=0;i<span;i++)dates.push(new Date(Date.parse(date)+86400000*i).toISOString().slice(0,10)+'='+icon);
 }
 const future=JSON.parse(html.split("const bundledCalendar=")[1].split(";")[0]);
 for(const [date,k] of future){
  const icon=k===3?'Ramazan':k===5?'Kurban':k===1||k===8||k>=10?'Kandil':null;
  if(icon)dates.push(date+'='+icon);
 }
 if(!['Kurban','Ramazan','Kandil'].every(k=>dates.some(d=>d.endsWith('='+k))))throw Error('Eksik özel gün takvimi');
 await mkdir(resolve(root,'android/app/src/main/res/raw'),{recursive:true});
 await writeFile(resolve(root,'android/app/src/main/res/raw/salat_icon_days.properties'),dates.join('\n')+'\n');
}
await cp(resolve(root,'src/classic'),resolve(output,'classic'),{recursive:true,filter:file=>!file.endsWith('.png')&&!file.endsWith('.js')});
const history=await releaseHistory.createHistory();
const historyTag=/<script type="application\/json" id="nur-release-history">[\s\S]*?<\/script>/;
if(!historyTag.test(html))throw new Error('Sürüm notları alanı bulunamadı');
html=html.replace(historyTag,()=>'<script type="application/json" id="nur-release-history">'+JSON.stringify(history).replace(/</g,'\\u003c')+'</script>');

// ChatGPT önizleme ortamına ait kodlar mobil pakete taşınmaz.
html=html
  .replace(/<script>window\["__codeletBootstrap__"\][\s\S]*?<\/script>/i,"")
  .replace(/<script[^>]+src="\/_sdk\/[^\"]+"[^>]*><\/script>/gi,"")
  .replace(/<script[^>]+src="https:\/\/cdn\.tailwindcss\.com\/[^\"]+"[^>]*><\/script>/i,'<link rel="stylesheet" href="assets/tailwind.css">')
  .replace(/<script[^>]+src="https:\/\/cdn\.jsdelivr\.net\/npm\/lucide@[^\"]+"[^>]*><\/script>/i,'<script src="assets/lucide.min.js"><\/script>')
  .replace(/<link[^>]+href="https:\/\/fonts\.googleapis\.com\/[^\"]+"[^>]*>/i,'<link rel="stylesheet" href="assets/fonts.css">')
  .replace(" 'unsafe-eval'","")
  .replace(" https://cdn.tailwindcss.com https://cdn.jsdelivr.net","")
  .replace(" https://fonts.googleapis.com","")
  .replace(" https://fonts.gstatic.com","")
  .replace(/<title>[\s\S]*?<\/title>/i,"<title>Salât · Namaz, Kur’an ve İbadet Rehberi</title>");

const audioCatalog=html.match(/<script type="application\/json" id="nur-sound-catalog">([\s\S]*?)<\/script>/);
if(audioCatalog&&!site){
  const raw=resolve(root,"android/app/src/main/res/raw");
  await mkdir(raw,{recursive:true});
  for(const sound of JSON.parse(audioCatalog[1]).sounds){
    if(!/^[a-z][a-z0-9_]*\.(mp3|wav|ogg)$/.test(sound.nativeFile)||!/^data:audio\/[a-z0-9-]+;base64,/.test(sound.preview))throw new Error("Geçersiz gömülü bildirim sesi");
    await writeFile(resolve(raw,sound.nativeFile),Buffer.from(sound.preview.split(',')[1],'base64'));
  }
}
const requirements=html.match(/<script type="application\/json" id="nur-native-requirements">([\s\S]*?)<\/script>/);
if(requirements&&!site){const silent=JSON.parse(requirements[1]).silentAudio;if(silent)await writeFile(resolve(root,"android/app/src/main/res/raw/nur_silent.wav"),Buffer.from(silent.base64,'base64'));}

await cp(resolve(root,"src/quran-offline.js"),resolve(output,"quran-offline.js"));
await cp(resolve(root,"src/tilavet"),resolve(output,"tilavet"),{recursive:true});
await cp(resolve(root,"src/widgets"),resolve(output,"widgets"),{recursive:true});
{
 for(const kind of ['next','times','verse','dhikr','reading']){
  const preview='nur_widget_preview_'+kind+'.png';
  await cp(resolve(root,'android/app/src/main/res/drawable-nodpi',preview),resolve(output,'widgets',preview));
 }
}
for(const name of ["ui-language.js","devotions-en.js","worship-en.js","prophetic-en.js","quran-topics-en.js","prophets.css","prophets-medallions.png","ilmihal.css","ilmihal.png","ilmihal-topics.png","fasting.js","fasting.css","fasting-medallions.png"]) await cp(resolve(root,"src",name),resolve(output,name));
await cp(resolve(root,"src/mufassir-design"),resolve(output,"mufassir-design"),{recursive:true});
const assets=resolve(output,"assets");
await mkdir(assets,{recursive:true});
await cp(resolve(root,"src/mushaf"),resolve(output,"mushaf"),{recursive:true});
if(!site){
await cp(resolve(root,"src/education"),resolve(output,"education"),{recursive:true});
html=html.replace("frame-src 'none'","frame-src 'self'").replace('</head>','<script src="education/catalog.js"></script><script src="education/host.js"></script></head>');
for(const [name,source] of [["capacitor.js","@capacitor/core/dist/capacitor.js"],["capacitor-app.js","@capacitor/app/dist/plugin.js"],["capacitor-synapse.js","@capacitor/synapse/dist/synapse.js"],["capacitor-geolocation.js","@capacitor/geolocation/dist/plugin.js"]]){
  await cp(resolve(root,"node_modules",source),resolve(assets,name));
}
await writeFile(resolve(assets,"capacitor-synapse.js"),(await readFile(resolve(assets,"capacitor-synapse.js"),"utf8"))+"\nvar synapse=globalThis.outsystemsSynapse;\n");
await cp(resolve(root,"src/native-runtime.js"),resolve(assets,"native-runtime.js"));
html=html.replace('<meta name="viewport" content="width=device-width, initial-scale=1.0">','<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">');
html=html.replace('</head>','<script src="assets/capacitor.js"></script><script src="assets/capacitor-app.js"></script><script src="assets/capacitor-synapse.js"></script><script src="assets/capacitor-geolocation.js"></script><script src="assets/native-runtime.js"></script></head>');
}
const {build}=await import('esbuild');
await build({entryPoints:[resolve(root,'src/account/account.mjs')],outfile:resolve(assets,'account.js'),bundle:true,format:'iife',target:'chrome90',minify:true});
await cp(resolve(root,'src/account/account.css'),resolve(assets,'account.css'));
const accountConfig=JSON.parse(await readFile(resolve(root,'firebase/web-config.json'),'utf8'));
await writeFile(resolve(assets,'account-config.js'),'window.NUR_FIREBASE_CONFIG='+JSON.stringify(accountConfig).replace(/</g,'\\u003c')+';');
html=html.replace('connect-src ','connect-src https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com ');
await cp(resolve(root,"node_modules/lucide/dist/umd/lucide.min.js"),resolve(assets,"lucide.min.js"));
for(const family of ["dm-sans","noto-naskh-arabic","playfair-display"]){
  await cp(resolve(root,`node_modules/@fontsource/${family}/files`),resolve(assets,`font-${family}/files`),{recursive:true,force:true});
  for(const weight of ["400","500","600","700"]){
    const cssSource=resolve(root,`node_modules/@fontsource/${family}/${weight}.css`);
    try{await cp(cssSource,resolve(assets,`font-${family}/${weight}.css`),{force:true});}catch{}
  }
}
await writeFile(resolve(assets,"fonts.css"),[
  '@import "font-dm-sans/400.css";','@import "font-dm-sans/500.css";','@import "font-dm-sans/600.css";','@import "font-dm-sans/700.css";',
  '@import "font-noto-naskh-arabic/400.css";','@import "font-noto-naskh-arabic/500.css";','@import "font-noto-naskh-arabic/600.css";','@import "font-noto-naskh-arabic/700.css";',
  '@import "font-playfair-display/600.css";','@import "font-playfair-display/700.css";'
].join("\n"),"utf8");
if(site){
  const {prepareSite}=await import("./site-transform.mjs");
  html=prepareSite(html);
  // Embed the small map so static hosts cannot break it with an incorrect SVG MIME type.
  const mapThumbnail=await readFile(resolve(root,"src/site-map/thumbnail.svg"));
  const siteRuntime=(await readFile(resolve(root,"src/site-runtime.js"),"utf8")).replace('prayer-map/thumbnail.svg','data:image/svg+xml;base64,'+mapThumbnail.toString('base64'));
  await writeFile(resolve(assets,"site-runtime.js"),siteRuntime);
  await cp(resolve(root,"styles/site-layout.css"),resolve(assets,"site-layout.css"));
  await cp(resolve(root,"src/site-map"),resolve(output,"prayer-map"),{recursive:true});
}
html=await extractMedia(html,output);
await cp(resolve(root,"android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png"),resolve(assets,"salat-icon.png"));
html=html.replace('</head>','<link rel="icon" type="image/png" href="assets/salat-icon.png"><link rel="apple-touch-icon" href="assets/salat-icon.png"></head>');
// Warm the Arabic font before surah names render; it is bundled for offline use.
html=html.replace('</head>','<link rel="preload" href="assets/font-noto-naskh-arabic/files/noto-naskh-arabic-arabic-400-normal.woff2" as="font" type="font/woff2" crossorigin>\n</head>');
if(process.argv.includes('--ai-preview')){
 if(site)throw Error('Yalnızca yerel geliştirici önizlemesi');
 await build({entryPoints:[resolve(root,'src/assistant-gemini.mjs')],outfile:resolve(assets,'assistant-gemini.js'),bundle:true,format:'iife',target:'chrome90',minify:true});
 html=html.replace('connect-src ','connect-src https://content-firebaseappcheck.googleapis.com https://firebasevertexai.googleapis.com ').replace('</body>','<script src="assets/assistant-gemini.js"></script></body>');
}
await writeFile(destination,html,"utf8");
console.log(`${site?"NUR site":"Mobil web"} paketi hazırlandı: ${destination}`);

await cp(resolve(root,"src/quran-design"),resolve(output,"quran-design"),{recursive:true,force:true});

await cp(resolve(root,"src/hadith-corpus"),resolve(output,"hadith-corpus"),{recursive:true,force:true});

await assistantIndex(output);
await cp(resolve(root,"src/assistant-search.js"),resolve(output,"assistant-search.js"));
await cp(resolve(root,"src/dua-design"),resolve(output,"dua-design"),{recursive:true,force:true});

await cp(resolve(root,"src/sermon-design"),resolve(output,"sermon-design"),{recursive:true,force:true});

await cp(resolve(root,"src/qibla-design"),resolve(output,"qibla-design"),{recursive:true,force:true});

await cp(resolve(root,"src/esma-design"),resolve(output,"esma-design"),{recursive:true,force:true});

await cp(resolve(root,"src/dhikr-design"),resolve(output,"dhikr-design"),{recursive:true,force:true});

await cp(resolve(root,"src/hijri-design"),resolve(output,"hijri-design"),{recursive:true,force:true});

await cp(resolve(root,"src/religious-days-design"),resolve(output,"religious-days-design"),{recursive:true,force:true});

await cp(resolve(root,"src/history-library"),resolve(output,"history-library"),{recursive:true,force:true});
