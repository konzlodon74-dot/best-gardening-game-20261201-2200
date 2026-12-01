// Sunpetal Acres entry point: wires the garden state to the canvas and the
// HTML panels, handles mouse and keyboard play, and runs the day clock.

import { CROPS, SEASONS, DAYS_PER_SEASON } from './crops.js';
import {
  newGarden, applyTool, buySeed, sellAll, endDay, seasonOf,
} from './garden.js';
import { drawGarden, bedAt, bedRect } from './render.js';

const DAY_SECONDS = 45;
const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const state = newGarden();
const fx = { hover: -1, time: 0, drops: [] };

const el = (id) => document.getElementById(id);

function refreshPanels() {
  el('coinvalue').textContent = state.coins;
  el('message').textContent = state.message;
  el('daylabel').textContent = `Year ${state.year} · Day ${state.day} of ${DAYS_PER_SEASON}`;
  el('dayfill').style.width = `${Math.round(state.dayTime * 100)}%`;
  for (const s of SEASONS) {
    el(`season-${s.toLowerCase()}`).classList.toggle('now', s === seasonOf(state));
  }
  for (const tool of ['plant', 'water', 'harvest']) {
    el(`tool-${tool}`).classList.toggle('active', state.tool === tool);
  }
  const season = seasonOf(state);
  el('seedlist').innerHTML = CROPS.map((c, i) => `
    <div class="row ${state.selectedSeed === c.id ? 'selected' : ''}" data-seed="${c.id}">
      <span>${i + 1}. ${c.name} seeds × ${state.seeds[c.id]}</span>
      <span class="fav">${c.favSeason === season ? 'loves ' + season + '!' : 'loves ' + c.favSeason}</span>
    </div>`).join('');
  el('harvestlist').innerHTML = CROPS.map((c) => `
    <div class="row"><span>${c.name} × ${state.harvest[c.id]}</span><span>${c.sellPrice} coins each</span></div>`).join('');
  el('shoplist').innerHTML = CROPS.map((c) => `
    <div class="row"><span>${c.name} seed · ${c.daysToRipe} days</span>
    <button type="button" data-buy="${c.id}">Buy ${c.seedPrice}c</button></div>`).join('');
  for (const row of document.querySelectorAll('[data-seed]')) {
    row.addEventListener('click', () => selectSeed(row.dataset.seed));
  }
  for (const btn of document.querySelectorAll('[data-buy]')) {
    btn.addEventListener('click', () => { buySeed(state, btn.dataset.buy); beep(660); refreshPanels(); });
  }
}

function selectSeed(cropId) {
  state.selectedSeed = cropId;
  state.tool = 'plant';
  refreshPanels();
}

function setTool(tool) {
  state.tool = tool;
  refreshPanels();
}

function splashBed(index) {
  const r = bedRect(index);
  for (let i = 0; i < 26; i++) {
    fx.drops.push({
      x: r.x + 14 + Math.random() * (r.w - 28),
      y: r.y - 26 - Math.random() * 30,
      vy: 90 + Math.random() * 90,
      until: r.y + r.h - 12,
    });
  }
}

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  fx.hover = bedAt(e.clientX - rect.left, e.clientY - rect.top);
});

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const index = bedAt(e.clientX - rect.left, e.clientY - rect.top);
  if (index < 0) return;
  if (state.tool === 'water') splashBed(index);
  if (applyTool(state, index)) beep(state.tool === 'harvest' ? 880 : 520);
  refreshPanels();
});

el('tool-plant').addEventListener('click', () => setTool('plant'));
el('tool-water').addEventListener('click', () => setTool('water'));
el('tool-harvest').addEventListener('click', () => setTool('harvest'));
el('endday').addEventListener('click', () => { endDay(state); beep(440); refreshPanels(); });
el('sellall').addEventListener('click', () => { sellAll(state); beep(990); refreshPanels(); });

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key >= '1' && key <= '4') selectSeed(CROPS[Number(key) - 1].id);
  else if (key === 'w') setTool('water');
  else if (key === 'h') setTool('harvest');
  else if (key === 's') { sellAll(state); refreshPanels(); }
  else if (key === ' ' || key === 'enter') { e.preventDefault(); endDay(state); refreshPanels(); }
});

// Tiny generated blips — no audio files, everything is synthesised.
let audio = null;
function beep(freq) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = freq;
    gain.gain.value = 0.06;
    osc.connect(gain).connect(audio.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.16);
    osc.stop(audio.currentTime + 0.17);
  } catch { /* sound is optional */ }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  fx.time = now;
  state.dayTime += dt / DAY_SECONDS;
  if (state.dayTime >= 1) { endDay(state); refreshPanels(); }
  el('dayfill').style.width = `${Math.round(state.dayTime * 100)}%`;
  fx.drops = fx.drops.filter((d) => { d.y += d.vy * dt; return d.y < d.until; });
  drawGarden(ctx, state, fx);
  requestAnimationFrame(frame);
}

// Demo scenes (?scene=water|harvest|winter) stage the garden for screenshots
// and for a first look at later seasons without playing a whole year.
function stageScene(name) {
  if (name === 'water') {
    state.tool = 'water';
    state.plots[3].moisture = 0.08;
    state.plots[7].moisture = 0.12;
    splashBed(5);
    state.message = 'Watering time! Dry beds turn pale — keep the soil dark and wet.';
  } else if (name === 'harvest') {
    state.tool = 'harvest';
    state.harvest = { radish: 2, tomato: 1, pumpkin: 0, kale: 3 };
    state.coins = 63;
    state.plots[5].progress = 1;
    state.plots[0].progress = 1;
    state.message = 'Two beds are ripe and ready! Harvest them, then Sell All from the basket.';
  } else if (name === 'winter') {
    state.seasonIndex = 3;
    state.day = 5;
    state.year = 1;
    state.tool = 'plant';
    state.selectedSeed = 'kale';
    state.message = 'Winter loves kale — it grows fastest now, while pumpkins crawl.';
  }
}

stageScene(new URLSearchParams(location.search).get('scene'));
refreshPanels();
requestAnimationFrame(frame);
