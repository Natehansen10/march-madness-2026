// Proves the redesign did not change any pool data.
// 1) Runs the ORIGINAL index.html script (from git, commit 2aad081) and the new
//    js/pool-engine.js on the same ESPN games (data/snapshot-2026.js).
// 2) Checks both against the totals captured from the live site on Dec 10, 2026.
// Usage: node tools/verify-standings.js
const fs = require('fs'), vm = require('vm'), { execSync } = require('child_process');
const root = __dirname + '/..';
const snap = fs.readFileSync(root + '/data/snapshot-2026.js', 'utf8');
const LIVE = { Nate:[1490,10,9], Lyd:[1460,10,9], Jen:[1738,14,8], Curt:[1774,14,9], Josh:[1889,16,9], Katie:[1324,8,9], Linda:[1217,7,9], AJ:[1443,11,9] };

function sandbox() {
  const el = () => ({ innerHTML:'', textContent:'', style:{}, classList:{add(){},remove(){}}, });
  const ctx = { console, Date, JSON, Promise, Set, Object, Math, parseInt, setTimeout, clearInterval, setInterval: () => 0,
    document: { getElementById: el, querySelectorAll: () => [] } };
  vm.createContext(ctx);
  vm.runInContext(snap, ctx);
  ctx.fetch = async () => ({ ok: true, json: async () => ({ events: vm.runInContext('snapshotEvents()', ctx) }) });
  return ctx;
}
function summary(ctx) {
  return vm.runInContext(`(() => { const sm = buildTeamStatusMap(state.games); return JSON.stringify({
    standings: state.standings,
    slots: Object.fromEntries(Object.keys(POOL.colors).map(p => [p, getRosterSlots(p, state.games).map(s => [s.team, s.isWildcard, isTeamOut(s.team, sm)])]))
  }); })()`, ctx);
}
(async () => {
  // Original
  const html = execSync('git show 2aad081:index.html', { cwd: root }).toString();
  const orig = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
  const a = sandbox(); vm.runInContext(orig, a);
  await new Promise(r => setTimeout(r, 200));
  // New engine
  const b = sandbox(); vm.runInContext(fs.readFileSync(root + '/js/pool-engine.js', 'utf8'), b);
  await vm.runInContext(`(async () => { state.games = await fetchAllRecentGames(); state.standings = calcStandings(state.games); })()`, b);
  const sa = summary(a), sb = summary(b);
  let ok = sa === sb;
  console.log('Original vs new engine identical:', ok);
  const st = JSON.parse(sb).standings;
  for (const [p, [pts, w, l]] of Object.entries(LIVE)) {
    const s = st[p], m = s.pts === pts && s.wins === w && s.losses === l;
    ok = ok && m;
    console.log((m ? 'OK  ' : 'FAIL') + ` ${p.padEnd(6)} ${s.pts} pts  ${s.wins}-${s.losses}   (live site: ${pts} pts ${w}-${l})`);
  }
  const total = Object.values(st).reduce((x, s) => x + s.pts, 0);
  console.log('Total points:', total, total === 12335 ? 'OK' : 'FAIL (live 12,335)');
  ok = ok && total === 12335;
  console.log(ok ? '\nALL CHECKS PASS' : '\nCHECKS FAILED'); process.exit(ok ? 0 : 1);
})();
