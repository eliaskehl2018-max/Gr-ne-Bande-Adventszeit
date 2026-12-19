const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:900,height:700}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('gb_mqtt','aus')});
 await p.goto('http://localhost:8765/gruene-bande-spielesammlung.html?dbg3d=1#schrot');await p.waitForSelector('#nm');await p.fill('#nm','T');await p.click('#mk');await p.waitForSelector('.code');for(let i=0;i<5;i++){await p.click('#bot');await p.waitForTimeout(200)}await p.click('#go');await p.waitForSelector('#br3 canvas');await p.waitForTimeout(1500);
 const ids=await p.evaluate(()=>Object.keys(window.__b3.chars));
 for(let k=0;k<ids.length;k++){await p.evaluate(id=>{const h=window.__b3.headPos(id);const c=window.__b3.chars[id];const d=c.g.position.clone().normalize();window.__b3.view([h.x-d.x*1.3,h.y+.05,h.z-d.z*1.3],[h.x,h.y-.35,h.z])},ids[k]);await p.waitForTimeout(400);await p.screenshot({path:'face'+k+'.png'})}
 console.log(ids.length,errs);await b.close()})();
