"""Run from repository root after updating grammar.html or p-*.html."""
import json,re
from pathlib import Path
chapters = 'grammar order verbs verbal modifier clause subjunctive compare negation'.split()
items=[]
import basics_items
items+=basics_items.items
for n, key in enumerate(chapters):
    file='grammar.html' if not n else f'p-{key}.html'
    s=Path(file).read_text()
    name=re.search('<h1>(.*?)</h1>',s)[1] if n else '基本の文法'
    for group, block in re.findall(r'<h2>(.*?)</h2>(.*?)(?=<h2>|\Z)',s,re.S):
        for id_,body in re.findall(r'<article class="item" [^>]*id="([^"]+)">(.*?)</article>',block,re.S):
            title=re.search('<h3>(.*?)</h3>',body)[1]
            body=body.split('</header>')[1].split('<label')[0].strip()
            body=re.sub(r'href="(?:[\w-]+.html)?#','href="#',body)
            items.append(dict(chapter=name,group=group,id=id_,title=title,body=body,source=file+'#'+id_))
# 記号ページからは、使い分けの項目だけを載せる。
s=Path('symbols.html').read_text()
body=re.search(r'<article class="item" [^>]*id="symbol-choice">(.*?)</article>',s,re.S)[1]
title=re.search('<h3>(.*?)</h3>',body)[1]
body=body.split('</header>')[1].split('<label')[0].strip().replace('href="symbols.html#','href="../symbols.html#')
items.append(dict(chapter='記号',group='文をつなぐ記号・注の印',id='symbol-choice',title=title,body=body,source='symbols.html#symbol-choice',alias='コロン セミコロン アスタリスク 米印 句読点'))
assert len({i['id'] for i in items})==len(items)>=156
# Keep annotations tied to the legacy article ID and verify against source examples.
import html
by_id={x['id']:x for x in items}
for item in items:
    item['examples']=[]
for line in Path('tools/structures.psv').read_text().splitlines():
    key,pos,verbs,form,*parts=line.split('|')
    assert form in ['SV','SVC','SVO','SVOO','SVOC','特殊']
    assert all(p[0] in 'SVOCMX' and p[1]==':' for p in parts),line
    by_id[key]['examples'].append(dict(pos=pos,verbs=verbs.split(','),form=form,parts=parts))
def compact(s):
    return re.sub(r'[\s／]','',html.unescape(re.sub('<[^>]+>','',s)))
for item in items:
    originals=re.findall('<p class="en">(.*?)</p>',item['body'],re.S)
    for j,en in enumerate(originals):
        annotated=''.join(p[2:] for e in item['examples'] if e['pos']==str(j) for p in e['parts'])
        assert compact(en)==compact(annotated),(item['id'],en,annotated)
# 例文の訳：英文と訳が組で載る例（.ex）は本文の訳、それ以外は examples_ja.psv。訳のない例文があればここで止まる。
ja_rows=[l.split('|') for l in Path('tools/examples_ja.psv').read_text().splitlines()]
ja=dict(ja_rows);assert len(ja)==len(ja_rows),'examples_ja.psv に重複'
used=set()
for item in items:
    boxes=re.findall('<p class="ja">(.*?)</p>',item['body'],re.S)
    for e in item['examples']:
        en=' '.join(p[2:] for p in e['parts'])
        if e['pos']=='t':
            assert ja.get(en),('訳がない例文。tools/examples_ja.psv に足す',item['id'],en)
            e['ja']=ja[en];used.add(en)
        else:e['ja']=re.sub('<[^>]+>','',boxes[int(e['pos'])])
assert used==set(ja),('使われていない訳',set(ja)-used)
quiz_ids={l.split('|')[0] for l in Path('tools/item_quiz.psv').read_text().splitlines()}
for item in items:
    assert item['source'],item['id']
    item['quiz']=item['id'] in quiz_ids
Path('reference/curriculum.json').write_text(json.dumps(items,ensure_ascii=False,indent=1)+'\n')
