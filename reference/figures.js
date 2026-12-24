// 図。FIGURES＝項目の先頭に置く時間の流れの図、ILLUST＝例文の横に置くイラスト（英文で引く）
// 時間の流れ：t は 0（昔）〜1（今）。kind: dot 1点 / bar 続く / keep 1点のあと状態が続く / dots 何回か / end 今ちょうど終わる
function timeline(rows,o={}){
  const L=o.label??112,W=560,now=L+(o.now??.8)*(W-L-14),X=t=>L+10+t*(now-L-10),H=54,T=30,h=T+rows.length*H+4,c={g:'#148276',r:'#a6392a',k:'#153a40',s:'#8aa39c'};
  let s='<svg viewBox="0 0 '+W+' '+h+'" role="img" aria-label="時間の流れの図">';
  s+='<rect x="'+(now-1)+'" y="22" width="2" height="'+(h-26)+'" fill="'+c.r+'"/><text x="'+now+'" y="16" text-anchor="middle" class="t b" fill="'+c.r+'">今</text>';
  s+='<text x="'+(L+10)+'" y="16" class="t" fill="'+c.s+'">過去</text><text x="'+(W-6)+'" y="16" text-anchor="end" class="t" fill="'+c.s+'">未来</text>';
  if(o.base!=null)s+='<line x1="'+X(o.base)+'" y1="22" x2="'+X(o.base)+'" y2="'+(h-4)+'" stroke="'+c.k+'" stroke-width="1.5" stroke-dasharray="4 4"/><text x="'+X(o.base)+'" y="16" text-anchor="middle" class="t b" fill="'+c.k+'">'+o.baseText+'</text>';
  rows.forEach((r,i)=>{
    const y=T+i*H+20,a=X(r.from??0),b=X(r.to??1);
    s+='<text x="0" y="'+(y+5)+'" class="n">'+r.name+'</text><path d="M'+(L+4)+' '+y+'H'+(W-8)+'m-6 -4l6 4l-6 4" fill="none" stroke="#c3d2cc" stroke-width="1.5"/>';
    const dot=(x,f)=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="'+(f||c.g)+'"/>';
    if(r.kind==='bar')s+='<path d="M'+a+' '+y+'H'+(b-(r.open?0:3))+'" stroke="'+c.g+'" stroke-width="9" stroke-linecap="round"/>'+(r.open?'<path d="M'+(b-2)+' '+(y-9)+'l12 9l-12 9z" fill="'+c.g+'"/>':'');
    if(r.kind==='keep')s+='<rect x="'+a+'" y="'+(y-9)+'" width="'+(b-a)+'" height="18" fill="#cfe9e1"/>'+dot(a,c.r)+'<path d="M'+(a+12)+' '+y+'H'+(b-6)+'m-6 -4l6 4l-6 4" fill="none" stroke="'+c.g+'" stroke-width="2"/>';
    if(r.kind==='end')s+='<path d="M'+a+' '+y+'H'+(b-9)+'" stroke="'+c.g+'" stroke-width="3" stroke-dasharray="5 4"/>'+'<circle cx="'+b+'" cy="'+y+'" r="10" fill="'+c.g+'"/><path d="M'+(b-5)+' '+y+'l4 4l6 -8" fill="none" stroke="#fff" stroke-width="2.4"/>';
    if(r.kind==='dot')s+=dot(a,r.color==='r'?c.r:c.g);
    if(r.kind==='dots')s+=(r.at||[.15,.42,.68]).map(t=>'<circle cx="'+X(t)+'" cy="'+y+'" r="7" fill="#fff" stroke="'+c.g+'" stroke-width="3"/>').join('')+(r.brace?'<path d="M'+X(.05)+' '+(y+12)+'v4H'+(now-3)+'v-4" fill="none" stroke="'+c.g+'" stroke-width="1.5"/>':'');
    s+='<text x="'+(L+10)+'" y="'+(y+30)+'" class="d">'+r.text+'</text>';
  });
  return '<figure class="time">'+s+'</svg></figure>';
}
const FIGURES={
 'present-perfect':timeline([
  {name:'完了',kind:'end',from:.45,text:'今ちょうど終わった　have just finished'},
  {name:'結果',kind:'keep',from:.35,text:'なくして、今もないまま　has lost'},
  {name:'経験',kind:'dots',brace:1,text:'今までに〜回　have seen'},
  {name:'継続',kind:'bar',from:.15,open:1,text:'昔から今までずっと　have lived'},
  {name:'過去形（比較）',kind:'dot',from:.35,color:'r',text:'過去の1点だけ。今とは切れている　lost'}]),
 'vs-tense':timeline([
  {name:'過去完了',kind:'dot',from:.3,text:'過去の時点より、さらに前　had already started'},
  {name:'過去形',kind:'dot',from:.62,color:'r',text:'過去の時点　I arrived'},
  {name:'現在完了進行',kind:'bar',from:.75,open:1,text:'少し前から今も続いている　have been waiting'}],{base:.62,baseText:'過去の時点'}),
 'ref-past':timeline([
  {name:'left（過去形）',kind:'dot',from:.6,color:'r',text:'着いたとき、ちょうど出た'},
  {name:'had left',kind:'dot',from:.28,text:'着いたときには、もう出ていた'}],{base:.6,baseText:'着いた'}),
 'ref-tense':timeline([
  {name:'現在形',kind:'dots',at:[.1,.4,.7,1,1.2],text:'いつもくり返す習慣　I walk'},
  {name:'現在進行形',kind:'bar',from:.88,to:1.1,text:'今している最中　I am walking'}])
};
const ILLUST=(()=>{
  const K='#153a40',skin='#fbe3d0',G='#5fb3a1',Y='#f3c14b',R='#d9705c',B='#7ba7c9',wrap=s=>'<svg viewBox="0 0 160 120" aria-hidden="true"><g fill="none" stroke="'+K+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+s+'</g></svg>';
  const eyes={open:'<circle cx="-6" cy="1" r="1.6" fill="K"/><circle cx="6" cy="1" r="1.6" fill="K"/>',happy:'<path d="M-9 1q3 -4 6 0M3 1q3 -4 6 0"/>',sleep:'<path d="M-9 0q3 3 6 0M3 0q3 3 6 0"/>'},
    mouth={smile:'<path d="M-5 7q5 6 10 0"/>',flat:'<path d="M-3 9h6"/>',sad:'<path d="M-4 10q4 -4 8 0"/>',o:'<circle cx="0" cy="9" r="2.4"/>'};
  // 人：g=女の子、c=服の色
  const who=(x,y,{g,c=G,e='open',m='smile',s=1,body=1}={})=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+
    (g?'<path d="M-18 14q-5 -34 18 -34t18 34q-4 4 -8 2H-10q-4 2 -8 -2z" fill="#7a4b35"/>':'')+(body?'<path d="M-22 52q0 -30 22 -30t22 30z" fill="'+c+'"/>':'')+
    '<circle cx="0" cy="2" r="15" fill="'+skin+'"/>'+(g?'<path d="M-15 -1q4 -12 15 -12t15 12q-9 -1 -15 -7q-6 6 -15 7z" fill="#7a4b35"/>':'<path d="M-15 0q-2 -18 15 -18t15 18q-4 -7 -9 -8q-10 2 -21 8z" fill="#3d3d45"/>')+eyes[e].replaceAll('K',K)+mouth[m]+'</g>';
  const note=(x,y)=>'<path d="M'+x+' '+y+'v-13l9 -3v13"/><circle cx="'+(x-3)+'" cy="'+y+'" r="3" fill="'+K+'"/><circle cx="'+(x+6)+'" cy="'+(y-3)+'" r="3" fill="'+K+'"/>';
  const cake=(x,y)=>'<g transform="translate('+x+' '+y+')"><path d="M-16 0h32v14h-32z" fill="#fff"/><path d="M-16 0q0 -7 16 -7t16 7q-4 6 -8 0q-4 6 -8 0q-4 6 -8 0q-4 6 -8 0z" fill="'+R+'"/><path d="M0 -7v-8"/><path d="M0 -15q-3 -4 0 -7q3 3 0 7z" fill="'+Y+'"/><path d="M-21 14h42"/></g>';
  const heart=(x,y,s=1)=>'<path transform="translate('+x+' '+y+') scale('+s+')" d="M0 7q-10 -7 -8 -12q4 -5 8 1q4 -6 8 -1q2 5 -8 12z" fill="'+R+'"/>';
  const book=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0 -10q-11 -7 -24 -3v22q13 -4 24 3q11 -7 24 -3v-22q-13 -4 -24 3z" fill="#fff"/><path d="M0 -10v22M-18 -6q7 -1 12 2M-18 1q7 -1 12 2M18 -6q-7 -1 -12 2M18 1q-7 -1 -12 2"/></g>';
  const house=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-30 0v36h60v-36" fill="#fff"/><path d="M-38 3l38 -31l38 31z" fill="'+R+'"/><path d="M-8 36v-20h16v20" fill="'+Y+'"/><path d="M-24 8h11v11h-11zM13 8h11v11h-11z" fill="'+B+'"/></g>';
  const train=(x,y)=>'<g transform="translate('+x+' '+y+')"><path d="M0 0h74q12 0 12 14v18h-86z" fill="'+G+'"/><path d="M8 7h16v12h-16zM30 7h16v12h-16zM52 7h16v12h-16z" fill="#fff"/><circle cx="16" cy="36" r="6" fill="#fff"/><circle cx="66" cy="36" r="6" fill="#fff"/></g><path d="M4 '+(y+43)+'H156"/>';
  const rain=[[20,18],[44,10],[70,16],[96,9],[122,16],[142,26],[14,48],[148,58]].map(([x,y])=>'<path d="M'+x+' '+y+'l-4 11" stroke="'+B+'"/>').join('');
  const key=(x,y)=>'<g transform="translate('+x+' '+y+') rotate(-30)"><circle cx="0" cy="0" r="9" fill="'+Y+'"/><circle cx="0" cy="0" r="3" fill="#fff"/><path d="M9 0h24M26 0v7M32 0v6"/></g>';
  const I={
   bird:'<circle cx="126" cy="30" r="15" fill="'+Y+'"/><path d="M126 6v-3M150 30h3M143 13l3 -3M109 13l-3 -3"/><path d="M8 94q60 -10 144 0"/><path d="M42 78q-2 -30 24 -32q8 -14 21 -4l10 4l-9 6q0 30 -28 32q-24 0 -36 10q2 -12 18 -16z" fill="'+B+'"/><circle cx="80" cy="46" r="1.8" fill="'+K+'"/><path d="M52 66q10 8 20 -4M60 84v8M68 83v9"/>'+note(112,66)+note(134,80),
   happy:who(80,46,{g:1,c:Y,e:'happy',s:1.3})+heart(28,32)+heart(134,26,.8)+heart(140,64,.6),
   read:who(80,40,{g:1,s:1.2})+book(80,94,1.15),
   giveCake:who(34,48,{c:G})+who(126,48,{g:1,c:Y,e:'happy'})+cake(80,74)+'<path d="M50 84q6 4 10 4M110 84q-6 4 -10 4"/>',
   makeHappy:who(34,50,{c:G})+who(118,46,{g:1,c:Y,e:'happy',s:1.15})+heart(78,28,1.2)+'<path d="M62 60h24m-6 -5l6 5l-6 5"/>',
   call:who(50,56,{c:B})+'<path d="M82 14h64q6 0 6 6v26q0 6 -6 6h-46l-14 11l3 -11h-7q-6 0 -6 -6v-26q0 -6 6 -6z" fill="#fff"/><text x="116" y="41" text-anchor="middle" font-size="21" font-family="Georgia,serif" fill="'+K+'" stroke="none">Ken</text>',
   done:who(48,52,{c:B,e:'happy'})+'<path d="M92 22h46v66h-46z" fill="#fff"/><path d="M101 36h28M101 48h28M101 60h16"/><circle cx="138" cy="84" r="16" fill="'+G+'"/><path d="M130 84l6 6l10 -12" stroke="#fff" stroke-width="4"/>',
   lostKey:who(52,52,{g:1,c:R,m:'sad'})+'<path d="M92 18h54q6 0 6 6v32q0 6 -6 6h-36l-13 10l3 -10h-8q-6 0 -6 -6v-32q0 -6 6 -6z" fill="#fff" stroke-dasharray="5 4"/>'+key(110,46)+'<text x="28" y="26" font-size="24" font-weight="700" fill="'+R+'" stroke="none">?</text>',
   live:house(74,56,1.15)+who(134,72,{c:B,s:.72})+'<path d="M4 98h152"/><text x="26" y="30" text-anchor="middle" font-size="17" font-weight="700" fill="#08665b" stroke="none">10年</text>',
   bought:who(46,52,{c:B,e:'happy'})+'<path d="M88 48h50l5 50h-60z" fill="'+Y+'"/><path d="M101 48q0 -18 12 -18t12 18"/>'+'<path d="M100 60h26v28h-26z" fill="#fff"/><path d="M106 60v28M112 68h9M112 75h9"/>',
   sleep:'<path d="M8 92h144M22 92v20M138 92v20"/><g transform="translate(66 72) rotate(-14)">'+who(0,0,{c:G,e:'sleep',m:'flat',body:0})+'</g><path d="M84 92q-2 -24 22 -24t28 24z" fill="'+G+'"/><path d="M40 92q8 -8 30 -6" /><g fill="'+K+'" stroke="none" font-weight="700" font-family="Georgia,serif"><text x="88" y="48" font-size="15">z</text><text x="102" y="34" font-size="20">z</text><text x="120" y="20" font-size="26">Z</text></g>',
   rainHome:rain+house(80,54,1.25)+'<path d="M8 100h144"/>',
   window:'<path d="M14 14h76v76h-76z" fill="#dcebf4"/><path d="M52 14v28M52 66v24M14 52h24M66 52h24"/><path d="M52 34l6 12l13 -4l-6 12l11 10l-15 1l-3 14l-9 -11l-13 5l3 -13l-12 -8l14 -3z" fill="#fff"/><circle cx="104" cy="98" r="9" fill="#fff"/><path d="M97 93q6 4 5 13M111 93q-6 4 -5 13" stroke="'+R+'"/>'+who(130,46,{c:R,m:'o',s:.95}),
   trainNow:train(44,48)+who(20,58,{c:Y,m:'o',s:.62})+'<path d="M134 62h14M138 72h14"/>',
   trainGone:'<path d="M4 91H156"/><g transform="translate(112 58) scale(.42)">'+train(0,0).split('</g>')[0]+'</g></g><path d="M92 66h12M88 76h14"/>'+who(38,42,{c:Y,m:'sad',s:.92}),
   walk:'<path d="M4 104h152"/><path d="M92 104v-46h56v46" fill="#fff"/><path d="M86 60l34 -22l34 22z" fill="'+R+'"/><path d="M112 104v-20h16v20M100 68h9v9h-9zM131 68h9v9h-9z" fill="'+B+'"/><path d="M120 38v-18h16v9h-16" fill="'+Y+'"/>'+who(40,38,{g:1,c:G,s:.86})+'<path d="M34 83l-9 20M46 83l9 20"/>',
   party:who(80,44,{c:B,e:'happy',s:1.1})+'<path d="M52 76l-14 -26M108 76l14 -26"/><path d="M62 28l18 -24l18 24q-18 -9 -36 0z" fill="'+Y+'"/>'
  };
  const M={
   bird:['Birds sing in the morning.','With the sun rising, the birds began to sing.'],
   happy:['She looks happy.','She is happy.','She became happy.'],read:['She reads a book.','She likes reading books and watching movies.'],
   giveCake:['I made her a cake.'],makeHappy:['I made her happy.','The news made us happy.'],call:['We call him Ken.'],
   done:['I have just finished it.'],lostKey:['She has lost her key.'],live:['I have lived here for ten years.'],
   bought:['This is the book that I bought.','I bought a book.'],sleep:['He was so tired that he fell asleep.','The baby slept quietly.'].slice(0,1),
   rainHome:['We stayed home because it rained.','We stayed home because it was raining.','It was raining, so we stayed home.'],
   window:['It was Tom that broke the window.'],trainNow:['The train left when I arrived.'],trainGone:['The train had left when I arrived.'],walk:['I walk to school.'],
   party:['I am glad that you came.']
  };
  const out={};for(const k in M)for(const s of M[k])out[s]='<figure class="ill">'+wrap(I[k])+'</figure>';
  return out;
})();
