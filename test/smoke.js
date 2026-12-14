const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
 for(const g of ['uno','skipbo','skyjo']){const p=await b.newPage({viewport:{width:900,height:1000}});p.on('pageerror',e=>errs.push(g+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(g+': '+m.text())});
  await p.goto('file:///home/user/work/gruene-bande-spielesammlung.html');
  await p.waitForSelector('#boot',{state:'detached',timeout:40000});await p.click('.sc-door');await p.waitForSelector('body.m-hall');await p.waitForTimeout(900);await p.click('[data-d="0"]');await p.waitForSelector('body.m-menu');await p.waitForTimeout(900);
  await p.click('#crate',{force:true});await p.waitForSelector('[data-g="'+g+'"]');await p.click('[data-g="'+g+'"]');
  await p.waitForSelector('#nm',{timeout:30000});await p.fill('#nm','Tester');await p.click('#mk');await p.waitForSelector('.code');
  for(let i=0;i<3;i++){await p.click('#bot');await p.waitForTimeout(150)}
  const code=await p.textContent('.code');await p.click('#go');await p.waitForTimeout(4000);
  await p.screenshot({path:'/home/user/work/test/shot-'+g+'.png'});
  const txt=await p.textContent('#app');console.log(g,'Code',code,'|',txt.slice(0,160).replace(/\s+/g,' '));
  // zurück zur Kiste & neues Spiel öffnen (destroy/leave darf nichts kaputt machen)
  await p.click('#back');await p.waitForTimeout(300);
 }
 console.log('Fehler:',errs.length?errs:'keine');await b.close()})();
