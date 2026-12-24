const page=document.querySelector('#page'),tree=document.querySelector('#tree'),
  query=document.querySelector('#search'),tabs=[...document.querySelectorAll('#tabs button')],
  picker=document.querySelector('#picker'),count=document.querySelector('#count');
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s・＋+]/g,'')
  .replace(/([一二三四五])文型/g,(_,n)=>('一二三四五'.indexOf(n)+1)+'文型');
const verbKeys=new Map();
const roles={S:'主語',V:'動詞',O:'目的語',C:'補語',M:'修飾語',X:'その他'};
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const posNames={名:'名詞',代:'代名詞',動:'動詞',助:'助動詞',形:'形容詞',副:'副詞',前:'前置詞',接:'接続詞',冠:'冠詞',to:'不定詞の to',関代:'関係代名詞',関副:'関係副詞',疑代:'疑問代名詞',疑副:'疑問副詞'};
// 品詞（pos.js）は文全体で引き、語の順に配る
const splitView=parts=>{
  const tags=(window.POS?.[parts.map(p=>p.slice(2)).join(' ')]||'').split(' ');let k=0;
  const words=s=>tags[0]?s.split(' ').map(w=>{const t=tags[k++];return '<i class="w">'+escapeText(w)+(t==='-'?'<em></em>':'<em title="'+posNames[t]+'">'+t+'</em>')+'</i>'}).join(' '):escapeText(s);
  return '<div class="parts">'+parts.map(p=>'<span class="r'+p[0]+'"><b>'+p[0]+' '+roles[p[0]]+'</b>'+words(p.slice(2))+'</span>').join('')+'</div>';
};
const sentence=e=>e.parts.map(p=>p.slice(2)).join(' ');
let all=[],hits=[],verbs=[],mode=0,choice='',matched=new Map();
function breakdown(e){
  return '<div class="analysis"><a href="#form-'+e.form+'">'+label(e.form)+'</a>　'+
    e.verbs.map(v=>'<a href="#verb-'+encodeURIComponent(v)+'">'+v+'</a>').join('・')+splitView(e.parts)+'</div>';
}
function display(item){
  if(!item){page.textContent='該当する項目がありません。検索語を減らすか、別の索引を選んでください。';return}
  document.title=item.title+'｜総合文法書';
  const i=hits.indexOf(item);
  page.innerHTML=(mode===1||mode===2?'<a href="#'+(mode===1?'form-':'verb-')+encodeURIComponent(choice)+'">← '+choice+' の例文一覧</a><br>':'')+'<small>'+item.chapter+'　/　'+item.group+'</small>'+tierChip(item.tier)+'<h2>'+item.title+'</h2>'+item.body+
    '<footer>'+(i>0?'<a rel="prev" href="#'+hits[i-1].id+'">← 前の項目</a>':'')+
    (i+1<hits.length?'<a rel="next" href="#'+hits[i+1].id+'">次の項目 →</a>':'')+'</footer>';
  const examples=item.examples;
  if(item.form)page.querySelector('.parts').outerHTML=(ILLUST[sentence(examples[0])]||'')+splitView(examples[0].parts);
  markAll(page,item.id);
  // 「穴」は節の中に入れる
  page.querySelectorAll('.en .hole').forEach(h=>{let p=h.previousSibling;if(p&&p.nodeType===3&&!p.data.trim())p=p.previousSibling;if(p?.classList?.contains('mk-c'))p.before(h)});
  const shortcuts=[...new Set(examples.map(e=>e.form))].map(f=>'<a href="#form-'+f+'">'+label(f)+'</a>');
  for(const v of new Set(examples.flatMap(e=>e.verbs)))shortcuts.push('<a href="#verb-'+encodeURIComponent(v)+'">'+v+'</a>');
  page.querySelector('h2').insertAdjacentHTML('afterend','<div class="tags">'+shortcuts.join('')+'</div>');
  page.querySelectorAll('.ex').forEach((box,j)=>{
    const group=examples.filter(e=>e.pos===String(j));
    if(group[0]&&ILLUST[sentence(group[0])])box.insertAdjacentHTML('afterbegin',ILLUST[sentence(group[0])]);
    if(group.length)box.insertAdjacentHTML('beforeend',group.map(breakdown).join(''));
  });
  if(FIGURES[item.id])(page.querySelector('.tablewrap,.focus')).insertAdjacentHTML('afterend',FIGURES[item.id]);
  const extra=examples.filter(e=>e.pos==='t').map((e,i)=>({...e,spec:MARKS_T[item.id]?.[i]})).slice(item.form?1:0);
  if(extra.length)page.querySelector('footer').insertAdjacentHTML('beforebegin','<h3>例文を分解する</h3>'+extra.map(e=>(ILLUST[sentence(e)]||'')+'<p class="en">'+escapeText(sentence(e))+'</p><p class="ja">'+escapeText(e.ja)+'</p>'+breakdown(e)).join(''));
  if(extra.length)[...page.querySelectorAll('.en')].slice(-extra.length).forEach((el,i)=>markSentence(el,extra[i].spec));
  if(examples.length)page.querySelector('footer').insertAdjacentHTML('beforebegin','<p class="caption">主節を基準に、助動詞を含む動詞句を V と表示。形式主語・目的語とその内容には同じ記号を使います。X は接続語や省略表現などです。</p>');
  mountStudy(item);
  tree.querySelectorAll('a').forEach(a=>{
    if(a.hash==='#'+item.id){a.setAttribute('aria-current','page');const d=a.closest('details');if(d)d.open=true}
    else a.removeAttribute('aria-current')
  });
  // 目次の欄の中だけを動かして、今の項目が見えるようにする
  const now=tree.querySelector('[aria-current]');
  if(now){
    const a=now.getBoundingClientRect(),t=tree.getBoundingClientRect();
    if(a.top<t.top||a.bottom>t.bottom)tree.scrollTop+=a.top-t.top-t.height/3;
  }
}
// 例文の使い方の種類。文型を決める要素（C か O）が何でできているかと、受け身・There is を品詞から決める
function usage(e){
  const tags=(window.POS?.[sentence(e)]||'').split(' ');let k=0;
  const parts=e.parts.map(p=>{const w=p.slice(2).split(' ');return {r:p[0],w,t:w.map(()=>tags[k++])}});
  const kind=(p,o)=>{
    let {w,t}=p;while(t[0]==='副'&&t.length>1){w=w.slice(1);t=t.slice(1)}
    const f=t[0],first=w[0].toLowerCase();
    if(f==='to')return 'to 不定詞';
    if(/^(疑|関)/.test(f))return t[1]==='to'?'疑問詞 ＋ to':'what・where などの節';
    if(f==='接'&&t.includes('動'))return first==='that'?'that 節':'節';
    if(f==='前')return first==='at'&&t.includes('形')?'名詞':'前置詞句';
    if(f==='動')return /ing\W*$/.test(first)?(o?'動名詞':'-ing'):o?'名詞':'動詞の原形・過去分詞';
    if(f==='形'&&!['名','形','冠'].includes(t[1]))return '形容詞';
    return '名詞';
  };
  if(/^There$/i.test(e.parts[0].slice(2)))return 'There is 〜（〜がある）';
  const all=parts.filter(p=>p.r==='V'),one=all.find(p=>p.w.length>1),vs=one?[one]:all,vw=vs.flatMap(p=>p.w),vt=vs.flatMap(p=>p.t),n=vw.length-1;
  const passive=vt[n]==='動'&&vw[n-1]!=='to'&&!/ing\W*$/.test(vw[n])&&vw.slice(0,n).some((w,i)=>vt[i]==='助'&&/^(is|are|am|was|were|be|been|being)$/i.test(w));
  const get=r=>parts.filter(p=>p.r===r),c=get('C')[0],o=get('O'),out=passive?['受け身']:[];
  if(e.form==='SVC'||e.form==='SVOC')c&&out.push('C が'+kind(c));
  else if(e.form==='SVO')o[0]&&out.push('O が'+kind(o[0],true));
  else if(e.form==='SVOO')o[1]&&out.push('人 ＋ '+(kind(o[1],true)==='名詞'?'物':kind(o[1],true)));
  else if(e.form==='特殊')out.push('強調・倒置・省略');
  return out.join('・')||'S ＋ V だけ';
}
function overview(){
  const title=mode===1?label(choice):choice;
  document.title=title+'｜総合文法書';
  page.innerHTML='<small>例文から引く　/　'+(mode===1?'文型別':'動詞別')+'</small><h2>'+title+'</h2>';
  if(choice==='make')page.insertAdjacentHTML('beforeend','<div class="tablewrap"><table><tr><th>文型</th><th>意味</th><th>例</th></tr><tr><td>SVO</td><td>物を作る</td><td>I made a cake.</td></tr><tr><td>SVOO</td><td>人に物を作る</td><td>I made her a cake.</td></tr><tr><td>SVOC</td><td>人をある状態にする</td><td>I made her happy.</td></tr><tr><td>SVOC</td><td>人に動作をさせる</td><td>I made him study.</td></tr></table></div>');
  // 使い方の種類ごとに、いちばん短い例だけを出す。文型別は、動詞の違う例を2つまで
  const groups=new Map();
  for(const x of hits)for(const e of matched.get(x)){
    const kind=usage(e),key=mode===1?kind:label(e.form),sub=mode===1?'':kind;
    if(!groups.has(key))groups.set(key,new Map());
    const g=groups.get(key);if(!g.has(sub))g.set(sub,[]);
    g.get(sub).push({x,e});
  }
  const size=r=>sentence(r.e).length+(/\b(not|never|no|hardly)\b|n't|[;:]$/.test(sentence(r.e))?25:0)+(r.e.parts[0][0]==='S'||/^(There|Please)/.test(sentence(r.e))?0:25);
  const pick=rows=>{
    const out=[],used=new Set();
    for(const r of [...rows].sort((a,b)=>size(a)-size(b))){
      const v=mode===1?r.e.verbs[0]:'';if(used.has(v))continue;
      used.add(v);out.push(r);if(out.length===(mode===1?2:1))break;
    }
    return out;
  };
  const entries=[...groups];
  if(mode===2)entries.sort(([a],[b])=>a.localeCompare(b,'ja'));
  else entries.sort((a,b)=>b[1].get('').length-a[1].get('').length);
  page.insertAdjacentHTML('beforeend','<p class="caption">使い方の種類ごとに、代表の例だけを載せています。例の下の項目名から解説に進めます。</p>'+
    entries.map(([k,subs])=>'<details open><summary>'+k+'</summary>'+[...subs].sort((a,b)=>b[1].length-a[1].length).map(([kind,rows])=>'<div class="use">'+(kind?'<b>'+kind+'</b>':'')+
      pick(rows).map(({x,e})=>splitView(e.parts)+'<p class="ja">'+escapeText(e.ja)+'</p><a href="#'+x.id+'">'+x.title+' →</a>').join('')+'</div>').join('')+'</details>').join(''));
}
function filter(selected){
  const full=norm(query.value);
  const words=verbs.some(v=>norm(v)===full)||forms.some(f=>norm(f)===full)?[full]:query.value.trim().split(/\s+/).filter(Boolean).map(norm);
  matched.clear();
  hits=all.filter(x=>{
    if(mode===3&&!x.table||mode===4&&!x.warn||mode===5&&x.tier!=='must')return false;
    let examples=x.examples;
    if(mode===1)examples=examples.filter(e=>e.form===choice);
    if(mode===2)examples=examples.filter(e=>e.verbs.includes(choice));
    for(const w of words){
      const form=forms.find((f,i)=>w===f.toLowerCase()||w==='第'+(i+1)+'文型'||w===(i+1)+'文型');
      if(form)examples=examples.filter(e=>e.form===form);
      else if(verbKeys.has(w))examples=examples.filter(e=>e.verbs.includes(verbKeys.get(w)));
      else if(!x.text.includes(w)&&!examples.some(e=>e.verbs.some(v=>norm(v).startsWith(w))))return false;
    }
    if(!examples.length&&(mode===1||mode===2||examples!==x.examples))return false;
    matched.set(x,examples);return true;
  });
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
  count.textContent=hits.length+' / '+all.length+' 項目';
  tree.replaceChildren();
  const branches=new Map();
  for(const x of hits){
    const chapter=mode===2?label(matched.get(x)[0].form):x.chapter;
    if(!branches.has(chapter)){
      const d=document.createElement('details');
      d.innerHTML='<summary>'+chapter+'</summary>';d.open=!!query.value||hits.length<12;
      tree.append(d);branches.set(chapter,d);
    }
    const d=branches.get(chapter);
    if(mode!==2&&d.dataset.group!==x.group){
      d.dataset.group=x.group;let h=document.createElement('b');h.textContent=x.group;d.append(h)
    }
    let a=document.createElement('a');a.href='#'+x.id;a.innerHTML=x.title;a.className=isDone(x)?'done':'';d.append(a)
  }
  if(!selected&&hits.length&&(mode===1||mode===2))overview();
  else display(selected||hits[0]);
}
function setMode(n,value){
  mode=n;choice=value||'';
  picker.hidden=n!==1&&n!==2;
  if(!picker.hidden){
    picker.replaceChildren();
    for(const k of n===1?[...forms,'特殊']:verbs)picker.add(new Option(n===1?label(k):k,k));
    picker.value=choice;
  }
  query.value='';filter();
}
const unmark=()=>tree.querySelectorAll('[aria-current]').forEach(a=>a.removeAttribute('aria-current'));
function route(){
  let key;
  try{key=decodeURIComponent(location.hash.slice(1))}catch{key=''}
  if(!key||key==='home'||key==='review'){setMode(0);unmark();key==='review'?review():home()}
  else if(/^howto(-\d)?$/.test(key)){setMode(0);howto((+key.slice(6)||1)-1)}
  else if(key==='guide'||key==='quiz'){
    setMode(0);document.title=(key==='guide'?'文型判別':'判別演習')+'｜総合文法書';
    key==='guide'?guide():practice();
  }else if(key.startsWith('verb-')&&verbs.includes(key.slice(5)))setMode(2,key.slice(5));
  else if(key.startsWith('form-')&&[...forms,'特殊'].includes(key.slice(5)))setMode(1,key.slice(5));
  else{
    const item=all.find(x=>x.id===key);
    if(!item){setMode(0);unmark();home();return}
    if(!hits.includes(item)){setMode(0)}
    display(item);store.set('eiko:lastItem',item.id)
  }
  page.focus({preventScroll:true});page.scrollIntoView({block:'start'});
}
// 見開き表示。目次と検索は左に開閉する欄にする
const menu=document.createElement('button');
menu.type='button';menu.textContent='☰ 目次・検索';
const setMenu=open=>{document.body.classList.toggle('menu',open);menu.setAttribute('aria-expanded',open)};
menu.onclick=()=>{setMenu(!document.body.classList.contains('menu'));if(document.body.classList.contains('menu'))query.focus()};
setMenu(innerWidth>=1500);
const extra=document.createElement('div');extra.style.display='contents';extra.append(menu,jaButton(),markButton(),posButton());
document.querySelector('.tools').append(jaButton(),markButton(),posButton());
const book=makeBook(document.querySelector('#view'),page,extra);
tree.addEventListener('click',e=>{if(e.target.hash&&innerWidth<1500)setMenu(false)});
function clearHash(){history.replaceState(null,'',location.pathname+location.search)}
Promise.all(['curriculum.json?v=10','quiz.json?v=1'].map(u=>fetch(u).then(r=>r.json()))).then(([data,quiz])=>{
  QUIZ=quiz;
  all=data.map(x=>{
    let el=document.createElement('div');el.innerHTML=x.body;
    return {...x,text:norm([x.chapter,x.group,x.title,x.alias,el.textContent,x.id,...x.examples.map(sentence)].join(' ')),table:!!el.querySelector('table'),warn:!!el.querySelector('.warn')}
  });
  verbs=[...new Set(all.flatMap(x=>x.examples.flatMap(e=>e.verbs)))].sort();
  verbs.forEach(v=>verbKeys.set(norm(v),v));
  query.oninput=()=>{
    clearHash();
    if(mode===2||mode===1){
      const value=norm(query.value);
      if(mode===2){
        const v=verbKeys.get(value)||verbs.find(v=>value&&norm(v).startsWith(value));
        if(v)choice=picker.value=v;
      }
      if(mode===1)choice=picker.value=forms.find((f,i)=>value===f.toLowerCase()||value==='第'+(i+1)+'文型'||value===(i+1)+'文型')||choice;
    }
    filter();
  };
  tabs.forEach((b,i)=>b.onclick=()=>{
    const val=norm(query.value);
    const form=forms.find((f,k)=>norm(f)===val||val==='第'+(k+1)+'文型');
    clearHash();setMode(i,i===1?(form||'SVOC'):i===2?(verbKeys.get(val)||'make'):'')
  });
  picker.onchange=()=>{clearHash();setMode(mode,picker.value)};
  window.addEventListener('hashchange',route);
  document.addEventListener('click',e=>{if(e.target.hash&&e.target.hash===location.hash)route()});
  paintDue();route()
}).catch(e=>{console.error(e);page.textContent='読み込めませんでした。ページを再読み込みしてください。'});
