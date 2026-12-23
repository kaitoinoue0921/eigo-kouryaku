// 攻略ノート側の動作テスト：問題・復習・続きから・記録の書き出し/読み込み・検索
const {chromium}=require('playwright'),A=require('assert'),fs=require('fs');
const B=process.argv[2]||'http://localhost:8000/';
(async()=>{const b=await chromium.launch();try{
const ctx=await b.newContext({viewport:{width:375,height:800},acceptDownloads:true}),p=await ctx.newPage(),err=[];
p.on('pageerror',e=>err.push(e.message));await ctx.route(/googlesyndication|fonts\.g/,r=>r.abort());
await p.clock.install({time:new Date('2026-12-22T10:00:00')});
const go=u=>p.goto(B+u,{waitUntil:'load'}),ls=k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
// 以前の記録（確認問題を開いた・チェック済み）が引き継がれる
await go('index.html');await p.evaluate(()=>{localStorage.setItem('eiko:quiz','{"symbols.html:0":1}');localStorage.setItem('eiko:done:sym-comma-list','1')});
await go('index.html');A((await p.textContent('.home-go')).includes('ここから始める'));
A.match(await p.textContent('.lv-badge'),/15 XP/);
A.match(await p.getAttribute('.home-go','href'),/basics\.html#pattern-1/);
await go('toc.html');A(await p.$eval('li[data-id="comma-list"]',x=>x.classList.contains('done')));
// 問題の採点
await go('symbols.html');A.equal(await p.locator('.item .iq').count(),11);
const q=async(id,c)=>{const d=p.locator('#'+id+' .iq');if(!await d.evaluate(e=>e.open))await d.locator('summary').click();await d.locator(c).click()};
await q('comma-end','.g-ok');await q('comma-end','.g-ok');await q('colon','.g-ng');
let r=await ls('eiko:rev');A.deepEqual(r['comma-end'],{s:1,d:'2026-12-23',r:1});A.deepEqual(r.colon,{s:0,d:'2026-12-23',r:0});
await p.locator('#semicolon label.done input').check();A.equal((await ls('eiko:rev')).semicolon.d,'2026-12-25');
await go('review.html');A.match(await p.textContent('#review-root'),/今日の復習はありません。次は12月23日/);A.match(await p.textContent('#review-root'),/前回できなかった問題/);
// 翌日
await p.clock.setSystemTime(new Date('2026-12-23T10:00:00'));await go('index.html');A.match(await p.textContent('#home-root'),/続きから.*今日の復習2問/);
await go('review.html');A.equal(await p.locator('.iq').count(),2);
for(const d of await p.locator('.iq').all()){await d.locator('summary').click();A(await d.locator('.ans a').getAttribute('href'));await d.locator('.g-ok').click()}
r=await ls('eiko:rev');A.equal(r['comma-end'].d,'2026-12-26');A.equal(r.colon.d,'2026-12-24');
// 書き出し→消去→読み込み
await go('progress.html');const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#export-btn')]);await dl.saveAs('/tmp/x.json');
const xp=await p.textContent('.lv-n');await p.evaluate(()=>localStorage.clear());await go('progress.html');A.match(await p.textContent('.lv-n'),/　0 XP/);
await p.setInputFiles('#import-file','/tmp/x.json');await p.waitForFunction(x=>document.querySelector('.lv-n').textContent===x,xp);A.deepEqual(await ls('eiko:rev'),r);
fs.writeFileSync('/tmp/bad.json','{"a":1}');await p.setInputFiles('#import-file','/tmp/bad.json');await p.waitForSelector('text=読み込めませんでした');A.equal(await p.textContent('.lv-n'),xp);
// 記号：付く・消せる
await go('p-clause.html');A.equal(await p.locator('#cl-time-cond-present .en').first().textContent(),'I will call you <when I arrive>.');await p.locator('.filter [data-view=hide-marks]').click();A(!await p.locator('.mk').first().isVisible());await p.locator('.filter [data-view=hide-marks]').click();A(await p.locator('.mk').first().isVisible());
// 訳を隠す：押した1つだけ見える・ページを移っても続く／最後の見開きから次のページへ
await go('p-compare.html');await p.locator('.filter [data-view=hide-ja]').click();const seen=()=>p.locator('.ja').first().evaluate(e=>getComputedStyle(e).color!=='rgba(0, 0, 0, 0)');
A(!await seen());await p.locator('.ja').first().click();A(await seen());await go('reference/#cp-as-as');await p.waitForSelector('.ja');A(!await seen());await p.locator('.tools [data-view=hide-ja]').click();A(await seen());
await p.setViewportSize({width:1163,height:1041});await go('p-compare.html');A(await p.locator('.book-extra [data-view=hide-ja]').isVisible());
for(let i=0;i<30&&!/否定/.test(await p.textContent('.book-next'));i++)await p.click('.book-next');await p.click('.book-next');await p.waitForURL(/p-negation/);await p.setViewportSize({width:375,height:800});
// 総合文法書から全体検索
await go('reference/');await p.waitForSelector('nav a');await p.fill('#search','no sooner');await p.click('#whole');await p.waitForSelector('.search-list li');A.match(await p.textContent('.search-list'),/no sooner/);
await p.fill('.search-input','suffer');await p.waitForSelector('.search-list a[href="reference/#verb-suffer"]');
// 全ページ：横はみ出し・必須すべてに問題
for(const f of fs.readdirSync('.').filter(f=>f.endsWith('.html'))){await go(f);await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
A.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,f);A.equal(await p.locator('.item[data-tier=must]:not(:has(.iq))').count(),0,f)}
A.deepEqual(err,[]);console.log('PASS notes')}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
