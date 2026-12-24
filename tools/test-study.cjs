// 問題・復習・「理解した」・書き出し/読み込み・トップ・古い URL の転送・構文マップ
const {chromium}=require('playwright'),A=require('assert'),fs=require('fs');
const B=process.argv[2]||'http://localhost:8000/';
(async()=>{const b=await chromium.launch();try{
const ctx=await b.newContext({viewport:{width:1280,height:900},acceptDownloads:true}),p=await ctx.newPage(),err=[];
p.on('pageerror',e=>err.push(e.message));await ctx.route(/googlesyndication|fonts\.g/,r=>r.abort());
await p.clock.install({time:new Date('2026-12-22T10:00:00')});
const ls=k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
const go=async h=>{await p.goto('about:blank');await p.goto(B+'reference/#'+h);await p.waitForSelector('#page h2');await p.clock.runFor(300)};
// 以前の攻略ノートの記録が、そのまま引き継がれる
await go('home');await p.evaluate(()=>{localStorage.setItem('eiko:done:sym-comma-list','1');localStorage.setItem('eiko:rev',JSON.stringify({colon:{s:0,d:'2026-12-21',r:0},'symbols.html:0':{s:1,d:'2026-12-30',r:1}}))});
await go('home');A.match(await p.textContent('#page'),/今日の復習.*1問/s);A.equal((await p.textContent('#due')).trim(),'1');A(!/続きから/.test(await p.textContent('#page')));
await go('comma-list');A(await p.locator('#page .done input').isChecked());A(await p.locator('nav a.done[href="#comma-list"]').count());
// 項目の下で解いて、記録される
const q=async c=>{const d=p.locator('#page .iq').first();if(!await d.evaluate(e=>e.open))await d.locator('summary').click();await d.locator(c).click()};
await go('comma-end');await q('.g-ok');await q('.g-ok');A.deepEqual((await ls('eiko:rev'))['comma-end'],{s:1,d:'2026-12-23',r:1});
await go('th-so');await q('.g-ng');A.deepEqual((await ls('eiko:rev'))['th-so'],{s:0,d:'2026-12-23',r:0});
await go('semicolon');A(await p.locator('#page .done input').isVisible());await p.locator('#page .done input').check();A.equal((await ls('eiko:rev')).semicolon.d,'2026-12-25');
await go('home');A.match(await p.textContent('#page'),/続きから/);
// 翌日の復習
await p.clock.setSystemTime(new Date('2026-12-23T10:00:00'));await go('review');A.equal(await p.locator('#r-due .iq').count(),3);A.equal(await p.locator('#r-due .was-ng').count(),0);
for(const d of await p.locator('#r-due .iq').all()){await d.locator('summary').click();A(await d.locator('.ans a').first().getAttribute('href'));await d.locator('.g-ok').click()}
A.equal((await ls('eiko:rev'))['comma-end'].d,'2026-12-26');A.equal((await p.textContent('#due')).trim(),'');
// 書き出し→消去→読み込み
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#r-out')]);await dl.saveAs('/tmp/x.json');const rev=await ls('eiko:rev');
await p.evaluate(()=>localStorage.clear());await go('review');await p.setInputFiles('#r-in','/tmp/x.json');await p.waitForSelector('text=読み込みました');A.deepEqual(await ls('eiko:rev'),rev);A.equal(await p.evaluate(()=>localStorage.getItem('eiko:done:sym-comma-list')),'1');
fs.writeFileSync('/tmp/bad.json','{"a":1}');await p.setInputFiles('#r-in','/tmp/bad.json');await p.waitForSelector('text=読み込めませんでした');
// 確認問題がすべて出る・必須の項目すべてに問題がある・項目へのリンクに行き先がある
const r=await p.evaluate(()=>{const seen=new Set(),dead=[],lack=[];for(const x of all){display(x);page.querySelectorAll('.iq').forEach(d=>seen.add(d.dataset.key));if(x.tier==='must'&&!QUIZ[x.id])lack.push(x.id);
 page.querySelectorAll('a[href^="#"]').forEach(a=>{const h=decodeURIComponent(a.hash.slice(1));if(!all.some(y=>y.id===h)&&!/^(home|review|guide|quiz|howto|form-|verb-)/.test(h))dead.push([x.id,h])})}
 return {miss:Object.keys(QUIZ).filter(k=>!seen.has(k)),dead,lack}});A.deepEqual(r,{miss:[],dead:[],lack:[]});
// 古い URL は同じ項目へ
for(const [u,h] of [['','home'],['index.html','home'],['p-compare.html#cp-as-as','cp-as-as'],['before-reading.html#that-usage','th-flow'],['that.html','th-flow'],['that.html#th-so','th-so'],['symbols.html#quiz','quiz-symbols'],['grammar.html','present-perfect'],['review.html','review'],['progress.html','review'],['guide.html','howto'],['toc.html','home'],['skip-list.html','skip-list'],['p-verbs.html#nothing','']]){
 await p.goto('about:blank');await p.goto(B+u);await p.waitForURL(/reference\//);await p.waitForSelector('#page h2');if(h)A.equal(new URL(p.url()).hash,'#'+h,u)}
// 構文マップ
await p.goto(B+'toc.html#map');await p.waitForURL(/map\.html/);await p.locator('.mm-branch').first().click();A(await p.locator('#mm-panel .mchip').count());
const links=await p.$$eval('a[href^="reference/#"]',a=>[...new Set(a.map(x=>x.getAttribute('href').split('#')[1]))]);const ids=JSON.parse(fs.readFileSync('reference/curriculum.json')).map(x=>x.id).concat('review');A.deepEqual(links.filter(l=>!ids.includes(l)),[]);
for(const w of [375,1280]){await p.setViewportSize({width:w,height:800});for(const f of ['map.html','privacy.html','reference/#home','reference/#review']){await p.goto(B+f);await p.waitForTimeout(150);A.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,f+w)}}
A.deepEqual(err,[]);console.log('PASS study')}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
