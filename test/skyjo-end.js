const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto('file:///home/user/work/gruene-bande-spielesammlung.html#skyjo');await p.waitForSelector('#nm',{timeout:20000});
 await p.fill('#nm','Tester');await p.click('#mk');await p.waitForSelector('.code');await p.click('#bot');await p.waitForTimeout(300);await p.click('#go');
 const C=s=>p.evaluate(s=>{const e=document.querySelector(s);if(e){e.click();return true}return false},s);
 let shotTurn=false,shotOther=false,rounds=0;const t0=Date.now();
 while(Date.now()-t0<280000){
  const t=await p.textContent('#app');
  if(await p.$('.sk-rank')){await p.waitForTimeout(4800);await p.locator('.sk-rank').scrollIntoViewIfNeeded();await p.screenshot({path:'/home/user/work/test/skyjo-end.png'});console.log('Ende:',(await p.textContent('.sk-rank')).replace(/\s+/g,' '));break}
  if(await p.$('#nr')){rounds++;await C('#nr');await p.waitForTimeout(400);continue}
  const tb=await p.$('.sk-turn');if(tb){const me=await tb.evaluate(e=>e.classList.contains('me'));if(me&&!shotTurn){shotTurn=true;await p.screenshot({path:'/home/user/work/test/skyjo-turn-me.png'})}if(!me&&!shotOther){shotOther=true;await p.screenshot({path:'/home/user/work/test/skyjo-turn-other.png'});console.log('Anzeige:',await tb.textContent())}}
  if(tb&&await tb.evaluate(e=>e.classList.contains('me'))){
   if(t.includes('Karten aufdecken')||t.includes('Decke jetzt'))await C('[data-a="sl"].bk');
   else if(t.includes('Tippe eine deiner Karten zum Tauschen'))await C('[data-a="sl"].bk')||await C('[data-a="sl"]');
   else if(t.includes('Tippe die Karte'))await C('[data-a="sl"].bk')||await C('[data-a="sl"]');
   else await C('#drawp');}
  await p.waitForTimeout(150)}
 console.log('Runden:',rounds,'Fehler:',errs.length?errs:'keine');await b.close()})();
