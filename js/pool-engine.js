// POOL ENGINE
// Copied VERBATIM from the original index.html <script> (commit 2aad081).
// Only the original render functions and the boot call were left out; the
// new UI lives in js/app.js. Do not edit the scoring logic here without
// re-running tools/verify-standings.js.

// ═══════════════════════════════════════════════════════════════════════
// POOL CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════
const POOL = {
  wildcards: {
    Nate: 'Arizona', Lyd: 'Houston', Jen: 'Arizona',
    Curt: 'Arizona', Josh: 'Arizona', Katie: 'Arizona',
    Linda: 'Houston', AJ: 'Duke'
  },

  // Color per person (CSS hex)
  colors: {
    Nate: '#3b82f6', Lyd: '#22c55e', Jen: '#f97316',
    Curt: '#a855f7', Josh: '#eab308', Katie: '#ec4899',
    Linda: '#06b6d4', AJ: '#f43f5e'
  },

  // First Four matchups — owner gets whoever WINS. Points/wins don't count.
  // team1 vs team2 → winner is credited to owner from Round 1 onwards.
  firstFour: [
    { team1: 'Howard',          team2: 'UMBC',            owner: 'Curt' }, // Howard won ✅
    { team1: 'Texas',           team2: 'NC State',         owner: 'Nate' }, // Texas won ✅
    { team1: 'Lehigh',          team2: 'Prairie View A&M', owner: 'Nate' }, // Today 4:40 PM MDT
    { team1: 'SMU',             team2: 'Miami (Ohio)',     owner: 'Jen'  }, // Today 7:15 PM MDT
  ],

  // team → owner  (Juice = Josh)
  // Only the bracket-assigned team is listed here (8 per person).
  // First Four: only the originally-drafted team is mapped.
  // buildResolvedOwners() swaps in the winner after the game is played.
  owners: {
    'Duke':'Lyd','Siena':'Lyd','Villanova':'Lyd','High Point':'Lyd',
    'McNeese':'Lyd','Nebraska':'Lyd','Georgia':'Lyd','Alabama':'Lyd',
    'Ohio St.':'Jen','St. John\'s':'Jen','Utah St.':'Jen','Idaho':'Jen',
    'Michigan':'Jen','Texas Tech':'Jen','Hofstra':'Jen','SMU':'Jen',
    'TCU':'Curt','Kansas':'Curt','Arizona':'Curt','Hawaii':'Curt',
    'Queens (N.C.)':'Curt','Iowa':'Curt','Vanderbilt':'Curt','Howard':'Curt',
    'Wisconsin':'Nate','Arkansas':'Nate','NC State':'Nate','Lehigh':'Nate',
    'Clemson':'Nate','Troy':'Nate','Houston':'Nate','Santa Clara':'Nate',
    'Cal Baptist':'Katie','Louisville':'Katie','UCF':'Katie','Gonzaga':'Katie',
    'Missouri':'Katie','North Carolina':'Katie','Wright St.':'Katie','Iowa St.':'Katie',
    'Northern Iowa':'Linda','Michigan St.':'Linda','Long Island':'Linda','BYU':'Linda',
    'Florida':'Linda','Penn':'Linda','Saint Louis':'Linda','Kentucky':'Linda',
    'South Florida':'AJ','North Dakota St.':'AJ','UConn':'AJ','Miami (FL)':'AJ',
    'VCU':'AJ','Saint Mary\'s':'AJ','Virginia':'AJ','Tennessee St.':'AJ',
    'UCLA':'Josh','Furman':'Josh','Kennesaw St.':'Josh','Purdue':'Josh',
    'Illinois':'Josh','Texas A&M':'Josh','Akron':'Josh','Tennessee':'Josh'
  },

  // ESPN full name → short name
  nameMap: {
    'Duke Blue Devils':'Duke','Siena Saints':'Siena',
    'Ohio State Buckeyes':'Ohio St.','TCU Horned Frogs':'TCU',
    'St. John\'s Red Storm':'St. John\'s','Northern Iowa Panthers':'Northern Iowa',
    'Kansas Jayhawks':'Kansas','California Baptist Lancers':'Cal Baptist',
    'Louisville Cardinals':'Louisville','South Florida Bulls':'South Florida',
    'Michigan State Spartans':'Michigan St.','North Dakota State Bison':'North Dakota St.',
    'UCLA Bruins':'UCLA','UCF Knights':'UCF','UConn Huskies':'UConn',
    'Furman Paladins':'Furman','Arizona Wildcats':'Arizona',
    'LIU Sharks':'Long Island','Long Island University Sharks':'Long Island',
    'Villanova Wildcats':'Villanova','Utah State Aggies':'Utah St.',
    'Wisconsin Badgers':'Wisconsin','High Point Panthers':'High Point',
    'Arkansas Razorbacks':'Arkansas',
    'Hawaii Rainbow Warriors':'Hawaii',"Hawai'i Rainbow Warriors":'Hawaii',
    'BYU Cougars':'BYU','NC State Wolfpack':'NC State','Gonzaga Bulldogs':'Gonzaga',
    'Kennesaw State Owls':'Kennesaw St.','Miami Hurricanes':'Miami (FL)',
    'Missouri Tigers':'Missouri','Purdue Boilermakers':'Purdue',
    'Queens Royals':'Queens (N.C.)','Florida Gators':'Florida',
    'Lehigh Mountain Hawks':'Lehigh','Clemson Tigers':'Clemson',
    'Iowa Hawkeyes':'Iowa','Vanderbilt Commodores':'Vanderbilt',
    'McNeese Cowboys':'McNeese','Nebraska Cornhuskers':'Nebraska',
    'Troy Trojans':'Troy','North Carolina Tar Heels':'North Carolina',
    'VCU Rams':'VCU','Illinois Fighting Illini':'Illinois',
    'Penn Quakers':'Penn','Pennsylvania Quakers':'Penn','Saint Mary\'s Gaels':'Saint Mary\'s',
    'Texas A&M Aggies':'Texas A&M','Houston Cougars':'Houston',
    'Idaho Vandals':'Idaho','Michigan Wolverines':'Michigan',
    'Howard Bison':'Howard','Georgia Bulldogs':'Georgia',
    'Saint Louis Billikens':'Saint Louis','Texas Tech Red Raiders':'Texas Tech',
    'Akron Zips':'Akron','Alabama Crimson Tide':'Alabama',
    'Hofstra Pride':'Hofstra','Tennessee Volunteers':'Tennessee',
    'SMU Mustangs':'SMU','Virginia Cavaliers':'Virginia',
    'Wright State Raiders':'Wright St.','Kentucky Wildcats':'Kentucky',
    'Santa Clara Broncos':'Santa Clara','Iowa State Cyclones':'Iowa St.',
    'Tennessee State Tigers':'Tennessee St.',
    'Prairie View A&M Panthers':'Prairie View A&M',
    'Miami (OH) RedHawks':'Miami (Ohio)','Miami Ohio RedHawks':'Miami (Ohio)',
    'UMBC Retrievers':'UMBC','Texas Longhorns':'Texas'
  }
};

// Pre-built set of all wildcard team names for canonicalTeamName lookup
POOL.wildcards_values_set = new Set(Object.values(POOL.wildcards));


// ═══════════════════════════════════════════════════════════════════════
// TEAM NAME MAPPING
// pool name → ESPN display name (used in toEspnName for matching)
// ESPN_TO_POOL is auto-built from this map and used inside normalizeName
// ═══════════════════════════════════════════════════════════════════════
const TEAM_NAME_MAP = {
  // Pool name          : ESPN short name used in API responses
  "Duke":               "Duke",
  "Arizona":            "Arizona",
  "Michigan":           "Michigan",
  "Florida":            "Florida",
  "UConn":              "Connecticut",
  "Houston":            "Houston",
  "Iowa St.":           "Iowa State",
  "Purdue":             "Purdue",
  "Gonzaga":            "Gonzaga",
  "Michigan St.":       "Michigan State",
  "Arkansas":           "Arkansas",
  "Furman":             "Furman",
  "McNeese":            "McNeese",
  "Lehigh":             "Lehigh",
  "Miami (Ohio)":       "Miami (OH)",
  "High Point":         "High Point",
  "Cal Baptist":        "California Baptist",
  "Alabama":            "Alabama",
  "Texas Tech":         "Texas Tech",
  "Tennessee":          "Tennessee",
  "Kentucky":           "Kentucky",
  "Kansas":             "Kansas",
  "Virginia":           "Virginia",
  "St. John's":         "St. John's",
  "Louisville":         "Louisville",
  "UCLA":               "UCLA",
  "TCU":                "TCU",
  "UCF":                "UCF",
  "South Florida":      "South Florida",
  "North Dakota St.":   "North Dakota State",
  "Siena":              "Siena",
  "Wisconsin":          "Wisconsin",
  "BYU":                "BYU",
  "Villanova":          "Villanova",
  "Missouri":           "Missouri",
  "Texas":              "Texas",
  "NC State":           "NC State",
  "Hawaii":             "Hawai'i",
  "Kennesaw St.":       "Kennesaw State",
  "Queens (N.C.)":      "Queens",
  "Long Island":        "LIU",
  "Georgia":            "Georgia",
  "Saint Louis":        "Saint Louis",
  "Santa Clara":        "Santa Clara",
  "SMU":                "SMU",
  "Akron":              "Akron",
  "Hofstra":            "Hofstra",
  "Wright St.":         "Wright State",
  "Tennessee St.":      "Tennessee State",
  "UMBC":               "UMBC",
  "Howard":             "Howard",
  "Illinois":           "Illinois",
  "Nebraska":           "Nebraska",
  "Vanderbilt":         "Vanderbilt",
  "North Carolina":     "UNC",
  "Saint Mary's":       "Saint Mary's",
  "Clemson":            "Clemson",
  "Iowa":               "Iowa",
  "Texas A&M":          "Texas A&M",
  "VCU":                "VCU",
  "Troy":               "Troy",
  "Penn":               "Pennsylvania",
  "Idaho":              "Idaho",
  "Prairie View A&M":   "Prairie View A&M",
  "Ohio St.":           "Ohio State",
  "Utah St.":           "Utah State",
  "Northern Iowa":      "Northern Iowa",
  "Saint Mary's":       "Saint Mary's",
  "Duke":               "Duke",
  "Florida":            "Florida"
};

// Auto-invert: ESPN name → pool name (used in normalizeName)
const ESPN_TO_POOL = {};
Object.entries(TEAM_NAME_MAP).forEach(([poolName, espnName]) => {
  if (!ESPN_TO_POOL[espnName]) ESPN_TO_POOL[espnName] = poolName;
});

// Convert pool team name → ESPN name (for any slot-vs-game comparison)
function toEspnName(poolName) {
  return TEAM_NAME_MAP[poolName] || poolName;
}

// Convert ESPN name → pool name (alias for clarity)
function toPoolName(espnName) {
  return ESPN_TO_POOL[espnName] || espnName;
}

// ═══════════════════════════════════════════════════════════════════════
// MANUAL SCORE OVERRIDES
// Use for teams already eliminated where ESPN data is unreliable.
// Format: "pool team name" → total points scored across all their games.
// Applied once per roster slot — does NOT stack for wildcard duplicates
// beyond what a normal slot would score.
// ═══════════════════════════════════════════════════════════════════════
const MANUAL_TEAM_SCORES = {
  "Queens (N.C.)": 71   // Eliminated — ESPN name matching unreliable
};

// Teams that must always be treated as eliminated regardless of ESPN data.
// Only affects "Teams Remaining" count — does not touch scoring.
const MANUAL_ELIMINATED = new Set([
  "Queens (N.C.)"   // Lost Round 1 — ESPN data unreliable for this team
]);

// ═══════════════════════════════════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════════════════════════════════
let state = {
  games: [],           // all fetched game objects
  standings: {},       // person → { pts, wins, losses, teams:{team→pts} }
  activeRound: 'All',
  refreshInterval: null,
  prevStandings: {}
};

// ═══════════════════════════════════════════════════════════════════════
// ESPN API
// ═══════════════════════════════════════════════════════════════════════
const ESPN_BASE = 'https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball/scoreboard';

function normalizeName(espnName) {
  // 1. Primary: ESPN_TO_POOL built from TEAM_NAME_MAP — most accurate
  if (ESPN_TO_POOL[espnName]) return ESPN_TO_POOL[espnName];
  // 2. Secondary: legacy POOL.nameMap for any entries not in TEAM_NAME_MAP
  if (POOL.nameMap[espnName]) return POOL.nameMap[espnName];
  // 3. Last resort: strip nickname suffix (e.g. "Duke Blue Devils" → "Duke")
  const parts = espnName.split(' ');
  if (parts.length > 2) return parts.slice(0, -1).join(' ');
  return espnName;
}

async function fetchGamesForDate(dateStr) {
  const url = `${ESPN_BASE}?groups=100&dates=${dateStr}&limit=50`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`ESPN API ${resp.status}`);
  const data = await resp.json();
  return parseGames(data.events || []);
}

function parseGames(events) {
  return events.map(ev => {
    const comp = ev.competitions[0];
    const teams = comp.competitors;
    const away = teams[0], home = teams[1];
    const statusDesc = ev.status.type.description;        // Final / In Progress / Scheduled
    const statusState = ev.status.type.state;             // pre / in / post
    const clock = ev.status.displayClock || '';
    const period = ev.status.period || 0;

    // Round name from notes or season type
    let roundName = 'NCAA Tournament';
    const notes = comp.notes || [];
    if (notes.length) roundName = notes[0].headline || roundName;

    const awayShort = normalizeName(away.team.displayName);
    const homeShort = normalizeName(home.team.displayName);

    const isFF = POOL.firstFour.some(ff =>
      (ff.team1 === awayShort && ff.team2 === homeShort) ||
      (ff.team2 === awayShort && ff.team1 === homeShort)
    );

    const awayScore = away.score ? parseInt(away.score) : null;
    const homeScore = home.score ? parseInt(home.score) : null;

    // Determine winner reliably: prefer ESPN's own winner field, but fall back
    // to score comparison for completed games. ESPN's winner field is sometimes
    // absent or null even after the game ends, causing silent elimination failures.
    let awayWinner = away.winner === true;
    let homeWinner = home.winner === true;
    if (!awayWinner && !homeWinner && statusState === 'post'
        && awayScore !== null && homeScore !== null) {
      awayWinner = awayScore > homeScore;
      homeWinner = homeScore > awayScore;
    }

    return {
      id: ev.id,
      name: ev.name,
      date: ev.date,
      round: roundName,
      status: statusDesc,
      state: statusState,   // pre / in / post
      clock, period,
      isFirstFour: isFF,
      away: {
        espnName: away.team.displayName,
        name: awayShort,
        score: awayScore,
        winner: awayWinner,
        seed: away.curatedRank?.current || away.team.seed || null,
        owner: POOL.owners[awayShort] || null
      },
      home: {
        espnName: home.team.displayName,
        name: homeShort,
        score: homeScore,
        winner: homeWinner,
        seed: home.curatedRank?.current || home.team.seed || null,
        owner: POOL.owners[homeShort] || null
      }
    };
  });
}

// Fetch a window of tournament dates (today ± 2 days + key round dates)
async function fetchAllRecentGames() {
  const today = new Date();
  const dates = new Set();

  // Include a rolling 10-day lookback + 3-day lookahead so no completed games
  // are missed as the tournament progresses across multi-day rounds.
  for (let d = -10; d <= 3; d++) {
    const dt = new Date(today);
    dt.setDate(dt.getDate() + d);
    dates.add(dt.toISOString().slice(0,10).replace(/-/g,''));
  }

  // Key 2026 tournament dates
  ['20260317','20260318','20260319','20260320','20260321','20260322',
   '20260326','20260327','20260328','20260329','20260404','20260406'].forEach(d => dates.add(d));

  const allGames = [];
  await Promise.allSettled([...dates].map(async d => {
    try {
      const games = await fetchGamesForDate(d);
      allGames.push(...games);
    } catch(e) { /* skip failed dates silently */ }
  }));

  // Deduplicate by id
  const seen = new Set();
  return allGames.filter(g => seen.has(g.id) ? false : seen.add(g.id));
}

// ═══════════════════════════════════════════════════════════════════════
// FIRST FOUR HELPERS
// ═══════════════════════════════════════════════════════════════════════

// Returns true if this game is a First Four matchup
function isFirstFourGame(game) {
  return POOL.firstFour.some(ff =>
    // Primary: pool name comparison (both sides normalized via normalizeName)
    (ff.team1 === game.away.name && ff.team2 === game.home.name) ||
    (ff.team2 === game.away.name && ff.team1 === game.home.name) ||
    // Fallback: ESPN name comparison in case normalizeName missed an edge case
    (toEspnName(ff.team1) === game.away.espnName && toEspnName(ff.team2) === game.home.espnName) ||
    (toEspnName(ff.team2) === game.away.espnName && toEspnName(ff.team1) === game.home.espnName)
  );
}

// Build a dynamic owners map that resolves First Four winners.
// Before game: only the originally-drafted team is mapped.
// After game:  winner gets the owner, loser is removed.
function buildResolvedOwners(games) {
  const resolved = Object.assign({}, POOL.owners);

  POOL.firstFour.forEach(ff => {
    const ffGame = games.find(g =>
      g.state === 'post' && (
        // Pool name match (primary)
        (g.away.name === ff.team1 && g.home.name === ff.team2) ||
        (g.away.name === ff.team2 && g.home.name === ff.team1) ||
        // ESPN name fallback
        (toEspnName(ff.team1) === g.away.espnName && toEspnName(ff.team2) === g.home.espnName) ||
        (toEspnName(ff.team2) === g.away.espnName && toEspnName(ff.team1) === g.home.espnName)
      )
    );

    if (ffGame) {
      // Winner takes the owner slot, loser is removed
      const winner = ffGame.away.winner ? ffGame.away.name : ffGame.home.name;
      const loser  = ffGame.away.winner ? ffGame.home.name : ffGame.away.name;
      resolved[winner] = ff.owner;
      delete resolved[loser];
    } else {
      // Game not yet played — map both sides so display shows pending matchup
      resolved[ff.team1] = ff.owner;
      resolved[ff.team2] = ff.owner;
    }
  });

  return resolved;
}

// ═══════════════════════════════════════════════════════════════════════
// ROSTER BUILDER
// Returns an array of scoring slots for a person: [{ team, isWildcard }]
// A person with Arizona drafted AND Arizona as wildcard gets TWO slots.
// ═══════════════════════════════════════════════════════════════════════
function buildRoster(person, resolvedOwners) {
  // Drafted slots — teams assigned to this person after First Four resolution
  const draftedTeams = Object.keys(resolvedOwners)
    .filter(t => resolvedOwners[t] === person);

  const slots = draftedTeams.map(t => ({ team: t, isWildcard: false }));

  // Wildcard slot — always added as its own separate scoring slot
  // Even if the same team is already drafted (Curt+Arizona case = counts twice)
  const wc = POOL.wildcards[person];
  if (wc) slots.push({ team: wc, isWildcard: true });

  return slots;
}

// ═══════════════════════════════════════════════════════════════════════
// ROUND KEY HELPER
// Maps ESPN's verbose round string → a short internal key used for
// per-round scoring. Called once per game during score calculation.
// ═══════════════════════════════════════════════════════════════════════
const ROUND_KEYS   = ['r1','r2','s16','e8','ff','ch'];
const ROUND_LABELS = { r1:'R1', r2:'R2', s16:'S16', e8:'E8', ff:'FF', ch:'CH' };
const ROUND_FULL   = { r1:'Round 1', r2:'Round 2', s16:'Sweet 16', e8:'Elite 8', ff:'Final Four', ch:'Championship' };

function roundKey(roundStr) {
  const r = (roundStr || '').toLowerCase();
  if (r.includes('first four'))                          return null;   // excluded
  if (r.includes('1st round') || r.includes('first round') ||
      r.includes('round of 64') || r.includes('round 1'))              return 'r1';
  if (r.includes('2nd round') || r.includes('second round') ||
      r.includes('round of 32') || r.includes('round 2'))              return 'r2';
  if (r.includes('sweet'))                               return 's16';
  if (r.includes('elite'))                               return 'e8';
  if (r.includes('final four') && !r.includes('national') &&
      !r.includes('championship'))                       return 'ff';
  if (r.includes('national') || r.includes('championship') ||
      r.includes('title'))                               return 'ch';
  return 'r1'; // safe default for unrecognised strings
}

// ═══════════════════════════════════════════════════════════════════════
// STANDINGS CALCULATION
// ═══════════════════════════════════════════════════════════════════════
function calcStandings(games) {
  const standings = {};
  Object.keys(POOL.colors).forEach(p => {
    // teams: { teamName: { drafted: pts, wildcard: pts, rounds: {r1,r2,s16,e8,ff,ch} } }
    standings[p] = { pts: 0, wins: 0, losses: 0, gamesPlayed: 0, teams: {} };
  });

  // Resolve First Four winners into the owners map
  const resolvedOwners = buildResolvedOwners(games);

  // Build per-person rosters (with wildcard as a separate slot)
  const rosters = {};
  Object.keys(POOL.colors).forEach(p => {
    rosters[p] = buildRoster(p, resolvedOwners);
  });

  games.forEach(game => {
    if (game.state !== 'post' && game.state !== 'in') return;
    if (isFirstFourGame(game)) return; // First Four = no points

    [game.away, game.home].forEach(side => {
      if (side.score === null) return;

      // Score every roster slot that matches this team.
      // Match on pool names (side.name is already pool-normalized via normalizeName).
      // Also try toEspnName(slot.team) === side.espnName as a fallback in case
      // normalizeName failed to map an edge-case ESPN name to a pool name.
      Object.keys(rosters).forEach(person => {
        const s = standings[person];
        rosters[person].forEach(slot => {
          // Skip manually overridden teams — handled in the pass below
          if (MANUAL_TEAM_SCORES.hasOwnProperty(slot.team)) return;

          const poolNamesMatch = slot.team === side.name;
          const espnNamesMatch = toEspnName(slot.team) === side.espnName;
          if (!poolNamesMatch && !espnNamesMatch) return;

          // Use the pool name as the storage key for display purposes
          const storeKey = slot.team;
          const key = slot.isWildcard ? 'wildcard' : 'drafted';
          const rk = roundKey(game.round);
          if (!s.teams[storeKey]) s.teams[storeKey] = { drafted: 0, wildcard: 0, rounds: { r1:0, r2:0, s16:0, e8:0, ff:0, ch:0 } };
          s.teams[storeKey][key] += side.score;
          if (rk) s.teams[storeKey].rounds[rk] += side.score;
          s.pts += side.score;

          if (game.state === 'post') {
            s.gamesPlayed++;
            if (side.winner) s.wins++; else s.losses++;
          }
        });
      });
    });
  });

  // ── Apply manual score overrides ─────────────────────────────────────
  // Each roster slot for a manually overridden team gets exactly the
  // override value. Curt has Queens (N.C.) as a drafted slot → gets 71 pts.
  // If Queens also appeared as a wildcard, that slot would also get 71 pts
  // independently (matching normal scoring behaviour for duplicate slots).
  Object.keys(rosters).forEach(person => {
    const s = standings[person];
    rosters[person].forEach(slot => {
      const overrideScore = MANUAL_TEAM_SCORES[slot.team];
      if (overrideScore === undefined) return;

      const storeKey = slot.team;
      const key = slot.isWildcard ? 'wildcard' : 'drafted';
      // Manually overridden teams are eliminated — they only played Round 1
      const overrideRound = MANUAL_TEAM_SCORES[slot.team + '__round'] || 'r1';
      if (!s.teams[storeKey]) s.teams[storeKey] = { drafted: 0, wildcard: 0, rounds: { r1:0, r2:0, s16:0, e8:0, ff:0, ch:0 } };
      s.teams[storeKey][key] = overrideScore;  // set, not accumulate
      s.teams[storeKey].rounds[overrideRound] = overrideScore;
      s.pts += overrideScore;
      // Manually overridden teams lost — count as a completed game loss so
      // win/loss record and win % reflect the elimination correctly.
      s.gamesPlayed++;
      s.losses++;
    });
  });

  return standings;
}

// ═══════════════════════════════════════════════════════════════════════
// ELIMINATION HELPERS  (structural replacement for per-person elim logic)
// ═══════════════════════════════════════════════════════════════════════

// canonicalTeamName: the one place where any team name (pool or ESPN)
// is converted to a stable pool name used everywhere else.
function canonicalTeamName(name) {
  // If it is already a known pool name, return it directly
  if (POOL.owners[name] !== undefined || POOL.wildcards_values_set.has(name)) return name;
  // Try ESPN_TO_POOL (covers ESPN short names)
  if (ESPN_TO_POOL[name]) return ESPN_TO_POOL[name];
  // Try POOL.nameMap (legacy full ESPN names like "High Point Panthers")
  if (POOL.nameMap[name]) return POOL.nameMap[name];
  // Strip mascot suffix as last resort
  const parts = name.split(' ');
  if (parts.length > 2) return parts.slice(0, -1).join(' ');
  return name;
}

// buildTeamStatusMap: scan ALL completed non-First-Four games once.
// Returns { poolTeamName → "out" | "alive" }
// A team is "out" if it lost its most-recent completed game.
// A team is "alive" if its most-recent completed game was a win.
// Teams with no completed games are not in the map (treated as alive by isTeamOut).
function buildTeamStatusMap(games) {
  // Sort games chronologically so we always process earlier rounds before later ones.
  // This means the LATEST game result for each team is the final write — if a team
  // won Round 1 then lost Round 2, Round 2 is processed last and correctly marks them OUT.
  const sorted = [...games]
    .filter(g => g.state === 'post' && !isFirstFourGame(g))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  // lastResult: canonicalName → true (won most recent game) | false (lost most recent game)
  const lastResult = {};

  sorted.forEach(g => {
    [g.away, g.home].forEach(side => {
      const cn = canonicalTeamName(side.name);
      const won  = side.winner === true;
      const lost = !won && side.score !== null;
      // Unconditionally overwrite — later games always take precedence over earlier ones.
      // A Round 2 loss correctly replaces a Round 1 win.
      if (won || lost) lastResult[cn] = won;
    });
  });

  // Convert to status strings
  const statusMap = {};
  Object.entries(lastResult).forEach(([cn, won]) => {
    statusMap[cn] = won ? 'alive' : 'out';
  });

  // Apply manual overrides (e.g. Queens) — always out regardless of ESPN data
  MANUAL_ELIMINATED.forEach(poolName => {
    statusMap[canonicalTeamName(poolName)] = 'out';
  });

  return statusMap;
}

// isTeamOut: simple lookup — returns true if team is confirmed eliminated.
function isTeamOut(poolTeamName, statusMap) {
  const cn = canonicalTeamName(poolTeamName);
  return statusMap[cn] === 'out';
}

// getRosterSlots: build the 9 display slots for a person.
// Drafted teams (First-Four-resolved) + wildcard as its own separate slot.
// No deduplication — duplicate slots (drafted + wildcard same team) are kept.
function getRosterSlots(person, games) {
  const resolvedOwners = buildResolvedOwners(games);
  const wc = POOL.wildcards[person];

  const draftedTeams = Object.keys(POOL.owners)
    .filter(t => POOL.owners[t] === person)
    .sort();

  const draftedSlots = draftedTeams.map(team => {
    // Check if this is a First Four pick and resolve to winner/pending
    const ff = POOL.firstFour.find(f =>
      f.owner === person && (f.team1 === team || f.team2 === team)
    );
    if (ff) {
      const ffGame = games.find(g =>
        g.state === 'post' && (
          (g.away.name === ff.team1 && g.home.name === ff.team2) ||
          (g.away.name === ff.team2 && g.home.name === ff.team1)
        )
      );
      if (ffGame) {
        const winner = ffGame.away.winner ? ffGame.away.name : ffGame.home.name;
        return { team: winner, isWildcard: false, isPending: false };
      }
      // Not yet played — show as pending matchup
      return { team: `${ff.team1} vs ${ff.team2}`, isWildcard: false, isPending: true };
    }
    return { team, isWildcard: false, isPending: false };
  });

  // Dedupe drafted slots only (First Four resolution edge case)
  const seenDraft = new Set();
  const dedupedDrafted = draftedSlots.filter(slot => {
    if (seenDraft.has(slot.team)) return false;
    seenDraft.add(slot.team);
    return true;
  });

  // Wildcard is ALWAYS its own separate slot, never suppressed
  return [...dedupedDrafted, { team: wc, isWildcard: true, isPending: false }];
}

// ═══════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════
const TEAM_META = {
  'Duke':{seed:1,region:'East'},'Siena':{seed:16,region:'East'},'Ohio St.':{seed:8,region:'East'},
  'TCU':{seed:9,region:'East'},'St. John\'s':{seed:5,region:'East'},'Northern Iowa':{seed:12,region:'East'},
  'Kansas':{seed:4,region:'East'},'Cal Baptist':{seed:13,region:'East'},'Louisville':{seed:6,region:'East'},
  'South Florida':{seed:11,region:'East'},'Michigan St.':{seed:3,region:'East'},'North Dakota St.':{seed:14,region:'East'},
  'UCLA':{seed:7,region:'East'},'UCF':{seed:10,region:'East'},'UConn':{seed:2,region:'East'},'Furman':{seed:15,region:'East'},
  'Arizona':{seed:1,region:'West'},'Long Island':{seed:16,region:'West'},'Villanova':{seed:8,region:'West'},
  'Utah St.':{seed:9,region:'West'},'Wisconsin':{seed:5,region:'West'},'High Point':{seed:12,region:'West'},
  'Arkansas':{seed:4,region:'West'},'Hawaii':{seed:13,region:'West'},'BYU':{seed:6,region:'West'},
  'NC State':{seed:11,region:'West'},'Gonzaga':{seed:3,region:'West'},'Kennesaw St.':{seed:14,region:'West'},
  'Miami (FL)':{seed:7,region:'West'},'Missouri':{seed:10,region:'West'},'Purdue':{seed:2,region:'West'},'Queens (N.C.)':{seed:15,region:'West'},
  'Florida':{seed:1,region:'South'},'Lehigh':{seed:16,region:'South'},'Clemson':{seed:8,region:'South'},
  'Iowa':{seed:9,region:'South'},'Vanderbilt':{seed:5,region:'South'},'McNeese':{seed:12,region:'South'},
  'Nebraska':{seed:4,region:'South'},'Troy':{seed:13,region:'South'},'North Carolina':{seed:6,region:'South'},
  'VCU':{seed:11,region:'South'},'Illinois':{seed:3,region:'South'},'Penn':{seed:14,region:'South'},
  'Saint Mary\'s':{seed:7,region:'South'},'Texas A&M':{seed:10,region:'South'},'Houston':{seed:2,region:'South'},'Idaho':{seed:15,region:'South'},
  'Michigan':{seed:1,region:'Midwest'},'Howard':{seed:16,region:'Midwest'},'Georgia':{seed:8,region:'Midwest'},
  'Saint Louis':{seed:9,region:'Midwest'},'Texas Tech':{seed:5,region:'Midwest'},'Akron':{seed:12,region:'Midwest'},
  'Alabama':{seed:4,region:'Midwest'},'Hofstra':{seed:13,region:'Midwest'},'Tennessee':{seed:6,region:'Midwest'},
  'SMU':{seed:11,region:'Midwest'},'Virginia':{seed:3,region:'Midwest'},'Wright St.':{seed:14,region:'Midwest'},
  'Kentucky':{seed:7,region:'Midwest'},'Santa Clara':{seed:10,region:'Midwest'},'Iowa St.':{seed:2,region:'Midwest'},'Tennessee St.':{seed:15,region:'Midwest'}
};
function getTeamSeed(t) { return TEAM_META[t]?.seed || '—'; }
function getTeamRegion(t) { return TEAM_META[t]?.region || '—'; }

