const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch();try{for(let width of [320,1280]){
const p=await b.newPage({viewport:{width,height:812}}),errors=[];
p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
await p.goto(process.argv[2] || "http://localhost:8000/reference/",{timeout:35000});await p.waitForSelector('h2');
await p.evaluate(()=>setMenu(true));let q=p.locator('#search'),nav=p.locator('nav a');
assert.equal(await nav.count(),234);
// すべての例文に、データどおりの記号が付く
assert.deepEqual(await p.evaluate(()=>{const bad=[];for(const x of all){display(x);const got=[...page.querySelectorAll('.en')].map(e=>[e.textContent,e.querySelector('.mk-v')]);const need=x.examples.length;if(need&&got.some(g=>!g[1])&&!['cp-the-more','brackets'].includes(x.id))bad.push(x.id)}return bad}),[]);
// すべての例文に訳が付く
assert.deepEqual(await p.evaluate(()=>{const bad=[];for(const x of all){display(x);if(x.examples.some(e=>!e.ja)||[...page.querySelectorAll('.en')].some(e=>!e.nextElementSibling?.matches('.ja')||!e.nextElementSibling.textContent.trim()))bad.push(x.id)}return bad}),[]);
// 分解したすべての語に品詞が付き、文と語がずれない／「品詞を消す」で消える
assert.deepEqual(await p.evaluate(()=>{const bad=[];for(const x of all){display(x);const w=[...page.querySelectorAll('.parts .w')];const n=x.examples.reduce((a,e)=>a+sentence(e).split(' ').length,0);if(w.length!==n||w.some(i=>i.lastChild.textContent?!posNames[i.lastChild.textContent]:i.textContent!=='—'))bad.push(x.id)}return bad}),[]);
await p.evaluate(()=>{display(all.find(x=>x.id==='present-perfect'));document.querySelector('[data-view=hide-pos]').click()});assert(!await p.locator('.w em').first().isVisible());
await p.evaluate(()=>document.querySelector('[data-view=hide-pos]').click());assert(await p.locator('.w em').first().isVisible());
const check=await p.evaluate(()=>{
let overflow=[],missing=[];
for(const x of all){display(x);if(document.documentElement.scrollWidth>innerWidth||innerWidth<900&&page.scrollWidth>page.clientWidth)overflow.push(x.id);
if(page.querySelectorAll('.parts').length!==x.examples.length)missing.push(x.id)}
return [overflow,missing,verbs.length,all.flatMap(x=>x.examples).length]});
console.log(width,JSON.stringify(check));assert.equal(check[0].length+check[1].length,0);
for(let s of ['SV','SVC','SVO','SVOO','SVOC']){await q.fill(s);assert(await p.evaluate(f=>hits.length>0&&hits.every(x=>x.examples.some(e=>e.form===f)),s))}
await q.fill('第五文型');let prev=await nav.allTextContents();await q.fill('第５文型');assert.deepEqual(prev,await nav.allTextContents());
const menu=()=>p.evaluate(()=>setMenu(true));
const click=async t=>p.getByText(t,{exact:true}).first().click();
await click('文型別');await q.fill('使役動詞');assert(await nav.count());await nav.first().click();await menu();await p.waitForSelector('article .ex .parts');
await click('動詞別');assert.equal(await p.locator('h2').textContent(),'make');assert((await p.locator('article details').count())>=3);
await p.selectOption('#picker','give');assert.equal(await p.locator('article details').count(),2);
await click('比較表');assert(await nav.count());await click('例外・注意');assert(await nav.count());
await click('文型の見分け方');await p.waitForSelector('#step');for(const [path,f] of [['00','SV'],['01','SVC'],['100','SVO'],['101','SVOO'],['11','SVOC']]){for(let c of path)await click(c==='1'?'はい':'いいえ');assert((await p.locator('#step h3').textContent()).endsWith(' '+f));await click('最初から')}
await click('判別演習 10問');await p.waitForSelector('#answers');
for(let n of [1,3,0,4,2,4,0,1,3,2]){await p.locator('#answers button').nth(n).click();await p.waitForSelector('section .parts');if((await p.locator('section button').textContent())==='次の問題')await click('次の問題')}
assert((await p.locator('section').textContent()).includes('10 / 10'));await click('もう一度');
await p.evaluate(()=>location.hash='howto-3');await p.waitForSelector('.howto .layers');assert.equal(await p.locator('.layers li').count(),16);await menu();await click('4. 1項目の見方');await p.waitForSelector('.howto .notes li');
assert.equal(await p.locator('.paper .pin').count(),9);
assert.equal(await p.evaluate(()=>howtoLayers.flatMap(l=>l[2]).sort().join()),await p.evaluate(()=>[...new Set(all.map(x=>x.chapter))].sort().join()));
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
if(width>=900){ // 見開き：縦に伸びない・めくると項目の終わりから次の項目へ進み、戻ると前の項目の最後に出る
assert(await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight));
await p.evaluate(()=>location.hash='howto');await p.waitForSelector('.g-flow');
await p.evaluate(()=>{document.activeElement.blur()});
assert.equal(await p.evaluate(()=>document.body.classList.contains('long')),false);
const seen=[];for(let i=0;i<20;i++){seen.push(await p.locator('#page h2').first().textContent());if(await p.locator('.book-next').isDisabled())break;await p.keyboard.press('ArrowRight');await p.waitForTimeout(80)}
assert.equal(new Set(seen).size,7,seen.join());
// 少しのはみ出しで次の見開きを使わない
await p.setViewportSize({width:1163,height:1041});const spill=await p.evaluate(async()=>{const r=[];for(const x of all){display(x);await new Promise(f=>setTimeout(f));if(!['symbol-choice','od-what-idioms','pattern-3','skip-list'].includes(x.id)&&document.querySelector('.book-no').textContent!=='見開き 1 / 1')r.push(x.id)}return r});assert.deepEqual(spill,[]);
for(const h of ['howto','howto-2','howto-3','howto-4','howto-5','howto-6','howto-7']){await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(80);assert.equal(await p.locator('.book-no').textContent(),'見開き 1 / 1',h)}
await p.setViewportSize({width,height:812});
await p.evaluate(()=>location.hash='cp-comparative');await p.waitForSelector('nav a[aria-current][href="#cp-comparative"]',{state:'attached'});
await p.keyboard.press('ArrowLeft');await p.waitForSelector('nav a[aria-current][href="#cp-as-as"]',{state:'attached'});
const [n,m]=(await p.locator('.book-no').textContent()).match(/\d+/g);assert.equal(n,m);
// 長いページは縦にスクロールし、最後まで見える。次の項目では見開きに戻る
await p.evaluate(()=>location.hash='skip-list');await p.waitForFunction(()=>document.body.classList.contains('long'));
await p.locator('#view').hover();await p.mouse.wheel(0,9000);await p.waitForTimeout(400);assert(await p.evaluate(()=>{const v=document.querySelector('#view');return v.scrollTop>200&&v.scrollTop+v.clientHeight>=v.scrollHeight-2}));
await p.evaluate(()=>location.hash='cl-noun-that');await p.waitForTimeout(300);assert(!await p.evaluate(()=>document.body.classList.contains('long')));
// 動詞別：同じ種類の例は1つだけ
await p.evaluate(()=>location.hash='verb-be');await p.waitForTimeout(300);assert(await p.evaluate(()=>{const u=[...document.querySelectorAll('.use')];return u.length>=8&&u.every(x=>x.querySelectorAll('.parts').length===1)}));await p.evaluate(()=>location.hash='home');await p.waitForTimeout(200);}
assert.deepEqual(await p.evaluate(()=>{const s=new Set(all.flatMap(x=>x.examples.map(sentence)));return Object.keys(ILLUST).filter(k=>!s.has(k)).concat(Object.keys(FIGURES).filter(k=>!all.some(x=>x.id===k)))}),[]);
await p.evaluate(()=>location.hash='cp-as-as');await p.waitForSelector('nav a[aria-current][href="#cp-as-as"]',{state:'attached'});assert.equal(await nav.count(),234);
await menu();await click('使い方');await p.waitForSelector('.howto');await menu();
await q.fill('make');assert.equal(await p.locator('.howto').count(),0);assert(await p.locator('nav').isVisible());
assert.deepEqual(errors,[]);console.log('PASS',width);await p.close()
}}finally{await b.close()}})()
