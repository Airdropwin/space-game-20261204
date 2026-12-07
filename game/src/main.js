import { STEP, FIELD } from './config.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { makeStars } from './random.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const parsedSeed = Number.parseInt(params.get('seed') || '1', 10);
const seed = Number.isInteger(parsedSeed) ? parsedSeed : 1;
const world = createWorld(seed);
const renderer = createRenderer(document.getElementById('map'), makeStars(seed));
const ui = {
  overlay: document.getElementById('overlay'), start: document.getElementById('start-panel'), interlude: document.getElementById('interlude'), end: document.getElementById('end-panel'),
  salvage: document.getElementById('salvage'), fuel: document.getElementById('fuel'), hull: document.getElementById('hull'), voyage: document.getElementById('voyage'), finds: document.getElementById('finds'),
  thrust: document.getElementById('thrust'), power: document.getElementById('power-value'), launch: document.getElementById('launch'), burn: document.getElementById('burn'), next: document.getElementById('new-voyage'), hint: document.getElementById('flight-hint'),
};
let screen = shot ? 'shot' : 'start';
let lastFrame = 0; let accumulator = 0; let audio = null; let shotInfo = null;
const staged = Boolean(shot);

function sound(type) {
  try {
    if (!audio) audio = new AudioContext();
    const oscillator = audio.createOscillator(); const gain = audio.createGain(); oscillator.connect(gain); gain.connect(audio.destination);
    const now = audio.currentTime; const pitch = type === 'scan' ? 880 : type === 'pickup' ? 620 : type === 'damage' ? 120 : 440;
    oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(pitch, now); oscillator.frequency.exponentialRampToValueAtTime(pitch * .68, now + .12);
    gain.gain.setValueAtTime(.045, now); gain.gain.exponentialRampToValueAtTime(.001, now + .14); oscillator.start(now); oscillator.stop(now + .15);
  } catch { /* Audio is cosmetic; play continues when it is unavailable. */ }
}
function updateLog() {
  ui.finds.innerHTML = '';
  if (!world.state.finds.length) { ui.finds.innerHTML = '<div class="empty">No finds logged yet.<br>Reach a glowing site ring or cross a shard.</div>'; return; }
  for (const find of world.state.finds.slice(0, 7)) {
    const row = document.createElement('div'); row.className = 'find';
    const title = document.createElement('span'); title.textContent = find.label;
    const value = document.createElement('b'); value.textContent = `+${find.value}`;
    const sub = document.createElement('small'); sub.textContent = `VOYAGE ${find.voyage} · ${find.kind === 'site' ? 'SITE SCAN' : 'STARFALL'}`;
    row.append(title, value, sub); ui.finds.append(row);
  }
}
function updateHud() {
  const state = world.state; ui.salvage.textContent = String(state.salvage).padStart(3, '0'); ui.fuel.textContent = String(state.fuel).padStart(3, '0'); ui.hull.textContent = `${state.hull}%`; ui.voyage.textContent = `VOYAGE ${state.voyage} / 3`;
  ui.burn.textContent = `BURN · ${Math.max(0, 2 - state.burns)}`; ui.burn.disabled = !state.launched || state.burns >= 2 || state.fuel < 15;
  ui.launch.disabled = state.launched || state.ended; ui.next.disabled = !state.ended; updateLog();
}
function setPanel(panel) { for (const item of [ui.start, ui.interlude, ui.end]) { if (item === panel) item.classList.remove('hidden'); else item.classList.add('hidden'); } ui.overlay.classList.toggle('hidden', !panel); }
function hideOtherPanels(panel) { for (const item of [ui.start, ui.interlude, ui.end]) { if (item === panel) item.classList.remove('hidden'); else item.classList.add('hidden'); } }
function showShotPanel(panel) {
  hideOtherPanels(panel); ui.overlay.classList.remove('hidden');
  if (panel === ui.end) { document.getElementById('final-score').textContent = '2,500 CREDITS'; document.getElementById('best-voyage').textContent = 'Final fuel bonus +90 · Best voyage: VOYAGE 3 · 860 credits'; document.getElementById('final-list').innerHTML = listMarkup(world.state.finds); }
}
function syncPower() { ui.thrust.value = String(world.state.power); ui.power.textContent = `${world.state.power}%`; }
function launch() { if (screen !== 'play') return; if (world.launch()) { sound('launch'); ui.hint.textContent = 'Gravity has the helm. Click the map or press B for a burn; maximum two.'; updateHud(); } }
function burn(target) { if (screen !== 'play') return; if (world.burnToward(target.x, target.y)) { sound('launch'); ui.hint.textContent = `Burn ${world.state.burns} / 2 committed · 15 fuel spent.`; updateHud(); } }
function begin() { screen = 'play'; world.clearExpedition(); world.state.visited.clear(); setPanel(null); updateHud(); }
function listMarkup(finds) {
  return finds.length ? finds.slice(0, 6).map((find) => `<div><b>${find.label}</b><br><span style="color:#f7ca72">+${find.value} credits</span></div>`).join('') : '<div>No salvage this voyage. The stars keep their secrets.</div>';
}
function finishVoyage() {
  if (world.state.voyage < 3) {
    screen = 'interlude'; document.getElementById('interlude-title').textContent = `VOYAGE ${world.state.voyage} RECOVERED`;
    document.getElementById('interlude-copy').textContent = `${world.state.endedReason} · ${world.state.voyageFinds.length} logged finds · ${world.state.fuel} fuel returned`;
    document.getElementById('interlude-list').innerHTML = listMarkup(world.state.voyageFinds); setPanel(ui.interlude);
  } else {
    screen = 'end'; const bonus = Math.max(0, world.state.fuel) * 5; const total = world.state.salvage + bonus;
    document.getElementById('final-score').textContent = `${total.toLocaleString()} CREDITS`;
    document.getElementById('best-voyage').textContent = `Final fuel bonus +${bonus} · Best voyage: ${bestVoyage()}`;
    document.getElementById('final-list').innerHTML = listMarkup(world.state.finds); setPanel(ui.end);
  }
  ui.hint.textContent = world.state.endedReason; updateHud();
}
function bestVoyage() {
  const totals = world.state.voyageTotals;
  const best = Math.max(...totals); return `VOYAGE ${totals.indexOf(best) + 1} · ${best} credits`;
}
function advanceVoyage() { const next = world.state.voyage + 1; if (next > 3) return; world.resetVoyage(next); screen = 'play'; setPanel(null); ui.hint.textContent = 'Drag the arrow or use ← →. Space launches. B burns toward your pointer.'; updateHud(); }
function newGame() { begin(); }
if (params.has('debug')) window.starfallDebug = { world, finishVoyage, advanceVoyage };

ui.thrust.addEventListener('input', () => { world.state.power = Number(ui.thrust.value); syncPower(); });
document.getElementById('start').addEventListener('click', begin);
document.getElementById('continue').addEventListener('click', advanceVoyage);
document.getElementById('again').addEventListener('click', newGame);
ui.launch.addEventListener('click', launch);
let pointer = { x: FIELD.station.x + 200, y: FIELD.station.y - 100 };
ui.burn.addEventListener('click', () => burn(pointer));
ui.next.addEventListener('click', advanceVoyage);
document.getElementById('map').addEventListener('pointermove', (event) => { pointer = renderer.toWorld(renderer.point(event)); });
attachInput(document.getElementById('map'), renderer, world, { launch, burn, syncPower });

function frame(now) {
  requestAnimationFrame(frame);
  if (screen === 'shot') {
    if (!shotInfo) {
      shotInfo = stageShot(shot, world); updateHud();
      if (shot === 'start') { world.state.salvage = 0; world.state.fuel = 100; world.state.hull = 100; world.state.voyage = 1; updateHud(); showShotPanel(ui.start); }
      if (shot === 'play') { hideOtherPanels(null); ui.overlay.classList.add('hidden'); }
      if (shot === 'end') { world.state.salvage = 2410; world.state.fuel = 18; world.state.hull = 42; world.state.voyage = 3; updateHud(); showShotPanel(ui.end); }
    }
    renderer.draw(world.state, { ...shotInfo, aim: { x: 354, y: 412 } }); window.__shotReady = true; return;
  }
  if (staged) return;
  const elapsed = Math.min(.25, (now - (lastFrame || now)) / 1000); lastFrame = now;
  if (screen === 'play' && world.state.launched) {
    accumulator += elapsed; while (accumulator >= STEP && screen === 'play') {
      const events = world.step(); accumulator -= STEP;
      for (const event of events) if (event.type === 'pickup' || event.type === 'scan' || event.type === 'damage') sound(event.type);
      if (world.state.ended) { finishVoyage(); break; }
    }
  } else accumulator = 0;
  updateHud();
  const predicted = screen === 'play' && !world.state.launched ? world.predict(world.state.angle, world.state.power) : null;
  const aim = !world.state.launched ? { x: world.state.x + Math.cos(world.state.angle) * 128, y: world.state.y + Math.sin(world.state.angle) * 128 } : null;
  renderer.draw(world.state, { prediction: predicted, aim, banner: world.state.launched ? 'Gravity has the helm' : 'Plan your gravity arc' });
}

syncPower(); updateHud(); requestAnimationFrame(frame);
