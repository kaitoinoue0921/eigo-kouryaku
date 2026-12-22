"""Run from repository root after updating grammar.html or p-*.html."""
import json,re
from pathlib import Path
chapters = 'grammar order verbs verbal modifier clause subjunctive compare negation'.split()
items=[]
roles={'S':'主語','V':'動詞','O':'目的語','C':'補語','M':'修飾語'}
patterns=[
 ('SV','主語と動詞だけで文が成立する','Birds|sing|in the morning.','鳥は朝にさえずる。','in the morning は時を表す修飾語。文型を決めるときは外す。','sing a song のように目的語を取ると、同じ sing でも第3文型になる。','vs-vt-vi'),
 ('SVC','補語が主語の性質や状態を表す','She|looks|happy.','彼女は幸せそうだ。','happy は She の状態。She is happy. と言い換えて関係を確かめよう。','She looks at me. の at me は前置詞句。me が彼女の状態を表すわけではない。','ref-basics'),
 ('SVO','動作の対象を目的語で示す','She|reads|a book.','彼女は本を読む。','何を読むかの答えが a book。主語 She と a book は別のもの。','She listens to music. の music は前置詞 to の目的語。動詞の直後に目的語がある場合と区別する。','vs-vt-vi'),
 ('SVOO','人と物など、目的語が2つある','I|made|her|a cake.','私は彼女にケーキを作った。','her は受け手、a cake は作った物。I made a cake for her. とも言える。','I made her happy. の happy は彼女の状態を表す補語なので第5文型。','ref-objects'),
 ('SVOC','補語が目的語の状態・身分・動作を表す','I|made|her|happy.','私は彼女を喜ばせた。','her と happy の間に She became happy. という関係がある。','We call him Ken. の Ken も補語。名詞が2つ並んでも、同じ人を指す場合は第4文型と区別する。','vs-svoc')]
for n,(form,rule,en,ja,hint,note,link) in enumerate(patterns,1):
    labels=form+'M' if n==1 else form
    parts=''.join(f'<span><b>{r} {roles[r]}</b>{word}</span>' for r,word in zip(labels,en.split('|'),strict=True))
    body=f'<div class="focus">{rule}。</div><div class="parts" lang="en">{parts}</div><p>{ja}</p><p>{hint}</p><p class="warn"><b>見分け方</b>　{note}</p><a href="#{link}">関連する解説を読む →</a>'
    items.append(dict(chapter='基本5文型',group='例文を文の要素に分ける',id=f'pattern-{n}',title=f'第{n}文型　{form}',body=body,source='',form=form,alias='第'+'一二三四五'[n-1]+'文型 '+' '.join(en.split('|'))))
for row in Path('tools/reference.psv').read_text().splitlines():
    key,title,rule,a,b,note=row.split('|')
    rows=''.join('<tr><td>'+v.replace('｜','</td><td>')+'</td></tr>' for v in [a,b])
    body=f'<div class="focus">{rule}</div><div class="tablewrap"><table><tr><th>区別</th><th>例文</th><th>意味</th></tr>{rows}</table></div><p class="warn"><b>注意</b>：{note}</p>'
    items.append(dict(chapter='文の基本',group='文型・品詞・時制',id='ref-'+key,title=title,body=body,source=''))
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
Path('reference/curriculum.json').write_text(json.dumps(items,ensure_ascii=False,indent=1)+'\n')
