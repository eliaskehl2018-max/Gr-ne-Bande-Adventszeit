const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
 for(const sz of ['sommer','herbst','winter']){const p=await (await b.newContext({...devices['iPhone 13']})).newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file:///home/user/work/gruene-bande-spielesammlung.html?jahreszeit='+sz);await p.waitForSelector('#boot',{state:'detached',timeout:15000});
  await p.click('.sc-door');await p.waitForSelector('body.m-hall');await p.waitForTimeout(900);await p.click('[data-d="0"]');await p.waitForSelector('body.m-menu');await p.waitForTimeout(1500);
  const snow=await p.$$eval('#snow i',a=>a.length),crate=await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--crate').slice(0,40));
  console.log(sz,'Schneeflocken:',snow,'Kiste:',crate,'h1:',await p.$$eval('h1',a=>a.map(x=>x.textContent).join('|')));
  await p.screenshot({path:'/home/user/work/test/season-'+sz+'.png'});
  await p.goto('file:///home/user/work/gruene-bande-spielesammlung.html?jahreszeit='+sz+'#skyjo');await p.waitForTimeout(1500);await p.screenshot({path:'/home/user/work/test/season-'+sz+'-spiel.png'});
  console.log(' Spiel-h1:',await p.$$eval('h1',a=>a.map(x=>x.textContent).join('|')));await p.context().close()}
 console.log('Fehler:',errs.length?errs:'keine');await b.close()})();
