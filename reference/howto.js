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
   ['全体の構成','<p>文法の項目を1つずつ独立したページにまとめた、調べるための文法書です。全部で'+chapters.length+'章、'+all.length+'項目あります。文法項目からも、文型からも、動詞からも引けます。</p><div class="layers">'+howtoLayers.map(([name,about,list])=>'<section><h4>'+name+'</h4><p>'+about+'</p><ul>'+list.map(chapterRow).join('')+'</ul></section>').join('')+'</div>'],
   ['1項目の見方','<p>実際の項目です。番号が説明と対応しています。</p>'+(one?[0]:[0,1]).map(k=>'<div class="paper">'+sample+'</div><ol class="notes" start="'+(k*6+1)+'">'+howtoNotes.slice(k*6,k||one?9:6).map(([,t,s],i)=>'<li><b><i>'+(k*6+i+1)+'</i>'+t+'</b>'+s+'</li>').join('')+'</ol>').join('')],
   ['例文の記号',splitView(['S:だれが・何が','V:どうする・どうである','O:何を・だれに','C:S や O の説明','M:時・場所・様子など','X:接続語・省略など'])+'<p>例文は、主節を基準にこの記号で分けてあります。</p><h3>語の下の品詞</h3><p>'+Object.entries(posNames).map(([k,v])=>'<span style="display:inline-block"><b>'+k+'</b> '+v+'</span>').join('　')+'</p><p class="caption">do・have・be が動詞を助けるときは「助」。動名詞・分詞は「動」。「品詞を消す」で隠せます。</p><h3>英文に付く記号</h3><div class="tablewrap"><table><tr><th>記号</th><th>意味</th><th>例</th></tr><tr><td><i class="mk mk-c">&lt; &gt;</i></td><td>節（主語と動詞を含むまとまり）</td><td><i class="mk mk-c">&lt;</i>when I arrive<i class="mk mk-c">&gt;</i></td></tr><tr><td><i class="mk mk-p">( )</i></td><td>句・副詞（前置詞句、不定詞、動名詞、分詞など）</td><td><i class="mk mk-p">(</i>in the morning<i class="mk mk-p">)</i></td></tr><tr><td><u class="mk-v">波線</u></td><td>動詞（助動詞を含む）</td><td>I <u class="mk-v">will call</u> you.</td></tr></table></div><p>記号のない英文で自分で区切りを考えたいときは「記号を消す」を押し、考えてから「記号を付ける」で確かめます。</p>'],
   ['項目の引き方','<div class="tablewrap"><table><tr><th>ボタン</th><th>使う場面</th></tr>'+
    [['文法項目別','単元名がわかっているとき'],['文型別','同じ文型の例文を並べて見たいとき'],['動詞別','その動詞がどの文型をとるか知りたいとき'],['比較表','似た表現の違いを表で確かめたいとき'],['例外・注意','間違えやすい点だけを見直したいとき'],['必須だけ','まず最低限の項目だけを読みたいとき']].map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('')+'</table></div>'],
   ['学習の進め方','<ol class="route"><li>「土台」の章を順に読み、<a href="#guide">文型の見分け方</a>を一度たどる。</li><li><a href="#quiz">判別演習 10問</a>を解く。間違えた文型は、解説に戻って例文の分解を見直す。</li><li>「構文」の章は、「必須」の項目から、着眼点と例文だけを先に読む。ポイントと注意は2周目でよい。</li><li>解説の下の問題を解き、「できた」「できなかった」を押す。翌日からは、<a href="#review">復習</a>に出た問題を先に解く。</li><li>長文や問題でわからない文に出会ったら、検索や動詞別で引いて、似た例文と比べる。</li></ol>']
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
