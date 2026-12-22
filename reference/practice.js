const forms=['SV','SVC','SVO','SVOO','SVOC'];
const label=f=>forms.includes(f)?'第'+(forms.indexOf(f)+1)+'文型 '+f:'特殊・省略';
const comparison=[
 ['SV','Birds sing in spring.','春に鳥が鳴く。','in spring は時を加える修飾語。'],
 ['SVC','She looks happy.','彼女は幸せそうだ。','happy は主語の状態。'],
 ['SVO','I made a cake.','ケーキを作った。','作った物が目的語。'],
 ['SVOO','I made her a cake.','彼女にケーキを作った。','受け手と作った物は別。'],
 ['SVOC','I made her happy.','彼女を喜ばせた。','happy は her の状態。']
];
const quiz=[
 ['The soup tastes good.',1,'good はスープの味を説明する補語。','S:The soup|V:tastes|C:good.'],
 ['She sent me a photo.',3,'me は受け手、a photo は送った物。','S:She|V:sent|O:me|O:a photo.'],
 ['The baby slept quietly.',0,'quietly は眠り方を表す副詞。','S:The baby|V:slept|M:quietly.'],
 ['We found the room empty.',4,'部屋が空だった。empty は the room の状態。','S:We|V:found|O:the room|C:empty.'],
 ['We found an empty room.',2,'an empty room 全体が目的語。empty は名詞の一部を修飾する。','S:We|V:found|O:an empty room.'],
 ['They called the dog Max.',4,'the dog と Max が同じ対象を指す。','S:They|V:called|O:the dog|C:Max.'],
 ['She looked at the sky.',0,'at the sky は前置詞句。sky は at の目的語。','S:She|V:looked|M:at the sky.'],
 ['She looked tired.',1,'tired は主語の状態。','S:She|V:looked|C:tired.'],
 ['I bought her a notebook.',3,'her は受け手、a notebook は買った物。','S:I|V:bought|O:her|O:a notebook.'],
 ['I bought a notebook for her.',2,'for her は前置詞句。動詞の目的語は a notebook のみ。','S:I|V:bought|O:a notebook|M:for her.']
];
const flow=[
 ['動詞の目的語 O がある？','「何を・誰を」に当たる名詞や節を探す。前置詞の目的語は数えない。',2,1],
 ['主語の状態や正体を説明する C がある？','主語がどういう人・物かを述べる語と、動作の仕方を表す副詞を区別する。','SVC','SV'],
 ['O の状態・正体・動作を説明する C がある？','O が C である、または O が C するという関係を探す。','SVOC',3],
 ['動詞が直接取る目的語が2つある？','「人に物を」のように、別の役割を持つ2つの目的語を探す。','SVOO','SVO']
];
function guide(){
  page.innerHTML='<small>文型判別</small><h2>主節の動詞からたどる</h2><p>まず主語と動詞を探し、時・場所などの修飾語をいったん外します。疑問文や倒置は平叙文の語順に戻します。</p><section id="step"></section><h3>5文型の比較</h3><div class="tablewrap"><table><tr><th>文型</th><th>例文・訳</th><th>判断の鍵</th></tr>'+comparison.map(([f,en,ja,key],i)=>'<tr><td><a href="#pattern-'+(i+1)+'">'+f+'</a></td><td>'+splitView(['S:Birds|V:sing|M:in spring.','S:She|V:looks|C:happy.','S:I|V:made|O:a cake.','S:I|V:made|O:her|O:a cake.','S:I|V:made|O:her|C:happy.'][i].split('|'))+ja+'</td><td>'+key+'</td></tr>').join('')+'</table></div><p class="warn">注意　受動態は表面の形で判定します。命令文では主語 you が省略されます。存在を表す there や省略の多い文は、無理にこの手順に当てはめず、個別解説も確認してください。</p>';
  const box=page.querySelector('#step');
  function step(n,path=[]){
    box.innerHTML='<small>'+path.join(' → ')+'</small>';
    if(typeof n==='string'){
      const i=forms.indexOf(n);
      box.innerHTML+='<h3>'+label(n)+'</h3><p>'+comparison[i][1]+'　'+comparison[i][3]+'</p><a href="#pattern-'+(i+1)+'">解説へ</a>　<button>最初から</button>';
      box.querySelector('button').onclick=()=>step(0);return
    }
    const [question,hint,yes,no]=flow[n];
    box.innerHTML+='<h3>'+question+'</h3><p>'+hint+'</p><button>はい</button><button>いいえ</button>';
    box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>step(i?no:yes,[...path,question+b.textContent]));
  }
  step(0)
}
function practice(n=0,score=0){
  page.innerHTML='<small>文型判別演習　'+(n+1)+' / '+quiz.length+'</small><h2>'+quiz[n][0]+'</h2><div id="answers">'+forms.map(f=>'<button>'+f+'</button>').join('')+'</div><section aria-live="polite"></section>';
  const [,answer,reason,parts]=quiz[n];
  const buttons=page.querySelectorAll('#answers button');
  buttons.forEach((button,i)=>button.onclick=()=>{
    buttons.forEach(b=>b.disabled=true);
    const ok=i===answer,last=n===quiz.length-1;
    if(ok)score++;
    page.querySelector('section').innerHTML='<h3>'+(ok?'正解':'正解は '+forms[answer])+'</h3>'+splitView(parts.split('|'))+'<p>'+reason+'</p><p>'+score+' / '+(n+1)+' 問正解</p><button>'+(last?'もう一度':'次の問題')+'</button>　<a href="#pattern-'+(answer+1)+'">文型の解説</a>';
    page.querySelector('section button').onclick=()=>last?practice():practice(n+1,score);
  })
}
