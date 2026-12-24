"""総合文法書の全項目 reference/curriculum.json と、問題 reference/quiz.json を作る。
元データは tools/source/*.html（項目）と tools/*.psv（例文の分解・訳・問題）。build_all.py から実行する。"""
import html,json,re
from pathlib import Path
import basics_items
SRC=Path('tools/source')
man=json.loads((SRC/'manifest.json').read_text())
text=lambda s:re.sub('<[^>]+>','',s)
def page_items(file,chapter=None,drop=(),**more):
    """1ページ分の項目。chapter を省くと h1 を章名にする。"""
    s=(SRC/file).read_text();out=[]
    chapter=chapter or re.search('<h1>(.*?)</h1>',s)[1]
    for group,block in re.findall(r'<h2[^>]*>(.*?)</h2>(.*?)(?=<h2|\Z)',s,re.S):
        for id_,body in re.findall(r'<article class="item" [^>]*id="([^"]+)">(.*?)</article>',block,re.S):
            if id_ in drop:continue
            mark=re.search(r'class="(?:sym|thn)">(.*?)<',body)
            title=re.search('<h3>(.*?)</h3>',body)[1]
            body=body.split('</header>')[1].split('<label')[0].strip()
            out.append(dict(chapter=chapter,group=text(group),id=id_,title=(mark[1]+' ' if mark else '')+title,body=body,**more))
    return out
items=list(basics_items.items)
items+=page_items('symbols.html','記号')
items+=page_items('grammar.html','基本の文法')
that=page_items('that.html','that の使い分け',alias='that 使い分け 見分け方')
root=re.search(r'<div class="throot">.*?</div>',(SRC/'that.html').read_text(),re.S)[0]
that[0].update(title='that の見分け方（9つの使い方）',body=root+that[0]['body'])
items+=that
for key in 'order verbs verbal modifier clause subjunctive compare negation'.split():items+=page_items(f'p-{key}.html')
# that の見分け方は「that の使い分け」に一本化したので、長文の前に からは載せない
items+=page_items('before-reading.html','長文の前に',('that-usage',))+page_items('score-tips.html','得点のコツ')
s=re.search(r'<main.*?</h1>(.*?)<footer>',(SRC/'skip-list.html').read_text(),re.S)[1]
items.append(dict(chapter='得点のコツ',group='やらないことを決める',id='skip-list',title='ここまでは不要（一覧）',body=s,alias='不要リスト'))
# ページ末の確認問題は、章ごとに1項目にまとめる（問題は study.js が quiz.json から出す）
for file,info in man['pages'].items():
    if info['quizzes']:
        items.append(dict(chapter='確認問題',group='章ごとの確認問題',id='quiz-'+file[:-5],title=f"{info['name']}　{info['quizzes']}問",alias='確認問題',
            body=f'<p class="caption">答えを決めてから開き、できたかどうかを押す。できなかった問題は、翌日の復習に出る。</p><div class="pq" data-page="{file}"></div>'))
ids={x['id'] for x in items}
assert len(ids)==len(items)
for x in items: # that が出てくる項目から、見分け方へ行けるようにする
    if x['id'] in ('md-that-what','cl-noun-that','od-appositive','od-cleft','cleft'):x['body']+='<p><a href="#th-flow">that の9つの使い方を見分ける →</a></p>'
# ページどうしのリンクを、項目へのリンクに直す。行き先がなければここで止まる
GO={'index.html':'home','patterns.html':'home','toc.html':'home','guide.html':'howto','review.html':'review','progress.html':'review','skip-list.html':'skip-list'}
for f in man['pages']:GO[f]=next(i['a'] for i in man['items'] if i['page']==f)
GO['that.html']='th-flow'
# 見出しに付いた id（#markers など）は、そのすぐ後ろの項目へ
SPOT={}
for f in man['pages']:
    s=(SRC/f).read_text()
    for m in re.finditer(r'<h[23][^>]* id="([^"]+)"',s):SPOT[m[1]]=re.search(r'<article class="item" [^>]*id="([^"]+)"',s[m.end():])[1]
def link(m):
    file,h=m[1],m[2] or ''
    h={'that-usage':'th-flow',**SPOT}.get(h,h)
    if h=='map':return 'href="../map.html"'
    if h=='quiz' and file:h='quiz-'+file[:-5]
    if h not in ids|{'guide','quiz','howto'}:
        assert file in GO and not h,('行き先のないリンク',m[0]);h=GO[file]
    return f'href="#{h}"'
tiers={i['a']:i for i in man['items']}
for x in items:
    x['body']=re.sub(r'href="(?!https?:|/)([\w-]+\.html)?(?:#([^"]*))?"',link,x['body'].replace('href="reference/#','href="#'))
    m=tiers.get(x['id']);x['tier']=m['tier'] if m else '';x['done']=m['id'] if m else ''
# 例文の分解（structures.psv）は、本文の英文と一致するか確かめる
NOPARSE={'skeleton','read-forward','hyphen','relative-omit'} # 文の途中だけの例や、区切りの記号入りの例
by_id={x['id']:x for x in items}
for x in items:x['examples']=[]
for line in Path('tools/structures.psv').read_text().splitlines():
    key,pos,verbs,form,*parts=line.split('|')
    assert form in ['SV','SVC','SVO','SVOO','SVOC','特殊']
    assert all(p[0] in 'SVOCMX' and p[1]==':' for p in parts),line
    by_id[key]['examples'].append(dict(pos=pos,verbs=verbs.split(','),form=form,parts=parts))
compact=lambda s:re.sub(r'[\s／]','',html.unescape(text(s)))
for x in items:
    for j,en in enumerate(re.findall('<p class="en">(.*?)</p>',x['body'],re.S)):
        annotated=''.join(p[2:] for e in x['examples'] if e['pos']==str(j) for p in e['parts'])
        assert x['id'] in NOPARSE or compact(en)==compact(annotated),(x['id'],en,annotated)
# 例文の訳：英文と訳が組で載る例（.ex）は本文の訳、それ以外は examples_ja.psv。訳のない例文があればここで止まる。
ja_rows=[l.split('|') for l in Path('tools/examples_ja.psv').read_text().splitlines()]
ja=dict(ja_rows);assert len(ja)==len(ja_rows),'examples_ja.psv に重複'
used=set()
for x in items:
    boxes=re.findall('<p class="ja">(.*?)</p>',x['body'],re.S)
    for e in x['examples']:
        en=' '.join(p[2:] for p in e['parts'])
        if e['pos']=='t':
            assert ja.get(en),('訳がない例文。tools/examples_ja.psv に足す',x['id'],en)
            e['ja']=ja[en];used.add(en)
        else:
            # 「A ／ B」のように2文が並ぶ例は、訳も1文ずつに分ける
            same=[y for y in x['examples'] if y['pos']==e['pos']];part=re.split(r'\s*／\s*',text(boxes[int(e['pos'])]))
            e['ja']=part[same.index(e)] if len(part)==len(same) else text(boxes[int(e['pos'])])
assert used==set(ja),('使われていない訳',set(ja)-used)
Path('reference/curriculum.json').write_text(json.dumps(items,ensure_ascii=False,indent=1)+'\n')
# 問題。キーは記録（localStorage）に使うので変えない。to は読み直す項目
quiz={}
for k,v in man['quiz'].items():
    if k=='that-usage':continue
    to=k if k in ids else 'quiz-'+v['p'][:-5]
    fix=lambda s:re.sub(r'href="(?!https?:|/)([\w-]+\.html)?(?:#([^"]*))?"',link,s)
    quiz[k]=dict(q=fix(v['q']),a=fix(v['a']),to=to)
Path('reference/quiz.json').write_text(json.dumps(quiz,ensure_ascii=False,indent=1)+'\n')
print('総合文法書:',len(items),'項目　問題:',len(quiz))
