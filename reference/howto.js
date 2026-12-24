// 「構成と使い方」。見本は実際の項目を display() で描画したものなので、画面の作りが変わっても見本がずれない。
const howtoSample='cl-time-cond-present';
const howtoNotes=[ // [見本の中の対象, 見出し, 説明]
 ['small','章と分類','今どこを読んでいるかを示す。目次の章名と同じ。'],
 ['h2','項目名','文法項目の名前。検索欄に入れても、ここに来られる。'],
 ['.tags','文型・動詞の札','例文に出てくる文型と動詞。押すと、同じ文型・同じ動詞の例文がまとめて並ぶ。'],
 ['.focus','着眼点','英文のどこを見れば気づけるか。最初に覚えるのはここ。'],
 ['.ex','例文と訳','色の付いた部分が、この項目の形。「訳を隠す」を押しておき、自分で訳してから、訳の欄を押して確かめる。'],
 ['.ex .parts','例文の分解','主節を S・V・O・C・M に分けたもの。どこまでが1つのかたまりかを見る。語の下の小さな字は品詞。'],
 ['.tip','ポイント','なぜその形になるのか、どう見分けるのかの説明。'],
 ['.warn','注意','間違えやすいところ。問題で迷ったら、先にここを読む。'],
 ['.iq','問題','答えを決めてから押して開き、「できた」「できなかった」を押す。できなかった問題は翌日の「復習」に、できた問題も忘れかける頃に出る。']
];
const howtoLayers=[
 ['土台','文の骨組みと基本。どの章を読むときにも使うので、ここから始める。',['基本5文型','文の基本','記号','基本の文法']],
 ['使い分け','1つの語のいろいろな使い方を、同じ手順で見分ける。',['that の使い分け']],
 ['構文','長文に出る形。土台が済んだら、苦手な分野から読んでよい。',['語順・特殊な構造','動詞の型・語法','準動詞（不定詞・動名詞・分詞）','修飾（関係詞・後置修飾）','節・接続表現','仮定法・助動詞','比較','否定']],
 ['読解と確認','長文の読み方・解き方と、章ごとの問題。',['長文の前に','得点のコツ','確認問題']]
];
function howto(n=0){
  display(all.find(x=>x.id===howtoSample));
  const sample=page.innerHTML;
  tree.querySelectorAll('[aria-current]').forEach(a=>a.removeAttribute('aria-current'));
  document.title='構成と使い方｜総合文法書';
  const chapters=[...new Set(all.map(x=>x.chapter))];
  const chapterRow=c=>{
    const list=all.filter(x=>x.chapter===c);
    return '<li><a href="#'+list[0].id+'">'+c+'</a><span>'+list.length+'項目</span></li>';
  };
  // 縦に余裕があれば、見本と説明を1つの見開きに収める。なければ前半と後半に分ける
  const one=innerHeight>=940;
  const parts=[
   ['はじめの手順','<ol class="steps"><li><a href="#pattern-1">基本5文型</a>から始める。まず<span class="tier tier-must">必須</span>の項目だけでよい。</li><li>1項目読んだら、その下の<b>問題</b>を解く。答えを決めてから開き、<span class="g-btn">できた</span><span class="g-btn">できなかった</span>のどちらかを押す。</li><li>着眼点を自分の言葉で言えたら、「理解した」にチェックを入れる。目次にも ✓ が付く。</li><li>次の日からは、最初に<a href="#review">復習</a>を開く。解き直す問題だけが出てくる。</li><li>土台 → 使い分け → 構文 → <a href="#skeleton">長文の前に</a> → <a href="#translation">得点のコツ</a> の順に進む。前回の続きは、<a href="#home">トップ</a>の「続きから」で開ける。</li><li>必須が終わったら、<span class="tier tier-core">差がつく</span>に入る。<span class="tier tier-skip">ここまで不要</span>は、志望校の過去問に2回以上出たものだけやる。</li></ol><h3>覚えるまでの回し方</h3><p>読むだけでは残りにくいので、「思い出す」回数を増やす。</p><ol class="g-flow"><li><b>1. 読む</b><span>着眼点 → 例文 → ポイント</span></li><li><b>2. 解く</b><span>答えを決めてから開く</span></li><li><b>3. 記録する</b><span>できた／できなかった</span></li><li><b>4. 復習する</b><span>復習に出た問題だけ</span></li></ol><p>復習に出る日は自動で決まる。できた問題は 1日 → 3日 → 7日 → 14日 → 30日 と間隔が延び、できなかった問題は翌日に戻る。解かずに「理解した」にした項目は、3日後に出る。</p>'],
   ['目的から選ぶ','<div class="tablewrap"><table><tr><th>したいこと</th><th>開く場所</th></tr>'+
    [['長文で、文の構造がわからない','<a href="#guide">文型の見分け方</a>、<a href="#skeleton">骨組みの取り方</a>'],['that の種類で迷う','<a href="#th-flow">that の使い分け</a>'],['知らない構文に出会った','「目次・検索」の検索欄に、英語の表現をそのまま入れる（例：no sooner）'],['動詞の使い方を調べたい','<a href="#verb-make">動詞別</a>'],['似た表現の違いを知りたい','「目次・検索」の「比較表」'],[', ; : — の意味を知りたい','<a href="#comma-list">記号</a>、<a href="#symbol-choice">* : ; の使い分け</a>'],['文型を見分ける練習をしたい','<a href="#quiz">判別演習 10問</a>'],['忘れかけた項目を解き直したい','<a href="#review">復習</a>'],['設問の解き方・時間配分を知りたい','<a href="#translation">得点のコツ</a>、<a href="#time">時間配分</a>'],['間違えた原因を調べたい','<a href="#error-analysis">間違いの分類</a>'],['構文の全体像を見たい','<a href="../map.html">構文マップ</a>'],['やらなくてよいことを確かめたい','<a href="#skip-list">不要リスト</a>'],['単語の意味を調べたい','<a href="/eigo-tango/">英和辞書</a>']].map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('')+'</table></div>'],
   ['全体の構成','<p>文法の項目を1つずつ独立したページにまとめた、調べるための文法書です。全部で'+chapters.length+'章、'+all.length+'項目あります。文法項目からも、文型からも、動詞からも引けます。</p><div class="layers">'+howtoLayers.map(([name,about,list])=>'<section><h4>'+name+'</h4><p>'+about+'</p><ul>'+list.map(chapterRow).join('')+'</ul></section>').join('')+'</div>'],
   ['1項目の見方','<p>実際の項目です。番号が説明と対応しています。</p>'+(one?[0]:[0,1]).map(k=>'<div class="paper">'+sample+'</div><ol class="notes" start="'+(k*6+1)+'">'+howtoNotes.slice(k*6,k||one?9:6).map(([,t,s],i)=>'<li><b><i>'+(k*6+i+1)+'</i>'+t+'</b>'+s+'</li>').join('')+'</ol>').join('')],
   ['例文の記号',splitView(['S:だれが・何が','V:どうする・どうである','O:何を・だれに','C:S や O の説明','M:時・場所・様子など','X:接続語・省略など'])+'<p>例文は、主節を基準にこの記号で分けてあります。</p><h3>語の下の品詞</h3><p>'+Object.entries(posNames).map(([k,v])=>'<span style="display:inline-block"><b>'+k+'</b> '+v+'</span>').join('　')+'</p><p class="caption">do・have・be が動詞を助けるときは「助」。動名詞・分詞は「動」。「品詞を消す」で隠せます。</p><h3>英文に付く記号</h3><div class="tablewrap"><table><tr><th>記号</th><th>意味</th><th>例</th></tr><tr><td><i class="mk mk-c">&lt; &gt;</i></td><td>節（主語と動詞を含むまとまり）</td><td><i class="mk mk-c">&lt;</i>when I arrive<i class="mk mk-c">&gt;</i></td></tr><tr><td><i class="mk mk-p">( )</i></td><td>句・副詞（前置詞句、不定詞、動名詞、分詞など）</td><td><i class="mk mk-p">(</i>in the morning<i class="mk mk-p">)</i></td></tr><tr><td><u class="mk-v">波線</u></td><td>動詞（助動詞を含む）</td><td>I <u class="mk-v">will call</u> you.</td></tr></table></div><p>記号のない英文で自分で区切りを考えたいときは「記号を消す」を押し、考えてから「記号を付ける」で確かめます。</p>'],
   ['画面の操作','<h3>項目を探す（目次・検索）</h3><div class="tablewrap"><table><tr><th>ボタン</th><th>使う場面</th></tr>'+
    [['文法項目別','単元名がわかっているとき'],['文型別','同じ文型の例文を並べて見たいとき'],['動詞別','その動詞がどの文型をとるか知りたいとき'],['比較表','似た表現の違いを表で確かめたいとき'],['例外・注意','間違えやすい点だけを見直したいとき'],['必須だけ','まず最低限の項目だけを読みたいとき']].map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('')+'</table></div>'+
    '<h3>ページを読む</h3><div class="tablewrap"><table><tr><th>ボタン</th><th>できること</th></tr>'+
    [['← 前へ　次へ →','前後の項目に移る。パソコンでは ← → キーやホイールでもめくれる。長いページは縦にスクロールする。スマホでは縦に並ぶ。'],['訳を隠す','例文の訳をまとめて隠す。自分で訳してから、隠れた訳を押すと、その1つだけが見える。'],['記号を消す','節 &lt; &gt;、句 ( )、動詞の波線を消す。自分で区切りを考えてから、付けて確かめる。'],['品詞を消す','語の下の品詞を消す。自分で品詞を考えてから、出して確かめる。']].map(r=>'<tr><td><span class="g-btn">'+r[0]+'</span></td><td>'+r[1]+'</td></tr>').join('')+'</table></div>'],
   ['困ったとき','<h3>別の端末で開くと、記録がない</h3><p>記録は、使っている端末のブラウザの中にだけ残る。移すときは、<a href="#review">復習</a>の下の「記録を書き出す」を押し、もう一方の端末で「記録を読み込む」を使う。</p><h3>記録が消えることはある？</h3><p>ブラウザのサイトデータを消すと、記録も消える。シークレットモードで開いた場合も残らない。心配なときは、ときどき書き出しておく。</p><h3>まちがえて押した</h3><p>「できた」「できなかった」は、押し直せば変わる。「理解した」は、もう一度押すとチェックが外れる。</p><h3>どこから手をつければよいかわからない</h3><p><a href="#home">トップ</a>の「次の「必須」」を開く。まだ終わっていない必須の項目が、順番に出てくる。</p><h3>以前の攻略ノートはどこ？</h3><p>この総合文法書に一本化した。以前のページのアドレスを開くと、同じ項目に移る。レベルとトロフィーはなくしたが、「理解した」と復習の記録は引き継いでいる。</p>']
  ];
  n=parts[n]?n:0;
  const link=i=>'#howto'+(i?'-'+(i+1):'');
  // 左の目次を、この説明の目次に入れ替える。hits を空にすると、項目に移ったときに元の目次が作り直される。
  hits=[];count.textContent='';
  tree.innerHTML='<b>構成と使い方</b>'+parts.map(([t],i)=>'<a href="'+link(i)+'"'+(i===n?' aria-current="page"':'')+'>'+(i+1)+'. '+t+'</a>').join('')+'<a href="./#'+all[0].id+'">← 文法項目の目次へ</a>';
  page.innerHTML='<div class="howto"><small>構成と使い方　'+(n+1)+' / '+parts.length+'</small><h2>'+parts[n][0]+'</h2>'+parts[n][1]+'</div><footer>'+
    (n?'<a rel="prev" href="'+link(n-1)+'">← '+parts[n-1][0]+'</a>':'')+(parts[n+1]?'<a rel="next" href="'+link(n+1)+'">'+parts[n+1][0]+' →</a>':'')+'</footer>';
  // 見本は、前半（例文1つ目まで）と後半（ポイントから下）に分け、それぞれの隣に説明を置く
  page.querySelectorAll('.paper').forEach((paper,k)=>{
    paper.querySelectorAll('[rel]').forEach(a=>a.removeAttribute('rel'));
    const kids=[...paper.children],cut=kids.indexOf(paper.querySelector('.ex')),tip=kids.indexOf(paper.querySelector('.tip'));
    kids.forEach((el,i)=>{if(k?i<tip:i>cut&&(!one||i<tip||el.matches('.caption')))el.remove()});
    howtoNotes.forEach(([selector],i)=>{
      const target=(one||(i>=6)===!!k)&&paper.querySelector(selector);
      if(target){target.classList.add('pinned');target.insertAdjacentHTML('afterbegin','<i class="pin">'+(i+1)+'</i>')}
    });
  });
}
