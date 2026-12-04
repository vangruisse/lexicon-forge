// LEXICON FORGE — game logic and rendering, v2 (plain DOM, no libraries).
// Flow: how-to screen -> 3 rounds of forging -> victory screen.
// Mechanics: fuse two tiles into a real compound word (72 in the dictionary,
// 4 of them CHAINS whose ingredient is itself a forged compound) + HEAT:
// every valid fusion adds heat; heat decays over time; at 90+ the forge is
// OVERHEATED — the next fusion scores double, but a wrong fusion while
// overheated costs -20 s instead of -10 s and blows the heat out.
// Screenshots: open with ?shot=start | play | atlas | end for a fixed demo state.
import { ROUNDS, fuse, roundFusions, totalFusions, allResults, rankFor } from './words.js';

const $ = (sel) => document.querySelector(sel);
const ROUND_SECONDS = 120;
const FUSION_POINTS = 100;
const CHAIN_BONUS = 50;
const HINT_COST = 50;
const HEAT_PER_FUSION = 25;
const HEAT_PER_CHAIN = 35;
const HEAT_DECAY_PER_SECOND = 2;
const HEAT_OVERHEAT_AT = 90;

const state = {
  screen: 'howto', // howto | play | atlas | end
  roundIndex: 0,
  tray: [], // tiles the player currently holds
  forged: [], // compound words made this round
  discovered: new Set(), // every compound ever forged, across rounds
  score: 0,
  combo: 0,
  bestCombo: 0,
  secondsLeft: ROUND_SECONDS,
  timer: null,
  selected: [], // up to 2 tile names waiting in the forge
  log: [], // recent events, newest first
  hint: '',
  heat: 0, // 0..100 — rises on valid fusions, decays each second
  maxHeat: 0,
  chains: 0, // chained fusions forged this game
  roundWon: false,
  allDone: false,
};

const RESULTS = allResults();

function round() {
  return ROUNDS[state.roundIndex];
}

function roundTiles() {
  return [...round().tiles];
}

function startRound(i) {
  state.roundIndex = i;
  state.tray = roundTiles();
  state.forged = [];
  state.selected = [];
  state.secondsLeft = ROUND_SECONDS;
  state.combo = 0;
  state.hint = '';
  state.heat = 0;
  state.roundWon = false;
  state.allDone = false;
  state.log = [`${round().name} — forge the 5 Master Words!`];
  state.screen = 'play';
  startTimer();
  render();
}

function startTimer() {
  clearInterval(state.timer);
  state.timer = setInterval(() => {
    state.secondsLeft -= 1;
    state.heat = Math.max(0, state.heat - HEAT_DECAY_PER_SECOND);
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      endRound(false);
    }
    renderHud();
  }, 1000);
}

function mastersDone() {
  return round().masters.filter((m) => state.forged.includes(m)).length;
}

function overheated() {
  return state.heat >= HEAT_OVERHEAT_AT;
}

function endRound(won) {
  clearInterval(state.timer);
  if (won) state.score += state.secondsLeft * 2; // time bonus
  state.screen = 'end';
  state.roundWon = won;
  render();
}

function nextRound() {
  if (state.roundIndex + 1 < ROUNDS.length) startRound(state.roundIndex + 1);
  else {
    state.screen = 'end';
    state.roundWon = true;
    state.allDone = true;
    render();
  }
}

// --- forging ---------------------------------------------------------------

function tryForge() {
  if (state.selected.length < 2) return;
  const [a, b] = state.selected;
  const result = fuse(a, b);
  if (result) {
    const isChain = RESULTS.has(a) || RESULTS.has(b);
    const wasOverheated = overheated();
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    let points = FUSION_POINTS * state.combo;
    if (isChain) {
      points += CHAIN_BONUS;
      state.chains += 1;
    }
    if (wasOverheated) points *= 2;
    state.score += points;
    // Heat: valid fusion stokes the forge; an overheated fusion spends it.
    state.heat = wasOverheated
      ? 60
      : Math.min(100, state.heat + (isChain ? HEAT_PER_CHAIN : HEAT_PER_FUSION));
    state.maxHeat = Math.max(state.maxHeat, state.heat);
    // Consume the two tiles, add the forged word to the tray.
    state.tray = state.tray.filter((t) => t !== a && t !== b);
    if (!state.tray.includes(result)) state.tray.push(result);
    state.forged.push(result);
    state.discovered.add(result);
    const master = round().masters.includes(result);
    state.log.unshift(
      `${a} + ${b} = ${result}  +${points} pts${isChain ? '  ⛓ CHAIN!' : ''}${wasOverheated ? '  🔥 OVERHEAT ×2!' : ''}${master ? '  ★ MASTER WORD!' : ''}`,
    );
    blip(master ? 880 : 660);
    if (mastersDone() === round().masters.length) {
      state.log.unshift('All 5 Master Words forged — round complete!');
      setTimeout(() => endRound(true), 900);
    }
  } else {
    state.combo = 0;
    if (overheated()) {
      state.secondsLeft = Math.max(0, state.secondsLeft - 20);
      state.heat = 0;
      state.log.unshift(`${a} + ${b} — no such word! The OVERHEATED forge blows out (−20 s).`);
    } else {
      state.secondsLeft = Math.max(0, state.secondsLeft - 10);
      state.heat = Math.max(0, state.heat - 20);
      state.log.unshift(`${a} + ${b} — no such word! The forge cools (−10 s).`);
    }
    blip(160);
    document.querySelector('.forge').classList.add('shake');
    setTimeout(() => document.querySelector('.forge')?.classList.remove('shake'), 500);
  }
  state.selected = [];
  render();
}

function useHint() {
  if (state.score < HINT_COST) {
    state.hint = 'Not enough points for a hint (needs 50).';
    render();
    return;
  }
  // Only suggest fusions whose ingredients the player actually holds.
  const remaining = roundFusions(round()).filter(
    ([a, b, res]) =>
      !state.forged.includes(res) && state.tray.includes(a) && state.tray.includes(b),
  );
  const useful = remaining.filter(([, , res]) => round().masters.includes(res));
  const pick = (useful[0] ?? remaining[0]);
  if (!pick) {
    state.hint = 'Nothing left to discover in this round!';
  } else {
    state.score -= HINT_COST;
    state.hint = `Hint (−50): try ${pick[0]} + ${pick[1]}…`;
  }
  render();
}

// --- tiny beeps, generated in code (no audio files) ------------------------

let audio = null;
function blip(freq) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.frequency.value = freq;
    o.connect(g);
    g.connect(audio.destination);
    g.gain.setValueAtTime(0.08, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.25);
    o.start();
    o.stop(audio.currentTime + 0.25);
  } catch {
    // Sound is optional; the game plays fine silent.
  }
}

// --- rendering -------------------------------------------------------------

function tileButton(name, i) {
  const b = document.createElement('button');
  b.className = 'tile' + (state.selected.includes(name) ? ' selected' : '');
  b.textContent = name;
  b.setAttribute('aria-label', `tile ${name}`);
  b.onclick = () => {
    if (state.selected.includes(name)) {
      state.selected = state.selected.filter((t) => t !== name);
    } else if (state.selected.length < 2) {
      state.selected.push(name);
      if (state.selected.length === 2) tryForge();
    }
    render();
  };
  return b;
}

function heatBar() {
  const filled = Math.round(state.heat / 10);
  return '█'.repeat(filled) + '░'.repeat(10 - filled);
}

function renderHud() {
  const r = round();
  $('#hud-round').textContent = r.name;
  $('#hud-time').textContent = `⏱ ${Math.floor(state.secondsLeft / 60)}:${String(state.secondsLeft % 60).padStart(2, '0')}`;
  $('#hud-score').textContent = `SCORE ${state.score}`;
  $('#hud-combo').textContent = state.combo > 1 ? `COMBO ×${state.combo}` : 'COMBO —';
  $('#hud-masters').textContent = `MASTER WORDS ${mastersDone()}/5`;
  $('#hud-found').textContent = `DISCOVERED ${state.discovered.size}/${totalFusions()}`;
  const heatEl = $('#hud-heat');
  heatEl.textContent = `🔥 HEAT ${heatBar()} ${state.heat}${overheated() ? ' OVERHEATED!' : ''}`;
  heatEl.classList.toggle('hot', overheated());
}

function render() {
  renderHud();
  const main = $('#main');
  main.innerHTML = '';
  if (state.screen === 'howto') return renderHowto(main);
  if (state.screen === 'atlas') return renderAtlas(main);
  if (state.screen === 'end') return renderEnd(main);
  return renderPlay(main);
}

function renderHowto(main) {
  const el = document.createElement('div');
  el.className = 'howto';
  el.innerHTML = `
    <p class="kicker">A WORD-FORGING GAME · 3 ROUNDS · 72 COMPOUND WORDS · 4 CHAINS</p>
    <h1>LEXICON<br>FORGE</h1>
    <p class="tagline">Two words go in. One stronger word comes out.</p>
    <div class="demo-fusion">
      <span class="tile demo">SUN</span><span class="plus">+</span>
      <span class="tile demo">FLOWER</span><span class="arrow">➜</span>
      <span class="tile demo forged">SUNFLOWER</span>
    </div>
    <div class="rules">
      <p><b>HOW TO PLAY</b> — Click two tiles to fuse them in the Forge. A real compound word scores points and becomes a new tile: forge it again to reach the Master Words.</p>
      <p><b>MASTER WORDS</b> — Each round lists 5 Master Words. Forge all 5 before the 2:00 timer runs out.</p>
      <p><b>CHAINS ⛓</b> — Some forged words are ingredients themselves: BUTTERFLY + FISH = BUTTERFLYFISH, SUNBURN + PROOF = SUNBURNPROOF. Chains score +50 bonus.</p>
      <p><b>HEAT 🔥</b> — Every valid fusion stokes the forge (+25 heat, chains +35). At 90+ heat the forge is OVERHEATED: the next fusion scores DOUBLE — but a wrong fusion while overheated costs −20 s and blows the heat out. Heat cools 2 per second.</p>
      <p><b>COMBO</b> — Valid fusions in a row multiply your points (×2, ×3…). A wrong fusion cools the forge: −10 seconds.</p>
      <p><b>CONTROLS</b> — Mouse: click tiles, or drag them into the Forge. Keyboard: 1–9 select a tile · Enter fuses · H hint (−50 pts) · R restart · A atlas.</p>
    </div>
    <button class="big-btn" id="start-btn">⚒ ENTER THE FORGE</button>
    <p class="foot">72 compounds to discover · SUN+FLOWER, FIRE+FLY, BOOK+WORM, STAR+SHIP… · 4 chains · heat to 90+ for ×2</p>`;
  main.appendChild(el);
  $('#start-btn').onclick = () => startRound(0);
}

function renderPlay(main) {
  const r = round();
  const wrap = document.createElement('div');
  wrap.className = 'play';
  const nextMaster = r.masters.find((m) => !state.forged.includes(m));
  const chainHint = state.forged.includes('BUTTERFLY')
    ? '⛓ CHAIN OPEN: BUTTERFLY + FISH → BUTTERFLYFISH'
    : state.forged.includes('SUNBURN')
      ? '⛓ CHAIN OPEN: SUNBURN + PROOF → SUNBURNPROOF'
      : state.forged.includes('RAINBOW')
        ? '⛓ CHAIN OPEN: RAINBOW + WEED → RAINBOWWEED'
        : state.forged.includes('LIGHTHOUSE')
          ? '⛓ CHAIN OPEN: LIGHTHOUSE + MAN → LIGHTHOUSEMAN'
          : '⛓ CHAINS: forge BUTTERFLY, SUNBURN, RAINBOW or LIGHTHOUSE, then fuse it again';
  wrap.innerHTML = `
    <div class="masters">
      <b>MASTER WORDS — ${r.theme.toUpperCase()}</b>
      ${r.masters.map((m) => `<span class="master ${state.forged.includes(m) ? 'done' : ''}">${state.forged.includes(m) ? '★ ' : '☆ '}${m}</span>`).join('')}
    </div>
    <div class="forge ${overheated() ? 'overheated' : ''}">
      <div class="forge-title">⚒ THE FORGE ${overheated() ? '· 🔥 OVERHEATED — NEXT FUSION ×2!' : ''}</div>
      <div class="heat-track"><div class="heat-fill" style="width:${state.heat}%"></div><span class="heat-label">HEAT ${state.heat}/100</span></div>
      <div class="slots">
        <div class="slot">${state.selected[0] ?? '—'}</div>
        <div class="slot-plus">+</div>
        <div class="slot">${state.selected[1] ?? '—'}</div>
        <div class="slot-arrow">➜</div>
        <div class="slot result">?</div>
      </div>
      <p class="forge-note">Click two tiles to fuse them. Wrong fusion: −10 s${overheated() ? ' · −20 s while OVERHEATED' : ''}.</p>
    </div>
    <div class="tray-label">YOUR TILES — ${state.tray.length}</div>
    <div class="tray"></div>
    <div class="side">
      <div class="log"><b>FORGE LOG</b>${state.log.slice(0, 5).map((l) => `<p>${l}</p>`).join('')}</div>
      <div class="actions">
        <button id="hint-btn">💡 HINT (−50)</button>
        <button id="atlas-btn">📖 ATLAS</button>
        <button id="restart-btn">↻ RESTART</button>
      </div>
      ${state.hint ? `<p class="hint">${state.hint}</p>` : ''}
    </div>
    <div class="bottom-strip">
      <div class="found-tray"><b>FORGED THIS ROUND</b> ${state.forged.length ? state.forged.map((w) => `<span class="chip">${w}</span>`).join('') : '<span class="chip none">— nothing yet —</span>'}</div>
      <div class="next-master"><b>UP NEXT</b> ${nextMaster ? `★ ${nextMaster}` : 'all Master Words forged!'} · ${chainHint}</div>
    </div>`;
  main.appendChild(wrap);
  const tray = wrap.querySelector('.tray');
  state.tray.forEach((t, i) => tray.appendChild(tileButton(t, i)));
  wrap.querySelector('#hint-btn').onclick = useHint;
  wrap.querySelector('#atlas-btn').onclick = () => { state.screen = 'atlas'; render(); };
  wrap.querySelector('#restart-btn').onclick = () => startRound(state.roundIndex);
}

function renderAtlas(main) {
  const el = document.createElement('div');
  el.className = 'atlas';
  let html = `<p class="kicker">THE RECIPE ATLAS — EVERY COMPOUND IN THE FORGE · 72 FUSIONS · 4 CHAINS ⛓</p><h2>📖 ATLAS OF FUSIONS</h2>`;
  for (const r of ROUNDS) {
    html += `<h3>${r.name} — ${Object.keys(r.fusions).length} fusions</h3><div class="atlas-grid">`;
    for (const [a, b, res] of roundFusions(r)) {
      const found = state.discovered.has(res);
      const master = r.masters.includes(res);
      const chain = RESULTS.has(a) || RESULTS.has(b);
      html += `<div class="recipe ${found ? 'found' : ''}">${found ? `${a} + ${b} = <b>${res}</b>${chain ? ' ⛓' : ''}${master ? ' ★' : ''}` : `${a} + ${b} = <b>???</b>${chain ? ' ⛓' : ''}${master ? ' ★' : ''}`}</div>`;
    }
    html += `</div>`;
  }
  html += `<p class="foot">Discovered ${state.discovered.size}/${totalFusions()} compounds · ★ = Master Word · ⛓ = chain fusion (ingredient is a forged word)</p>
    <button class="big-btn" id="back-btn">← BACK TO THE FORGE</button>`;
  el.innerHTML = html;
  main.appendChild(el);
  $('#back-btn').onclick = () => { state.screen = 'play'; render(); };
}

function renderEnd(main) {
  const el = document.createElement('div');
  el.className = 'end';
  const title = state.allDone ? 'LEXICON MASTER!' : state.roundWon ? 'ROUND FORGED!' : "THE FORGE WENT COLD";
  el.innerHTML = `
    <p class="kicker">${round().name}</p>
    <h1>${title}</h1>
    <div class="stats">
      <div><b>${state.score}</b><span>SCORE</span></div>
      <div><b>${mastersDone()}/5</b><span>MASTER WORDS</span></div>
      <div><b>${state.discovered.size}/${totalFusions()}</b><span>COMPOUNDS FOUND</span></div>
      <div><b>×${state.bestCombo}</b><span>BEST COMBO</span></div>
      <div><b>${state.maxHeat}</b><span>PEAK HEAT</span></div>
      <div><b>${state.chains}</b><span>CHAINS ⛓</span></div>
    </div>
    <p class="rank">YOUR RANK: <b>${rankFor(state.score)}</b></p>
    <p class="foot">Forged this round: ${state.forged.join(', ') || '—'}</p>
    <div class="found-tray end-tray"><b>ALL COMPOUNDS FOUND SO FAR</b> ${[...state.discovered].length ? [...state.discovered].map((w) => `<span class="chip">${w}</span>`).join('') : '<span class="chip none">— nothing yet —</span>'}</div>
    <p class="foot">${totalFusions() - state.discovered.size} compounds still hidden in the Atlas — forge again to find them all.</p>
    <button class="big-btn" id="next-btn">${state.allDone ? '⚒ FORGE AGAIN' : state.roundWon ? 'NEXT ROUND ➜' : '↻ TRY AGAIN'}</button>
    <button class="ghost-btn" id="atlas2-btn">📖 VIEW ATLAS</button>`;
  main.appendChild(el);
  $('#next-btn').onclick = () => {
    if (state.allDone) { state.score = 0; state.discovered = new Set(); state.bestCombo = 0; state.maxHeat = 0; state.chains = 0; startRound(0); }
    else if (state.roundWon) nextRound();
    else startRound(state.roundIndex);
  };
  $('#atlas2-btn').onclick = () => { state.screen = 'atlas'; render(); };
}

// --- keyboard ---------------------------------------------------------------

document.addEventListener('keydown', (e) => {
  if (state.screen !== 'play') return;
  if (e.key >= '1' && e.key <= '9') {
    const t = state.tray[Number(e.key) - 1];
    if (t && !state.selected.includes(t) && state.selected.length < 2) {
      state.selected.push(t);
      if (state.selected.length === 2) tryForge();
      render();
    }
  } else if (e.key === 'Enter') tryForge();
  else if (e.key === 'h' || e.key === 'H') useHint();
  else if (e.key === 'r' || e.key === 'R') startRound(state.roundIndex);
  else if (e.key === 'a' || e.key === 'A') { state.screen = 'atlas'; render(); }
});

// --- screenshot demo states (?shot=...) --------------------------------------

function demoState(shot) {
  if (shot === 'start') { state.screen = 'howto'; }
  else if (shot === 'play') {
    startRound(0);
    clearInterval(state.timer);
    state.secondsLeft = 84;
    state.score = 740;
    state.combo = 3;
    state.bestCombo = 3;
    state.heat = 88;
    state.maxHeat = 95;
    state.chains = 1;
    state.selected = ['RAINBOW', 'WEED'];
    state.forged = ['SUNFLOWER', 'RAINBOW', 'BUTTERFLY', 'BUTTERFLYFISH', 'SUNLIGHT'];
    state.discovered = new Set(state.forged);
    state.tray = ['MOON', 'LIGHT', 'SEA', 'SHELL', 'STAR', 'FISH', 'RAINBOW', 'WEED', 'SUNFLOWER', 'BUTTERFLYFISH'];
    state.log = [
      'BUTTERFLY + FISH = BUTTERFLYFISH  +350 pts  ⛓ CHAIN!',
      'BUTTER + FLY = BUTTERFLY  +200 pts',
      'RAIN + BOW = RAINBOW  +100 pts  ★ MASTER WORD!',
      'SUN + FLOWER = SUNFLOWER  +100 pts  ★ MASTER WORD!',
      'ROUND 1 · NATURE — forge the 5 Master Words!',
    ];
  } else if (shot === 'atlas') {
    state.screen = 'atlas';
    state.discovered = new Set(['SUNFLOWER', 'RAINBOW', 'BUTTERFLY', 'BUTTERFLYFISH', 'STARFISH', 'BOOKWORM', 'KEYBOARD', 'SUNBURN', 'SUNBURNPROOF']);
    state.forged = ['SUNFLOWER', 'RAINBOW', 'BUTTERFLY'];
    state.score = 1240;
    state.heat = 40;
  } else if (shot === 'end') {
    state.screen = 'end';
    state.roundWon = true;
    state.score = 2840;
    state.bestCombo = 4;
    state.heat = 95;
    state.maxHeat = 100;
    state.chains = 2;
    state.forged = ['SUNFLOWER', 'RAINBOW', 'BUTTERFLY', 'SEASHELL', 'MOONLIGHT'];
    state.discovered = new Set([...state.forged, 'STARFISH', 'SUNLIGHT', 'BUTTERFLYFISH', 'SUNBURN', 'RAINBOWWEED']);
  }
  render();
}

const params = new URLSearchParams(location.search);
if (params.get('shot')) demoState(params.get('shot'));
else render();
