const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file:///home/user/work/gruene-bande-spielesammlung.html');
 await p.waitForSelector('#boot.ok');await p.waitForTimeout(200);await p.screenshot({path:'/home/user/work/test/bt-1.png'});
 await p.waitForSelector('#boot.j2');await p.waitForTimeout(500);await p.screenshot({path:'/home/user/work/test/bt-2.png'});
 await p.waitForSelector('.er-win:nth-child(18)');await p.screenshot({path:'/home/user/work/test/bt-err.png'});await p.waitForSelector('.er-msg');await p.waitForTimeout(500);await p.screenshot({path:'/home/user/work/test/bt-msg.png'});await p.waitForSelector('#boot',{state:'detached'});await p.waitForTimeout(900);await p.screenshot({path:'/home/user/work/test/bt-3.png'});
 await p.goto('file:///home/user/work/gruene-bande-spielesammlung.html#kabel');await p.waitForTimeout(1500);
 for(const t of [0,1]){await p.locator('.kb-stage').screenshot({path:'/home/user/work/test/steam'+t+'.png'});await p.waitForTimeout(700)}
 console.log('Fehler:',errs.length?errs:'keine');await b.close()})();
