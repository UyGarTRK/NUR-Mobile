"""Import a locally audited, pinned hadith-api snapshot. No inferred translations."""
import argparse, hashlib, html, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BOOKS = {'bukhari':'Sahîh-i Buhârî','muslim':'Sahîh-i Müslim','abudawud':'Sünen-i Ebû Dâvûd','tirmidhi':'Sünen-i Tirmizî','nasai':'Sünen-i Nesâî','ibnmajah':'Sünen-i İbn Mâce'}
def clean(value):
    # Render source text as text, never as HTML. Preserve paragraphs and references.
    value = re.sub(r'<(?:br\s*/?|/p)>', '\n', str(value or ''), flags=re.I)
    return html.unescape(re.sub(r'<[^>]+>', '', value)).strip()
def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':'))+'\n', encoding='utf-8')
def main():
    parser=argparse.ArgumentParser(); parser.add_argument('snapshot', type=Path); args=parser.parse_args()
    revision=(args.snapshot/'revision.txt').read_text(encoding='utf-8-sig').strip()
    assert re.fullmatch('[a-f0-9]{40}', revision)
    out=ROOT/'src/hadith-corpus'; out.mkdir(exist_ok=True)
    manifest={'schemaVersion':1,'revision':revision,'source':'https://github.com/fawazahmed0/hadith-api','license':'Unlicense (upstream repository declaration)','translationAttribution':'Türkçe çevirmen ve baskı bilgisi veri kaynağında belirtilmemiştir.','books':[]}
    for key,title in BOOKS.items():
        inputs={lang:(args.snapshot/f'{lang}-{key}.min.json').read_bytes() for lang in ('ara','tur')}
        editions={lang:json.loads(raw) for lang,raw in inputs.items()}
        maps={lang:{str(x['hadithnumber']):x for x in d['hadiths']} for lang,d in editions.items()}
        assert all(len(maps[lang])==len(editions[lang]['hadiths']) for lang in maps), 'Duplicate source ID'
        assert maps['ara'].keys()==maps['tur'].keys(), 'Edition IDs differ'
        rows=[]
        for ar in editions['ara']['hadiths']:
            number=str(ar['hadithnumber']); tr=maps['tur'][number]
            assert ar['reference']==tr['reference'], 'Book reference mismatch'
            rows.append({'id':key+':'+number,'number':number,'arabicNumber':str(ar.get('arabicnumber','')),'book':str(ar['reference']['book']),'bookHadith':str(ar['reference']['hadith']),'arabic':clean(ar['text']),'text':clean(tr['text']),'grades':ar.get('grades',[])})
        stats={'key':key,'title':title,'count':len(rows),'arabicCount':sum(bool(x['arabic']) for x in rows),'turkishCount':sum(bool(x['text']) for x in rows),'missingBoth':sum(not x['arabic'] and not x['text'] for x in rows),'file':key+'.json','inputSha256':{lang:hashlib.sha256(raw).hexdigest() for lang,raw in inputs.items()}}
        write(out/stats['file'],{'schemaVersion':1,'key':key,'revision':revision,'sections':editions['ara']['metadata']['sections'],'records':rows})
        raw=(out/stats['file']).read_bytes();stats.update(size=len(raw),sha256=hashlib.sha256(raw).hexdigest());manifest['books'].append(stats)
    write(out/'manifest.json',manifest)
    (out/'LICENSE').write_bytes((args.snapshot/'LICENSE').read_bytes())
    (out/'UPSTREAM-REFERENCES.md').write_bytes((args.snapshot/'References.md').read_bytes())
    print(json.dumps({'books':manifest['books'],'total':sum(b['count'] for b in manifest['books'])}, ensure_ascii=False,indent=2))
if __name__=='__main__':main()
