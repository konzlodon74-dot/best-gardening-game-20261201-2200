// Canvas rendering for Sunpetal Acres: season-tinted sky, soil beds whose
// colour shows moisture, crops drawn at five growth stages, and the gardener
// standing by the beds holding the selected tool — watering can included.

import { COLS, ROWS, seasonOf } from './garden.js';
import { cropById, stageOf, STAGE_NAMES } from './crops.js';

export const W = 860;
export const H = 560;
const BED_X = 40;
const BED_Y = 120;
const BED_W = 185;
const BED_H = 110;
const GAP_X = 18;
const GAP_Y = 16;

const SKY = {
  Spring: ['#aee3ff', '#e8ffd9'],
  Summer: ['#7ec8ff', '#fff3b0'],
  Autumn: ['#ffc98a', '#ffe3c2'],
  Winter: ['#c9d8e8', '#f4f9ff'],
};

export function bedRect(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return {
    x: BED_X + col * (BED_W + GAP_X),
    y: BED_Y + row * (BED_H + GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function bedAt(mx, my) {
  for (let i = 0; i < COLS * ROWS; i++) {
    const r = bedRect(i);
    if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) return i;
  }
  return -1;
}

export function drawGarden(ctx, state, fx) {
  const season = seasonOf(state);
  drawSky(ctx, season);
  drawGround(ctx, season);
  for (let i = 0; i < state.plots.length; i++) drawBed(ctx, state.plots[i], i, fx);
  drawGardener(ctx, state.tool, fx);
  drawDroplets(ctx, fx);
}

function drawSky(ctx, season) {
  const [top, bottom] = SKY[season];
  const grad = ctx.createLinearGradient(0, 0, 0, 140);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 140);
  // Sun with rays.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(790, 48, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 3;
  for (let a = 0; a < 8; a++) {
    const t = (a / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(790 + Math.cos(t) * 32, 48 + Math.sin(t) * 32);
    ctx.lineTo(790 + Math.cos(t) * 42, 48 + Math.sin(t) * 42);
    ctx.stroke();
  }
  // Rolling hills and a fence line.
  ctx.fillStyle = season === 'Winter' ? '#eef6ee' : '#8fce6e';
  ctx.beginPath();
  ctx.moveTo(0, 140);
  ctx.quadraticCurveTo(220, 96, 440, 128);
  ctx.quadraticCurveTo(660, 158, W, 118);
  ctx.lineTo(W, 140);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6420';
  for (let x = 8; x < W; x += 46) ctx.fillRect(x, 104, 8, 30);
  ctx.fillRect(0, 112, W, 6);
  ctx.fillRect(0, 124, W, 6);
  ctx.fillStyle = '#3a2c14';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`${season} at Sunpetal Acres`, 16, 34);
}

function drawGround(ctx, season) {
  ctx.fillStyle = season === 'Winter' ? '#dfe9dc' : '#79b657';
  ctx.fillRect(0, 140, W, H - 140);
  // Path along the bottom where the gardener stands.
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(0, H - 56, W, 56);
}

function soilColour(moisture) {
  // Dry soil is pale tan, freshly watered soil is dark and rich.
  const dry = [196, 160, 110];
  const wet = [96, 64, 38];
  const mix = dry.map((v, i) => Math.round(v + (wet[i] - v) * moisture));
  return `rgb(${mix[0]},${mix[1]},${mix[2]})`;
}

function drawBed(ctx, plot, index, fx) {
  const r = bedRect(index);
  // Wooden bed frame.
  ctx.fillStyle = '#7a5326';
  roundRect(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 8);
  ctx.fill();
  ctx.fillStyle = soilColour(plot.moisture);
  roundRect(ctx, r.x, r.y, r.w, r.h, 6);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let f = 1; f <= 3; f++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + (r.h / 4) * f);
    ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * f);
    ctx.stroke();
  }
  if (fx.hover === index) {
    ctx.strokeStyle = '#fff3c4';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 8);
    ctx.stroke();
  }
  if (!plot.cropId) {
    ctx.fillStyle = 'rgba(255,246,227,0.75)';
    ctx.font = '14px Georgia, serif';
    ctx.fillText('empty bed', r.x + 58, r.y + 60);
    return;
  }
  const crop = cropById(plot.cropId);
  const stage = stageOf(plot.progress);
  // Three plants per bed so the growth stage reads at a glance.
  for (let p = 0; p < 3; p++) {
    drawPlant(ctx, crop, stage, r.x + 38 + p * 56, r.y + r.h - 18);
  }
  // Crop label with stage name and a growth bar.
  ctx.fillStyle = 'rgba(34,56,31,0.85)';
  roundRect(ctx, r.x + 6, r.y + 6, 118, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(`${crop.name} · ${STAGE_NAMES[stage]}`, r.x + 12, r.y + 20);
  ctx.fillStyle = '#16260f';
  ctx.fillRect(r.x + 130, r.y + 11, 48, 8);
  ctx.fillStyle = stage === 4 ? '#ffd94d' : '#8fd14f';
  ctx.fillRect(r.x + 130, r.y + 11, 48 * plot.progress, 8);
  if (stage === 4) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('READY!', r.x + 128, r.y + 38);
  }
}

function drawPlant(ctx, crop, stage, x, groundY) {
  if (stage === 0) {
    // A neat row of seeds just under the soil surface.
    ctx.fillStyle = '#f5e6c8';
    for (let s = -1; s <= 1; s++) {
      ctx.beginPath();
      ctx.ellipse(x + s * 9, groundY - 4, 4, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const heights = [0, 14, 26, 40, 46];
  const h = heights[stage];
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, groundY);
  ctx.lineTo(x, groundY - h);
  ctx.stroke();
  // Leaves grow bigger and more numerous with each stage.
  const leaves = stage + 1;
  ctx.fillStyle = crop.leaf;
  for (let l = 0; l < leaves; l++) {
    const ly = groundY - 6 - (h - 8) * (l / Math.max(1, leaves - 1 || 1));
    const dir = l % 2 === 0 ? -1 : 1;
    ctx.beginPath();
    ctx.ellipse(x + dir * (6 + stage * 2), ly, 5 + stage * 2.2, 3 + stage, dir * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 3) {
    // Fruit appears at Mature and swells at Ripe.
    const r = stage === 4 ? 9 : 5;
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x - 7, groundY - h + 4, r, 0, Math.PI * 2);
    ctx.arc(x + 7, groundY - h + 8, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit2;
    ctx.beginPath();
    ctx.arc(x - 9, groundY - h + 1, r * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The gardener stands on the path holding the selected tool, so the watering
// can is visibly in hand whenever the water tool is chosen.
function drawGardener(ctx, tool, fx) {
  const x = 120;
  const y = H - 14; // feet on the path
  const bob = Math.sin(fx.time / 400) * 1.5;
  // Legs and boots.
  ctx.fillStyle = '#4a5a8a';
  ctx.fillRect(x - 11, y - 34 + bob, 8, 26);
  ctx.fillRect(x + 3, y - 34 + bob, 8, 26);
  ctx.fillStyle = '#5a3d12';
  ctx.fillRect(x - 13, y - 9 + bob, 12, 6);
  ctx.fillRect(x + 2, y - 9 + bob, 12, 6);
  // Body (overalls) and shirt.
  ctx.fillStyle = '#e8b23a';
  roundRect(ctx, x - 15, y - 66 + bob, 30, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#4a5a8a';
  ctx.fillRect(x - 15, y - 44 + bob, 30, 12);
  // Head and straw hat.
  ctx.fillStyle = '#f2c894';
  ctx.beginPath();
  ctx.arc(x, y - 78 + bob, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8cf7a';
  ctx.fillRect(x - 18, y - 88 + bob, 36, 5);
  roundRect(ctx, x - 11, y - 99 + bob, 22, 12, 5);
  ctx.fill();
  // Arm reaching toward the tool.
  ctx.strokeStyle = '#f2c894';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 13, y - 58 + bob);
  ctx.lineTo(x + 28, y - 44 + bob);
  ctx.stroke();
  if (tool === 'water') drawWateringCan(ctx, x + 30, y - 46 + bob);
  else if (tool === 'plant') drawSeedPouch(ctx, x + 30, y - 46 + bob);
  else drawBasket(ctx, x + 30, y - 46 + bob);
  ctx.fillStyle = '#3a2c14';
  ctx.font = 'bold 13px Georgia, serif';
  const label = tool === 'water' ? 'Watering can in hand' : tool === 'plant' ? 'Seed pouch in hand' : 'Harvest basket in hand';
  ctx.fillText(label, x - 62, y - 106 + bob);
}

function drawWateringCan(ctx, x, y) {
  // Body.
  ctx.fillStyle = '#3f7fbf';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 26, y);
  ctx.lineTo(x + 22, y + 20);
  ctx.lineTo(x + 4, y + 20);
  ctx.closePath();
  ctx.fill();
  // Spout with rose head.
  ctx.strokeStyle = '#3f7fbf';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 24, y + 14);
  ctx.lineTo(x + 40, y + 4);
  ctx.stroke();
  ctx.fillStyle = '#2c5f8f';
  ctx.beginPath();
  ctx.arc(x + 42, y + 3, 5, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#2c5f8f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 13, y - 2, 10, Math.PI, 0);
  ctx.stroke();
}

function drawSeedPouch(ctx, x, y) {
  ctx.fillStyle = '#b0894a';
  ctx.beginPath();
  ctx.moveTo(x + 4, y);
  ctx.lineTo(x + 24, y);
  ctx.lineTo(x + 28, y + 20);
  ctx.lineTo(x, y + 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  ctx.beginPath();
  ctx.arc(x + 10, y + 8, 3, 0, Math.PI * 2);
  ctx.arc(x + 18, y + 12, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawBasket(ctx, x, y) {
  ctx.fillStyle = '#a8763e';
  ctx.beginPath();
  ctx.moveTo(x, y + 4);
  ctx.lineTo(x + 30, y + 4);
  ctx.lineTo(x + 25, y + 22);
  ctx.lineTo(x + 5, y + 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a5326';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 12);
  ctx.lineTo(x + 28, y + 12);
  ctx.stroke();
  ctx.fillStyle = '#e53935';
  ctx.beginPath();
  ctx.arc(x + 11, y + 2, 5, 0, Math.PI * 2);
  ctx.arc(x + 20, y + 1, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawDroplets(ctx, fx) {
  if (!fx.drops || fx.drops.length === 0) return;
  ctx.fillStyle = '#4db2ff';
  for (const d of fx.drops) {
    ctx.beginPath();
    ctx.ellipse(d.x, d.y, 3, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
