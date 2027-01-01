const bridge=window.parent.SalatTilavetPlugin;
const theme=readSetting('salat.tilavet.theme');
const styleKey=/^[a-e]$/.test(theme)?theme:'b';
const skin=el('skin');
skin.className='player '+styleKey;
skin.innerHTML=designs['abcde'.indexOf(styleKey)];
const find=q=>skin.querySelector(q);
let state={ch:0,ay:0,pos:0,duration:0,volume:80,mode:'',reader:reciter.selectedIndex?24:102,playing:false,error:''};
let lastKey='',lastVol=80;
const resume=el('resume'),saveVerse=el('save-verse'),message=el('save-message');
const en=document.documentElement.lang==='en'||new URLSearchParams(location.search).get('lang')==='en';
const owner=readSetting('nurAccountOwnerV2')||'guest';
const markKey='salat.tilavet.bookmark.v1:'+owner;
const listenKey='salat.tilavet.listen:'+owner;
function readPosition(key){
 try{
  const [ch,ay,reader]=JSON.parse(readSetting(key));
  if(Number.isInteger(ch)&&Number.isInteger(ay)&&Number.isInteger(books[ch]?.pages[ay])&&[24,102].includes(reader))return {ch,ay,reader};
 }catch{}
}
let saved=readPosition(markKey),recent=readPosition(listenKey),current='',shown='';
if(owner==='guest'&&!recent){
 try{
  const [ch,ay]=JSON.parse(readSetting('salat.tilavet.listen'));
  if(Number.isInteger(ch)&&Number.isInteger(ay)&&Number.isInteger(books[ch]?.pages[ay]))recent={ch,ay,reader:state.reader};
 }catch{}
}
function updateBookmark({ch,ay,reader,playing,duration}){
 const key=JSON.stringify([ch,ay,reader]);
 if(current!==key){message.textContent='';current=key}
 if(playing&&duration&&(!recent||recent.ch!==ch||recent.ay!==ay||recent.reader!==reader)){
  recent={ch,ay,reader};saveSetting(listenKey,key);
 }
 const active=saved?.ch===ch&&saved.ay===ay&&saved.reader===reader;
 const target=saved||(!playing?recent:null);
 const view=JSON.stringify([active,!!saved,target]);
 if(view===shown)return;
 shown=view;
 saveVerse.disabled=false;
 saveVerse.setAttribute('aria-pressed',String(active));
 saveVerse.querySelector('span').textContent=active?(en?'Remove bookmark':'İşareti kaldır'):(en?'Bookmark this verse':'Kaldığım yer');
 resume.hidden=!target;
 if(!target)return;
 resume.querySelector('small').textContent=saved?(en?'My bookmark':'Kaldığım yer'):(en?'Last listened to':'Son dinlediğim');
 resume.querySelector('strong').textContent=books[target.ch].title+' · '+(en?'Verse '+(target.ay+1):(target.ay+1)+'. ayet');
 el('saved-reader').textContent=reciter.options[target.reader===24?1:0].text;
 resume.onclick=()=>command('select',0,{...target,run:true});
}
saveVerse.onclick=()=>{
 const remove=saveVerse.getAttribute('aria-pressed')==='true';
 try{
  if(remove)localStorage.removeItem(markKey);
  else localStorage.setItem(markKey,current);
  saved=readPosition(markKey);
  updateBookmark(state);
  message.textContent=remove?(en?'Bookmark removed.':'İşaret kaldırıldı.'):(en?'Verse bookmarked.':'Ayet kaydedildi.');
 }catch{message.textContent=en?'Could not update bookmark.':'İşaret güncellenemedi.'}
};
function isPlaying(){return state.playing}
function draw(data){
 state=data;
 const {ch,ay,reader,pos,duration,playing,mode,volume,error}=data;
 const key=[ch,ay,reader].join('/');
 if(lastKey!==key){
  reciter.selectedIndex=reader===24?1:0;
  display(ch,ay);
  el('source').textContent=reader===24&&!ch?'Quran Foundation':'MP3Quran';
  find('.title').textContent=books[ch].title+' · '+(ay+1)+'/'+books[ch].pages.length;
  find('.sub').textContent=reciter.selectedOptions[0].text;
  el('reading').scrollTop=el('arabic').scrollTop=el('translation').scrollTop=0;
  lastKey=key;
 }
 updateBookmark(data);
 statusBox.textContent=error||(playing&&!duration?'Ses yükleniyor…':'');
 const pct=duration?100*pos/duration:0;
 for(const [q,n] of [['.seek',pct],['.vol',volume],['.dial',pct]]){
  const node=find(q);if(!node||node.matches(':active'))continue;
  node.style.setProperty('--v',n+'%');
  if(node.tagName==='INPUT')node.value=Math.round(n*node.max/100);
 }
 find('.seek').disabled=!duration;
 find('.now').textContent=clock(pos/1000);
 find('.end').textContent=duration?clock(duration/1000):'--:--';
 find('output').textContent=volume+'%';
 for(const [q,k,t] of [['.play',playing?'pause':'play',playing?'Duraklat':'Başlat'],['.sound',volume?'sound':'mute',volume?'Sesi kapat':'Sesi aç']]){
  const b=find(q);if(b.dataset.icon!==k){b.dataset.icon=k;b.innerHTML=icon(k);b.title=t;b.setAttribute('aria-label',t)}
 }
 skin.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
}
function select(ch,ay,run){command('select',0,{ch,ay,reader:reciter.selectedIndex?24:102,run})}
s.onchange=()=>select(+s.value,0,isPlaying());
v.onchange=()=>select(+s.value,+v.value,isPlaying());
skin.onclick=e=>{
 const b=e.target.closest('button');if(b)command(b.dataset.mode||b.dataset.action);
};
find('.vol').oninput=e=>command('volume',+e.target.value);
find('.seek').onchange=e=>command('seek',Math.round(e.target.value*state.duration/1000));
function verseAt(ms){
 const starts=timing[state.reader][state.ch];let i=0;
 while(i+1<starts.length&&starts[i+1]*1000<=ms)i++;
 return i;
}
function seek(ms){
 state.pos=ms;state.ay=verseAt(ms);
 if(audio.readyState)audio.currentTime=ms/1000;
}
function start(){
 const {reader,ch}=state;
 const url=reader===24&&!ch?'https://download.quranicaudio.com/qdc/khalifah_taniji/murattal/1.mp3':'https://cdn.mp3quran.net/audio/'+(reader===24?'khalifa-tunaiji':'maher-muaiqly')+'/r1/'+pad(ch+1)+'.mp3';
 if(audio.src!==url||audio.error)audio.src=url;
 state.playing=true;state.error='';
 audio.play().catch(e=>{if(e.name!=='AbortError')failed()});
}
function failed(){state.playing=false;state.error='Ses yüklenemedi. Bağlantıyı kontrol edin.';draw(state)}
async function command(action,value=0,extra={}){
 if(bridge){
  try{draw(await bridge.command({action,value,...extra}))}catch{statusBox.textContent='Oynatıcıya erişilemedi.'}
  return;
 }
 switch(action){
  case 'select':
   audio.pause();audio.removeAttribute('src');audio.load();
   Object.assign(state,extra,{pos:Math.round(timing[extra.reader][extra.ch][extra.ay]*1000),duration:0,playing:false,error:''});
   if(extra.run)start();break;
  case 'play':if(state.playing){audio.pause();state.playing=false}else start();break;
  case 'stop':audio.pause();state.playing=false;seek(0);break;
  case 'back':seek(Math.round(timing[state.reader][state.ch][state.ay]*1000));break;
  case 'seek':seek(value);break;
  case 'sound':value=state.volume?0:lastVol;
  case 'volume':if(value)lastVol=value;audio.volume=value/100;state.volume=value;break;
  default:state.mode=state.mode===action?'':action;
 }
 draw(state);
}
if(bridge){
 const sync=async()=>{try{draw(await bridge.state())}catch{statusBox.textContent='Oynatıcıya erişilemedi.'}};
 sync();setInterval(()=>{if(!document.hidden)sync()},400);
}else{
 audio.volume=.8;
 audio.onloadedmetadata=()=>{state.duration=Math.round(audio.duration*1000);audio.currentTime=state.pos/1000;draw(state)};
 audio.ontimeupdate=()=>{
  if(!state.playing||!audio.readyState||audio.seeking||audio.ended)return;
  const ms=Math.round(audio.currentTime*1000),a=verseAt(ms);
  if(state.mode==='verse'&&a>state.ay)return command('back');
  state.pos=ms;state.ay=a;draw(state);
 };
 audio.onended=()=>{
  if(state.mode==='sequence'&&state.ch<113)return select(state.ch+1,0,true);
  if(state.mode==='verse'||state.mode==='surah'){command(state.mode==='verse'?'back':'stop');start()}
  else command('stop');
 };
 audio.onerror=failed;
 draw(state);
}
