const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:760,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{try{localStorage.setItem('gb_mqtt','aus')}catch(e){}});
 await p.goto('file:///home/user/work/gruene-bande-spielesammlung.html#uno');
 await p.waitForSelector('#nm');await p.fill('#nm','Papa');await p.click('#mk');await p.waitForSelector('.code');
 for(let i=0;i<3;i++){await p.click('#bot');await p.waitForTimeout(150)}await p.click('#go');
 const got={};
 for(let t=0;t<400&&Object.keys(got).length<4;t++){await p.waitForTimeout(100);
  // eigener Zug: einfach Karte legen oder ziehen
  await p.evaluate(()=>{const a=document.querySelector('#app');if(!a.textContent.includes('Du bist dran'))return;const pd=document.querySelector('#pd');if(pd)return pd.click();
   const u=document.querySelector('#uno');if(document.querySelectorAll('#hand .card').length===2&&u&&!u.textContent.includes('✓'))u.click();
   const N=document.querySelectorAll('#hand .card').length;for(let i=0;i<N;i++){const c=document.querySelectorAll('#hand .card')[i];if(!c)break;c.click();const cb=document.querySelector('.cols button');if(cb){cb.click();return}if(!document.querySelector('#app').textContent.includes('Du bist dran'))return}
   const ps=document.querySelector('#ps');if(ps)return ps.click();const dk=document.querySelector('#dk');dk&&dk.click()});
  if(t%20===0)console.log(await p.evaluate(()=>[...document.querySelectorAll('#app b')].map(x=>x.textContent).filter(x=>x.includes('dran')).join()+' | '+document.querySelector('#app p small')?.textContent+' | evb:'+document.querySelectorAll('.evb').length+' arr:'+document.querySelectorAll('.arr').length));
  const st=await p.evaluate(()=>({d:!!document.querySelector('.evb.d'),s:!!document.querySelector('.evb.s'),r:!!document.querySelector('.revt'),p:!!document.querySelector('.evb.p')}));
  for(const k of ['d','s','r']) if(st[k]&&!got[k]){got[k]=1;await p.screenshot({path:'anim-'+k+'.png',clip:{x:0,y:0,width:760,height:520}})}
 }
 console.log('gesehen:',got,'Fehler:',errs.length?errs:'keine');await b.close()})();
