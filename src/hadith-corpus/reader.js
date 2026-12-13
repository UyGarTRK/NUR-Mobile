/* NUR: locally bundled collection reader. The 300 curated topic records remain separate. */
(() => {
  'use strict';
  const keys=['bukhari','muslim','abudawud','tirmidhi','nasai','ibnmajah'];
  const $=id=>document.getElementById(id), size=12;
  const normalize=s=>String(s||'').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i').trim();
  let generation=0,controller=null,manifestPromise=null,labelsPromise=null,cached=null,state=null,timer=null;
  function element(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
  async function json(file,signal){const response=await fetch('hadith-corpus/'+file,{signal});if(!response.ok)throw Error('Dosya okunamadı');return response.json();}
  function labels(){return labelsPromise||(labelsPromise=json('sections-tr.json').catch(error=>{labelsPromise=null;throw error;}));}
  function manifest(){return manifestPromise||(manifestPromise=json('manifest.json').catch(error=>{manifestPromise=null;throw error;}));}
  function stop(){generation++;controller?.abort();controller=null;clearTimeout(timer);state=null;$('hadith-corpus-controls')?.remove();$('hadith-corpus-pages')?.remove();$('hadith-topic-jump').hidden=false;$('hadith-reading-view').classList.remove('is-corpus');document.querySelector('.hadith-reader-hero > span').textContent='KONU FİHRİSTİ';}
  function controls(){
    const box=element('div','hadith-reader-modal-fields');box.id='hadith-corpus-controls';
    const searchLabel=element('label','', 'Bu kitapta ara');const search=element('input');search.type='search';search.id='hadith-corpus-search';search.placeholder='Hadis numarası, Türkçe veya Arapça kelime';searchLabel.append(search);
    const sectionLabel=element('label','','Kitap bölümü');const select=element('select');select.id='hadith-corpus-section';select.add(new Option('Bütün bölümler','all'));
    const used=new Set(state.data.records.map(r=>r.book));for(const [number,title] of Object.entries(state.data.sections)){if(used.has(number))select.add(new Option('Bölüm '+number+' · '+(state.sectionsTr[number]||title||'Giriş'),number));}sectionLabel.append(select);
    const availabilityLabel=element('label','','Metin kapsamı');const availability=element('select');availability.id='hadith-corpus-availability';for(const [label,value] of [['Bütün kayıtlar','all'],['Türkçe metni bulunanlar','turkish'],['Türkçe metni eksik olanlar','missing']])availability.add(new Option(label,value));availabilityLabel.append(availability);
    box.append(searchLabel,sectionLabel,availabilityLabel);$('hadith-records').before(box);
    search.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(state)filter();},180);});select.addEventListener('change',filter);availability.addEventListener('change',filter);
    const pages=element('nav','hadith-corpus-pages');pages.id='hadith-corpus-pages';pages.setAttribute('aria-label','Hadis sayfaları');
    for(const [id,label,delta] of [['hadith-corpus-prev','← Önceki',-1],['hadith-corpus-next','Sonraki →',1]]){const button=element('button','hadith-source-back',label);button.id=id;button.type='button';button.addEventListener('click',()=>{if(!state)return;state.page+=delta;render();$('hadith-records').scrollIntoView({block:'start',behavior:'smooth'});});pages.append(button);} $('hadith-record-list').after(pages);
  }
  function filter(){
    if(!state)return;const query=normalize($('hadith-corpus-search').value),section=$('hadith-corpus-section').value,availability=$('hadith-corpus-availability').value;
    const numeric=/^\d+(?:\.\d+)?$/.test(query);
    state.filtered=state.data.records.filter(row=>(section==='all'||row.book===section)&&(availability==='all'||(availability==='turkish'?!!row.text:!row.text))&&(!query||(numeric?row.number===query:normalize(row.text+' '+row.arabic).includes(query))));state.page=0;render();
  }
  function render(){
    if(!state)return;const list=$('hadith-record-list'),total=state.filtered.length,pages=Math.ceil(total/size);state.page=Math.max(0,Math.min(state.page,Math.max(0,pages-1)));list.replaceChildren();
    $('hadith-record-count').textContent=total.toLocaleString('tr-TR')+' kayıt · '+(total?state.page+1:0)+' / '+pages+' sayfa';
    if(!total)list.append(element('p','hadith-data-status','Aramanıza uygun kayıt bulunamadı.'));
    for(const row of state.filtered.slice(state.page*size,(state.page+1)*size)){
      const card=element('article','hadith-record-card');card.dataset.corpusId=row.id;
      const header=element('header','hadith-reading-card-heading');header.append(element('strong','',state.meta.title+' · '+row.number),element('small','','Bölüm '+row.book+' · '+(state.sectionsTr[row.book]||state.data.sections[row.book]||'Giriş')+' · Bölüm içi no. '+row.bookHadith));card.append(header);
      const body=element('div','hadith-record-body');
      for(const [label,text,arabic] of [['ARAPÇA METİN',row.arabic,true],['TÜRKÇE ANLAM',row.text,false]]){
        const wrap=element('div',arabic?'hadith-arabic-wrap':'hadith-translation-wrap');wrap.append(element('span','hadith-language-label',label));const paragraph=element('p',text?(arabic?'hadith-arabic-text':'hadith-text'):'hadith-source-note',text||('Bu kaydın '+(arabic?'Arapça metni':'Türkçe çevirisi')+' veri kaynağında bulunmuyor.'));
        if(arabic&&text){paragraph.lang='ar';paragraph.dir='rtl';}wrap.append(paragraph);body.append(wrap);
      }
      const grades=row.grades.map(g=>[g.name,g.grade].filter(Boolean).join(': ')).join(' · ');
      body.append(element('p','hadith-source-note',grades?'Kaynakta aktarılan değerlendirmeler: '+grades:'Veri kaynağında bu kayıt için ayrıca sıhhat değerlendirmesi belirtilmemiştir.'));
      const reference=element('p','hadith-reference');reference.append(document.createTextNode(state.meta.title+' · Veri kaynağı no. '+row.number+(row.arabicNumber&&row.arabicNumber!==row.number?' · Arapça numara: '+row.arabicNumber:'')));body.append(reference);card.append(body);list.append(card);
    }
    $('hadith-corpus-prev').disabled=state.page===0;$('hadith-corpus-next').disabled=state.page+1>=pages;
  }
  async function open(key,number){
    stop();if(!keys.includes(key))return;const token=generation;controller=new AbortController();const signal=controller.signal;
    $('hadith-topic-jump').hidden=true;$('hadith-reading-view').classList.add('is-corpus');document.querySelector('.hadith-reader-hero > span').textContent='ESER KÜTÜPHANESİ';$('hadith-records').hidden=true;$('hadith-record-list').replaceChildren();const status=$('hadith-data-status');status.hidden=false;status.textContent='Hadis kütüphanesi açılıyor…';
    $('hadith-reader-topic-title').textContent='Eser Kütüphanesi';$('hadith-reading-description').textContent='Kaynak numaraları ve tekrarlar korunur. Metni eksik kayıtlar ayrıca belirtilir.';
    try{
      const [index,sectionNames]=await Promise.all([manifest(),labels()]);const meta=index.books.find(b=>b.key===key);if(!meta)throw Error('Kaynak bilgisi eksik');
      const data=cached?.key===key?cached:await json(key+'.json',signal);if(token!==generation)return;
      if(data.key!==key||data.revision!==index.revision||data.records.length!==meta.count)throw Error('Kapsam uyuşmazlığı');cached=data;state={data,meta,sectionsTr:sectionNames[key]||{},filtered:data.records,page:0};
      $('hadith-reading-description').textContent=meta.count.toLocaleString('tr-TR')+' kaynak kaydı · '+meta.turkishCount.toLocaleString('tr-TR')+' Türkçe metin · '+meta.arabicCount.toLocaleString('tr-TR')+' Arapça metin. Bu sayılar farklı rivayetlerin tekrarsız toplamı değildir.';
      $('hadith-topic-title').textContent='Eser Kütüphanesi';$('hadith-records').setAttribute('aria-label','Kaynak hadis kayıtları');
      const note=document.querySelector('#hadith-records > .hadith-source-note');note.replaceChildren(document.createTextNode('Veri: hadith-api. Türkçe çevirmen/baskı kaynağında belirtilmemiştir. Eksik metinler tamamlanmış sayılmaz. Türkçe bölüm başlıkları gezinme amacıyla düzenlenmiştir. '));
      const link=element('a','','Kaynak ve lisans');link.href='https://github.com/fawazahmed0/hadith-api/tree/'+index.revision;link.target='_blank';link.rel='noopener noreferrer';note.append(link);
      status.hidden=true;$('hadith-records').hidden=false;controls();
      if(number!=null){
        $('hadith-corpus-search').value=String(number);filter();
        $('hadith-record-list').firstElementChild?.scrollIntoView({block:'start'});
      }else render();
    }catch(error){if(token!==generation||error.name==='AbortError')return;status.replaceChildren(document.createTextNode('Kütüphane açılamadı. '));const retry=element('button','hadith-source-back','Tekrar dene');retry.type='button';retry.addEventListener('click',()=>open(key));status.append(retry);}
  }
  async function lookup(key,number){
    if(!keys.includes(key))throw Error('Kaynak bulunamadı');
    const index=await manifest();
    const data=cached?.key===key?cached:await json(key+'.json');
    if(data.key!==key||data.revision!==index.revision)throw Error('Kaynak sürümü farklı');
    cached=data;
    const row=data.records.find(item=>Number(item.number)===number);
    if(!row?.arabic)throw Error('Metin bulunamadı');
    return row;
  }
  
  async function record(key,number){
    if(!keys.includes(key))return;
    if(cached?.key!==key){
      const book=await json(key+'.json');
      if(book.revision!==(await manifest()).revision)throw Error('Kaynak sürümü farklı');
      cached=book;
    }
    return cached.records.find(item=>item.number===number);
  }
  window.NurHadithCorpus={open,stop,lookup,record};
})();
