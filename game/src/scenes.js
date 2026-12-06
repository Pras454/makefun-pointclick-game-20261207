// scenes.js — the three painted places: Saltwick harbour at dawn, the bell loft,
// and the pier at dusk. Each scene has one clear focal point and layered depth.

import { W, SCENE_H, skyGradient, brushBand, silhouette, roundRect, glow, fogDrift, vignette, drawGulls, drawLantern, seeded } from "./art.js";

function litWindow(ctx, x, y, w, h, warm = "#ffd98a") {
  ctx.fillStyle = warm;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(20,32,44,0.8)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();
}

function harbourHouses(ctx) {
  const houses = [
    [28, 300, 96, 150, "#2c4a63", "#1b2f42"],
    [118, 272, 84, 178, "#7a4a3a", "#4c2c22"],
    [196, 316, 104, 134, "#3c5f6e", "#243c48"],
    [294, 286, 78, 164, "#8a6a44", "#57401f"],
  ];
  for (const [x, y, w, h, wall, roof] of houses) {
    ctx.fillStyle = wall;
    ctx.fillRect(x, y, w, h);
    silhouette(ctx, [[x - 8, y], [x + w / 2, y - 44], [x + w + 8, y]], roof);
    litWindow(ctx, x + 14, y + 26, 20, 28);
    litWindow(ctx, x + w - 36, y + 26, 20, 28, "#ffe9b0");
    litWindow(ctx, x + w / 2 - 11, y + 78, 22, 30);
    ctx.fillStyle = "rgba(10,20,30,0.85)";
    ctx.fillRect(x + w / 2 - 13, y + h - 52, 26, 52);
  }
}

function lighthouse(ctx, t) {
  // The focal point of the harbour: a striped tower whose lamp has gone dark.
  const x = 1006;
  silhouette(ctx, [[x - 86, 500], [x - 40, 430], [x + 92, 430], [x + 128, 500]], "#22384c");
  for (let i = 0; i < 5; i++) {
    const y = 452 - i * 62;
    const wHalf = 52 - i * 4.5;
    ctx.fillStyle = i % 2 ? "#e8e0d0" : "#b5543c";
    ctx.beginPath();
    ctx.moveTo(x - wHalf, y);
    ctx.lineTo(x + wHalf, y);
    ctx.lineTo(x + wHalf - 4.5, y - 62);
    ctx.lineTo(x - wHalf + 4.5, y - 62);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#2c3e4f";
  ctx.fillRect(x - 40, 128, 80, 16);
  ctx.fillRect(x - 30, 84, 60, 46);
  ctx.fillStyle = "#7e97a5";
  ctx.fillRect(x - 22, 90, 44, 34);
  ctx.strokeStyle = "#22303c";
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 22, 90, 44, 34);
  silhouette(ctx, [[x - 38, 84], [x, 44], [x + 38, 84]], "#8a3b2c");
  // the bell chamber window, dark: the drowned bell waits inside
  ctx.fillStyle = "#16242f";
  roundRect(ctx, x - 17, 196, 34, 52, 16); ctx.fill();
  ctx.strokeStyle = "#e8e0d0"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#0d1822";
  ctx.beginPath(); ctx.ellipse(x, 226, 11, 15, 0, 0, Math.PI * 2); ctx.fill();
  // door at the base
  ctx.fillStyle = "#3a2a1c";
  roundRect(ctx, x - 24, 452, 48, 96, 20); ctx.fill();
  ctx.strokeStyle = "#191008"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#d9c27a";
  ctx.beginPath(); ctx.arc(x + 14, 502, 4, 0, Math.PI * 2); ctx.fill();
  glow(ctx, x, 108, 60, "rgba(190,214,226,0.35)", 0.35 + Math.sin(t * 1.3) * 0.05);
}

function fishingBoat(ctx, x, y, t, hull = "#8a3b2c", scale = 1) {
  const bob = Math.sin(t * 1.4 + x) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  silhouette(ctx, [[-86, 0], [86, 0], [58, 34], [-52, 34]], hull);
  ctx.fillStyle = "#e8e0d0";
  ctx.fillRect(-86, -8, 172, 9);
  ctx.strokeStyle = "#4c3826";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(-6, -104); ctx.stroke();
  ctx.strokeStyle = "rgba(240,240,230,0.75)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-6, -102); ctx.lineTo(58, -8); ctx.moveTo(-6, -102); ctx.lineTo(-66, -8); ctx.stroke();
  ctx.fillStyle = "#f0e6d2";
  ctx.beginPath();
  ctx.moveTo(0, -98); ctx.quadraticCurveTo(44, -58, 40, -12); ctx.lineTo(0, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#33506b";
  ctx.fillRect(-52, -34, 42, 28);
  litWindow(ctx, -44, -28, 15, 15);
  ctx.restore();
}

function crates(ctx) {
  const crate = (x, y, w, h, tone) => {
    ctx.fillStyle = tone;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "rgba(46,30,16,0.75)";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
    ctx.moveTo(x + 8, y); ctx.lineTo(x + 8, y + h);
    ctx.moveTo(x + w - 8, y); ctx.lineTo(x + w - 8, y + h);
    ctx.stroke();
  };
  crate(150, 492, 118, 58, "#8a6a44");
  crate(268, 500, 104, 50, "#77572f");
  crate(196, 438, 104, 56, "#96754c");
  // fish tails and ice in the open top crate
  ctx.fillStyle = "#cfe0e6";
  ctx.beginPath(); ctx.ellipse(248, 440, 46, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7e97a5";
  for (const [fx, fy, r] of [[222, 436, -0.5], [252, 432, 0.3], [278, 438, 0.8]]) {
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(r);
    silhouette(ctx, [[0, 0], [16, -9], [16, 9]], "#7e97a5");
    ctx.restore();
  }
  // barrels
  for (const bx of [96, 392]) {
    ctx.fillStyle = "#6e4f2a";
    ctx.beginPath(); ctx.ellipse(bx, 516, 27, 36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3c2a16"; ctx.lineWidth = 3;
    for (const by of [492, 516, 540]) { ctx.beginPath(); ctx.moveTo(bx - 26, by); ctx.lineTo(bx + 26, by); ctx.stroke(); }
  }
}

function noticeBoard(ctx) {
  ctx.fillStyle = "#4c3826";
  ctx.fillRect(462, 470, 10, 82);
  ctx.fillRect(548, 470, 10, 82);
  ctx.fillStyle = "#6e4f2a";
  roundRect(ctx, 438, 392, 144, 92, 6); ctx.fill();
  ctx.strokeStyle = "#38260f"; ctx.lineWidth = 4; ctx.stroke();
  silhouette(ctx, [[430, 394], [510, 362], [590, 394]], "#8a3b2c");
  ctx.fillStyle = "#f3e7cf";
  ctx.fillRect(452, 404, 52, 64);
  ctx.fillRect(516, 404, 52, 44);
  ctx.fillStyle = "#33506b";
  ctx.font = "bold 13px Georgia";
  ctx.textAlign = "center";
  ctx.fillText("FERRY", 478, 422);
  ctx.fillText("6 AM", 478, 440);
  ctx.fillStyle = "#b5543c";
  ctx.font = "bold 11px Georgia";
  ctx.fillText("FOG", 542, 420);
  ctx.fillText("BELL?", 542, 436);
  ctx.strokeStyle = "#8a97a3"; ctx.lineWidth = 2;
  for (const ly of [452, 460]) { ctx.beginPath(); ctx.moveTo(458, ly); ctx.lineTo(498, ly); ctx.stroke(); }
}

function winchAndTrap(ctx, t, raised) {
  const x = 856;
  ctx.strokeStyle = "#4c3826";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 26, 552); ctx.lineTo(x - 14, 452);
  ctx.moveTo(x + 34, 552); ctx.lineTo(x + 22, 452);
  ctx.stroke();
  ctx.fillStyle = "#6e4f2a";
  ctx.fillRect(x - 24, 438, 62, 20);
  ctx.strokeStyle = "#38260f"; ctx.lineWidth = 3; ctx.strokeRect(x - 24, 438, 62, 20);
  const trapY = raised ? 470 : 522;
  ctx.strokeStyle = "rgba(230,220,200,0.85)";
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x + 4, 448); ctx.lineTo(x + 4, trapY - 26); ctx.stroke();
  // lobster trap: slatted dome
  ctx.save();
  ctx.translate(x + 4, trapY);
  if (!raised) ctx.globalAlpha = 0.82;
  ctx.strokeStyle = "#8a6a44";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, 0, 52, 30, 0, Math.PI, Math.PI * 2); ctx.stroke();
  for (const rx of [-38, -19, 0, 19, 38]) {
    ctx.beginPath();
    ctx.moveTo(rx, 0);
    ctx.quadraticCurveTo(rx * 0.7, -30, 0, -32);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(0, 0, 52, 10, 0, 0, Math.PI * 2); ctx.stroke();
  if (raised) {
    // the dry store Bram stowed inside: rope coil and oil can, visible once raised
    ctx.strokeStyle = "#c8a061"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-18, -12, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(-18, -12, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#3f6b5a";
    roundRect(ctx, 8, -26, 20, 24, 3); ctx.fill();
    ctx.fillStyle = "#f3e7cf"; ctx.font = "bold 8px Georgia"; ctx.textAlign = "center";
    ctx.fillText("OIL", 18, -11);
  }
  ctx.restore();
  if (!raised) {
    ctx.strokeStyle = "rgba(220,238,244,0.55)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(x + 4, 528 + i * 7, 46 + i * 16 + Math.sin(t * 2 + i) * 4, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

export function paintHarbour(ctx, t, state) {
  skyGradient(ctx, [[0, "#274b63"], [0.38, "#5d8296"], [0.62, "#d9a05a"], [0.78, "#f2c078"], [1, "#e8a869"]]);
  glow(ctx, 560, 392, 260, "rgba(255,196,110,0.65)", 0.8);
  ctx.fillStyle = "#ffe3ae";
  ctx.beginPath(); ctx.arc(560, 392, 34, 0, Math.PI * 2); ctx.fill();
  brushBand(ctx, { y: 30, h: 240, colors: ["#ffffff", "#ffd9a0", "#9db8c6"], count: 70, seed: 11, alpha: 0.1 });
  silhouette(ctx, [[0, 402], [210, 330], [430, 388], [660, 344], [900, 396], [1280, 356], [1280, 452], [0, 452]], "#3c5a6e");
  silhouette(ctx, [[0, 436], [300, 392], [620, 430], [980, 398], [1280, 428], [1280, 500], [0, 500]], "#2c475c");
  harbourHouses(ctx);
  // water
  const water = ctx.createLinearGradient(0, 448, 0, 556);
  water.addColorStop(0, "#3d6a7e");
  water.addColorStop(1, "#22485e");
  ctx.fillStyle = water;
  ctx.fillRect(0, 448, W, 108);
  brushBand(ctx, { y: 452, h: 96, colors: ["#ffd9a0", "#bfe0ea", "#ffffff"], count: 120, seed: 23, alpha: 0.2, len: [26, 110] });
  // sun path on the water
  brushBand(ctx, { x: 470, y: 452, w: 190, h: 96, colors: ["#ffe3ae", "#ffb35c"], count: 46, seed: 31, alpha: 0.4, len: [18, 70] });
  fishingBoat(ctx, 668, 452, t, "#33506b", 0.72);
  // the ferry, a ghost in the fog, waiting for the bell
  ctx.save();
  ctx.globalAlpha = 0.34;
  silhouette(ctx, [[1090, 446], [1246, 446], [1222, 470], [1112, 470]], "#1d3448");
  ctx.fillStyle = "#1d3448";
  ctx.fillRect(1120, 412, 92, 34);
  ctx.fillRect(1186, 386, 14, 30);
  ctx.restore();
  lighthouse(ctx, t);
  // quay
  const quay = ctx.createLinearGradient(0, 500, 0, SCENE_H);
  quay.addColorStop(0, "#5d4a36");
  quay.addColorStop(1, "#3c2e20");
  ctx.fillStyle = quay;
  ctx.fillRect(0, 500, W, SCENE_H - 500);
  ctx.strokeStyle = "rgba(24,16,8,0.55)";
  ctx.lineWidth = 2;
  for (let px = 0; px < W; px += 86) { ctx.beginPath(); ctx.moveTo(px, 502); ctx.lineTo(px - 26, SCENE_H); ctx.stroke(); }
  for (const py of [524, 552, 580]) { ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(W, py); ctx.stroke(); }
  brushBand(ctx, { y: 504, h: 86, colors: ["#8a6a44", "#2c2014"], count: 50, seed: 41, alpha: 0.14, len: [30, 90] });
  crates(ctx);
  noticeBoard(ctx);
  winchAndTrap(ctx, t, state.flags.trapRaised);
  if (!state.flags.lanternTaken) {
    ctx.strokeStyle = "#2c3844"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(938, 428); ctx.lineTo(938, 452); ctx.stroke();
    drawLantern(ctx, 938, 474, t, false);
  }
  drawGulls(ctx, t);
  fogDrift(ctx, t, { y: 356, bands: 4, alpha: 0.12 });
  vignette(ctx);
}

function loftWindow(ctx, t) {
  // arched window onto fog and sea
  const x = 268, y = 96, w = 216, h = 300;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "#8fb0c0");
  g.addColorStop(0.62, "#d9c9a8");
  g.addColorStop(1, "#4a7186");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 56, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  brushBand(ctx, { x, y: y + 190, w, h: 100, colors: ["#ffffff", "#ffe3ae"], count: 34, seed: 53, alpha: 0.3, len: [20, 70] });
  fogDrift(ctx, t, { y: y + 120, bands: 3, alpha: 0.16 });
  ctx.restore();
  ctx.strokeStyle = "#3c2a16";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 56, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 16); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + 196); ctx.lineTo(x + w, y + 196);
  ctx.stroke();
}

function greatBell(ctx, t, state) {
  const cx = 690;
  const swing = state.flags.bellRung ? Math.sin(t * 2.6) * 0.09 : Math.sin(t * 0.7) * 0.008;
  ctx.save();
  ctx.translate(cx, 86);
  ctx.rotate(swing);
  // beam and wheel
  ctx.fillStyle = "#4c3826";
  ctx.fillRect(-190, -26, 380, 30);
  ctx.strokeStyle = "#38260f"; ctx.lineWidth = 3; ctx.strokeRect(-190, -26, 380, 30);
  ctx.strokeStyle = "#6e4f2a"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(0, 26, 46, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.4;
    ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(Math.cos(a) * 44, 26 + Math.sin(a) * 44); ctx.stroke();
  }
  // the bell itself: bronze, verdigris, one clear focal shape
  const bronze = ctx.createLinearGradient(-110, 60, 110, 300);
  bronze.addColorStop(0, "#8a6a34");
  bronze.addColorStop(0.35, "#c9a24e");
  bronze.addColorStop(0.62, "#7d6230");
  bronze.addColorStop(1, "#54401e");
  ctx.fillStyle = bronze;
  ctx.beginPath();
  ctx.moveTo(-34, 66);
  ctx.quadraticCurveTo(-40, 150, -78, 224);
  ctx.quadraticCurveTo(-104, 262, -118, 286);
  ctx.lineTo(118, 286);
  ctx.quadraticCurveTo(104, 262, 78, 224);
  ctx.quadraticCurveTo(40, 150, 34, 66);
  ctx.quadraticCurveTo(0, 50, -34, 66);
  ctx.fill();
  ctx.fillStyle = "rgba(94,140,124,0.28)";
  const rnd = seeded(67);
  for (let i = 0; i < 30; i++) {
    ctx.beginPath();
    ctx.ellipse(-80 + rnd() * 160, 112 + rnd() * 156, 4 + rnd() * 11, 3 + rnd() * 6, rnd(), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,232,170,0.65)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-52, 96);
  ctx.quadraticCurveTo(-66, 180, -92, 252);
  ctx.stroke();
  ctx.fillStyle = "#3c2c12";
  ctx.beginPath(); ctx.ellipse(0, 290, 118, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2c2010";
  ctx.beginPath(); ctx.arc(0, 306, 17, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // rope: frayed stub, or Mira's new rope running down to the floor
  ctx.strokeStyle = "#c8a061";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  if (state.flags.ropeAttached) {
    ctx.beginPath();
    ctx.moveTo(cx + 128, 150);
    ctx.quadraticCurveTo(cx + 150, 330, cx + 138, 520);
    ctx.stroke();
    ctx.fillStyle = "#8a6a34";
    ctx.beginPath(); ctx.arc(cx + 138, 528, 11, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx + 128, 150);
    ctx.quadraticCurveTo(cx + 142, 210, cx + 130, 258);
    ctx.stroke();
    ctx.lineWidth = 3;
    for (const dx of [-8, -3, 3, 8]) {
      ctx.beginPath(); ctx.moveTo(cx + 130, 258); ctx.lineTo(cx + 130 + dx, 282); ctx.stroke();
    }
  }
}

export function paintLoft(ctx, t, state) {
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, "#4a3826");
  wall.addColorStop(1, "#2e2114");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, SCENE_H);
  // stone courses and timber uprights
  ctx.strokeStyle = "rgba(16,10,4,0.4)";
  ctx.lineWidth = 2;
  for (let y = 44; y < 500; y += 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  const rnd = seeded(71);
  ctx.fillStyle = "rgba(255,220,170,0.05)";
  for (let i = 0; i < 60; i++) ctx.fillRect(rnd() * W, rnd() * 480, 40 + rnd() * 90, 20 + rnd() * 22);
  for (const bx of [120, 560, 1010, 1190]) {
    ctx.fillStyle = "#38260f";
    ctx.fillRect(bx, 0, 26, 520);
  }
  ctx.fillStyle = "#2c1c0c";
  ctx.fillRect(0, 0, W, 34);
  loftWindow(ctx, t);
  greatBell(ctx, t, state);
  // chart table with Bram's tide chart
  ctx.fillStyle = "#5d4226";
  ctx.fillRect(96, 452, 250, 18);
  ctx.fillRect(116, 470, 16, 92);
  ctx.fillRect(308, 470, 16, 92);
  ctx.fillStyle = "#f3e7cf";
  ctx.save();
  ctx.translate(222, 446); ctx.rotate(-0.03);
  ctx.fillRect(-96, -14, 192, 30);
  ctx.strokeStyle = "#7e97a5"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-88, 6);
  ctx.bezierCurveTo(-40, -10, 10, 12, 88, -4);
  ctx.stroke();
  ctx.fillStyle = "#33506b"; ctx.font = "bold 12px Georgia"; ctx.textAlign = "center";
  ctx.fillText("TIDES · SALTWICK", 0, 2);
  ctx.restore();
  // gears and spare rope on the left wall
  ctx.strokeStyle = "#7d6230"; ctx.lineWidth = 8;
  for (const [gx, gy, gr] of [[92, 210, 42], [150, 286, 30]]) {
    ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + t * 0.02;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr); ctx.stroke();
    }
  }
  // pigeons on the beam
  for (const [px, py] of [[530, 50], [566, 54], [850, 48]]) {
    ctx.fillStyle = "#8a97a3";
    ctx.beginPath(); ctx.ellipse(px, py, 15, 10, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(px + 13, py - 8 + Math.sin(t * 3 + px) * 1.6, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5d6b76";
    silhouette(ctx, [[px - 13, py], [px - 30, py + 6], [px - 12, py + 8]], "#5d6b76");
  }
  // floorboards and the stair down
  const floor = ctx.createLinearGradient(0, 500, 0, SCENE_H);
  floor.addColorStop(0, "#6e4f2a");
  floor.addColorStop(1, "#453015");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 500, W, SCENE_H - 500);
  ctx.strokeStyle = "rgba(24,16,8,0.6)"; ctx.lineWidth = 2;
  for (let px = 0; px < W; px += 104) { ctx.beginPath(); ctx.moveTo(px, 502); ctx.lineTo(px - 30, SCENE_H); ctx.stroke(); }
  silhouette(ctx, [[1120, 596], [1120, 470], [1210, 470], [1210, 596]], "#1d1308");
  ctx.strokeStyle = "#8a6a44"; ctx.lineWidth = 5;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(1126, 496 + i * 26); ctx.lineTo(1204, 496 + i * 26); ctx.stroke(); }
  ctx.fillStyle = "#f3e7cf"; ctx.font = "bold 13px Georgia"; ctx.textAlign = "center";
  ctx.fillText("DOWN", 1165, 462);
  // lantern light pooling on the floorboards
  glow(ctx, state.mira.x + 40, 470, 300, "rgba(255,190,90,0.4)", 0.55);
  vignette(ctx);
}

function ferry(ctx, t, arrived) {
  const x = arrived ? 830 : 1010;
  const y = 430 + Math.sin(t * 1.1) * 3;
  ctx.save();
  ctx.translate(x, y);
  glow(ctx, 0, -60, 300, "rgba(255,205,120,0.4)", 0.6);
  silhouette(ctx, [[-230, 30], [230, 30], [178, 84], [-172, 84]], "#22384c");
  ctx.fillStyle = "#b5543c";
  ctx.fillRect(-230, 18, 460, 14);
  ctx.fillStyle = "#e8e0d0";
  roundRect(ctx, -178, -64, 356, 84, 8); ctx.fill();
  ctx.fillStyle = "#33506b";
  ctx.fillRect(-178, -64, 356, 16);
  for (let i = 0; i < 9; i++) litWindow(ctx, -156 + i * 38, -36, 24, 30, i % 2 ? "#ffd98a" : "#ffe9b0");
  ctx.fillStyle = "#2c3e4f";
  ctx.fillRect(96, -128, 34, 68);
  ctx.fillStyle = "#b5543c";
  ctx.fillRect(96, -128, 34, 14);
  ctx.fillStyle = "rgba(240,240,235,0.5)";
  for (let i = 0; i < 4; i++) {
    const sy = -142 - i * 22 - (t * 14 + i * 9) % 18;
    ctx.beginPath(); ctx.ellipse(113 + i * 9, sy, 13 + i * 5, 8 + i * 3, 0, 0, Math.PI * 2); ctx.fill();
  }
  // gangplank and name board
  ctx.strokeStyle = "#6e4f2a"; ctx.lineWidth = 10; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-196, 26); ctx.lineTo(-292, 96); ctx.stroke();
  ctx.fillStyle = "#22384c";
  roundRect(ctx, -86, -104, 172, 34, 6); ctx.fill();
  ctx.fillStyle = "#f3e7cf"; ctx.font = "bold 21px Georgia"; ctx.textAlign = "center";
  ctx.fillText("MORNING STAR", 0, -80);
  ctx.restore();
}

export function paintPier(ctx, t, state) {
  skyGradient(ctx, [[0, "#2c2a52"], [0.4, "#6e4a63"], [0.68, "#c96f4a"], [0.86, "#f2a65a"], [1, "#e8895a"]]);
  glow(ctx, 330, 420, 280, "rgba(255,170,90,0.6)", 0.8);
  ctx.fillStyle = "#ffd9a0";
  ctx.beginPath(); ctx.arc(330, 420, 30, 0, Math.PI * 2); ctx.fill();
  brushBand(ctx, { y: 26, h: 260, colors: ["#ffffff", "#ffb3a0", "#8a7bb5"], count: 66, seed: 83, alpha: 0.1 });
  silhouette(ctx, [[0, 440], [260, 392], [560, 432], [900, 404], [1280, 436], [1280, 520], [0, 520]], "#3a3358");
  // lighthouse silhouette, lamp lit again
  ctx.fillStyle = "#241f3d";
  silhouette(ctx, [[118, 470], [138, 210], [176, 210], [196, 470]], "#241f3d");
  ctx.fillRect(132, 178, 50, 34);
  silhouette(ctx, [[126, 178], [157, 146], [188, 178]], "#241f3d");
  glow(ctx, 157, 195, 90, "rgba(255,220,150,0.8)", 0.85);
  ctx.fillStyle = "#ffe9b0";
  ctx.beginPath(); ctx.arc(157, 195, 11, 0, Math.PI * 2); ctx.fill();
  const beam = ctx.createLinearGradient(157, 195, 760, 300);
  beam.addColorStop(0, "rgba(255,233,176,0.34)");
  beam.addColorStop(1, "rgba(255,233,176,0)");
  ctx.fillStyle = beam;
  silhouette(ctx, [[157, 186], [780, 262], [780, 344], [157, 206]], beam);
  // water
  const water = ctx.createLinearGradient(0, 452, 0, 560);
  water.addColorStop(0, "#4a4a72");
  water.addColorStop(1, "#2c2a4c");
  ctx.fillStyle = water;
  ctx.fillRect(0, 452, W, 108);
  brushBand(ctx, { y: 456, h: 96, colors: ["#ffd9a0", "#b8b0e0", "#ffffff"], count: 110, seed: 97, alpha: 0.2, len: [24, 100] });
  brushBand(ctx, { x: 240, y: 456, w: 200, h: 96, colors: ["#ffe3ae", "#ff9a5c"], count: 42, seed: 101, alpha: 0.42, len: [16, 64] });
  ferry(ctx, t, state.flags.ferryArrived);
  // pier deck in the foreground
  const deck = ctx.createLinearGradient(0, 500, 0, SCENE_H);
  deck.addColorStop(0, "#5d4630");
  deck.addColorStop(1, "#382818");
  ctx.fillStyle = deck;
  ctx.fillRect(0, 500, W, SCENE_H - 500);
  ctx.strokeStyle = "rgba(20,12,6,0.6)"; ctx.lineWidth = 2;
  for (let px = 0; px < W; px += 92) { ctx.beginPath(); ctx.moveTo(px, 502); ctx.lineTo(px - 28, SCENE_H); ctx.stroke(); }
  for (const py of [526, 556, 584]) { ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(W, py); ctx.stroke(); }
  // mooring posts with lit lanterns
  for (const px of [300, 1086]) {
    ctx.fillStyle = "#3c2a16";
    ctx.fillRect(px - 7, 452, 14, 104);
    drawLantern(ctx, px, 436, t, true);
  }
  crates(ctx);
  drawGulls(ctx, t, [[520, 110], [640, 82]]);
  fogDrift(ctx, t, { y: 430, bands: 3, color: "240,220,210", alpha: 0.07 });
  vignette(ctx);
}
