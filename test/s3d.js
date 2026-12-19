const {chromium,devices}=require('playwright');
const DEV=process.env.DEV||'iPhone 13';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
 const ctx=await b.newContext(DEV==='desk'?{viewport:{width:1280,height:800}}:{...devices[DEV]});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.type()+': '+m.text())});
 await p.addInitScript(()=>{try{localStorage.setItem('gb_mqtt','aus')}catch(e){}});
 await p.goto('http://localhost:8765/gruene-bande-spielesammlung.html#schrot');await p.waitForSelector('#nm',{timeout:30000});
 await p.fill('#nm','Tester');await p.click('#mk');await p.waitForSelector('.code');for(let i=0;i<+(process.env.NB||2);i++){await p.click('#bot');await p.waitForTimeout(250)}if(process.env.LVC){await p.click('[data-lv="'+process.env.LVC+'"]');await p.waitForTimeout(300);await p.click('[data-ni="1"]');await p.waitForTimeout(300);await p.screenshot({path:'/home/user/work/test/s3d-lobby.png'})}await p.click('#go');
 await p.waitForSelector('#br3 canvas',{timeout:20000});console.log('3D aktiv');
 const shots=(process.env.SHOTS||'1500,3500').split(',').map(Number);let t=0;for(const [k,ms] of shots.entries()){await p.waitForTimeout(ms-t);t=ms;await p.screenshot({path:`/home/user/work/test/s3d-${k}.png`})}
 const C=(sel,i=0)=>p.evaluate(([s,i])=>{const e=document.querySelectorAll(s)[i];if(e&&!e.disabled){e.click();return true}return false},[sel,i]);
 let acts=0,win=null,k2=0;const t0=Date.now();
 while(Date.now()-t0<+(process.env.T||150000)){
  if(await p.$('.wfx')){win=await p.textContent('.wfx-card');break}
  if(await p.$('.sk-turn.me')){
   if(await p.$('[data-it]')){await C('[data-it]');acts++}
   else if(await p.$('[data-st]'))await C('[data-st]');else if(await p.$('[data-jm]'))await C('[data-jm]');
   else if(await p.$('.b3-ib:not([disabled])')&&Math.random()<.6){await C('.b3-ib:not([disabled])')}
   else{if(Math.random()<.4)await C('.br-self');else await C('.br-fire');acts++;if(k2<3){await p.waitForTimeout(1250);await p.screenshot({path:`/home/user/work/test/s3d-act${k2++}.png`})}}}
  await p.waitForTimeout(400)}
 await p.waitForTimeout(1500);await p.screenshot({path:'/home/user/work/test/s3d-over.png'});
 console.log('Aktionen',acts,'Sieg',win);console.log('Fehler:',errs.length?errs.slice(0,10):'keine');await b.close()})().catch(e=>{console.log('ABBRUCH',e.message);process.exit(1)});
