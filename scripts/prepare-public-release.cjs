const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');

const apk = 'android/app/build/outputs/apk/debug/app-debug.apk';
const aapt = path.join(process.env.ANDROID_HOME, 'build-tools/36.0.0/aapt');
const info = execFileSync(aapt, ['dump', 'badging', apk], {encoding:'utf8'});
const match = info.match(/package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'/);
if (!match || match[1] !== 'tr.com.nur.namaz') throw Error('Unexpected APK identity');
const versionCode = Number(match[2]), versionName = match[3];
if (versionCode !== 100 + Number(process.env.GITHUB_RUN_NUMBER)) throw Error('Unexpected APK version');
const tag = `nur-test-${versionCode}`;
const {validateHistory}=require('./release-history.cjs');
const embedded=fs.readFileSync('www/index.html','utf8').match(/<script type="application\/json" id="nur-release-history">([\s\S]*?)<\/script>/);
if(!embedded)throw Error('APK sürüm notları eksik');
const history={releases:validateHistory(JSON.parse(embedded[1]).releases)};
const current=history.releases[0];
if(current.versionCode!==versionCode||current.versionName!==versionName)throw Error('APK ile sürüm notları eşleşmiyor');
const bytes = fs.readFileSync(apk);
const metadata = {
  schemaVersion: 1, packageName: match[1], versionCode, versionName,
  apkUrl: `https://github.com/UyGarTRK/NUR-Mobile/releases/download/${tag}/NUR-test.apk`,
  sha256: createHash('sha256').update(bytes).digest('hex'), size: bytes.length,
  commit: process.env.GITHUB_SHA
};
fs.mkdirSync('public-release', {recursive:true});
fs.copyFileSync(apk, 'public-release/NUR-test.apk');
fs.writeFileSync('public-release/nur-update.json', JSON.stringify(metadata, null, 2)+'\n');
fs.writeFileSync('public-release/nur-release-history.json',JSON.stringify(history,null,2)+'\n');
fs.writeFileSync('public-release/notes.txt', `Salât ${versionName} (${versionCode}) — telefon testi sürümü.\n\n${current.changes.map(text=>'- '+text).join('\n')}\n\nMevcut uygulamayı kaldırmadan Android onayıyla kurabilirsiniz.\n\nKaynak: ${process.env.GITHUB_SHA}\nAPK SHA-256: ${metadata.sha256}\n`);
fs.appendFileSync(process.env.GITHUB_ENV, `NUR_RELEASE_TAG=${tag}\nNUR_RELEASE_TITLE=Salât ${versionName} (${versionCode})\n`);
console.log(`Prepared ${tag}: ${metadata.sha256}`);
