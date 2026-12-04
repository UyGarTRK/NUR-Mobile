const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const config=JSON.parse(read('capacitor.config.json'));
assert.equal(config.appName,'Salât');assert.equal(config.appId,'tr.com.nur.namaz');
const strings=read('android/app/src/main/res/values/strings.xml');
assert.match(strings,/<string name="app_name">Salât<\/string>/);assert.match(strings,/<string name="publisher_name">UyGar Medya<\/string>/);
const policy=read('android/app/src/main/java/tr/com/nur/namaz/NurUpdatePolicy.java');
assert.ok(policy.includes('https://github.com/UyGarTRK/NUR-Mobile/releases/latest/download/nur-update.json'));
assert.ok(policy.includes('NUR-test')); // existing updater contract
assert.equal((read('android/app/src/main/AndroidManifest.xml').match(/android:label="Salât · /g)||[]).length,5);
const atlas=fs.readFileSync(path.join(root,'android/app/src/main/res/drawable-nodpi/nur_widget_artwork.png'));
assert.equal(atlas.readUInt32BE(16),1024);assert.equal(atlas.readUInt32BE(20),1536);
for(const output of ['www','site']){const html=read(output+'/index.html');assert.ok(html.includes('<title>Salât · Namaz, Kur’an ve İbadet Rehberi</title>'));assert.ok(html.includes('assets/salat-icon.png'));assert.ok(fs.existsSync(path.join(root,output,'assets/salat-icon.png')));}
assert.ok(read('site/index.html').includes('aria-label="Salât Ana Sayfa"'));
assert.equal(read('src/index.html'),read('NUR-Namaz-Uygulamasi-v6-Kuran.html'));
console.log('PASS: Salât app/site labels, publisher, five widget labels, atlas dimensions, favicon, source mirror and stable update identity. Not a device test.');
