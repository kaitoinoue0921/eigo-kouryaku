"""Run from repository root after updating grammar.html or p-*.html."""
import json,re
from pathlib import Path
chapters = 'grammar order verbs verbal modifier clause subjunctive compare negation'.split()
items=[]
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
assert len({i['id'] for i in items})==len(items)>=140
Path('reference/curriculum.json').write_text(json.dumps(items,ensure_ascii=False,indent=1)+'\n')
