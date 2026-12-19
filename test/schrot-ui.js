const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto('file:///home/user/work/gruene-bande-spielesammlung.html#schrot');await p.waitForSelector('#nm',{timeout:30000});
 await p.fill('#nm','Tester');await p.click('#mk');await p.waitForSelector('.code');await p.click('#bot');await p.waitForTimeout(300);await p.click('#bot');await p.waitForTimeout(300);await p.click('#go');
 await p.waitForTimeout(1300);await p.screenshot({path:'/home/user/work/test/schrot-load.png'});
 const C=(sel,i=0)=>p.evaluate(([s,i])=>{const e=document.querySelectorAll(s)[i];if(e&&!e.disabled){e.click();return true}return false},[sel,i]);
 let shots=0,items=0,fx=new Set(),win=null;const t0=Date.now();
 while(Date.now()-t0<200000){
  if(await p.$('.wfx')){win=await p.textContent('.wfx-card');break}
  for(const e of await p.$$('.brfx')){const c=await e.getAttribute('class');fx.add(c);if(c.includes('item')&&!fx.has('shot-item')){fx.add('shot-item');await p.screenshot({path:'/home/user/work/test/schrot-item.png'})}if(c.includes('shot')&&!fx.has('shotpic')){fx.add('shotpic');await p.waitForTimeout(700);await p.screenshot({path:'/home/user/work/test/schrot-shot.png'})}}
  const ph=await p.evaluate(()=>document.querySelector('.sk-turn.me')?1:0);if(process.env.DBG)console.log(await p.evaluate(()=>{const e=document.querySelector('.sk-turn');return e?e.textContent:'-'}));
  if(ph){
   if(shots===1&&!fx.has('mine')){fx.add('mine');await p.screenshot({path:'/home/user/work/test/schrot-turn.png',fullPage:true})}
   const n=(await p.$$('.br-ib:not([disabled])')).length;
   if(n&&Math.random()<.6){await C('.br-ib:not([disabled])');items++;await p.waitForTimeout(150);
     if(await p.$('[data-st]')){await C('[data-st]')}else if(await p.$('[data-jm]')){await C('[data-jm]')}}
   else{if(Math.random()<.5)await C('.br-self');else await C('.br-fire');shots++}}
  await p.waitForTimeout(300)}
 await p.waitForTimeout(800);await p.screenshot({path:'/home/user/work/test/schrot-over.png',fullPage:true});
 console.log('Schüsse',shots,'Items',items,'FX',[...fx],'Sieg:',win);
 console.log('Fehler:',errs.length?errs:'keine');await b.close()})();
