const fs=require('fs');let src=fs.readFileSync(__dirname+'/app.js','utf8');src=src.slice(0,src.indexOf('function mount_uno'));
global.sessionStorage={_:{},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=v}};eval(src+';global.GB=GB');
const a=require('assert');
a.strictEqual(GB.stale({order:[1],gid:'A',round:1,seq:50},{order:[1],gid:'B',round:1,seq:1}),false,'neue Partie wird übernommen');
a.strictEqual(GB.stale({order:[1],gid:'A',round:1,seq:50},{order:[1],gid:'A',round:1,seq:49}),true,'alter Stand wird verworfen');
a.strictEqual(GB.claim({order:['u1','bot1'],names:{u1:'Mattis',bot1:'Mattis'}},'u9',' mattis '),'u1','Wiedereinstieg per Name');
a.strictEqual(GB.claim({order:['u1','u2'],names:{u1:'A',u2:'A'}},'u9','A'),null,'mehrdeutig -> kein Wiedereinstieg');
const P=[{id:'h'},{id:'a'},{id:'b'},{id:'c'},{id:'bot1',bot:true},{id:'bot2',bot:true}];
for(let i=0;i<200;i++){const s=GB.seats(P,'h',3);a.ok(s.includes('h'),'Gastgeber immer dabei');a.ok(!s.includes('bot1'),'Menschen vor Bots')}
a.deepStrictEqual(GB.drivers({order:['bot1','x','h'],host:'h',auto:{x:true}},[{id:'s'},{id:'bot1',bot:true}]),['h','s']);
const i1=GB.id(),i2=GB.id();a.strictEqual(i1,i2);a.ok(i1.startsWith('u'));
console.log('Unit-Tests OK');
