const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto('file:///home/user/work/gruene-bande-spielesammlung.html#uno');await p.waitForSelector('#nm',{timeout:20000});
 await p.fill('#nm','Tester');await p.click('#mk');await p.waitForSelector('.code');await p.click('#bot');await p.waitForTimeout(300);await p.click('#go');
 const C=(sel,i=0)=>p.evaluate(([s,i])=>{const e=document.querySelectorAll(s)[i];if(e){e.click();return true}return false},[sel,i]);
 let seen=null;const t0=Date.now();
 while(Date.now()-t0<240000){
  if(await p.$('.wfx')){seen=await p.textContent('.wfx-card');await p.waitForTimeout(700);await p.screenshot({path:'/home/user/work/test/winfx.png'});break}
  const t=await p.textContent('#app');
  if(t.includes('Du bist dran')){if(!(await C('#pd'))){const n=(await p.$$('#hand .card')).length;let done=false;for(let i=0;i<n&&!done;i++){await C('#hand .card',i);await p.waitForTimeout(120);if(await C('.cols button'))done=true;else if(!(await p.textContent('#app')).includes('Du bist dran'))done=true}
   if(!done){if(!(await C('#ps')))await C('#dk')}}}
  await p.waitForTimeout(250)}
 console.log('Sieg-Animation:',seen);
 // Nach Neustart darf sie beim Laden nicht erneut kommen
 console.log('Fehler:',errs.length?errs:'keine');await b.close()})();
