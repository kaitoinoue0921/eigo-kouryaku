// 「構成と使い方」。見本は実際の項目を display() で描画したものなので、画面の作りが変わっても見本がずれない。
const howtoSample='cl-time-cond-present';
const howtoNotes=[ // [見本の中の対象, 見出し, 説明, 置く側]
 ['small','章と分類','今どこを読んでいるかを示す。目次の章名と同じ。','L'],
 ['h2','項目名','文法項目の名前。検索欄に入れても、ここに来られる。','R'],
 ['.tags','文型・動詞の札','例文に出てくる文型と動詞。押すと、同じ文型・同じ動詞の例文がまとめて並ぶ。','L'],
 ['.focus','着眼点','英文のどこを見れば気づけるか。最初に覚えるのはここ。','R'],
 ['.ex','例文と訳','色の付いた部分が、この項目の形。訳を隠して、自分で訳してから確かめる。','L'],
 ['.ex .parts','例文の分解','主節を S・V・O・C・M に分けたもの。どこまでが1つのかたまりかを見る。','R'],
 ['.tip','ポイント','なぜその形になるのか、どう見分けるのかの説明。','L'],
 ['.warn','注意','間違えやすいところ。問題で迷ったら、先にここを読む。','R'],
 ['footer','前後の項目・元の教材','「元の教材を開く」から攻略ノートに移ると、「理解した」のチェックを付けられる。','L']
];
const howtoLayers=[
 ['土台','文の骨組みと基本の文法。どの章を読むときにも使うので、ここから始める。',['基本5文型','文の基本','基本の文法']],
 ['構文','長文に出る形を分野ごとに整理した章。土台が済んだら、苦手な分野から読んでよい。',['語順・特殊な構造','動詞の型・語法','準動詞（不定詞・動名詞・分詞）','修飾（関係詞・後置修飾）','節・接続表現','仮定法・助動詞','比較','否定']],
 ['記号','コロンやセミコロンなど、文をつなぐ記号の使い分け。',['記号']]
];
function howto(){
  display(all.find(x=>x.id===howtoSample));
  const sample=page.innerHTML;
  tree.querySelectorAll('[aria-current]').forEach(a=>a.removeAttribute('aria-current'));
  document.title='構成と使い方｜総合文法書';
  const chapters=[...new Set(all.map(x=>x.chapter))];
  const chapterRow=c=>{
    const list=all.filter(x=>x.chapter===c);
    return '<li><a href="#'+list[0].id+'">'+c+'</a><span>'+list.length+'項目</span><p>'+[...new Set(list.map(x=>x.group))].join('、')+'</p></li>';
  };
  page.innerHTML='<div class="howto"><small>はじめに</small><h2>総合文法書の構成と使い方</h2>'+
    '<p>文法の項目を1つずつ独立したページにまとめた、調べるための文法書です。全部で'+chapters.length+'章、'+all.length+'項目あります。例文は文の要素に分けてあり、文法項目からも、文型からも、動詞からも引けます。</p>'+
    '<h3>全体の構成</h3><div class="layers">'+howtoLayers.map(([name,about,list])=>'<section><h4>'+name+'</h4><p>'+about+'</p><ul>'+list.map(chapterRow).join('')+'</ul></section>').join('')+'</div>'+
    '<h3>1項目の見方</h3><p>下は実際の項目です。番号は説明と対応しています。項目によっては、ない欄や、比較表が入る欄があります。</p>'+
    '<div class="anatomy"><svg aria-hidden="true"></svg><div class="paper">'+sample+'</div><ol>'+howtoNotes.map(([,t,s,side],i)=>'<li class="side'+side+'"><b><i>'+(i+1)+'</i>'+t+'</b>'+s+'</li>').join('')+'</ol></div>'+
    '<h3>例文の記号</h3>'+splitView(['S:だれが・何が','V:どうする・どうである','O:何を・だれに','C:S や O の説明','M:時・場所・様子など','X:接続語・省略など'])+
    '<h3>項目の引き方</h3><div class="tablewrap"><table><tr><th>ボタン</th><th>使う場面</th></tr>'+
    [['文法項目別','単元名がわかっているとき'],['文型別','同じ文型の例文を並べて見たいとき'],['動詞別','その動詞がどの文型をとるか知りたいとき'],['比較表','似た表現の違いを表で確かめたいとき'],['例外・注意','間違えやすい点だけを見直したいとき']].map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('')+'</table></div>'+
    '<h3>学習の進め方</h3><ol class="route"><li>「土台」の章を順に読み、<a href="#guide">文型の見分け方</a>を一度たどる。</li><li><a href="#quiz">判別演習 10問</a>を解く。間違えた文型は、解説に戻って例文の分解を見直す。</li><li>「構文」の章は、着眼点と例文だけを先に読む。ポイントと注意は2周目でよい。</li><li>長文や問題でわからない文に出会ったら、検索や動詞別で引いて、似た例文と比べる。</li></ol></div>';
  const box=page.querySelector('.anatomy'),paper=box.querySelector('.paper');
  const targets=howtoNotes.map(([selector])=>paper.querySelector(selector));
  const pins=howtoNotes.map(([,,,side],i)=>{
    paper.insertAdjacentHTML('beforeend','<i class="pin pin'+side+'">'+(i+1)+'</i>');
    return paper.lastElementChild;
  });
  // 広い画面では説明を左右に置き、点線で結ぶ。狭い画面では番号だけで対応させる。
  const draw=()=>{
    const svg=box.querySelector('svg'),notes=[...box.querySelectorAll('ol li')],b=box.getBoundingClientRect();
    pins.forEach((pin,i)=>pin.style.top=targets[i].getBoundingClientRect().top-paper.getBoundingClientRect().top+3+'px');
    svg.replaceChildren();box.style.minHeight='';notes.forEach(n=>n.style.top='');
    if(getComputedStyle(notes[0]).position!=='absolute')return;
    const bottom={L:0,R:0};
    notes.forEach((note,i)=>{
      const side=howtoNotes[i][3],pin=pins[i].getBoundingClientRect(),y=pin.top+pin.height/2-b.top;
      const top=Math.max(y-16,bottom[side]);
      note.style.top=top+'px';bottom[side]=top+note.offsetHeight+16;
      const n=note.getBoundingClientRect(),line=document.createElementNS('http://www.w3.org/2000/svg','path');
      const from=side==='L'?n.right-b.left+4:n.left-b.left-4,to=(side==='L'?pin.left-3:pin.right+3)-b.left;
      line.setAttribute('d','M'+from+' '+(top+16)+'L'+to+' '+y);svg.append(line);
    });
    box.style.minHeight=Math.max(bottom.L,bottom.R)+'px';
  };
  draw();
  new ResizeObserver(draw).observe(paper);
}
