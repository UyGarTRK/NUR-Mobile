(()=>{
'use strict';
const events=[["01-02","1492","Gırnata teslim edildi","İber Yarımadası’ndaki son Müslüman hanedan olan Nasrîlerin yönetimi sona erdi. Şehrin teslimi, Endülüs Müslümanları için yeni bir dönemin başlangıcıydı.","granada","andalusia","aragon"],["02-10","1258","Bağdat’ta Abbâsî yönetiminin sonu","Halife Müsta‘sım-Billâh kuşatma sırasında Hülâgû’ya teslim oldu. Bağdat’ın yüzyıllardır sürdürdüğü Abbâsî başkentliği sona erdi.","bagdat-1258","city","mustasim-billah"],["03-04","1193","Selâhaddîn-i Eyyûbî’nin vefatı","Kudüs’ü geri alan Eyyûbî hükümdarı Dımaşk’ta vefat etti. Ardından hanedanın farklı kolları Mısır ve Suriye’de yönetimi paylaştı.","selahaddin","city"],["03-13","624","Bedir Gazvesi","Medine’den gelen Müslümanlarla Mekke ordusu Bedir’de karşılaştı. TDV’nin esas aldığı 17 Ramazan tarihinin yanında farklı günler de rivayet edilir.","bedir","desert"],["03-24","809","Hârûnürreşîd’in vefatı","Abbâsî halifesi Horasan seferi sırasında Tûs’ta vefat etti. Oğulları Emîn ve Me’mûn arasındaki halefiyet meselesi sonraki yılları şekillendirdi.","harun","city"],["03-26","1169","Selâhaddin Mısır’da vezir oldu","Şîrkûh’un vefatından sonra Selâhaddin, Fâtımî sarayında vezirliğe getirildi. Bu görev Mısır’daki Eyyûbî yönetiminin önünü açtı.","selahaddin","city"],["03-30","1432","Fâtih Sultan Mehmed’in doğumu","II. Murad’ın oğlu Mehmed Edirne’de doğdu. Şehzadelik döneminde Manisa’da edindiği tecrübe, hükümdarlığa hazırlanmasında önemli bir yer tuttu.","fatih","istanbul"],["04-23","1920","Ankara’da Büyük Millet Meclisi açıldı","Hacı Bayram Camii’nde kılınan cuma namazının ardından milletvekilleri ilk Meclis binasına geçti. Açılış töreninde dualar okundu.","","anatolia","turkiye-buyuk-millet-meclisi"],["05-03","1481","Fâtih Sultan Mehmed’in vefatı","Yeni bir sefere çıkan Osmanlı hükümdarı Gebze yakınlarında hayatını kaybetti. Ardından oğulları Bayezid ve Cem arasında taht mücadelesi başladı.","fatih","istanbul"],["05-27","1332","İbn Haldûn’un doğumu","Tunus’ta doğan İbn Haldûn, toplumların ve devletlerin nasıl değiştiğini inceledi. Mukaddime’de tarihçilerin haberleri hangi ölçütlerle değerlendirebileceğini tartıştı.","ibn-haldun","manuscripts"],["05-29","1453","İstanbul’un fethi","II. Mehmed’in ordusu İstanbul’a girdi. Şehrin Osmanlı başkentine dönüşmesiyle imar, iskân ve vakıf faaliyetleri hız kazandı.","istanbul-1453","istanbul","candarli-halil-pasa"],["06-13","1550","Süleymaniye’nin temeli","İstanbul’daki külliyenin temel atma günü için farklı tarihler verilir. TDV bu tarihi muhtemel kabul eder. Mimar Sinan’ın eserinde cami, medreseler ve sosyal kurumlar bir aradadır.","vakif","istanbul","suleymaniye-camii-ve-kulliyesi"],["07-04","1187","Hıttîn’de karşılaşma","Taberiye yakınlarında iki gündür süren mücadelenin sonunda Selâhaddîn-i Eyyûbî’nin ordusu üstün geldi. Aynı yıl Kudüs’ün geri alınmasına giden yol açıldı.","hittin","desert"],["07-12","1191","Akkâ’da kuşatmanın sonu","Uzun kuşatmanın ardından Akkâ, Haçlıların eline geçti. Doğu Akdeniz’deki bu liman, Üçüncü Haçlı Seferi boyunca önemli bir merkezdi.","selahaddin","city"],["07-20","810","İmam Buhârî’nin doğumu","Buhara’da dünyaya gelen Muhammed b. İsmâil, hadis öğrenmek için birçok ilim merkezine yolculuk yaptı. Derlediği el-Câmiu’s-sahîh, Sahîh-i Buhârî adıyla tanındı.","buhari","manuscripts"],["08-26","1071","Malazgirt Muharebesi","Sultan Alparslan ve Bizans İmparatoru IV. Romanos’un orduları Malazgirt yakınlarında karşılaştı. Selçukluların zaferi Anadolu’nun siyasi tarihinde önemli bir dönüm noktası oldu.","malazgirt","anatolia"],["09-04","973","Bîrûnî’nin doğumu","Hârizm’de doğan Bîrûnî astronomi, coğrafya ve matematik üzerine çalıştı. Farklı toplumların takvimlerini karşılaştırarak zamanın nasıl ölçüldüğünü araştırdı.","biruni","manuscripts"],["09-13","622","Hicret yolculuğunda Sevr’den ayrılış","Hz. Muhammed ve Hz. Ebû Bekir, Sevr mağarasında geçirdikleri üç gecenin ardından Medine’ye doğru yola çıktı. Tarih, TDV’de aktarılan kronolojiye göredir.","hicret","desert"],["09-20","622","Kubâ’ya varış","Hicret yolculuğunda Hz. Muhammed Medine yakınlarındaki Kubâ’ya ulaştı. Buradaki konaklama, Medine’ye girişten önceki son duraktı.","hicret","desert"],["09-24","622","Medine’ye giriş","Hz. Muhammed Kubâ’dan ayrılarak Medine’ye girdi. Hicret, Mekke’den gelen muhacirlerle Medineli ensarın ortak bir toplum kurmasında belirleyici oldu.","hicret","city"],["09-30","1207","Mevlânâ’nın doğumu","Belh’te doğan Mevlânâ Celâleddîn-i Rûmî’nin hayatı ilerleyen yıllarda Konya’da şekillendi. Mesnevî’de hikâyeler aracılığıyla insanın iç dünyasını anlattı.","anadolu-selcuklulari","manuscripts","mevlana-celaleddin-i-rumi"],["10-02","1187","Selâhaddin’in Kudüs’e girişi","Kuşatmanın ardından şehir teslim edildi. Selâhaddîn-i Eyyûbî’nin Kudüs’e girişi hicrî takvimde 27 Receb’e denk geldi.","selahaddin","city","kudus"],["10-10","680","Kerbelâ hadisesi","Hz. Hüseyin ve beraberindekiler Kerbelâ’da şehit edildi. Hicrî 10 Muharrem’de yaşanan bu hadise, İslâm dünyasının ortak hafızasında derin izler bıraktı.","kerbela","desert"],["10-14","1092","Nizâmülmülk’ün vefatı","Büyük Selçuklu veziri Nizâmülmülk bir suikast sonucu hayatını kaybetti. Nizâmiye medreseleri ve Siyâsetnâme, onun eğitim ve devlet yönetimi alanlarındaki mirasıdır.","nizamulmulk","manuscripts"],["11-24","1072","Sultan Alparslan’ın vefatı","Malazgirt zaferinden bir yıl sonra Sultan Alparslan, Mâverâünnehir seferi sırasında aldığı yara sonucu vefat etti. Yerine oğlu Melikşah geçti.","alparslan","anatolia"],["12-15","1997","Müfessir Emîn Ahsen Islâhî’nin vefatı","Lahor’da vefat eden Islâhî, Kur’an’ı sûrelerin kendi içindeki bütünlüğünü ve birbirleriyle bağlantılarını gözeterek yorumladı. Bu yaklaşımı Tedebbür-i Kur’ân adlı tefsirinde uyguladı.","","manuscripts","islahi-emin-ahsen"],["12-17","1273","Mevlânâ’nın vefatı","Konya’da vefat eden Mevlânâ’nın ölüm yıl dönümü Şeb-i Arûs adıyla anılır. Bu ifade, ölümü Allah’a kavuşma olarak gören anlayışı yansıtır.","anadolu-selcuklulari","manuscripts","mevlana-celaleddin-i-rumi"],["12-18","1111","Gazzâlî’nin vefatı","Tûs’ta vefat eden Gazzâlî, fıkıh, kelâm, felsefe ve tasavvuf üzerine eserler verdi. İhyâü ulûmi’d-dîn’de ibadetlerin insanın ahlâkıyla ilişkisini ele aldı.","gazzali","manuscripts"]];
const root=document.getElementById('history-today-page'),view=root.querySelector('.ht-items'),date=root.querySelector('input');
const records=window.SalatHistoryLibrary.records;
const key=d=>String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const label=k=>new Date(2000,+k.slice(0,2)-1,+k.slice(3)).toLocaleDateString('tr-TR',{day:'numeric',month:'long'});
const today=()=>{const d=new Date();d.setHours(12,0,0,0);return d;};
let selected=today(),follow=true;
function node(parent,tag,text,cls){
 const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;parent.append(el);return el;
}
function card(row,reading){
 const [day,year,title,text,id,art,source]=row;
 const box=node(view,'article'),image=node(box,'img');
 image.src='history-library/art/'+art+'.webp';image.alt='';image.loading='lazy';
 const body=node(box,'div');
 node(body,'small',reading?'Günün okuma önerisi':label(day)+' '+year);
 node(body,'h3',title);node(body,'p',text);
 const related=records.find(r=>r.id===id);
 if(related){
  const btn=node(body,'button',(reading?'Devamını oku':'İlgili konu · '+related.title)+' →');
  btn.onclick=()=>window.NurAppBridge.navigate({page:'islam-history',kind:'history',id});
 }
 const link=node(body,'a','TDV İslâm Ansiklopedisi ↗');
 link.href=source?'https://islamansiklopedisi.org.tr/'+source:related.sources[0].url;link.target='_blank';link.rel='noopener noreferrer';
 if(day==='04-23'){
  const extra=node(body,'a','TBMM · Açılış töreni ↗');
  extra.href='https://cdn.tbmm.gov.tr/TbmmWeb/Yayinlar/MeclisHaberDergisi/d40f38ad-eea5-4546-8e8a-44d9827b2cb4.pdf#page=19';extra.target='_blank';extra.rel='noopener noreferrer';
 }
}
function readingFor(d){
 return records[Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000+1000000)%records.length];
}
const shortcut=document.querySelector('[data-home-widget="history-today"]');
let previewDate;
function refreshShortcut(){
 const d=today();
 if(!shortcut||previewDate===+d)return;
 if(window.SalatUI?.language==='en'){
  shortcut.querySelector('strong').textContent='On this day';
  shortcut.querySelector('p').textContent='Explore events and biographies for this date. Full articles are in Turkish.';
  shortcut.querySelector('.home-widget-meta').textContent=d.toLocaleDateString('en-GB',{day:'numeric',month:'long'});
  previewDate=+d;
  return;
 }
 const k=key(d),event=events.find(row=>row[0]===k),reading=event?null:readingFor(d);
 shortcut.querySelector('strong').textContent=event?event[2]:reading.title;
 shortcut.querySelector('p').textContent=event?event[3]:reading.summary;
 shortcut.querySelector('.home-widget-meta').textContent=event?label(k)+' '+event[1]:'Günün okuma önerisi';
 previewDate=+d;
}
window.addEventListener('salat-language-change',()=>{previewDate=null;refreshShortcut()});
shortcut?.addEventListener('click',()=>choose(today()));
function render(){
 const k=key(selected),matches=events.filter(r=>r[0]===k);
 date.value=String(selected.getFullYear()).padStart(4,'0')+'-'+k;
 root.querySelector('.ht-current').textContent=label(k);
 root.querySelector('[data-today]').disabled=date.value===today().getFullYear()+'-'+key(today());
 view.replaceChildren();
 if(matches.length)matches.forEach(row=>card(row,false));
 else{
  node(view,'p',label(k)+' için arşivde henüz tarihli bir olay yok.','ht-note');
  const r=readingFor(selected);
  card(['',r.date,r.title,r.summary,r.id,'manuscripts'],true);
 }
 node(view,'h3','Yaklaşan tarihler');
 const next=node(view,'div',null,'ht-list');
 for(const [day,year,title] of [...events.filter(e=>e[0]>k),...events.filter(e=>e[0]<k)].slice(0,4)){
  const btn=node(next,'button');node(btn,'small',label(day));node(btn,'span',title);node(btn,'span','›');
  btn.onclick=()=>{choose(new Date(selected.getFullYear()+(day<k?1:0),+day.slice(0,2)-1,+day.slice(3),12));root.scrollIntoView({block:'start'});};
 }
 node(view,'p','Miladi gün ve aylar kaynaklarda verilen tarihlere göredir. Görseller temsilîdir.','ht-note');
}
window.SalatHistoryToday={
 upcoming(now){
  const found=new Set(),items=[];
  for(const [day,year,title,text] of events){
   if(found.has(day))continue;
   found.add(day);
   const month=Number(day.slice(0,2))-1,number=Number(day.slice(3));
   const at=new Date(now.getFullYear(),month,number,10);
   if(day<key(now))at.setFullYear(at.getFullYear()+1);
   if(key(at)===day)items.push({at,year,title,text});
  }
  return items.sort((a,b)=>a.at-b.at);
 },
 open(iso){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))return;
  const d=new Date(iso+'T12:00:00');
  if(Number.isFinite(+d)&&key(d)===iso.slice(5))choose(d);
 }
};
function choose(d){selected=d;follow=+selected===+today();render();}
date.onchange=()=>{const d=new Date(date.value+'T12:00:00');if(!isNaN(d))choose(d);else render();};
root.querySelector('[data-today]').onclick=()=>choose(today());
root.querySelectorAll('[data-shift]').forEach(btn=>btn.onclick=()=>{const d=new Date(selected);d.setDate(d.getDate()+Number(btn.dataset.shift));choose(d);});
function refresh(){refreshShortcut();if(!root.hidden&&(follow||!view.childElementCount))choose(today());}
new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['hidden']});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
setInterval(()=>{if(!document.hidden){refreshShortcut();if(+selected!==+today())refresh();}},60000);
refresh();
})();