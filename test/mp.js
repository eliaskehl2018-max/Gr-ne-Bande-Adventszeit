const {chromium}=require('playwright');
const URL=process.env.URL||'file:///home/user/work/gruene-bande-spielesammlung.html';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
 async function player(name){const c=await b.newContext({viewport:{width:800,height:1000}});await c.addInitScript(u=>{try{localStorage.setItem('gb_mqtt',u)}catch(e){}},process.env.BROKER||'ws://localhost:8883');
  const p=await c.newPage();p.on('pageerror',e=>errs.push(name+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(name+': '+m.text())});return p}
 const res={};
 for(const g of (process.env.G||'uno,skipbo,skyjo').split(',')){
  const A=await player('A-'+g),B=await player('B-'+g);
  await A.goto(URL+'#'+g);
  await A.waitForSelector('#nm',{timeout:15000});await A.fill('#nm','Anna');await A.click('#mk');await A.waitForSelector('.code',{timeout:15000});
  const code=(await A.textContent('.code')).trim();
  await B.goto(URL+'#'+g+'-'+code);await B.waitForSelector('#nm',{timeout:15000});await B.fill('#nm','Ben');await B.fill('#cd',code);await B.click('#jn');
  await B.waitForSelector('.code',{timeout:15000});
  await A.waitForFunction(()=>document.querySelector('#app').textContent.includes('Ben'),null,{timeout:10000});
  await A.click('#bot');await A.waitForTimeout(800);
  await A.click('#go');
  await B.waitForFunction(()=>!document.querySelector('.code'),null,{timeout:10000});
  // beide spielen: wer dran ist, macht einen einfachen gültigen Zug per Klick
  let seen=0;
  for(let step=0;step<60;step++){
   for(const P of [A,B]){
    const t=await P.textContent('#app');
    if(!t.includes('Du bist dran')&&!t.includes('Decke 2')&&!t.includes('Decke jetzt')&&!t.includes('Ziehe vom')&&!t.includes('Tippe eine eigene'))continue;
    const C=(sel,i=0)=>P.evaluate(([s,i])=>{const e=document.querySelectorAll(s)[i];if(e){e.click();return true}return false},[sel,i]);
    const T=()=>P.textContent('#app');
    if(g==='uno'){if(!(await C('#pd'))){const n=(await P.$$('#hand .card')).length;let done=false;for(let i=0;i<n&&!done;i++){await C('#hand .card',i);await P.waitForTimeout(120);if(await C('.cols button'))done=true;else if(!(await T()).includes('Du bist dran'))done=true}
      if(!done){if(!(await C('#ps')))await C('#dk')}}}
    if(g==='skyjo'){const t2=await T();if(t2.includes('Decke')&&(await P.$$('[data-a="sl"].bk')).length)await C('[data-a="sl"].bk');else if(t2.includes('Ziehe vom'))await C('#drawp');else if(t2.includes('Tippe eine eigene')&&step%2===0){await C('#disc');globalThis.DISC=(globalThis.DISC||0)+1}else await C('[data-a="sl"]')}
    if(g==='schrot'){if(!(await P.$('.sk-turn.me')))continue;if(step%3===0&&await C('.br-ib:not([disabled])')){await P.waitForTimeout(150);if(!(await C('[data-st]')))await C('[data-jm]')}else if(!(await C('.br-fire')))await C('.br-self')}
    if(g==='skipbo'){await C('#fin');await P.waitForTimeout(200);if(await C('[data-a="fh"]')){await P.waitForTimeout(100);await C('[data-a="fd"]')}else await C('#endt')}
    seen++;await P.waitForTimeout(300)}
   await A.waitForTimeout(300)}
  const la=await A.textContent('#app small',{timeout:2000}).catch(()=>''),lb=await B.textContent('#app small',{timeout:2000}).catch(()=>'');
  // Synchronität: beide sehen denselben Log
  await A.waitForTimeout(1500);const sa=(await A.textContent('#app')).match(/(\S+ (legt|zieht|deckt|nimmt|passt|beendet)[^.!]*)/),sb=(await B.textContent('#app')).match(/(\S+ (legt|zieht|deckt|nimmt|passt|beendet)[^.!]*)/);
  if(g==='schrot'){await A.waitForTimeout(2500);{const sel=(await A.$('.b3-log'))?'.b3-log':'#app p small';res[g+'3D']=sel==='.b3-log'&&!!(await B.$('#br3 canvas'));res[g+'Sync']=(await A.textContent(sel))===(await B.textContent(sel));res[g+'Log']=(await A.textContent(sel)).slice(0,80)}}
  res[g]={ablageNachZiehen:globalThis.DISC||0,code,menschenZuege:seen,logA:sa&&sa[1].slice(0,60),logB:sb&&sb[1].slice(0,60)};
  await A.screenshot({path:'mp-'+g+'-A.png'});await B.screenshot({path:'mp-'+g+'-B.png'});
  await A.context().close();await B.context().close()}
 console.log(JSON.stringify(res,null,1));console.log('Fehler:',errs.length?errs.slice(0,8):'keine');await b.close()})().catch(e=>{console.error('ABBRUCH',e.message);process.exit(1)});
