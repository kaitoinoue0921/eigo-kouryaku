const page=document.querySelector('#page'), tree=document.querySelector('#tree'),
  query=document.querySelector('#search'), tabs=[...document.querySelectorAll('button')];
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s・＋+]/g,'');
let all=[], hits=[], mode=0;
function display(item){
  if(!item){page.textContent='該当する項目がありません。検索語を減らすか、目次に切り替えてください。';return}
  document.title=item.title+'｜総合文法書';
  const i=hits.indexOf(item);
  page.innerHTML='<small>'+item.chapter+'　/　'+item.group+'</small><h2>'+item.title+'</h2>'+item.body+
    '<footer>'+(i>0?'<a href="#'+hits[i-1].id+'">← 前の項目</a>':'')+
    (item.source?'<a href="../'+item.source+'">元の教材を開く</a>':'')+
    (i+1<hits.length?'<a href="#'+hits[i+1].id+'">次の項目 →</a>':'')+'</footer>';
  tree.querySelectorAll('a').forEach(a=>{
    if(a.hash==='#'+item.id){a.setAttribute('aria-current','page');a.closest('details').open=true}
    else a.removeAttribute('aria-current')
  });
}
function filter(selected){
  const words=query.value.trim().split(/\s+/).map(norm);
  hits=all.filter(x=>(mode===0||mode===1&&x.form||mode===2&&x.table||mode===3&&x.warn)&&words.every(w=>/^(sv|svc|svo|svoo|svoc)$/.test(w)&&x.form ? x.form.toLowerCase()===w : x.text.includes(w)));
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
  document.querySelector('#count').textContent=hits.length+' / '+all.length+' 項目';
  tree.replaceChildren();
  let last,group,branch;
  for(const x of hits){
    if(last!==x.chapter){
      last=x.chapter;group=null;branch=document.createElement('details');
      branch.innerHTML='<summary>'+last+'</summary>';branch.open=!!query.value;tree.append(branch)
    }
    if(group!==x.group){group=x.group;let h=document.createElement('b');h.textContent=group;branch.append(h)}
    let a=document.createElement('a');a.href='#'+x.id;a.textContent=x.title;branch.append(a)
  }
  display(selected||hits[0]);
}
function follow(event){
  if(event && event.newURL!==location.href)return;
  const item=all.find(x=>x.id===location.hash.slice(1));
  if(!item){query.value='';mode=0;filter();return}
  if(!hits.includes(item)){mode=0;query.value='';filter(item)}else display(item);
  page.focus({preventScroll:true});page.scrollIntoView({block:'start'});
}
function reset(){history.replaceState(null,'',location.pathname+location.search);filter()}
fetch('curriculum.json').then(r=>r.json()).then(data=>{
  all=data.map(x=>{
    let el=document.createElement('div');el.innerHTML=x.body;
    return {...x,text:norm([x.chapter,x.group,x.title,x.alias,el.textContent,x.id].join(' ')),table:!!el.querySelector('table'),warn:!!el.querySelector('.warn')}
  });
  query.oninput=reset;
  tabs.forEach((b,i)=>b.onclick=()=>{mode=i;reset()});
  window.addEventListener('hashchange',follow);
  tree.onclick=e=>{if(e.target.hash&&e.target.hash===location.hash)follow()};
  follow()
}).catch(()=>page.innerHTML='読み込めませんでした。<a href="../toc.html">教材一覧へ</a>');
