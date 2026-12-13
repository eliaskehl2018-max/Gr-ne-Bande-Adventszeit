const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto('file:///home/user/work/gruene-bande-spielesammlung.html#uno');await p.waitForSelector('#nm',{timeout:20000});
 await p.fill('#nm','Tester');await p.click('#mk');await p.waitForSelector('.code');for(let i=0;i<3;i++){await p.click('#bot');await p.waitForTimeout(200)}await p.click('#go');
 const C=(s,i=0)=>p.evaluate(([s,i])=>{const e=document.querySelectorAll(s)[i];if(e){e.click();return true}return false},[s,i]);
 const logs=new Set();let myStack=0,botStack=0,games=0,plus4wrong=0;const t0=Date.now();
 while(Date.now()-t0<300000&&(myStack<1||botStack<2)){
  const lg=await p.evaluate(()=>{const s=[...document.querySelectorAll('#app small')].map(x=>x.textContent).find(t=>/legt|zieht|passt/.test(t));return s||''});
  if(lg&&!logs.has(lg)){logs.add(lg);if(/drauf/.test(lg)){if(lg.startsWith('Tester'))myStack++;else botStack++;console.log('LOG:',lg)}}
  if(await p.$('.wfx'))await C('.wfx');
  if(await p.$('#go')&&!(await p.$('#hand'))){}
  const t=await p.textContent('#app');
  if(t.includes('gewinnt!')&&await p.$('#go')){games++;await C('#go');await p.waitForTimeout(500);continue}
  if(await p.$('#pst')){await C('#pst');await p.waitForTimeout(200);const ok=await p.$$('#hand .card.okt');if(ok.length){const i=await ok[0].getAttribute('data-i');await C('#hand .card[data-i="'+i+'"]');await p.waitForTimeout(150);await C('.cols button');}}
  else if(await p.$('#pd'))await C('#pd');
  else if(t.includes('Du bist dran')){const n=(await p.$$('#hand .card')).length;let done=false;for(let i=0;i<n&&!done;i++){await C('#hand .card',i);await p.waitForTimeout(100);if(await C('.cols button'))done=true;else if(!(await p.textContent('#app')).includes('Du bist dran'))done=true}
   if(!done){if(!(await C('#ps')))await C('#dk')}}
  await p.waitForTimeout(120)}
 console.log('Selbst gestapelt:',myStack,'Bots gestapelt:',botStack,'Spiele:',games);console.log('Fehler:',errs.length?errs:'keine');await b.close()})();
