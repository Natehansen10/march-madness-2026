// ═══════════════════════════════════════════════════════════════════════
// FAMILY POOL '26 · UI
// Everything here is presentation. Scores, owners, wildcards and standings
// all come from js/pool-engine.js (unchanged scoring logic).
// ═══════════════════════════════════════════════════════════════════════
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PEOPLE = Object.keys(POOL.colors);
const fmt = n => Number(n || 0).toLocaleString();

const I = {
  crown: '<svg viewBox="0 0 24 24"><path d="M3.5 8l4.2 3.6L12 5l4.3 6.6L20.5 8l-1.8 10H5.3z"/></svg>',
  medal: '<svg viewBox="0 0 24 24"><circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 9.8L6 3h4l2 4.5M15.5 9.8L18 3h-4"/></svg>',
  chev: '<svg class="row-chev" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>'
};

// ── Color helpers ──────────────────────────────────────────────────────
function hexToRgb(h) { const v = parseInt(h.replace('#', ''), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hsl(h, s, l) { return `hsl(${h.toFixed(0)} ${(s * 100).toFixed(0)}% ${(l * 100).toFixed(0)}%)`; }
// Person colors, muted so they read as labels, not alarms
const PC = {};
PEOPLE.forEach(p => { const [h, s] = rgbToHsl(hexToRgb(POOL.colors[p])); PC[p] = hsl(h, Math.min(s, .55) * .85, .66); });

// UI-safe accent from a team's paint: bright enough to read on the dark arena
function accentFrom(hex) {
  const [h, s, l] = rgbToHsl(hexToRgb(hex));
  if (s < .12) return { ui: hsl(h, s, Math.max(l, .72)), h, s, l: Math.max(l, .72) };
  const L = Math.min(Math.max(l, .6), .7), S = Math.min(Math.max(s, .45), .78);
  return { ui: hsl(h, S, L), h, s: S, l: L };
}

// ── Teams, logos ───────────────────────────────────────────────────────
const TEAMS = Court.TEAMS;
const BY_KEY = Object.fromEntries(TEAMS.map(t => [t.key, t]));
const POOL_TO_COURT = {
  'Ohio St.': 'Ohio State', 'Utah St.': 'Utah State', 'Michigan St.': 'Michigan State', 'Iowa St.': 'Iowa State',
  'Kennesaw St.': 'Kennesaw State', 'Wright St.': 'Wright State', 'Tennessee St.': 'Tennessee State',
  'North Dakota St.': 'North Dakota State', 'Cal Baptist': 'California Baptist', 'Queens (N.C.)': 'Queens',
  'Queens University': 'Queens', 'Long Island': 'LIU', 'Hawaii': "Hawai'i", 'Miami (Ohio)': 'Miami (OH)'
};
const COURT_TO_POOL = Object.fromEntries(Object.entries(POOL_TO_COURT).map(([a, b]) => [b, a]));
const courtKey = name => POOL_TO_COURT[name] || name;
const teamOf = name => BY_KEY[courtKey(name)];
const fileOf = key => key.replace(/&/g, 'and').replace(/[.'()]/g, '').trim().replace(/\s+/g, '_') + '.png';
const logo = name => teamOf(name) ? fileOf(teamOf(name).key) : '';
const short = name => ({ 'North Dakota St.': 'N. Dakota St.', 'Prairie View A&M': 'Prairie View', 'Queens (N.C.)': 'Queens', 'Queens University': 'Queens', 'Long Island': 'LIU', 'Kennesaw St.': 'Kennesaw St.', 'Miami (Ohio)': 'Miami (OH)', 'Tennessee St.': 'Tennessee St.' }[name] || name);
const img = (name, cls = '') => logo(name) ? `<img ${cls ? `class="${cls}"` : ''} src="${esc(logo(name))}" alt="" loading="lazy">` : '';

// ═══════════════════════════════════════════════════════════════════════
// ROLLING NUMBERS
// ═══════════════════════════════════════════════════════════════════════
const rollCss = document.createElement('style');
rollCss.textContent = `.roll{display:inline-flex;height:1em;line-height:1;overflow:hidden;vertical-align:bottom}
.roll .d{display:inline-block;height:1em;overflow:hidden}.roll .s{display:flex;flex-direction:column;transition:transform 1.3s var(--out)}
.roll .s span{height:1em;display:block}`;
document.head.appendChild(rollCss);
function rollHTML(value, from) {
  const to = fmt(value), fr = fmt(from ?? 0).padStart(to.length, ' ');
  return `<span class="roll" aria-label="${to}">` + [...to].map((ch, i) => {
    if (!/\d/.test(ch)) return `<span class="d">${ch}</span>`;
    const f = /\d/.test(fr[i]) ? +fr[i] : 0;
    return `<span class="d"><span class="s" data-to="${ch}" style="transform:translateY(-${f}em)">${'0123456789'.split('').map(n => `<span>${n}</span>`).join('')}</span></span>`;
  }).join('') + '</span>';
}
function spinRolls(root, baseDelay = 0) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $$('.roll .s', root).forEach((s, i) => {
      s.style.transitionDelay = (baseDelay + (i % 6) * 0.05) + 's';
      s.style.transform = `translateY(-${s.dataset.to}em)`;
    });
  }));
}

// ═══════════════════════════════════════════════════════════════════════
// DERIVED (display only)
// ═══════════════════════════════════════════════════════════════════════
function ownersNow() { return buildResolvedOwners(state.games); }
function sortedStandings() { return Object.entries(state.standings).sort((a, b) => b[1].pts - a[1].pts); }
function isComplete() { return state.games.some(g => g.state === 'post' && /national championship/i.test(g.round)); }
function titleGame() { return state.games.find(g => /national championship/i.test(g.round)); }
function wildcardHolders(team) { return PEOPLE.filter(p => POOL.wildcards[p] === team); }
function shortRound(r) {
  if (r.includes('First Four')) return 'First Four';
  if (r.includes('1st Round') || r.includes('1st round') || r.includes('First Round')) return 'Round 1';
  if (r.includes('2nd Round') || r.includes('Second Round')) return 'Round 2';
  if (r.includes('Sweet')) return 'Sweet 16';
  if (r.includes('Elite')) return 'Elite 8';
  if (r.includes('Final Four')) return 'Final Four';
  if (r.includes('National') || r.includes('Championship')) return 'Championship';
  return r;
}

// ═══════════════════════════════════════════════════════════════════════
// HERO
// ═══════════════════════════════════════════════════════════════════════
let heroDone = false;
function renderHero() {
  const sorted = sortedStandings();
  if (!sorted.length || sorted.every(([, s]) => s.pts === 0)) {
    $('#heroTitle').innerHTML = words(['Tip-off', 'is', 'coming'], 0);
    $('#heroSub').textContent = 'Scores land here the moment games start.';
    $('#podium').innerHTML = ''; $('#facts').innerHTML = '';
    return;
  }
  const done = isComplete();
  const [leader, ls] = sorted[0];
  const live = state.games.filter(g => g.state === 'in').length;
  $('#heroEyebrow').textContent = done ? '2026 Tournament · Final' : live ? `${live} game${live > 1 ? 's' : ''} live` : '2026 Tournament';
  if (!heroDone) $('#heroTitle').innerHTML = words([leader, '\n', done ? 'wins' : 'leads', 'the', 'pool'], 0);
  else $('#heroTitle').innerHTML = `<span class="accent">${esc(leader)}</span><br>${done ? 'wins' : 'leads'} the pool`;
  $('#heroSub').innerHTML = `<b>${fmt(ls.pts)} pts</b> · ${ls.wins}–${ls.losses} record · Wildcard ${esc(POOL.wildcards[leader])}`;

  const order = [1, 0, 2].filter(i => sorted[i]);
  const prev = state.prevStandings || {};
  $('#podium').innerHTML = order.map((i, k) => {
    const [p, s] = sorted[i];
    return `<button class="pod p${i + 1}" style="--pc:${PC[p]};animation-delay:${(heroDone ? 0 : .35) + k * .09}s" data-person="${esc(p)}">
      <div class="pod-rank">${i === 0 ? I.crown : I.medal}${i === 0 ? (done ? 'Champion' : 'Leader') : i === 1 ? '2nd' : '3rd'}</div>
      <div class="pod-name"><span class="avatar">${esc(p[0])}</span>${esc(p)}</div>
      <div class="pod-pts">${rollHTML(s.pts, heroDone ? prev[p]?.pts : 0)}<small>PTS</small></div>
    </button>`;
  }).join('');
  spinRolls($('#podium'), heroDone ? 0 : .5);
  $$('#podium .pod').forEach(b => b.onclick = () => {
    if (b.classList.contains('p1') && done) burst();
    goto('standings'); openRow(b.dataset.person, true);
  });

  const tg = titleGame(); const facts = [];
  if (tg && tg.state === 'post') {
    const w = tg.away.winner ? tg.away : tg.home, own = ownersNow()[w.name];
    facts.push(`<span class="fact">${img(w.name)}<span><b>${esc(w.name)}</b> won it all${own ? ` · ${esc(own)}'s team` : ''}</span></span>`);
  }
  const total = Object.values(state.standings).reduce((a, s) => a + s.pts, 0);
  const played = state.games.filter(g => g.state === 'post' && (g.away.owner || g.home.owner)).length;
  facts.push(`<span class="fact"><span><b>${fmt(total)}</b> pool points · <b>${played}</b> games</span></span>`);
  $('#facts').innerHTML = facts.join('');
  heroDone = true;
}
function words(list, accentIdx) {
  return list.map((w, i) => w === '\n' ? '<br>' : `<span class="w"><span class="${i === accentIdx ? 'accent' : ''}" style="animation-delay:${.15 + i * .08}s">${esc(w)}</span></span>`).join(' ');
}

// ═══════════════════════════════════════════════════════════════════════
// STANDINGS
// ═══════════════════════════════════════════════════════════════════════
const openRows = new Set();
let boardDrawn = false;
function renderLeaderboard() {
  const sorted = sortedStandings();
  const el = $('#leaderboardContainer');
  if (sorted.every(([, s]) => s.pts === 0)) {
    el.innerHTML = `<div class="empty">No scores yet. Check back when games tip off on March 17.</div>`;
    return;
  }
  const statusMap = buildTeamStatusMap(state.games);
  const top = sorted[0][1].pts || 1;
  const done = isComplete();
  document.body.classList.toggle('final', done);
  const tg = titleGame(), champTeam = tg && tg.state === 'post' ? (tg.away.winner ? tg.away.name : tg.home.name) : null;
  el.innerHTML = sorted.map(([person, s], i) => {
    const rank = i + 1;
    const wc = POOL.wildcards[person];
    const slots = getRosterSlots(person, state.games);
    const alive = slots.filter(sl => !sl.isPending && !isTeamOut(sl.team, statusMap)).length;
    const prevPts = state.prevStandings[person]?.pts || 0;
    const delta = boardDrawn && s.pts - prevPts > 0 ? `<span class="delta">+${s.pts - prevPts}</span>` : '';
    const pips = slots.map(sl => {
      const out = !sl.isPending && isTeamOut(sl.team, statusMap);
      const nm = sl.isPending ? sl.team.split(' vs ')[0] : sl.team;
      return `<span class="pip ${out ? 'out' : ''} ${sl.isWildcard ? 'wc' : ''} ${nm === champTeam ? 'won' : ''}" title="${esc(sl.team)}${sl.isWildcard ? ' (wildcard)' : ''}${out ? ' · out' : ''}">${img(nm)}</span>`;
    }).join('');
    return `<div class="row ${rank === 1 ? 'r1' : ''} ${openRows.has(person) ? 'open' : ''}" style="--pc:${PC[person]};animation-delay:${boardDrawn ? 0 : .08 + i * .06}s" data-person="${esc(person)}">
      <button class="row-main" aria-expanded="${openRows.has(person)}">
        <div class="rank">${rank}</div>
        <div class="who"><span class="avatar">${esc(person[0])}</span>
          <div><div class="who-name">${esc(person)} ${rank === 1 ? I.crown : ''} ${delta}</div>
          <div class="who-sub">${img(wc)}Wildcard · ${esc(wc)}</div></div></div>
        <div class="pips-wrap"><div class="pips">${pips}</div><span class="alive-n">${done ? '' : `${alive}/9 alive`}</span></div>
        <div class="rec"><div class="num">${s.wins}–${s.losses}</div><div class="lbl">W–L</div></div>
        <div class="pts"><div class="num">${rollHTML(s.pts, boardDrawn ? prevPts : 0)}</div><div class="lbl">Points</div></div>
        ${I.chev}
      </button>
      <div class="drawer"><div>${slotCards(person, s, statusMap)}</div></div>
      <div class="bar"><i style="--w:${(s.pts / top * 100).toFixed(1)}%"></i></div>
    </div>`;
  }).join('');
  spinRolls(el, boardDrawn ? 0 : .3);
  $$('.row-main', el).forEach(b => b.onclick = () => openRow(b.closest('.row').dataset.person));
  $('#standingsMeta').textContent = done ? 'Final standings' : `${state.games.filter(g => g.state === 'post').length} games final`;
  boardDrawn = true;
}
function openRow(person, force) {
  const row = $(`.row[data-person="${CSS.escape(person)}"]`);
  if (!row) return;
  const open = force ? true : !row.classList.contains('open');
  row.classList.toggle('open', open);
  $('.row-main', row).setAttribute('aria-expanded', open);
  open ? openRows.add(person) : openRows.delete(person);
  if (force) setTimeout(() => row.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }), 60);
}
function slotCards(person, s, statusMap) {
  const slots = getRosterSlots(person, state.games);
  return `<div class="slots">` + slots.map(sl => {
    const { team, isWildcard, isPending } = sl;
    const emptyRounds = { r1: 0, r2: 0, s16: 0, e8: 0, ff: 0, ch: 0 };
    const td = s.teams[team] || { drafted: 0, wildcard: 0, rounds: emptyRounds };
    const rounds = td.rounds || emptyRounds;
    const pts = isWildcard ? td.wildcard : td.drafted;
    const out = !isPending && isTeamOut(team, statusMap);
    const nm = isPending ? team.split(' vs ')[0] : team;
    return `<div class="slot ${out ? 'out' : ''}">
      <div class="logo">${img(nm)}</div>
      <div><div class="slot-name">${esc(short(team))}${isWildcard ? '<span class="tag wc">WC</span>' : ''}${out ? '<span class="tag out">OUT</span>' : ''}</div>
      <div class="slot-sub">${isPending ? 'First Four pending' : `${getTeamSeed(team)} seed · ${getTeamRegion(team)}`}</div></div>
      <div class="slot-pts">${isPending ? '–' : pts > 0 ? fmt(pts) : '–'}<small>PTS</small></div>
      <div class="ticks">${ROUND_KEYS.map(rk => `<i class="${rounds[rk] > 0 ? 'on' : ''}" title="${ROUND_FULL[rk]}: ${rounds[rk] || 0}"></i>`).join('')}</div>
    </div>`;
  }).join('') + `</div>`;
}

// ═══════════════════════════════════════════════════════════════════════
// ROSTERS (same numbers as the original My Teams tables)
// ═══════════════════════════════════════════════════════════════════════
function renderTeams() {
  const el = $('#teamsContainer');
  const statusMap = buildTeamStatusMap(state.games);
  el.innerHTML = sortedStandings().map(([person, s]) => {
    const wc = POOL.wildcards[person];
    const allSlots = getRosterSlots(person, state.games);
    const rows = allSlots.map(slot => {
      const { team, isWildcard, isPending } = slot;
      const emptyRounds = { r1: 0, r2: 0, s16: 0, e8: 0, ff: 0, ch: 0 };
      const teamData = s.teams[team] || { drafted: 0, wildcard: 0, rounds: emptyRounds };
      const rounds = teamData.rounds || emptyRounds;
      const slotPts = isWildcard ? teamData.wildcard : teamData.drafted;
      const isElim = !isPending && isTeamOut(team, statusMap);
      const rc = rk => isPending ? '<td class="rc z">–</td>' : `<td class="rc ${rounds[rk] > 0 ? '' : 'z'}">${rounds[rk] > 0 ? rounds[rk] : '–'}</td>`;
      const nm = isPending ? team.split(' vs ')[0] : team;
      return `<tr class="${isElim ? 'is-out' : ''} ${isWildcard ? 'is-wc' : ''}">
        <td><div class="team-cell">${img(nm)}<span>${esc(team)}</span>${isWildcard ? '<span class="tag wc">WC</span>' : ''}${isElim ? '<span class="tag out">OUT</span>' : ''}</div></td>
        <td>${isPending ? '–' : getTeamSeed(team)}</td><td>${isPending ? '–' : getTeamRegion(team)}</td>
        ${ROUND_KEYS.map(rc).join('')}
        <td class="tc">${isPending ? '<span style="font:500 12px var(--body);color:var(--dim)">Pending</span>' : slotPts > 0 ? fmt(slotPts) : '–'}</td>
      </tr>`;
    }).join('');
    const remaining = allSlots.filter(sl => !sl.isPending && !isTeamOut(sl.team, statusMap)).length;
    const rcol = remaining === 0 ? 'var(--loss)' : remaining <= 2 ? 'var(--gold)' : 'var(--win)';
    return `<div class="roster" style="--pc:${PC[person]}">
      <div class="roster-head"><span class="avatar">${esc(person[0])}</span><h3>${esc(person)}</h3>
        <span class="meta">9 slots · WC ${esc(wc)}</span><span class="alive" style="color:${rcol}">${remaining} / 9 alive</span>
        <span class="tot">${fmt(s.pts)}<small>PTS</small></span></div>
      <div class="tbl-scroll"><table class="t"><thead><tr>
        <th>Team</th><th>Seed</th><th>Region</th>${ROUND_KEYS.map(rk => `<th class="rc" title="${ROUND_FULL[rk]}">${ROUND_LABELS[rk]}</th>`).join('')}<th class="tc">Total</th>
      </tr></thead><tbody>${rows}</tbody></table></div>
    </div>`;
  }).join('');
}

// ═══════════════════════════════════════════════════════════════════════
// GAMES
// ═══════════════════════════════════════════════════════════════════════
function renderGames() {
  const own = ownersNow();
  const poolGames = state.games.filter(g => g.away.owner || g.home.owner || own[g.away.name] || own[g.home.name]);
  const rounds = ['All', ...new Set(['First Four', 'Round 1', 'Round 2', 'Sweet 16', 'Elite 8', 'Final Four', 'Championship'].filter(r => poolGames.some(g => shortRound(g.round) === r)))];
  if (!rounds.includes(state.activeRound)) state.activeRound = 'All';
  $('#roundFilters').innerHTML = rounds.map(r => `<button class="${r === state.activeRound ? 'on' : ''}" data-r="${esc(r)}">${esc(r)}</button>`).join('');
  $$('#roundFilters button').forEach(b => b.onclick = () => { state.activeRound = b.dataset.r; renderGames(); });

  const list = (state.activeRound === 'All' ? poolGames : poolGames.filter(g => shortRound(g.round) === state.activeRound))
    .sort((a, b) => ({ in: 0, post: 1, pre: 2 }[a.state] ?? 3) - ({ in: 0, post: 1, pre: 2 }[b.state] ?? 3) || new Date(b.date) - new Date(a.date));
  const el = $('#gamesContainer');
  if (!list.length) { el.innerHTML = '<div class="empty">No games for this round yet.</div>'; return; }

  const groups = [];
  list.forEach(g => {
    const key = g.state === 'in' ? 'Live now' : new Date(g.date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
    let grp = groups.find(x => x.key === key); if (!grp) groups.push(grp = { key, games: [] }); grp.games.push(g);
  });
  el.innerHTML = groups.map(grp => `<div class="day"><h4>${esc(grp.key)}</h4><span>${[...new Set(grp.games.map(g => shortRound(g.round)))].join(' · ')}</span></div>
    <div class="games">${grp.games.map(gameCard).join('')}</div>`).join('');

  function gameCard(g) {
    const isPost = g.state === 'post', isLive = g.state === 'in';
    const clock = isLive && g.clock ? ` · ${g.period > 2 ? 'OT' : `H${g.period}`} ${g.clock}` : '';
    const side = t => {
      const o = own[t.name] || t.owner;
      const cls = isPost ? (t.winner ? 'win' : 'lose') : '';
      const sc = t.score !== null ? t.score : (isLive ? '0' : '–');
      return `<div class="side ${cls}"><span class="seed">${t.seed || ''}</span><span class="lg">${img(t.name)}</span>
        <span class="nm">${esc(t.name)}</span>${o ? `<span class="chip" style="--pc:${PC[o]}"><i></i>${esc(o)}</span>` : '<span></span>'}<span class="sc">${sc}</span></div>`;
    };
    return `<div class="game"><div class="game-top"><span>${esc(shortRound(g.round))}${g.isFirstFour ? ' <span class="tag ff">No points</span>' : ''}</span>
      <span class="game-state ${isLive ? 'live' : ''}">${esc(g.status)}${clock}</span></div>${side(g.away)}${side(g.home)}</div>`;
  }
}

// ═══════════════════════════════════════════════════════════════════════
// BRACKET (built from the game results)
// ═══════════════════════════════════════════════════════════════════════
const ORDER = [1, 16, 8, 9, 5, 12, 4, 13, 6, 11, 3, 14, 7, 10, 2, 15];
const REGIONS = ['East', 'West', 'South', 'Midwest'];
let bracketRegion = 'East', focusPerson = null;
function bRound(r) {
  if (/first four/i.test(r)) return -1;
  if (/national championship/i.test(r)) return 5;
  if (/final four/i.test(r)) return 4;
  if (/elite/i.test(r)) return 3;
  if (/sweet/i.test(r)) return 2;
  if (/2nd round|second round/i.test(r)) return 1;
  if (/1st round|first round/i.test(r)) return 0;
  return null;
}
function buildBracket() {
  const games = state.games.filter(g => g.state !== undefined);
  const pos = {};               // pool team -> { region, p }
  Object.entries(TEAM_META).forEach(([t, m]) => { pos[t] = { region: m.region, p: ORDER.indexOf(m.seed) }; });
  const R = {}; REGIONS.forEach(r => R[r] = [[], [], [], []]);
  const ff = [], champ = [];
  // First pass: R1 games fix positions (covers First Four winners)
  games.forEach(g => {
    if (bRound(g.round) !== 0) return;
    const reg = (g.round.match(/(East|West|South|Midwest) Region/) || [])[1]; if (!reg) return;
    [g.away, g.home].forEach(t => { if (t.seed) pos[canonicalTeamName(t.name)] = { region: reg, p: ORDER.indexOf(+t.seed) }; });
  });
  games.forEach(g => {
    const r = bRound(g.round); if (r === null || r < 0) return;
    const a = pos[canonicalTeamName(g.away.name)] || pos[canonicalTeamName(g.home.name)];
    if (r === 5) { champ[0] = g; return; }
    if (r === 4) { ff.push(g); return; }
    if (!a) return;
    R[a.region][r][Math.floor(a.p / 2 ** (r + 1))] = g;
  });
  return { R, ff, champ: champ[0], pos };
}
function renderBracket() {
  const { R, ff, champ, pos } = buildBracket();
  const own = ownersNow();
  const wcOf = {}; PEOPLE.forEach(p => (wcOf[POOL.wildcards[p]] = wcOf[POOL.wildcards[p]] || []).push(p));
  const regionOf = t => pos[canonicalTeamName(t)]?.region;
  const metaSeed = name => TEAM_META[canonicalTeamName(name)]?.seed;
  const rowHTML = (t, g, seedHint) => {
    if (!t) return `<div class="t-row tbd"><span class="sd"></span><span></span><span class="tn">TBD</span><span class="ts"></span></div>`;
    const name = typeof t === 'string' ? t : t.name;
    const o = own[name];
    const holders = [o, ...(wcOf[name] || [])].filter(Boolean);
    const cls = g && g.state === 'post' ? (t.winner ? 'w' : 'l') : '';
    const seed = (typeof t === 'object' && t.seed) || seedHint || metaSeed(name) || '';
    return `<div class="t-row ${cls}" data-holders="${esc(holders.join(','))}" style="--pc:${o ? PC[o] : 'transparent'}" title="${esc(name)}${o ? ' · ' + esc(o) : ''}${(wcOf[name] || []).length ? ' · WC ' + esc(wcOf[name].join(', ')) : ''}">
      <span class="sd">${seed}</span>${img(name) || '<span></span>'}<span class="tn">${esc(short(name))}</span><span class="ts">${typeof t === 'object' && t.score !== null && t.score !== undefined ? t.score : ''}</span></div>`;
  };
  const winnerOf = g => g && g.state === 'post' ? (g.away.winner ? g.away : g.home) : null;
  const match = (g, fallback) => {
    if (g) return `<div class="m">${rowHTML(g.away, g)}${rowHTML(g.home, g)}</div>`;
    return `<div class="m">${rowHTML(fallback?.[0])}${rowHTML(fallback?.[1])}</div>`;
  };
  const region = (name, right) => {
    const cols = [0, 1, 2, 3].map(r => {
      const n = 8 / 2 ** r;
      return `<div class="col">${Array.from({ length: n }, (_, i) => {
        const g = R[name][r][i];
        let fb = null;
        if (!g && r === 0) { // pre-tournament: seed pairs from the draft sheet
          const seeds = [ORDER[i * 2], ORDER[i * 2 + 1]];
          fb = seeds.map(sd => Object.keys(TEAM_META).find(t => TEAM_META[t].region === name && TEAM_META[t].seed === sd));
        } else if (!g) {
          fb = [winnerOf(R[name][r - 1][i * 2]), winnerOf(R[name][r - 1][i * 2 + 1])];
        }
        return match(g, fb);
      }).join('')}</div>`;
    }).join('');
    return `<div class="region ${right ? 'right' : ''} ${name === bracketRegion ? 'show' : ''}" data-region="${name}"><div class="region-name">${name}</div><div class="rounds">${cols}</div></div>`;
  };
  // Final Four: semifinal holding the East champion is drawn on the left
  const semis = [...ff].sort((a, b) => (['East', 'South'].includes(regionOf(a.away.name)) ? 0 : 1) - (['East', 'South'].includes(regionOf(b.away.name)) ? 0 : 1));
  const regionWinner = reg => winnerOf(R[reg][3][0]);
  const semiFb = [[regionWinner('East'), regionWinner('South')], [regionWinner('West'), regionWinner('Midwest')]];
  const cw = winnerOf(champ);
  const cOwner = cw ? own[cw.name] : null;
  const center = `<div class="center ${bracketRegion === 'Final Four' ? 'show' : ''}">
    <div><h5>Final Four</h5>${match(semis[0], semiFb[0])}</div>
    <div><h5>Championship</h5>${match(champ, [winnerOf(semis[0]), winnerOf(semis[1])])}</div>
    ${cw ? `<div class="champ"><div class="lbl">National champion</div>${img(cw.name)}<div class="cn">${esc(cw.name)}</div>
      <div class="co">${cOwner ? `<span class="avatar" style="--pc:${PC[cOwner]};width:20px;height:20px;font-size:11px">${esc(cOwner[0])}</span>${esc(cOwner)}'s team` : ''}</div></div>` : ''}
    <div><h5>Final Four</h5>${match(semis[1], semiFb[1])}</div>
  </div>`;
  $('#bracket').innerHTML = region('East') + center + region('West', true) + region('South') + region('Midwest', true);
  // grid placement: East TL, West TR, South BL, Midwest BR
  const place = { East: '1 / 1', West: '1 / 3', South: '2 / 1', Midwest: '2 / 3' };
  $$('#bracket .region').forEach(el => { const [row, col] = place[el.dataset.region].split(' / '); el.style.gridRow = row; el.style.gridColumn = col; });
  if (matchMedia('(max-width: 1100px)').matches) $$('#bracket .region').forEach(el => { el.style.gridRow = ''; el.style.gridColumn = ''; });

  $('#regionSeg').innerHTML = [...REGIONS, 'Final Four'].map(r => `<button class="${r === bracketRegion ? 'on' : ''}" data-r="${r}">${r}</button>`).join('');
  $$('#regionSeg button').forEach(b => b.onclick = () => { bracketRegion = b.dataset.r; renderBracket(); });

  $('#bracketLegend').innerHTML = PEOPLE.map(p => `<button style="--pc:${PC[p]}" class="${focusPerson === p ? 'on' : ''}" data-p="${esc(p)}"><span class="avatar">${esc(p[0])}</span>${esc(p)}</button>`).join('');
  $$('#bracketLegend button').forEach(b => {
    b.onmouseenter = () => focus(b.dataset.p);
    b.onmouseleave = () => focus(focusPerson);
    b.onclick = () => { focusPerson = focusPerson === b.dataset.p ? null : b.dataset.p; $$('#bracketLegend button').forEach(x => x.classList.toggle('on', x.dataset.p === focusPerson)); focus(focusPerson); };
  });
  focus(focusPerson);
}
function focus(p) {
  const br = $('#bracket');
  br.classList.toggle('focus', !!p);
  $$('.t-row', br).forEach(r => {
    const hit = !!p && (r.dataset.holders || '').split(',').includes(p);
    r.classList.toggle('hit', hit);
    if (hit) r.style.setProperty('--pc', PC[p]);
  });
  if (!p) $$('.t-row', br).forEach(r => { const o = (r.dataset.holders || '').split(',')[0]; r.style.setProperty('--pc', o && PC[o] ? PC[o] : 'transparent'); });
}

// ═══════════════════════════════════════════════════════════════════════
// COURT (Nate's Marriott Center floor, any team)
// ═══════════════════════════════════════════════════════════════════════
const confOK = {};
function checkImg(src) {
  if (src in confOK) return Promise.resolve(confOK[src]);
  return new Promise(res => { const im = new Image(); im.onload = () => res(confOK[src] = true); im.onerror = () => res(confOK[src] = false); im.src = src; setTimeout(() => res(false), 2500); });
}
async function courtMarkup(team) {
  const st = Court.defaults(team);
  const local = fileOf(team.key);
  let conf = null;
  if (st.laneMark === 'clogo' && team.confLogo) { conf = (await checkImg(team.confLogo)) ? team.confLogo : null; if (!conf) st.laneMark = 'conf'; }
  return { st, svg: Court.courtSVG(st, team, { center: local, lane: local, conf }) };
}
let courtKeyNow = localStorage.getItem('fp.court') || 'BYU';
if (!BY_KEY[courtKeyNow]) courtKeyNow = 'BYU';
let courtBusy = 0;
function applyAccent(team) {
  const st = Court.defaults(team);
  const a = accentFrom(st.paint);
  const r = document.documentElement.style;
  r.setProperty('--team', a.ui);
  r.setProperty('--team-raw', st.paint);
  r.setProperty('--team-soft', `hsl(${a.h.toFixed(0)} ${(a.s * 100).toFixed(0)}% ${(a.l * 100).toFixed(0)}% / .13)`);
  document.querySelector('meta[name=theme-color]').setAttribute('content', '#0E1013');
}
async function paintCourt(key, { draw = true, originX = 50 } = {}) {
  const team = BY_KEY[key]; if (!team) return;
  const tok = ++courtBusy;
  courtKeyNow = key; localStorage.setItem('fp.court', key);
  applyAccent(team);
  $('#teamPickName').textContent = team.full;
  $('#teamPickLogo').src = fileOf(team.key);
  const { svg } = await courtMarkup(team);
  if (tok !== courtBusy) return;
  const slot = $('#heroCourt');
  const old = $$('svg', slot);
  const tmp = document.createElement('div'); tmp.innerHTML = svg;
  const el = tmp.firstElementChild;
  slot.appendChild(el);
  try { Court.fitText(el); } catch (e) { /* fonts not ready yet */ }
  if (!reduced && old.length) {
    el.style.setProperty('--cx', originX + '%');
    el.classList.add('entering');
    old.forEach(o => o.classList.add('leaving'));
    setTimeout(() => old.forEach(o => o.remove()), 950);
  } else old.forEach(o => o.remove());
  if (draw && !reduced) $$('.ln', el).forEach(l => { l.setAttribute('pathLength', '1'); l.classList.add('draw'); });
  const studio = 'Court_Studio.html?team=' + encodeURIComponent(key);
  $('#studioOpen').href = studio;
  const fr = $('#studioFrame'); if (fr.dataset.loaded) fr.src = studio;
  $$('.tile').forEach(t => t.classList.toggle('on', t.dataset.key === key));
}
function stepCourt(d) {
  const i = TEAMS.findIndex(t => t.key === courtKeyNow);
  paintCourt(TEAMS[(i + d + TEAMS.length) % TEAMS.length].key, { originX: d > 0 ? 100 : 0 });
}
// Tilt + light follow the cursor
(() => {
  const stage = $('#stage'), tilt = $('#stageTilt');
  if (reduced) return;
  stage.addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    tilt.style.setProperty('--rx', (30 + y * 8).toFixed(1) + 'deg');
    tilt.style.setProperty('--rz', ((x - .5) * -6).toFixed(1) + 'deg');
    tilt.style.setProperty('--mx', (x * 100).toFixed(0) + '%'); tilt.style.setProperty('--my', (y * 100).toFixed(0) + '%');
  });
  stage.addEventListener('pointerleave', () => { ['--rx', '--rz', '--mx', '--my'].forEach(v => tilt.style.removeProperty(v)); });
})();

// ── Team picker sheet ─────────────────────────────────────────────────
let sheetRegion = 'All';
function buildSheet() {
  const own = ownersNow();
  const q = $('#teamSearch').value.trim().toLowerCase();
  const html = REGIONS.filter(r => sheetRegion === 'All' || sheetRegion === r).map(r => {
    const list = TEAMS.filter(t => t.region === r && (!q || (t.full + ' ' + t.name + ' ' + t.conf).toLowerCase().includes(q))).sort((a, b) => a.seed - b.seed);
    if (!list.length) return '';
    return `<h6>${r}</h6>` + list.map(t => {
      const pool = COURT_TO_POOL[t.key] || t.key;
      const o = own[pool];
      const pal = t.palette.map(c => c.hex).filter(h => !/^#F{6}$/i.test(h));
      return `<button class="tile ${t.key === courtKeyNow ? 'on' : ''}" data-key="${esc(t.key)}" style="--c1:${pal[0] || '#444'};--c2:${pal[1] || pal[0] || '#666'};--pc:${o ? PC[o] : 'transparent'}">
        <span class="lg"><img src="${esc(fileOf(t.key))}" alt="" loading="lazy"></span><b>${esc(t.name)}</b>
        <small>${t.seed} seed${o ? ` · <i></i>${esc(o)}` : ''}</small></button>`;
    }).join('');
  }).join('');
  $('#teamGrid').innerHTML = html || '<div class="empty" style="grid-column:1/-1">No team matches that.</div>';
  $$('#teamGrid .tile').forEach(b => b.onclick = () => {
    const r = b.getBoundingClientRect();
    paintCourt(b.dataset.key, { originX: Math.round((r.left + r.width / 2) / innerWidth * 100) });
    closeSheet(); toast(`Court repainted: ${BY_KEY[b.dataset.key].full}`);
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });
  $('#sheetRegions').innerHTML = ['All', ...REGIONS].map(r => `<button class="${r === sheetRegion ? 'on' : ''}" data-r="${r}">${r}</button>`).join('');
  $$('#sheetRegions button').forEach(b => b.onclick = () => { sheetRegion = b.dataset.r; buildSheet(); });
}
let lastFocus = null;
function openSheet() {
  lastFocus = document.activeElement; buildSheet();
  $('#sheet').classList.add('on'); $('#sheetBackdrop').classList.add('on');
  setTimeout(() => $('#teamSearch').focus({ preventScroll: true }), 50);
}
function closeSheet() {
  $('#sheet').classList.remove('on'); $('#sheetBackdrop').classList.remove('on');
  if (lastFocus) lastFocus.focus({ preventScroll: true });
}
$('#teamPickBtn').onclick = openSheet;
$('#sheetClose').onclick = closeSheet;
$('#sheetBackdrop').onclick = closeSheet;
$('#teamSearch').oninput = buildSheet;
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#sheet').classList.contains('on')) return closeSheet();
  if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || $('#sheet').classList.contains('on')) return;
  if (currentView !== 'standings') return;
  if (e.key === 'ArrowLeft') stepCourt(-1);
  if (e.key === 'ArrowRight') stepCourt(1);
});

// ═══════════════════════════════════════════════════════════════════════
// NAV
// ═══════════════════════════════════════════════════════════════════════
const VIEWS = ['standings', 'bracket', 'games', 'rosters', 'court'];
let currentView = 'standings';
function moveInk() {
  const on = $(`.nav-btn[data-view="${currentView}"]`), ink = $('#navInk');
  if (!on) return;
  ink.style.width = on.offsetWidth + 'px';
  ink.style.transform = `translateX(${on.offsetLeft}px)`;
}
function goto(v, push = true) {
  if (!VIEWS.includes(v)) v = 'standings';
  const changed = v !== currentView;
  currentView = v;
  $$('.view').forEach(s => s.classList.toggle('active', s.id === 'view-' + v));
  $$('.nav-btn').forEach(b => b.classList.toggle('on', b.dataset.view === v));
  $('#hero').style.display = v === 'standings' ? '' : 'none';
  moveInk();
  if (v === 'court') { const fr = $('#studioFrame'); if (!fr.dataset.loaded) { fr.dataset.loaded = 1; fr.src = 'Court_Studio.html?team=' + encodeURIComponent(courtKeyNow); } }
  if (push && changed) history.replaceState(null, '', v === 'standings' ? location.pathname : '#' + v);
  if (changed) window.scrollTo({ top: 0, behavior: 'auto' });
}
$$('[data-view]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); goto(b.dataset.view); }));
addEventListener('resize', () => { moveInk(); if (state.games.length) renderBracket(); });
addEventListener('hashchange', () => goto(location.hash.slice(1), false));
// Hide the bar while reading down, bring it back on scroll up
(() => {
  let y0 = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY, bar = $('#topbar');
    bar.classList.toggle('hide', y > 220 && y > y0 + 4);
    if (y < y0 - 4 || y < 220) bar.classList.remove('hide');
    y0 = y;
  }, { passive: true });
})();

// ═══════════════════════════════════════════════════════════════════════
// STATUS, TOAST, ERRORS
// ═══════════════════════════════════════════════════════════════════════
function setStatus(fromSnapshot) {
  const live = state.games.filter(g => g.state === 'in').length;
  const s = $('#status');
  s.classList.toggle('live', live > 0);
  s.classList.toggle('final', !live && isComplete());
  $('#statusText').textContent = live ? `${live} live` : isComplete() ? 'Final' : fromSnapshot ? 'Saved results' : 'Up to date';
  const now = new Date();
  $('#lastUpdated').textContent = (fromSnapshot ? 'ESPN unreachable, showing saved final results · ' : '') + `Updated ${now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
}
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); }
function showError(msg) {
  const el = $('#errorBanner'); el.textContent = msg; el.style.display = 'block';
  setTimeout(() => el.style.display = 'none', 8000);
}

// ═══════════════════════════════════════════════════════════════════════
// CELEBRATION (only for the champion)
// ═══════════════════════════════════════════════════════════════════════
function burst() {
  if (reduced) return;
  const c = $('#confetti'), x = c.getContext('2d'), dpr = devicePixelRatio || 1;
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; x.scale(dpr, dpr);
  const leader = sortedStandings()[0]?.[0];
  const cols = ['#D8B46A', '#F3E2B8', getComputedStyle(document.documentElement).getPropertyValue('--team').trim(), PC[leader] || '#ECEEF1', '#ECEEF1'];
  const P = Array.from({ length: 160 }, (_, i) => ({
    x: innerWidth * (i % 2 ? .3 : .7), y: innerHeight * .35,
    vx: (Math.random() - .5) * 14, vy: -6 - Math.random() * 11, r: 3 + Math.random() * 4,
    a: Math.random() * 6.28, va: (Math.random() - .5) * .3, c: cols[i % cols.length], s: Math.random() < .5
  }));
  const t0 = performance.now();
  (function tick(t) {
    const k = (t - t0) / 1000;
    x.clearRect(0, 0, innerWidth, innerHeight);
    P.forEach(p => {
      p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va;
      x.save(); x.globalAlpha = Math.max(0, 1 - k / 3); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c;
      p.s ? x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r) : (x.beginPath(), x.arc(0, 0, p.r / 1.6, 0, 6.28), x.fill());
      x.restore();
    });
    if (k < 3.2) requestAnimationFrame(tick); else x.clearRect(0, 0, innerWidth, innerHeight);
  })(t0);
}

// ═══════════════════════════════════════════════════════════════════════
// LAUNCH ANIMATION (once a day)
// ═══════════════════════════════════════════════════════════════════════
const today = new Date().toDateString();
const playIntro = !reduced && localStorage.getItem('fp.intro') !== today;
function runIntro() {
  return new Promise(res => {
    const intro = $('#intro');
    if (!playIntro) { intro.remove(); return res(); }
    localStorage.setItem('fp.intro', today);
    const { st } = { st: Court.defaults(BY_KEY[courtKeyNow]) };
    const raw = Court.courtSVG(st, BY_KEY[courtKeyNow], { center: '', lane: '', conf: null });
    const doc = new DOMParser().parseFromString(raw, 'image/svg+xml').documentElement;
    const lines = [...doc.children].filter(n => n.getAttribute('class') === 'ln').map(n => {
      n.setAttribute('stroke', 'rgba(236,238,241,.16)'); n.setAttribute('pathLength', '1'); n.setAttribute('fill', 'none'); n.setAttribute('style', 'stroke-width:2.2'); return n.outerHTML;
    }).join('');
    $('#introCourt').innerHTML = `<svg viewBox="${doc.getAttribute('viewBox')}" preserveAspectRatio="xMidYMid meet">${lines}</svg>`;
    let gone = false;
    const end = () => { if (gone) return; gone = true; intro.classList.add('done'); setTimeout(() => intro.remove(), 700); res(); };
    intro.addEventListener('click', end);
    setTimeout(end, 2300);
  });
}

// ═══════════════════════════════════════════════════════════════════════
// RENDER + REFRESH LOOP
// ═══════════════════════════════════════════════════════════════════════
let firstRender = true;
function renderAll(fromSnapshot) {
  renderHero(); renderLeaderboard(); renderGames(); renderBracket(); renderTeams();
  setStatus(fromSnapshot);
  if (firstRender) {
    firstRender = false;
    if (isComplete() && localStorage.getItem('fp.confetti') !== today) {
      localStorage.setItem('fp.confetti', today); setTimeout(burst, 900);
    }
  }
}
async function refresh() {
  try {
    let games = await fetchAllRecentGames();
    let fromSnapshot = false;
    if (!games.length && typeof snapshotEvents === 'function') { games = parseGames(snapshotEvents()); fromSnapshot = true; }
    state.prevStandings = JSON.parse(JSON.stringify(state.standings));
    state.games = games;
    state.standings = calcStandings(games);
    await introDone;
    renderAll(fromSnapshot);
  } catch (err) {
    console.error(err);
    showError(`Could not reach ESPN. Retrying in 60s. (${err.message})`);
  }
}
function scheduleRefresh() {
  if (state.refreshInterval) clearInterval(state.refreshInterval);
  const hasLive = state.games.some(g => g.state === 'in');
  state.refreshInterval = setInterval(() => { refresh().then(scheduleRefresh); }, hasLive ? 20000 : 60000);
}

// Boot
applyAccent(BY_KEY[courtKeyNow]);
goto(location.hash.slice(1) || 'standings', false);
requestAnimationFrame(moveInk);
document.fonts.ready.then(moveInk);
const introDone = runIntro();
introDone.then(() => document.fonts.ready).then(() => { paintCourt(courtKeyNow, { draw: true }); $('#stage').classList.add('ready'); });
refresh().then(scheduleRefresh);

window.FamilyPool = { paintCourt, burst, goto };
})();
