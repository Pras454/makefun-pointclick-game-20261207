// main.js — the adventure engine: walking, hotspots, dialogue with choices, the
// inventory strip, contextual hints, and the cursor that says what answers back.

import { W, H, SCENE_H, drawMira, drawBram, drawCat, drawItemIcon, roundRect, glow } from "./art.js";
import { paintHarbour, paintLoft, paintPier } from "./scenes.js";
import { ITEMS, HOTSPOTS, combineItems, hintFor } from "./story.js";
import * as audio from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const state = {
  scene: "harbour",
  flags: {},
  inventory: ["notebook", "matches"],
  selected: null,
  objective: "Talk to Bram the ferryman",
  mira: { x: 430, y: 552, targetX: null, face: 1, walkPhase: 0, walking: false, pending: null },
  mouse: { x: 640, y: 360, inside: false },
  hover: null,
  hoverItem: null,
  dialogue: null, // { lines, index, onDone } or { choice }
  queue: [],
  highlightUntil: 0,
  ended: false,
  startedAt: performance.now(),
  moves: 0,
};

const api = {
  get flags() { return state.flags; },
  say(lines, onDone = null) {
    state.queue.push({ lines, index: 0, onDone });
    pumpDialogue();
  },
  choice(prompt, options) {
    state.queue.push({ choice: { prompt, options } });
    pumpDialogue();
  },
  give(id) {
    if (!state.inventory.includes(id)) state.inventory.push(id);
  },
  take(id) {
    state.inventory = state.inventory.filter((i) => i !== id);
    if (state.selected === id) state.selected = null;
  },
  has(id) { return state.inventory.includes(id); },
  objective(text) { state.objective = text; },
  goto(scene, x) {
    state.scene = scene;
    state.mira.x = x;
    state.mira.targetX = null;
    state.mira.pending = null;
    state.mira.face = scene === "loft" ? -1 : 1;
  },
  sfx(name) {
    const fn = {
      click: audio.sfxClick, pickup: audio.sfxPickup, creak: audio.sfxCreak,
      splash: audio.sfxSplash, gull: audio.sfxGull, bell: () => audio.sfxBell(3),
      match: audio.sfxMatch,
    }[name];
    if (fn) fn();
  },
  wrongUse(itemId, target) {
    const name = ITEMS[itemId]?.name ?? itemId;
    api.say([["Mira", `The ${name.toLowerCase()} and ${target}? No — that is not how this story goes.`]]);
  },
  endGame() {
    state.ended = true;
  },
};

function pumpDialogue() {
  if (!state.dialogue && state.queue.length) state.dialogue = state.queue.shift();
}

function advanceDialogue() {
  const d = state.dialogue;
  if (!d || d.choice) return;
  audio.sfxClick();
  d.index++;
  if (d.index >= d.lines.length) {
    state.dialogue = null;
    if (d.onDone) d.onDone();
    pumpDialogue();
  }
}

function visibleHotspots() {
  return (HOTSPOTS[state.scene] ?? []).filter((h) => !h.when || h.when(state));
}

function hotspotAt(x, y) {
  return visibleHotspots().find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) ?? null;
}

// Inventory strip geometry, shared by drawing and clicking.
const SLOT = 76;
const SLOT_X = 26;
const SLOT_Y = SCENE_H + 22;
function itemAt(x, y) {
  if (y < SLOT_Y || y > SLOT_Y + SLOT) return null;
  const i = Math.floor((x - SLOT_X) / (SLOT + 12));
  if (i < 0 || i >= state.inventory.length) return null;
  const sx = SLOT_X + i * (SLOT + 12);
  if (x > sx + SLOT) return null;
  return state.inventory[i];
}

const BUTTONS = [
  { id: "hint", label: "Hint (H)", x: 1052, y: SCENE_H + 26, w: 92, h: 40 },
  { id: "sound", label: "Sound", x: 1156, y: SCENE_H + 26, w: 92, h: 40 },
];
function buttonAt(x, y) {
  return BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) ?? null;
}

let choiceRects = [];

function showHint() {
  state.highlightUntil = performance.now() + 2600;
  api.say([["", `Hint: ${hintFor(state)}`]]);
}

function useItemOnItem(a, b) {
  if (a === b) {
    api.say([["Mira", ITEMS[a].examine]]);
    return;
  }
  if (!combineItems(api, a, b)) {
    api.say([["Mira", `The ${ITEMS[a].name.toLowerCase()} and the ${ITEMS[b].name.toLowerCase()} have nothing to say to each other.`]]);
  }
  state.selected = null;
}

function onClick(x, y) {
  audio.ensureAudio();
  if (state.ended) {
    if (x > 490 && x < 790 && y > 470 && y < 530) location.reload();
    return;
  }
  const d = state.dialogue;
  if (d?.choice) {
    const hit = choiceRects.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (hit) {
      state.dialogue = null;
      audio.sfxClick();
      hit.option.run();
      pumpDialogue();
    }
    return;
  }
  if (d) {
    advanceDialogue();
    return;
  }
  const btn = buttonAt(x, y);
  if (btn?.id === "hint") return showHint();
  if (btn?.id === "sound") {
    const muted = audio.toggleMute();
    api.say([["", muted ? "Sound off. The harbour holds its breath." : "Sound on. Water, gulls, and one great bell."]]);
    return;
  }
  const item = itemAt(x, y);
  if (item) {
    audio.sfxClick();
    if (state.selected) useItemOnItem(state.selected, item);
    else state.selected = item;
    return;
  }
  if (y >= SCENE_H) {
    state.selected = null;
    return;
  }
  const spot = hotspotAt(x, y);
  state.moves++;
  if (spot) {
    const selected = state.selected;
    state.selected = null;
    state.mira.pending = () => spot.action(api, selected);
    state.mira.targetX = spot.walkX;
  } else {
    state.mira.pending = null;
    state.mira.targetX = Math.max(56, Math.min(W - 56, x));
  }
}

canvas.addEventListener("mousemove", (e) => {
  const r = canvas.getBoundingClientRect();
  state.mouse.x = ((e.clientX - r.left) / r.width) * W;
  state.mouse.y = ((e.clientY - r.top) / r.height) * H;
  state.mouse.inside = true;
  state.hover = state.mouse.y < SCENE_H ? hotspotAt(state.mouse.x, state.mouse.y) : null;
  state.hoverItem = itemAt(state.mouse.x, state.mouse.y);
});
canvas.addEventListener("mouseleave", () => { state.mouse.inside = false; state.hover = null; });
canvas.addEventListener("click", (e) => {
  const r = canvas.getBoundingClientRect();
  onClick(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
});
canvas.addEventListener("dblclick", () => {
  // Double-click: Mira hurries. Pacing never leaves you waiting.
  if (state.mira.targetX != null) state.mira.x += (state.mira.targetX - state.mira.x) * 0.72;
});
window.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "Enter") {
    e.preventDefault();
    audio.ensureAudio();
    if (state.dialogue && !state.dialogue.choice) advanceDialogue();
  }
  if (e.key === "h" || e.key === "H") showHint();
  if (e.key === "Escape") state.selected = null;
});

function update(dt) {
  const m = state.mira;
  if (m.targetX != null && !state.dialogue) {
    const dx = m.targetX - m.x;
    if (Math.abs(dx) < 6) {
      m.x = m.targetX;
      m.targetX = null;
      m.walking = false;
      const pending = m.pending;
      m.pending = null;
      if (pending) pending();
    } else {
      m.walking = true;
      m.face = dx > 0 ? 1 : -1;
      const speed = 330;
      m.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
      const before = Math.floor(m.walkPhase / Math.PI);
      m.walkPhase += dt * 11;
      if (Math.floor(m.walkPhase / Math.PI) !== before) audio.sfxStep();
    }
  } else {
    m.walking = false;
  }
}

function wrapText(text, maxWidth, font) {
  ctx.font = font;
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

const SPEAKER_COLORS = { Mira: "#f6c945", Bram: "#9fd0e8", "": "#cfe0d8" };

function drawDialogue(t) {
  const d = state.dialogue;
  choiceRects = [];
  if (!d) return;
  const x = 316, y = 452, w = 820, h = 132;
  ctx.save();
  ctx.fillStyle = "rgba(10,22,34,0.84)";
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = "rgba(246,201,69,0.55)";
  ctx.lineWidth = 2; ctx.stroke();
  if (d.choice) {
    ctx.fillStyle = "#f3e7cf";
    ctx.font = "italic 23px Georgia";
    ctx.textAlign = "left";
    ctx.fillText(d.choice.prompt, x + 30, y + 42);
    d.choice.options.forEach((option, i) => {
      const bx = x + 24 + i * 264, by = y + 60, bw = 248, bh = 52;
      const hot = state.mouse.x >= bx && state.mouse.x <= bx + bw && state.mouse.y >= by && state.mouse.y <= by + bh;
      ctx.fillStyle = hot ? "rgba(246,201,69,0.28)" : "rgba(255,255,255,0.08)";
      roundRect(ctx, bx, by, bw, bh, 10); ctx.fill();
      ctx.strokeStyle = "rgba(246,201,69,0.7)"; ctx.stroke();
      ctx.fillStyle = "#ffe9b0";
      ctx.font = "bold 21px Georgia";
      ctx.textAlign = "center";
      ctx.fillText(option.label, bx + bw / 2, by + 34);
      choiceRects.push({ x: bx, y: by, w: bw, h: bh, option });
    });
  } else {
    const [speaker, text] = d.lines[d.index];
    if (speaker) {
      ctx.fillStyle = SPEAKER_COLORS[speaker] ?? "#ffe9b0";
      ctx.font = "bold 20px Georgia";
      ctx.textAlign = "left";
      ctx.fillText(speaker.toUpperCase(), x + 30, y + 38);
    }
    ctx.fillStyle = "#f6efdd";
    const lines = wrapText(text, w - 70, "24px Georgia");
    ctx.font = "24px Georgia";
    lines.slice(0, 3).forEach((line, i) => ctx.fillText(line, x + 30, y + (speaker ? 74 : 56) + i * 31));
    const blink = Math.sin(t * 5) > 0;
    if (blink) {
      ctx.fillStyle = "#f6c945";
      ctx.beginPath();
      ctx.moveTo(x + w - 44, y + h - 26);
      ctx.lineTo(x + w - 26, y + h - 26);
      ctx.lineTo(x + w - 35, y + h - 12);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

function drawInventory(t) {
  const panel = ctx.createLinearGradient(0, SCENE_H, 0, H);
  panel.addColorStop(0, "#2c2114");
  panel.addColorStop(1, "#1a120a");
  ctx.fillStyle = panel;
  ctx.fillRect(0, SCENE_H, W, H - SCENE_H);
  ctx.fillStyle = "rgba(246,201,69,0.75)";
  ctx.fillRect(0, SCENE_H, W, 3);
  ctx.fillStyle = "#d9c9a8";
  ctx.font = "bold 15px Georgia";
  ctx.textAlign = "left";
  ctx.fillText("INVENTORY", SLOT_X + 2, SCENE_H + 18);
  state.inventory.forEach((id, i) => {
    const x = SLOT_X + i * (SLOT + 12);
    const selected = state.selected === id;
    const hot = state.hoverItem === id;
    ctx.fillStyle = selected ? "rgba(246,201,69,0.3)" : hot ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.06)";
    roundRect(ctx, x, SLOT_Y, SLOT, SLOT, 12); ctx.fill();
    ctx.strokeStyle = selected ? "#f6c945" : "rgba(217,201,168,0.4)";
    ctx.lineWidth = selected ? 3 : 1.6;
    ctx.stroke();
    drawItemIcon(ctx, id, x + SLOT / 2, SLOT_Y + SLOT / 2, t);
  });
  const labelId = state.hoverItem ?? state.selected;
  if (labelId) {
    ctx.fillStyle = "#ffe9b0";
    ctx.font = "bold 21px Georgia";
    ctx.fillText(ITEMS[labelId].name, SLOT_X + state.inventory.length * (SLOT + 12) + 18, SLOT_Y + 34);
    ctx.fillStyle = "#b9c9d6";
    ctx.font = "italic 16px Georgia";
    ctx.fillText(
      state.selected === labelId ? "Now click a hotspot — or another object." : "Click to select. Click again to examine.",
      SLOT_X + state.inventory.length * (SLOT + 12) + 18, SLOT_Y + 60,
    );
  }
  for (const b of BUTTONS) {
    const hot = state.mouse.x >= b.x && state.mouse.x <= b.x + b.w && state.mouse.y >= b.y && state.mouse.y <= b.y + b.h;
    ctx.fillStyle = hot ? "rgba(246,201,69,0.3)" : "rgba(255,255,255,0.08)";
    roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = "rgba(217,201,168,0.55)"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = "#f3e7cf";
    ctx.font = "bold 17px Georgia";
    ctx.textAlign = "center";
    ctx.fillText(b.id === "sound" && audio.isMuted() ? "Muted" : b.label, b.x + b.w / 2, b.y + 26);
  }
  ctx.fillStyle = "#8a97a3";
  ctx.font = "italic 15px Georgia";
  ctx.textAlign = "right";
  ctx.fillText("Click: walk & use · Space: dialogue · H: hint", W - 32, H - 14);
}

function drawObjective() {
  ctx.save();
  ctx.font = "bold 18px Georgia";
  const text = `Objective: ${state.objective}`;
  const w = ctx.measureText(text).width + 44;
  ctx.fillStyle = "rgba(10,22,34,0.72)";
  roundRect(ctx, 22, 18, w, 42, 21); ctx.fill();
  ctx.strokeStyle = "rgba(246,201,69,0.5)"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = "#ffe9b0";
  ctx.textAlign = "left";
  ctx.fillText(text, 44, 46);
  ctx.restore();
}

function drawTitle(t) {
  const age = (performance.now() - state.startedAt) / 1000;
  if (age > 7 || state.scene !== "harbour") return;
  const alpha = age < 5.5 ? 1 : 1 - (age - 5.5) / 1.5;
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(10,22,34,0.45)";
  roundRect(ctx, 340, 64, 600, 104, 18); ctx.fill();
  ctx.fillStyle = "#ffe9b0";
  ctx.font = "bold 44px Georgia";
  ctx.fillText("Mira and the Drowned Bell", W / 2, 116);
  ctx.fillStyle = "#d9e6ee";
  ctx.font = "italic 19px Georgia";
  ctx.fillText("a point and click adventure in Saltwick harbour", W / 2, 146);
  ctx.restore();
}

function drawCursor() {
  if (!state.mouse.inside) return;
  const { x, y } = state.mouse;
  ctx.save();
  const active = state.hover || state.hoverItem || buttonAt(x, y);
  ctx.strokeStyle = active ? "#f6c945" : "rgba(243,231,207,0.9)";
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, active ? 13 : 10, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = active ? "#f6c945" : "#f3e7cf";
  ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
  let label = null;
  if (state.hover) {
    label = state.selected
      ? `Use ${ITEMS[state.selected].name.toLowerCase()} on ${state.hover.label}`
      : `${state.hover.verb} ${state.hover.label}`;
  } else if (state.hoverItem) {
    label = ITEMS[state.hoverItem].name;
  }
  if (label) {
    ctx.font = "bold 18px Georgia";
    const w = ctx.measureText(label).width + 28;
    const lx = Math.min(x + 18, W - w - 10);
    const ly = Math.max(10, y - 46);
    ctx.fillStyle = "rgba(10,22,34,0.9)";
    roundRect(ctx, lx, ly, w, 34, 17); ctx.fill();
    ctx.strokeStyle = "rgba(246,201,69,0.7)"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = "#ffe9b0";
    ctx.textAlign = "left";
    ctx.fillText(label, lx + 14, ly + 23);
  }
  ctx.restore();
}

function drawEnding(t) {
  if (!state.ended) return;
  ctx.save();
  ctx.fillStyle = "rgba(8,16,28,0.55)";
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.fillStyle = "rgba(16,30,46,0.94)";
  roundRect(ctx, 300, 150, 680, 380, 22); ctx.fill();
  ctx.strokeStyle = "#f6c945"; ctx.lineWidth = 2.5; ctx.stroke();
  glow(ctx, W / 2, 250, 190, "rgba(255,205,120,0.45)", 0.6);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe9b0";
  ctx.font = "bold 46px Georgia";
  ctx.fillText("The Morning Star is home", W / 2, 238);
  ctx.fillStyle = "#e6dcc4";
  ctx.font = "23px Georgia";
  const lines = wrapText("The bell rang, the fog lifted, and Saltwick had breakfast. Bram kept his spectacles. Pickle kept the credit.", 560, "23px Georgia");
  lines.forEach((line, i) => ctx.fillText(line, W / 2, 292 + i * 32));
  ctx.fillStyle = "#b9c9d6";
  ctx.font = "italic 19px Georgia";
  ctx.fillText(`Finished in ${state.moves} clicks. Thanks for playing.`, W / 2, 420);
  ctx.fillStyle = "rgba(246,201,69,0.24)";
  roundRect(ctx, 490, 452, 300, 56, 14); ctx.fill();
  ctx.strokeStyle = "#f6c945"; ctx.stroke();
  ctx.fillStyle = "#ffe9b0";
  ctx.font = "bold 23px Georgia";
  ctx.fillText("Play again", W / 2, 488);
  ctx.restore();
}

function draw(t) {
  ctx.clearRect(0, 0, W, H);
  if (state.scene === "harbour") paintHarbour(ctx, t, state);
  else if (state.scene === "loft") paintLoft(ctx, t, state);
  else paintPier(ctx, t, state);

  if (performance.now() < state.highlightUntil) {
    ctx.save();
    ctx.strokeStyle = "rgba(246,201,69,0.9)";
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2.4;
    for (const h of visibleHotspots()) {
      roundRect(ctx, h.x, h.y, h.w, h.h, 12);
      ctx.stroke();
    }
    ctx.restore();
  } else if (state.hover && !state.dialogue) {
    ctx.save();
    ctx.strokeStyle = "rgba(255,233,176,0.55)";
    ctx.lineWidth = 2;
    roundRect(ctx, state.hover.x, state.hover.y, state.hover.w, state.hover.h, 12);
    ctx.stroke();
    ctx.restore();
  }

  const m = state.mira;
  if (state.scene === "harbour") {
    drawCat(ctx, 248, 442, { t });
    drawBram(ctx, 752, 552, { t, spectacles: state.flags.spectaclesReturned });
  } else if (state.scene === "pier") {
    drawCat(ctx, 248, 442, { t });
    drawBram(ctx, 552, 552, { t, spectacles: true });
  }
  drawMira(ctx, m.x, m.y, {
    face: m.face, walking: m.walking, walkPhase: m.walkPhase, t,
    holdingLantern: state.inventory.includes("lit-lantern"),
  });

  drawObjective();
  drawTitle(t);
  drawDialogue(t);
  drawInventory(t);
  drawEnding(t);
  drawCursor();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw(now / 1000);
  requestAnimationFrame(frame);
}

api.say([
  ["Mira", "Three mornings, no ferry, and a bell that will not ring. Right, Saltwick — let us find out why."],
  ["", "Click a hotspot to walk there and use it. Bram the ferryman is waiting by the winch."],
]);
requestAnimationFrame(frame);

// Exposed for local playtesting and screenshot staging.
window.__game = { state, api };
