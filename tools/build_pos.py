"""例文の品詞 reference/pos.js を作る。元データは tools/pos.psv（英文|語ごとの品詞）。
分け方は学校文法。助＝助動詞（do / have / be が動詞を助ける場合、be to、used to も含む）、to＝不定詞の to、
関代・関副＝関係代名詞・関係副詞（whatever などの複合関係詞も含む）、疑代・疑副＝疑問代名詞・疑問副詞。
動名詞・分詞は動、形容詞になった分詞（tired など）は形。my / his などの所有格は代、名詞の前の this / some / no / 数は形。- は品詞のない記号（—）。"""
import json,re
from pathlib import Path
TAGS=set('- 名 代 動 助 形 副 前 接 冠 to 関代 関副 疑代 疑副'.split())
pos={}
for line in Path('tools/pos.psv').read_text().splitlines():
    s,t=line.split('|')
    assert s not in pos,('重複',s)
    assert len(s.split())==len(t.split()) and set(t.split())<=TAGS,line
    pos[s]=t
need={' '.join(p[2:] for p in e['parts']) for x in json.loads(Path('reference/curriculum.json').read_text()) for e in x['examples']}
need|={' '.join(p[2:] for p in m.split('|')) for m in re.findall(r"'(S:[^']*)'\]",Path('reference/practice.js').read_text())}
assert not need-set(pos),('品詞がない例文。tools/pos.psv に足す',need-set(pos))
Path('reference/pos.js').write_text('/* 自動生成：tools/build_pos.py */\nwindow.POS='+json.dumps({s:pos[s] for s in pos if s in need},ensure_ascii=False,separators=(',',':'))+';\n')
print('品詞を付けた例文:',len(need),'使われていない行:',sorted(set(pos)-need))
