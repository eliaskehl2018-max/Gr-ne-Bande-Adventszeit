// Simulation: lädt das Spiel-Skript mit einer minimalen DOM-Attrappe und spielt komplette Partien durch.
// Aufruf: node sim.js <uno|skipbo|skyjo> <anzahlPartien> <anzahlBots>
const fs = require('fs'), path = require('path');
let src = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
// Test-Hook: interne Funktionen jedes Spiels nach außen reichen (nur im Test, nicht in der Datei)
src = src.replace(/\nreturn\{destroy\(unload\)\{/g, '\nroot.__t={G:()=>G,P:()=>P,me:()=>me,botGo:id=>botGo(id),err:()=>err};\nreturn{destroy(unload){');
if (process.env.FAILBOT) { const n0 = src.split('go:id=>botGo(id)').length - 1; src = src.split('go:id=>botGo(id)').join("go:id=>{throw new Error('absichtlich')}"); console.log('FAILBOT ersetzt:', n0); }
src = src.replace(/\ninitMenu\(\);\s*$/, '\n');
const [game, N = 20, nb = 3] = process.argv.slice(2);
const handlers = [];
const fakeEl = () => ({ style: {}, classList: { add() {}, remove() {}, contains: () => false }, appendChild() {}, remove() {}, querySelector: () => null, querySelectorAll: () => [], getBoundingClientRect: () => ({ left: 0, top: 0, width: 10, height: 10 }), animate: () => ({}), dataset: {} });
global.document = { addEventListener: (e, f) => handlers.push([e, f]), removeEventListener: (e, f) => { const i = handlers.findIndex(x => x[1] === f); if (i >= 0) handlers.splice(i, 1) }, querySelector: () => fakeEl(), querySelectorAll: () => [], createElement: () => fakeEl(), body: fakeEl() };
const store = { gb_name: 'Tester', gb_mqtt: 'aus' }; global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => store[k] = String(v), removeItem: k => delete store[k] };
const sstore = {}; global.sessionStorage = { getItem: k => sstore[k] ?? null, setItem: (k, v) => sstore[k] = String(v) };
global.location = { hash: '', href: 'http://x/', pathname: '/', search: '' };
global.history = { replaceState() {} }; global.addEventListener = () => {}; global.window = global;
const realST = setTimeout; global.setTimeout = (f, d) => realST(f, 0);
let errors = [];
const origWarn = console.warn; console.warn = (...a) => { if (!process.env.FAILBOT) errors.push(a.join(' ')); };
eval(src + '\n;global.__mounts={uno:mount_uno,skipbo:mount_skipbo,skyjo:mount_skyjo,schrot:mount_schrot};');
const flush = () => new Promise(r => realST(r, 0));
const click = (id, ds = {}) => { const t = { id, dataset: ds, closest: () => null, classList: { contains: () => false } }; handlers.filter(h => h[0] === 'click').forEach(h => h[1]({ target: t })) };
const TOTAL = { uno: 108, skipbo: 162, skyjo: 150, schrot: 0 };
function count(g) {
  if (game === 'schrot') { let v = 0; g.order.forEach(i => { if (g.hp[i] < 0 || g.hp[i] > g.mx) v++; if ((g.it[i] || []).length > 8) v++ }); if (!(g.pos < g.mag.length)) v++; if (g.phase === 'play' && !(g.hp[g.order[g.turn]] > 0)) v++; return v }
  if (game === 'uno') return g.deck.length + g.disc.length + g.order.reduce((a, i) => a + g.hands[i].length, 0);
  if (game === 'skipbo') { let n = g.draw.length + g.rec.length; for (let k = 0; k < 4; k++) n += g.build[k].length; g.order.forEach(i => { n += g.hand[i].length + g.stock[i].length; for (let j = 0; j < 4; j++) n += g.disc[i][j].length }); return n }
  if (game === 'skyjo') return g.draw.length + g.disc.length + (g.hold !== null ? 1 : 0) + g.order.reduce((a, i) => a + g.grid[i].filter(c => !c.r).length, 0);
}
(async () => {
  const root = { innerHTML: '', querySelector: () => null };
  const inst = __mounts[game](root); await flush(); await flush();
  store.gb_name = 'Tester';
  click('mk'); for (let i = 0; i < 10; i++) await flush();
  for (let i = 0; i < nb; i++) { click('bot'); for (let k = 0; k < 5; k++) await flush() }
  const T = root.__t; let nog = 0, games = 0, moves = 0, stalls = 0, invErr = 0, rounds = 0, statsWin = {};
  if (process.env.STOCK) { click('', { n: process.env.STOCK }); for (let k = 0; k < 5; k++) await flush() }
  if (process.env.LV) { click('', { lv: process.env.LV }); for (let k = 0; k < 5; k++) await flush() }
  if (process.env.NI) { click('', { ni: process.env.NI }); for (let k = 0; k < 5; k++) await flush() }
  click('go'); await flush();
  while (games < N) {
    const g = T.G(); if (!g) { await flush(); continue }
    if (g.phase === 'over') { games++; statsWin[g.winner && g.winner.startsWith('bot') ? 'bot' : 'mensch'] = (statsWin[g.winner && g.winner.startsWith('bot') ? 'bot' : 'mensch'] || 0) + 1; click(game === 'skyjo' || game === 'schrot' ? 'ng' : 'go'); await flush(); continue }
    if (g.phase === 'roundover') { rounds++; click('nr'); await flush(); continue }
    const c = count(g); if (c !== TOTAL[game]) { invErr++; if (invErr < 3) console.log('Kartenzahl falsch:', c, 'phase', g.phase) }
    const seq0 = (g.gid || '') + g.round + ':' + g.seq;
    if (g.order[g.turn] === T.me()) { if (game === 'uno' && g.hands[T.me()].length === 2 && !g.pend) click('uno'); try { T.botGo(T.me()) } catch (e) { console.log('Fehler Menschenzug', e); process.exit(1) } }
    let k = 0; while (k < 200) { await flush(); const h = T.G(); if (((h.gid || '') + h.round + ':' + h.seq) !== seq0 || h.phase === 'over') break; k++ }
    if (k >= 200) { stalls++; console.log('HÄNGER bei', JSON.stringify({ phase: g.phase, turn: g.order[g.turn], seq: g.seq }).slice(0, 300)); if (stalls > 3) break }
    moves++; if (moves > 400000) { console.log('zu viele Züge'); break }
  }
  if (game === 'schrot') { const g = T.G(); console.log('mx', g.mx, 'ni', g.ni, 'items', JSON.stringify(g.it).slice(0, 120)) }
  console.log(JSON.stringify({ game, games, rounds, moves, stalls, invErr, errors: errors.length, err: T.err(), siege: statsWin }));
  if (errors.length) console.log(errors.slice(0, 5));
  inst.destroy(); process.exit(stalls || invErr || errors.length ? 1 : 0);
})();
