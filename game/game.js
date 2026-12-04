// LEXICON FORGE — game logic and rendering (plain DOM, no libraries).
// Flow: how-to screen -> 3 rounds of forging -> victory screen.
// Screenshots: open with ?shot=start | play | atlas | end for a fixed demo state.
import { ROUNDS, fuse, roundFusions, totalFusions, rankFor } from './words.js';

const $ = (sel) => document.querySelector(sel);
const ROUND_SECONDS = 120;
const FUSION_POINTS = 100;
const HINT_COST = 50;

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
};

function round() {
  return ROUNDS[state.roundIndex];
}

function roundTiles() {
  return [...round().tiles, ...(round().extraTiles ?? [])];
}

function startRound(i) {
  state.roundIndex = i;
  state.tray = roundTiles();
  state.forged = [];
  state.selected = [];
  state.secondsLeft = ROUND_SECONDS;
  state.combo = 0;
  state.hint = '';
  state.log = [`${round().name} — forge the 5 Master Words!`];
  state.screen = 'play';
  startTimer();
  render();
}

function startTimer() {
  clearInterval(state.timer);
  state.timer = setInterval(() => {
    state.secondsLeft -= 1;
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
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const points = FUSION_POINTS * state.combo;
    state.score += points;
    // Consume the two tiles, add the forged word to the tray.
    state.tray = state.tray.filter((t) => t !== a && t !== b);
    if (!state.tray.includes(result)) state.tray.push(result);
    state.forged.push(result);
    state.discovered.add(result);
    const master = round().masters.includes(result);
    state.log.unshift(
      `${a} + ${b} = ${result}  +${points} pts${master ? '  ★ MASTER WORD!' : ''}`,
    );
    blip(master ? 880 : 660);
    if (mastersDone() === round().masters.length) {
      state.log.unshift('All 5 Master Words forged — round complete!');
      setTimeout(() => endRound(true), 900);
    }
  } else {
    state.combo = 0;
    state.secondsLeft = Math.max(0, state.secondsLeft - 10);
    state.log.unshift(`${a} + ${b} — no such word! The forge cools (−10 s).`);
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
  const remaining = roundFusions(round()).filter(
    ([, , res]) => !state.forged.includes(res),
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

function renderHud() {
  const r = round();
  $('#hud-round').textContent = r.name;
  $('#hud-time').textContent = `⏱ ${Math.floor(state.secondsLeft / 60)}:${String(state.secondsLeft % 60).padStart(2, '0')}`;
  $('#hud-score').textContent = `SCORE ${state.score}`;
  $('#hud-combo').textContent = state.combo > 1 ? `COMBO ×${state.combo}` : 'COMBO —';
  $('#hud-masters').textContent = `MASTER WORDS ${mastersDone()}/5`;
  $('#hud-found').textContent = `DISCOVERED ${state.discovered.size}/${totalFusions()}`;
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
    <p class="kicker">A WORD-FORGING GAME · 3 ROUNDS · 23 COMPOUND WORDS</p>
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
      <p><b>COMBO</b> — Valid fusions in a row multiply your points (×2, ×3…). A wrong fusion cools the forge: −10 seconds.</p>
      <p><b>CONTROLS</b> — Mouse: click tiles, or drag them into the Forge. Keyboard: 1–9 select a tile · Enter fuses · H hint (−50 pts) · R restart · A atlas.</p>
    </div>
    <button class="big-btn" id="start-btn">⚒ ENTER THE FORGE</button>
    <p class="foot">23 compounds to discover · SUN+FLOWER, FIRE+FLY, BOOK+WORM, STAR+SHIP…</p>`;
  main.appendChild(el);
  $('#start-btn').onclick = () => startRound(0);
}

function renderPlay(main) {
  const r = round();
  const wrap = document.createElement('div');
  wrap.className = 'play';
  wrap.innerHTML = `
    <div class="masters">
      <b>MASTER WORDS — ${r.theme.toUpperCase()}</b>
      ${r.masters.map((m) => `<span class="master ${state.forged.includes(m) ? 'done' : ''}">${state.forged.includes(m) ? '★ ' : '☆ '}${m}</span>`).join('')}
    </div>
    <div class="forge">
      <div class="forge-title">⚒ THE FORGE</div>
      <div class="slots">
        <div class="slot">${state.selected[0] ?? '—'}</div>
        <div class="slot-plus">+</div>
        <div class="slot">${state.selected[1] ?? '—'}</div>
        <div class="slot-arrow">➜</div>
        <div class="slot result">?</div>
      </div>
      <p class="forge-note">Click two tiles to fuse them. Wrong fusion: −10 s.</p>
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
  let html = `<p class="kicker">THE RECIPE ATLAS — EVERY COMPOUND IN THE FORGE</p><h2>📖 ATLAS OF FUSIONS</h2>`;
  for (const r of ROUNDS) {
    html += `<h3>${r.name}</h3><div class="atlas-grid">`;
    for (const [a, b, res] of roundFusions(r)) {
      const found = state.discovered.has(res);
      const master = r.masters.includes(res);
      html += `<div class="recipe ${found ? 'found' : ''}">${found ? `${a} + ${b} = <b>${res}</b>${master ? ' ★' : ''}` : `${a} + ${b} = <b>???</b>${master ? ' ★' : ''}`}</div>`;
    }
    html += `</div>`;
  }
  html += `<p class="foot">Discovered ${state.discovered.size}/${totalFusions()} compounds · ★ = Master Word</p>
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
    </div>
    <p class="rank">YOUR RANK: <b>${rankFor(state.score)}</b></p>
    <p class="foot">Forged this round: ${state.forged.join(', ') || '—'}</p>
    <button class="big-btn" id="next-btn">${state.allDone ? '⚒ FORGE AGAIN' : state.roundWon ? 'NEXT ROUND ➜' : '↻ TRY AGAIN'}</button>
    <button class="ghost-btn" id="atlas2-btn">📖 VIEW ATLAS</button>`;
  main.appendChild(el);
  $('#next-btn').onclick = () => {
    if (state.allDone) { state.score = 0; state.discovered = new Set(); state.bestCombo = 0; startRound(0); }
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
    state.score = 340;
    state.combo = 2;
    state.bestCombo = 2;
    state.selected = ['STAR', 'FISH'];
    state.forged = ['SUNFLOWER', 'RAINBOW', 'BUTTERFLY'];
    state.discovered = new Set(['SUNFLOWER', 'RAINBOW', 'BUTTERFLY']);
    state.tray = ['MOON', 'LIGHT', 'SEA', 'SHELL', 'STAR', 'FISH', 'SUNFLOWER', 'RAINBOW'];
    state.log = [
      'BUTTER + FLY = BUTTERFLY  +200 pts',
      'RAIN + BOW = RAINBOW  +100 pts  ★ MASTER WORD!',
      'SUN + FLOWER = SUNFLOWER  +100 pts  ★ MASTER WORD!',
      'ROUND 1 · NATURE — forge the 5 Master Words!',
    ];
  } else if (shot === 'atlas') {
    state.screen = 'atlas';
    state.discovered = new Set(['SUNFLOWER', 'RAINBOW', 'BUTTERFLY', 'STARFISH', 'BOOKWORM', 'KEYBOARD']);
    state.forged = ['SUNFLOWER', 'RAINBOW', 'BUTTERFLY'];
    state.score = 640;
  } else if (shot === 'end') {
    state.screen = 'end';
    state.roundWon = true;
    state.score = 1240;
    state.bestCombo = 3;
    state.forged = ['SUNFLOWER', 'RAINBOW', 'BUTTERFLY', 'SEASHELL', 'MOONLIGHT'];
    state.discovered = new Set(state.forged);
  }
  render();
}

const params = new URLSearchParams(location.search);
if (params.get('shot')) demoState(params.get('shot'));
else render();
