const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({...devices['iPhone 13']})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('gb_mqtt','aus')});
 await p.goto('http://localhost:8765/gruene-bande-spielesammlung.html?dbg3d=1#schrot');await p.waitForSelector('#nm');await p.fill('#nm','T');await p.click('#mk');await p.waitForSelector('.code');for(let i=0;i<3;i++){await p.click('#bot');await p.waitForTimeout(200)}await p.click('#go');await p.waitForSelector('#br3 canvas');await p.waitForTimeout(9000);
 await p.screenshot({path:'L0.png'});
 await p.evaluate(()=>window.__b3.play({k:'load',l:3,b:3}));
 for(const [k,ms] of [[1,1200],[2,2600],[3,4200],[4,5600],[5,7000]].entries?[[1,1200],[2,2600],[3,4200],[4,5300],[5,6600]]:[]){}
 let t=0;for(const [k,ms] of [[1,1300],[2,2700],[3,4300],[4,5300],[5,6800]]){await p.waitForTimeout(ms-t);t=ms;await p.screenshot({path:'L'+k+'.png'})}
 console.log(errs);await b.close()})();
