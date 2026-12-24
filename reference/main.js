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
  if(item.form)page.querySelector('.parts').outerHTML=splitView(examples[0].parts);
  markAll(page,item.id);
  // 「穴」は節の中に入れる
  page.querySelectorAll('.en .hole').forEach(h=>{let p=h.previousSibling;if(p&&p.nodeType===3&&!p.data.trim())p=p.previousSibling;if(p?.classList?.contains('mk-c'))p.before(h)});
  const shortcuts=[...new Set(examples.map(e=>e.form))].map(f=>'<a href="#form-'+f+'">'+label(f)+'</a>');
  for(const v of new Set(examples.flatMap(e=>e.verbs)))shortcuts.push('<a href="#verb-'+encodeURIComponent(v)+'">'+v+'</a>');
  page.querySelector('h2').insertAdjacentHTML('afterend','<div class="tags">'+shortcuts.join('')+'</div>');
  page.querySelectorAll('.ex').forEach((box,j)=>{
    const group=examples.filter(e=>e.pos===String(j));
    if(group.length)box.insertAdjacentHTML('beforeend',group.map(breakdown).join(''));
  });
  const extra=examples.filter(e=>e.pos==='t').map((e,i)=>({...e,spec:MARKS_T[item.id]?.[i]})).slice(item.form?1:0);
  if(extra.length)page.querySelector('footer').insertAdjacentHTML('beforebegin','<h3>例文を分解する</h3>'+extra.map(e=>'<p class="en">'+escapeText(sentence(e))+'</p><p class="ja">'+escapeText(e.ja)+'</p>'+breakdown(e)).join(''));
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
function overview(){
  const title=mode===1?label(choice):choice;
  document.title=title+'｜総合文法書';
  page.innerHTML='<small>例文から引く　/　'+(mode===1?'文型別':'動詞別')+'</small><h2>'+title+'</h2>';
  if(choice==='make')page.insertAdjacentHTML('beforeend','<div class="tablewrap"><table><tr><th>文型</th><th>意味</th><th>例</th></tr><tr><td>SVO</td><td>物を作る</td><td>I made a cake.</td></tr><tr><td>SVOO</td><td>人に物を作る</td><td>I made her a cake.</td></tr><tr><td>SVOC</td><td>人をある状態にする</td><td>I made her happy.</td></tr><tr><td>SVOC</td><td>人に動作をさせる</td><td>I made him study.</td></tr></table></div>');
  const groups=new Map(),seen=new Set();
  for(const x of hits)for(const e of matched.get(x)){
    const key=mode===1?x.title:label(e.form);
    const id=key+sentence(e);
    if(seen.has(id))continue;
    seen.add(id);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push({x,e});
  }
  const entries=[...groups];
  if(mode===2)entries.sort(([a],[b])=>a.localeCompare(b,'ja'));
  page.insertAdjacentHTML('beforeend','<p class="caption">収録例の主節での使い方です。下の項目名から文法解説に進めます。</p>'+
    entries.map(([k,rows])=>'<details '+(entries.length<=6||!!query.value?'open':'')+'><summary>'+k+'　'+rows.length+'例</summary>'+rows.map(({x,e})=>splitView(e.parts)+'<p class="ja">'+escapeText(e.ja)+'</p><a href="#'+x.id+'">'+x.title+' →</a>').join('')+'</details>').join(''));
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
Promise.all(['curriculum.json?v=9','quiz.json?v=1'].map(u=>fetch(u).then(r=>r.json()))).then(([data,quiz])=>{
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
