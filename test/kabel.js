const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{try{localStorage.setItem('gb_mqtt','aus')}catch(e){}});
 await p.goto('file:///home/user/work/gruene-bande-spielesammlung.html');
 await p.waitForSelector('#boot',{state:'detached',timeout:40000});await p.click('.sc-door');await p.waitForSelector('body.m-hall');await p.waitForTimeout(900);
 await p.click('[data-d="1"]');await p.waitForSelector('.kb-hs');await p.waitForTimeout(600);await p.screenshot({path:'k1-start.png'});
 await p.click('.kb-hs',{force:true});await p.waitForTimeout(500);await p.screenshot({path:'k2-zoom.png'});
 await p.waitForSelector('#kbsvg');await p.waitForTimeout(300);await p.screenshot({path:'k3-game.png'});
 const res=[];
 for(let lv=0;lv<5;lv++){await p.waitForSelector('#kbsvg');const n=await p.$$eval('.kb-plug',e=>e.length);let miss=0;if(lv===2||lv===4)await p.screenshot({path:'k-lv'+(lv+1)+'.png'});
  for(let q=0;q<n;q++){for(let ph=0;ph<n;ph++){
    const free=await p.$eval('#kh'+ph,e=>!e.classList.contains('chg'));if(!free)continue;
    await p.click('#kp'+q,{force:true});await p.click('#kh'+ph,{force:true});await p.waitForTimeout(80);
    if(await p.$eval('#kh'+ph,e=>e.classList.contains('chg')))break;miss++}}
  if(lv===0)await p.screenshot({path:'k4-solved.png'});
  await p.waitForSelector('.ov .dlg',{timeout:4000});res.push({lv:lv+1,n,miss,text:(await p.textContent('.ov .dlg')).slice(0,80)});
  if(lv===2)await p.screenshot({path:'k6-lv3.png'});if(lv===4)await p.screenshot({path:'k7-lv5.png'});if(lv<4)await p.click('[data-k="next"]');else await p.screenshot({path:'k5-win.png'})}
 console.log(JSON.stringify(res,null,1));console.log('Fehler:',errs.length?errs:'keine');await b.close()})();
