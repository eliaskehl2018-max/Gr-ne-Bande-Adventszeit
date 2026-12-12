const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.type()+': '+m.text())});
 await p.goto('file:///home/user/work/gruene-bande-spielesammlung.html#skyjo');await p.waitForSelector('#nm',{timeout:20000});
 await p.fill('#nm','Tester');await p.click('#mk');await p.waitForSelector('.code');await p.click('#bot');await p.click('#bot');await p.click('#go');
 const st=()=>p.evaluate(()=>{const a=document.querySelector('#app');return a.textContent.slice(0,0)});
 for(let round=0;round<6;round++){
  // warten bis ich dran bin in Phase play/setup
  await p.waitForFunction(()=>/Du bist dran|deine Karten auf|Decke/.test(document.querySelector('#app').textContent),null,{timeout:60000}).catch(()=>{});
  const txt=await p.textContent('#app');
  if(/Decke zuerst|deckt|aufdecken/.test(txt)&&await p.$('[data-a="sl"]')){ }
  // setup: zwei Karten aufdecken
  for(let k=0;k<2;k++){const sl=await p.$$('[data-a="sl"]');await p.evaluate(()=>{});}
  break}
 // Setup durchklicken
 await p.waitForTimeout(1500);
 for(let k=0;k<2;k++){await p.evaluate(k=>{const s=document.querySelectorAll('[data-a="sl"]');s[k].click()},k);await p.waitForTimeout(400)}
 for(let t=0;t<5;t++){
  await p.waitForFunction(()=>{const d=document.querySelector('#drawp .okt');return !!d},null,{timeout:60000});
  await p.evaluate(()=>document.querySelector('#drawp').click());await p.waitForTimeout(500);
  await p.screenshot({path:'/home/user/work/test/sd-1.png'});
  await p.evaluate(()=>document.querySelector('#disc').click());await p.waitForTimeout(800);
  await p.screenshot({path:'/home/user/work/test/sd-2.png'});
  const info=await p.evaluate(()=>[...document.querySelectorAll('#app .box,#app p,#app b')].slice(0,6).map(x=>x.textContent.slice(0,80)).join(' | '));
  console.log('nach Ablage-Klick:',info);
  // verdeckte Karte antippen
  const ok=await p.evaluate(()=>{const s=[...document.querySelectorAll('[data-a="sl"]')].find(x=>x.classList.contains('okt'));if(s){s.click();return s.className}return null});
  await p.waitForTimeout(300);console.log('Log danach:',await p.evaluate(()=>{const m=document.querySelector('#app').textContent.match(/Tester[^|]{0,60}/g);return m&&m.slice(0,3).join(' / ')}));
  console.log('aufgedeckt:',ok);await p.waitForTimeout(1500);
 }
 console.log('Fehler:',errs.length?errs:'keine');await b.close()})();
