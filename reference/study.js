// 問題・復習・「理解した」・トップ。記録はこの端末の localStorage に置く。
// 合言葉を設定した端末だけ、/assets/marks.js（kaitoinoue0921.github.io）が印を預けて、ほかの端末とそろえる（/juken/sync/）。
// キーは以前の攻略ノートと同じ（eiko:done:… / eiko:rev / eiko:quiz / eiko:days）なので、記録はそのまま続く。
//   eiko:rev = { 問題: { s:段階, d:次に出す日, r:1できた|0できなかった|null未回答 } }
let QUIZ={};
const GAPS=[1,3,7,14,30],tierName={must:'必須',core:'差がつく',skip:'ここまで不要'};
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const jget=(k,fb)=>{try{return JSON.parse(store.get(k))??fb}catch{return fb}},jset=(k,v)=>store.set(k,JSON.stringify(v));
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const jpDate=d=>{const a=d.split('-');return +a[1]+'月'+ +a[2]+'日'};
const isDone=x=>!!x.done&&store.get('eiko:done:'+x.done)==='1';
const tierChip=t=>t?'<span class="tier tier-'+t+'">'+tierName[t]+'</span>':'';
function studied(){const l=jget('eiko:days',[]);if(!l.includes(day())){l.push(day());jset('eiko:days',l.sort())}}
function grade(key,ok){
  const rev=jget('eiko:rev',{}),e=rev[key]||{s:0,d:'',r:null};
  if(ok){
    // 予定日より早く解き直したときは、予定を先に延ばさない
    if(!e.d||e.d<=day()){e.s=Math.min(e.s+1,GAPS.length);e.d=day(GAPS[e.s-1])}
    e.r=1;const m=jget('eiko:quiz',{});m[key]=1;jset('eiko:quiz',m);
  }else{e.s=0;e.d=day(1);e.r=0}
  rev[key]=e;jset('eiko:rev',rev);studied();paintDue();return e;
}
// 1問。fresh のときは前回の結果を見せない
function quizEl(key,fresh){
  const d=document.createElement('details');d.className='iq';d.dataset.key=key;
  d.innerHTML='<summary>'+QUIZ[key].q+'</summary><div class="ans">'+QUIZ[key].a+(fresh?'<p><a href="#'+QUIZ[key].to+'">読み直す →</a></p>':'')+
    '<div class="grade"><button type="button" class="g-ok">できた</button><button type="button" class="g-ng">できなかった</button><span role="status"></span></div></div>';
  const [ok,ng,msg]=d.querySelector('.grade').children;
  const paint=e=>{
    ok.setAttribute('aria-pressed',e?.r===1);ng.setAttribute('aria-pressed',e?.r===0);
    msg.textContent=e&&e.r!==null&&e.d?'次の復習：'+jpDate(e.d):'';
    d.classList.toggle('was-ok',e?.r===1);d.classList.toggle('was-ng',e?.r===0);
  };
  ok.onclick=()=>paint(grade(key,true));ng.onclick=()=>paint(grade(key,false));
  d.repaint=()=>{if(!fresh)paint(jget('eiko:rev',{})[key])};
  paint(fresh?null:jget('eiko:rev',{})[key]);
  return d;
}
// 項目の終わりに、その項目の問題と「理解した」を付ける
function mountStudy(item){
  const foot=page.querySelector(':scope>footer');
  page.querySelectorAll('.pq').forEach(box=>Object.keys(QUIZ).filter(k=>k.startsWith(box.dataset.page+':')).forEach(k=>box.append(quizEl(k))));
  if(QUIZ[item.id])foot.before(quizEl(item.id));
  if(!item.done)return;
  const l=document.createElement('label');l.className='done';
  l.innerHTML='<input type="checkbox"> 理解した';
  const c=l.firstChild;c.checked=isDone(item);l.repaint=()=>{c.checked=isDone(item)};
  c.onchange=()=>{
    store.set('eiko:done:'+item.done,c.checked?'1':'0');
    if(c.checked){studied();const rev=jget('eiko:rev',{});if(QUIZ[item.id]&&!rev[item.id]){rev[item.id]={s:0,d:day(3),r:null};jset('eiko:rev',rev);paintDue()}}
    tree.querySelector('a[href="#'+item.id+'"]')?.classList.toggle('done',c.checked);
  };
  foot.prepend(l);
}
function dueList(){
  const rev=jget('eiko:rev',{}),t=day(),out={due:[],ng:[],next:''};
  for(const k in QUIZ){
    const e=rev[k];if(!e?.d)continue;
    if(e.d<=t)out.due.push(k);
    else{if(e.r===0)out.ng.push(k);if(!out.next||e.d<out.next)out.next=e.d}
  }
  return out;
}
function paintDue(){const n=dueList().due.length;document.querySelector('#due').textContent=n?' '+n:''}
function review(){
  const L=dueList(),must=all.filter(x=>x.tier==='must'),done=all.filter(isDone).length;
  document.title='復習｜総合文法書';
  page.innerHTML='<small>復習と記録</small><h2>今日の復習</h2><p class="caption">'+(L.due.length?L.due.length+'問。答えを決めてから開き、できたかどうかを押す。':
    '今日の復習はありません。'+(L.next?'次は'+jpDate(L.next)+'です。':'各項目の問題を解くか、「理解した」にチェックすると、ここに出てきます。'))+'</p><div id="r-due"></div>'+
    (L.ng.length?'<h3>前回できなかった問題</h3><p class="caption">'+L.ng.length+'問。予定日より先に、解き直してもよい。</p><div id="r-ng"></div>':'')+
    '<h3>記録</h3><p>理解した項目：<b>'+done+'</b>（必須 '+must.filter(isDone).length+' / '+must.length+'）　できた問題：<b>'+Object.keys(jget('eiko:quiz',{})).filter(k=>QUIZ[k]).length+' / '+Object.keys(QUIZ).length+'</b></p>'+
    '<p class="caption">記録は、このブラウザの中に残る。<a href="/juken/sync/">合言葉でつないだとき</a>だけ、印を預けてほかの端末とそろえる。ファイルに書き出して、別の端末で読み込むこともできる。</p>'+
    '<p><button type="button" id="r-out">記録を書き出す</button><label class="file">記録を読み込む<input type="file" id="r-in" accept="application/json,.json"></label> <span id="r-msg" role="status"></span></p>';
  L.due.forEach(k=>page.querySelector('#r-due').append(quizEl(k,true)));
  L.ng.forEach(k=>page.querySelector('#r-ng').append(quizEl(k,true)));
  page.querySelector('#r-out').onclick=exportData;
  page.querySelector('#r-in').onchange=async e=>{
    let msg;
    try{importData(JSON.parse(await e.target.files[0].text()));msg='読み込みました。'}catch{msg='読み込めませんでした。書き出した記録のファイルを選んでください。'}
    review();page.querySelector('#r-msg').textContent=msg;paintDue();
  };
}
function exportData(){
  const data={app:'eigo-kouryaku',v:1,date:day(),done:all.filter(isDone).map(x=>x.done),quiz:jget('eiko:quiz',{}),rev:jget('eiko:rev',{}),days:jget('eiko:days',[])};
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  a.download='eigo-kouryaku_'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
// 今ある記録に足す。知らないキーや形の違う値は読み飛ばす。両方にある復習は、早く来るほうを残す
function importData(o){
  if(o?.app!=='eigo-kouryaku'||!Array.isArray(o.done)||!Array.isArray(o.days))throw new Error('format');
  const DATE=/^\d{4}-\d{2}-\d{2}$/;
  for(const x of all)if(x.done&&o.done.includes(x.done))store.set('eiko:done:'+x.done,'1');
  const quiz=jget('eiko:quiz',{}),rev=jget('eiko:rev',{});
  for(const k in QUIZ){
    if(o.quiz?.[k])quiz[k]=1;
    const e=o.rev?.[k],c=rev[k];
    if(!e||!DATE.test(e.d)||!(e.s>=0&&e.s<=GAPS.length))continue;
    if(!c||e.d<c.d)rev[k]={s:Math.floor(e.s),d:e.d,r:e.r===1||e.r===0?e.r:null};
  }
  jset('eiko:quiz',quiz);jset('eiko:rev',rev);
  jset('eiko:days',[...new Set([...jget('eiko:days',[]),...o.days.filter(d=>DATE.test(d))])].sort());
}
// 新しい情報（NEWS）は、新しいものを上に足す
const NEWS=[
  ['12/30','「理解した」と問題の記録を、<a href="/juken/sync/">合言葉</a>でほかの端末とそろえられるようにしました。'],
  ['12/24','<a href="#howto">使い方</a>に「はじめの手順」「目的から選ぶ」「困ったとき」を戻しました。'],
  ['12/24','<a href="#present-perfect">現在完了</a>などの時制に、時間の流れの図を付けました。基本の例文にはイラストも付けています。長いページは縦にスクロールできます。'],
  ['12/24','「動詞別」「文型別」は、使い方の種類ごとに代表の例だけを載せる形にしました。'],
  ['12/24','攻略ノートを、この総合文法書にまとめました。問題は、解説のすぐ下で解けます。できなかった問題は、翌日の「復習」に出ます。'],
  ['12/24','<a href="#th-flow">that の使い分け</a>の章を作りました。9つの使い方を、同じ手順で見分けます。'],
  ['12/24','例文すべてに日本語訳を、1語ずつに品詞を付けました。']
];
function home(){
  document.title='総合文法書｜受験英語 完全攻略ノート';
  const n=dueList().due.length,last=all.find(x=>x.id===store.get('eiko:lastItem')),next=all.find(x=>x.tier==='must'&&!isDone(x));
  const card=(href,b,s,c='')=>'<a class="go '+c+'" href="'+href+'"><b>'+b+'</b><span>'+s+'</span></a>';
  const chapters=[...new Set(all.map(x=>x.chapter))];
  page.innerHTML='<small>受験英語 完全攻略ノート</small><h2>総合文法書</h2><aside class="news"><b>NEW</b><ul>'+NEWS.map(([d,t])=>'<li><time>'+d+'</time>'+t+'</li>').join('')+'</ul></aside>'+
    (n?card('#review','今日の復習','忘れかける頃の問題が '+n+'問','main'):'')+
    (last?card('#'+last.id,'続きから',last.chapter+'：'+last.title,n?'':'main'):'')+
    (next&&next!==last?card('#'+next.id,last?'次の「必須」':'ここから始める',next.chapter+'：'+next.title,n||last?'':'main'):'')+
    '<div class="go2">'+card('#th-flow','that の使い分け','9つを同じ手順で')+card('#guide','文型の見分け方','はい・いいえで判定')+card('#quiz','文型の判別演習','10問')+card('../map.html','構文マップ','全体を1枚の図で')+'</div>'+
    '<p class="caption">'+['must','core','skip'].map(tierChip).join(' ')+'　まず「必須」だけでよい。対象は共通テスト〜MARCH・地方国公立。<a href="#howto">使い方 →</a></p>'+
    '<h3 class="ch-h">章から選ぶ</h3><ul class="chapters">'+chapters.map(c=>{const l=all.filter(x=>x.chapter===c),m=l.filter(x=>x.tier==='must');
      return '<li><a href="#'+l[0].id+'">'+c+'</a><span>'+(m.length?'必須 '+m.filter(isDone).length+' / '+m.length:l.length+'章分')+'</span></li>'}).join('')+'</ul><footer><a rel="next" href="#'+all[0].id+'">最初の項目 →</a></footer>';
}
// ほかのタブや、合言葉でそろえたほかの端末から届いた記録を、いまの画面に映す（開いている問題は閉じない）
window.addEventListener('storage',()=>{
  if(!all.length)return;
  paintDue();
  document.querySelectorAll('#page .iq,#page .done').forEach(e=>e.repaint?.());
  tree.querySelectorAll('a[href^="#"]').forEach(a=>{const x=all.find(y=>'#'+y.id===a.getAttribute('href'));if(x)a.classList.toggle('done',isDone(x))});
  const h=location.hash;
  if(!h||h==='#home')home();else if(h==='#review'&&!document.querySelector('#page .iq[open]'))review();
});
try{if(localStorage.getItem('marks-sync:v1')){const s=document.createElement('script');s.src='/assets/marks.js';document.head.append(s)}}catch{}
