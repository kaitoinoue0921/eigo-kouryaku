"""例文の記号（節・句・動詞）のデータ assets/marks.js を作る。build_reference.py のあとに実行する。"""
import json,re
from pathlib import Path
strip=lambda s:re.sub(r'[<>\[\]{}]','',s)
compact=lambda s:re.sub(r'[\s／]','',s)
def balanced(s):
    st=[]
    for c in s:
        if c in '<[{':st.append(c)
        elif c in '>]}' and (not st or st.pop()+c not in ('<>','[]','{}')):return False
    return not st
parts={},{}
table,whole=parts
for line in Path('tools/marks.txt').read_text().splitlines():
    if not line or line[0]=='#':continue
    assert balanced(line),line
    if line[0]=='=':
        n,s=line[1:].split(' ',1);whole[int(n)]=s
    else:
        assert strip(line) not in table,('重複',line)
        table[strip(line)]=line
used=set();tables={};marks={};auto=[]
CLAUSE=re.compile(r"\b(who|which|that|because|although|if|when|while|unless|whether|what|where|why|as|than|how|whatever|until)\b",re.I)
for n,line in enumerate(Path('tools/structures.psv').read_text().splitlines(),1):
    key,pos,verbs,form,*ps=line.split('|')
    text=' '.join(p[2:] for p in ps)
    if n in whole:
        s=whole[n];assert strip(s)==text,(n,s,text)
    else:
        out=[]
        for p in ps:
            lead,core,tail=re.fullmatch(r'([“]?)(.*?)([.,;?!”]*)',p[2:]).groups()
            if core in table:used.add(core);core=table[core]
            elif p[0]=='V':core='{'+core+'}'
            elif p[0]=='M':
                if CLAUSE.search(core):auto.append((n,core))
                core='['+core+']'
            elif len(core.split())>3 or CLAUSE.search(core):auto.append((n,core))
            out.append(lead+core+tail)
        s=' '.join(out)
    assert balanced(s),s
    (tables.setdefault(key,[]).append(compact(s)) if pos=='t' else marks.setdefault(key,{}).setdefault(int(pos),[]).append(compact(s)))
unused=[k for k in table if k not in used]
assert not unused,unused
marks={k:[''.join(v.get(i,[])) for i in range(max(v)+1)] for k,v in marks.items()}
Path('assets/marks.js').write_text('/* 自動生成：tools/build_marks.py */\nwindow.MARKS='+json.dumps(marks,ensure_ascii=False,separators=(',',':'))+';\n/* 本文に英文のない例（分解だけを載せるもの） */\nwindow.MARKS_T='+json.dumps(tables,ensure_ascii=False,separators=(',',':'))+';\n')
print('記号を付けた例文:',sum(bool(x) for v in marks.values() for x in v))
if __name__=='__main__':
    import sys
    if '-v' in sys.argv:print('未使用',unused);print('自動',*auto,sep='\n')
