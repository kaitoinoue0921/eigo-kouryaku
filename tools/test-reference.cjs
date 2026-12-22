const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch();try{for(let width of [320,1280]){
const p=await b.newPage({viewport:{width,height:812}}),errors=[];
p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
await p.goto(process.argv[2] || "http://localhost:8000/reference/",{timeout:35000});await p.waitForSelector('h2');
let q=p.locator('input'),nav=p.locator('nav a');
assert.equal(await nav.count(),156);
assert(await p.evaluate(()=>all.every(x=>x.source)));
const check=await p.evaluate(()=>{
let overflow=[],missing=[];
for(const x of all){display(x);if(document.documentElement.scrollWidth>innerWidth)overflow.push(x.id);
if(page.querySelectorAll('.parts').length!==x.examples.length)missing.push(x.id)}
return [overflow,missing,verbs.length,all.flatMap(x=>x.examples).length]});
console.log(width,JSON.stringify(check));assert.equal(check[0].length+check[1].length,0);
for(let s of ['SV','SVC','SVO','SVOO','SVOC']){await q.fill(s);assert(await p.evaluate(f=>hits.length>0&&hits.every(x=>x.examples.some(e=>e.form===f)),s))}
await q.fill('第五文型');let prev=await nav.allTextContents();await q.fill('第５文型');assert.deepEqual(prev,await nav.allTextContents());
const click=async t=>p.getByText(t,{exact:true}).first().click();
await click('文型別');await q.fill('使役動詞');assert(await nav.count());await nav.first().click();await p.waitForSelector('article .ex .parts');
await click('動詞別');assert.equal(await p.locator('h2').textContent(),'make');assert((await p.locator('article details').count())>=3);
await p.selectOption('#picker','give');assert.equal(await p.locator('article details').count(),2);
await click('比較表');assert(await nav.count());await click('例外・注意');assert(await nav.count());
await click('文型の見分け方');await p.waitForSelector('#step');for(const [path,f] of [['00','SV'],['01','SVC'],['100','SVO'],['101','SVOO'],['11','SVOC']]){for(let c of path)await click(c==='1'?'はい':'いいえ');assert((await p.locator('#step h3').textContent()).endsWith(' '+f));await click('最初から')}
await click('判別演習 10問');await p.waitForSelector('#answers');
for(let n of [1,3,0,4,2,4,0,1,3,2]){await p.locator('#answers button').nth(n).click();await p.waitForSelector('section .parts');if((await p.locator('section button').textContent())==='次の問題')await click('次の問題')}
assert((await p.locator('section').textContent()).includes('10 / 10'));await click('もう一度');assert.equal(await p.evaluate(()=>localStorage.length),0);
await click('構成と使い方');await p.waitForSelector('.howto .anatomy li');
assert.equal(await p.locator('.paper .pin').count(),9);
assert.equal(await p.evaluate(()=>howtoLayers.flatMap(l=>l[2]).sort().join()),await p.evaluate(()=>[...new Set(all.map(x=>x.chapter))].sort().join()));
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
assert.equal(await p.locator('.anatomy path').count(),width>=1000?9:0);
await q.fill('make');assert.equal(await p.locator('.howto').count(),0);assert(await p.locator('nav').isVisible());
assert.deepEqual(errors,[]);console.log('PASS',width);await p.close()
}}finally{await b.close()}})()
