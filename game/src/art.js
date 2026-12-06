// art.js — painterly canvas helpers and the cast: Mira in her yellow coat, Bram the
// ferryman, and Pickle the harbour cat. Everything is drawn, nothing is loaded.

export const W = 1280;
export const H = 720;
export const SCENE_H = 596; // painted scene above the inventory strip

// Deterministic pseudo-random so brushwork is stable frame to frame.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SCENE_H);
}

// Short horizontal brush strokes in a band: the "painted" texture of sky and water.
export function brushBand(ctx, { x = 0, y, w = W, h, colors, count = 90, seed = 7, alpha = 0.16, len = [40, 170] }) {
  const rnd = seeded(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const bx = x + rnd() * w;
    const by = y + rnd() * h;
    const bl = len[0] + rnd() * (len[1] - len[0]);
    ctx.globalAlpha = alpha * (0.4 + rnd() * 0.9);
    ctx.fillStyle = colors[Math.floor(rnd() * colors.length)];
    ctx.beginPath();
    ctx.ellipse(bx, by, bl / 2, 2.2 + rnd() * 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function silhouette(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function glow(ctx, x, y, radius, color, alpha = 0.5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

export function fogDrift(ctx, t, { y = 300, bands = 5, color = "226,236,240", alpha = 0.1 } = {}) {
  ctx.save();
  for (let i = 0; i < bands; i++) {
    const speed = 6 + i * 3.5;
    const offset = ((t * speed + i * 340) % (W + 700)) - 350;
    const by = y + i * 46 + Math.sin(t * 0.24 + i * 1.7) * 9;
    const g = ctx.createRadialGradient(offset, by, 10, offset, by, 360);
    g.addColorStop(0, `rgba(${color},${alpha})`);
    g.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(offset, by, 380, 44 + i * 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function vignette(ctx) {
  const g = ctx.createRadialGradient(W / 2, SCENE_H / 2, 340, W / 2, SCENE_H / 2, 880);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(4,10,18,0.42)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SCENE_H);
}

export function drawGulls(ctx, t, flock = [[240, 120], [330, 92], [920, 84]]) {
  ctx.save();
  ctx.strokeStyle = "rgba(240,246,248,0.9)";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  flock.forEach(([gx, gy], i) => {
    const x = gx + Math.sin(t * 0.32 + i * 2.1) * 46 + t * 2 % 30;
    const y = gy + Math.cos(t * 0.5 + i) * 10;
    const flap = Math.sin(t * 6 + i * 1.9) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 15, y + flap);
    ctx.quadraticCurveTo(x - 5, y - 6, x, y);
    ctx.quadraticCurveTo(x + 5, y - 6, x + 15, y + flap);
    ctx.stroke();
  });
  ctx.restore();
}

function shadowEllipse(ctx, x, y, rx) {
  ctx.save();
  ctx.fillStyle = "rgba(5,14,22,0.35)";
  ctx.beginPath();
  ctx.ellipse(x, y, rx, rx * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Mira: yellow raincoat silhouette, red scarf, dark bob. walkPhase drives legs and bob.
export function drawMira(ctx, x, y, { face = 1, walkPhase = 0, walking = false, scale = 1, holdingLantern = false, t = 0 } = {}) {
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 4 : Math.sin(t * 1.6) * 1.2;
  const swing = walking ? Math.sin(walkPhase) * 13 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(face * scale, scale);
  shadowEllipse(ctx, 0, bob + 2, 30);
  // legs and boots
  ctx.strokeStyle = "#26313d";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-4, -52); ctx.lineTo(-6 + swing, -6);
  ctx.moveTo(6, -52); ctx.lineTo(8 - swing, -6);
  ctx.stroke();
  ctx.fillStyle = "#7a2e22";
  ctx.fillRect(-14 + swing, -10, 18, 8);
  ctx.fillRect(2 - swing, -10, 18, 8);
  // coat: a clear bell silhouette, the focal colour of every scene
  const coat = ctx.createLinearGradient(0, -128, 0, -44);
  coat.addColorStop(0, "#f6c945");
  coat.addColorStop(1, "#dd9a1e");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-13, -126);
  ctx.quadraticCurveTo(0, -134, 14, -126);
  ctx.quadraticCurveTo(24, -88, 27, -46);
  ctx.quadraticCurveTo(0, -38, -27, -46);
  ctx.quadraticCurveTo(-23, -88, -13, -126);
  ctx.fill();
  ctx.strokeStyle = "rgba(122,74,10,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(2, -124); ctx.lineTo(4, -46); ctx.stroke();
  ctx.fillStyle = "#8a5a12";
  for (const by of [-108, -90, -72]) { ctx.beginPath(); ctx.arc(5, by, 2.6, 0, Math.PI * 2); ctx.fill(); }
  // arm (swings, or holds the lantern out)
  ctx.strokeStyle = "#e8ae2a";
  ctx.lineWidth = 10;
  ctx.beginPath();
  if (holdingLantern) {
    ctx.moveTo(10, -116); ctx.lineTo(34, -92);
  } else {
    ctx.moveTo(10, -116); ctx.lineTo(20 - swing * 0.7, -76);
  }
  ctx.stroke();
  ctx.fillStyle = "#f0c39a";
  ctx.beginPath(); ctx.arc(holdingLantern ? 36 : 21 - swing * 0.7, holdingLantern ? -90 : -74, 5.5, 0, Math.PI * 2); ctx.fill();
  if (holdingLantern) drawLantern(ctx, 42, -72, t, true);
  // head, bob hair, scarf
  ctx.fillStyle = "#f4c9a2";
  ctx.beginPath(); ctx.arc(2, -142, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2b2118";
  ctx.beginPath();
  ctx.arc(0, -147, 16.5, Math.PI * 0.92, Math.PI * 2.02);
  ctx.quadraticCurveTo(8, -152, -2, -150);
  ctx.quadraticCurveTo(-13, -148, -16, -140);
  ctx.quadraticCurveTo(-17, -128, -11, -123);
  ctx.quadraticCurveTo(-15, -134, -14, -146);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-13, -133, 5, 11, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1d2733";
  ctx.beginPath(); ctx.arc(9, -141, 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#b5543c";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(8, -134, 4.5, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  ctx.fillStyle = "#c33f2e";
  roundRect(ctx, -13, -130, 30, 10, 5); ctx.fill();
  const scarfWave = Math.sin(t * 3.1) * 3;
  ctx.beginPath();
  ctx.moveTo(-12, -122);
  ctx.quadraticCurveTo(-26, -112 + scarfWave, -30, -94 + scarfWave);
  ctx.lineTo(-18, -92);
  ctx.quadraticCurveTo(-16, -108, -8, -118);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Bram the ferryman: tall, stooped, white beard, oilskin cap, cane. He remembers you.
export function drawBram(ctx, x, y, { t = 0, scale = 1, spectacles = false } = {}) {
  const breathe = Math.sin(t * 1.25) * 1.4;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shadowEllipse(ctx, 0, 2, 34);
  ctx.strokeStyle = "#1c2733";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-6, -58); ctx.lineTo(-9, -6);
  ctx.moveTo(8, -58); ctx.lineTo(13, -6);
  ctx.stroke();
  ctx.fillStyle = "#141d27";
  ctx.fillRect(-19, -10, 20, 8);
  ctx.fillRect(5, -10, 20, 8);
  const coat = ctx.createLinearGradient(0, -150, 0, -50);
  coat.addColorStop(0, "#33506b");
  coat.addColorStop(1, "#1e3448");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-16, -146 + breathe);
  ctx.quadraticCurveTo(2, -156 + breathe, 18, -144 + breathe);
  ctx.quadraticCurveTo(27, -96, 25, -52);
  ctx.quadraticCurveTo(0, -44, -25, -52);
  ctx.quadraticCurveTo(-26, -98, -16, -146 + breathe);
  ctx.fill();
  // cane arm
  ctx.strokeStyle = "#2a465e";
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(14, -134 + breathe); ctx.lineTo(34, -96); ctx.stroke();
  ctx.strokeStyle = "#6e4f2a";
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(36, -100); ctx.lineTo(42, -2); ctx.stroke();
  ctx.beginPath(); ctx.arc(33, -102, 7, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
  // head, beard, cap
  ctx.fillStyle = "#e8b98d";
  ctx.beginPath(); ctx.arc(1, -164 + breathe, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e9e4d8";
  ctx.beginPath();
  ctx.moveTo(-13, -160 + breathe);
  ctx.quadraticCurveTo(-10, -128 + breathe, 2, -120 + breathe);
  ctx.quadraticCurveTo(15, -130 + breathe, 14, -160 + breathe);
  ctx.quadraticCurveTo(1, -150 + breathe, -13, -160 + breathe);
  ctx.fill();
  ctx.fillStyle = "#20303f";
  ctx.beginPath(); ctx.arc(-4, -166 + breathe, 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -166 + breathe, 2.1, 0, Math.PI * 2); ctx.fill();
  if (spectacles) {
    ctx.strokeStyle = "#d9c27a";
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(-4, -166 + breathe, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(8, -166 + breathe, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2, -166 + breathe); ctx.lineTo(2, -166 + breathe); ctx.stroke();
  }
  ctx.fillStyle = "#274b5e";
  ctx.beginPath();
  ctx.ellipse(1, -178 + breathe, 19, 9, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-19, -180 + breathe, 42, 5);
  ctx.restore();
}

// Pickle the harbour cat, sitting where the fish are.
export function drawCat(ctx, x, y, { t = 0, scale = 1 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shadowEllipse(ctx, 0, 1, 22);
  ctx.fillStyle = "#232a33";
  ctx.beginPath(); ctx.ellipse(0, -16, 17, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(3, -40, 12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-7, -48); ctx.lineTo(-9, -60); ctx.lineTo(1, -52);
  ctx.moveTo(8, -52); ctx.lineTo(15, -61); ctx.lineTo(16, -47);
  ctx.fill();
  const flick = Math.sin(t * 2.2) * 5;
  ctx.strokeStyle = "#232a33";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.quadraticCurveTo(-34, -4, -36, -22 + flick);
  ctx.stroke();
  ctx.fillStyle = "#f2c14e";
  ctx.beginPath(); ctx.arc(0, -41, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -41, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8e2d4";
  ctx.beginPath(); ctx.ellipse(4, -20, 6, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawLantern(ctx, x, y, t = 0, lit = false) {
  ctx.save();
  ctx.translate(x, y);
  if (lit) glow(ctx, 0, 0, 86 + Math.sin(t * 9) * 6, "rgba(255,190,90,0.55)", 0.75);
  ctx.strokeStyle = "#2c3844";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -22, 8, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#33424f";
  ctx.fillRect(-13, -16, 26, 6);
  ctx.fillRect(-13, 14, 26, 6);
  const glass = ctx.createLinearGradient(0, -12, 0, 14);
  if (lit) {
    glass.addColorStop(0, "#ffe9a8");
    glass.addColorStop(1, "#f59b2e");
  } else {
    glass.addColorStop(0, "#9db4bd");
    glass.addColorStop(1, "#5d7683");
  }
  ctx.fillStyle = glass;
  ctx.fillRect(-10, -10, 20, 24);
  if (lit) {
    ctx.fillStyle = "#fff6d8";
    ctx.beginPath();
    ctx.ellipse(0, 3 + Math.sin(t * 11) * 1.2, 4.2, 8, Math.sin(t * 7) * 0.14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#22303c";
  ctx.lineWidth = 2.4;
  ctx.strokeRect(-10, -10, 20, 24);
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 14); ctx.stroke();
  ctx.restore();
}

// Inventory icons, drawn small and readable in the strip.
export function drawItemIcon(ctx, id, x, y, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  switch (id) {
    case "notebook":
      ctx.fillStyle = "#7c3f2c"; roundRect(ctx, -17, -22, 34, 44, 4); ctx.fill();
      ctx.fillStyle = "#f3e7cf"; roundRect(ctx, -12, -17, 26, 34, 2); ctx.fill();
      ctx.strokeStyle = "#8a97a3"; ctx.lineWidth = 2;
      for (const ly of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(-7, ly); ctx.lineTo(9, ly); ctx.stroke(); }
      ctx.fillStyle = "#c33f2e"; ctx.fillRect(-17, -22, 6, 44);
      break;
    case "matches":
      ctx.fillStyle = "#b5543c"; roundRect(ctx, -20, -13, 40, 26, 3); ctx.fill();
      ctx.fillStyle = "#f3e7cf"; roundRect(ctx, -15, -8, 30, 16, 2); ctx.fill();
      ctx.strokeStyle = "#d9a05a"; ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-8, 5); ctx.lineTo(8, -5); ctx.stroke();
      ctx.fillStyle = "#c33f2e"; ctx.beginPath(); ctx.arc(10, -6, 3.6, 0, Math.PI * 2); ctx.fill();
      break;
    case "spectacles":
      ctx.strokeStyle = "#d9c27a"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-11, 0, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(12, 0, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1, -2); ctx.lineTo(2, -2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-21, -3); ctx.lineTo(-27, -9); ctx.moveTo(22, -3); ctx.lineTo(28, -9); ctx.stroke();
      break;
    case "crank":
      ctx.strokeStyle = "#8a97a3"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-16, 14); ctx.lineTo(2, -4); ctx.lineTo(18, -4); ctx.stroke();
      ctx.fillStyle = "#6e4f2a"; roundRect(ctx, 12, -16, 11, 24, 5); ctx.fill();
      ctx.fillStyle = "#5d6b76"; ctx.beginPath(); ctx.arc(-16, 14, 7, 0, Math.PI * 2); ctx.fill();
      break;
    case "rope":
      ctx.strokeStyle = "#c8a061"; ctx.lineWidth = 6;
      for (const r of [19, 13, 7]) { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(15, 12); ctx.quadraticCurveTo(27, 18, 30, 8); ctx.stroke();
      break;
    case "oil":
      ctx.fillStyle = "#3f6b5a"; roundRect(ctx, -14, -8, 28, 30, 4); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(8, -24); ctx.lineTo(14, -20); ctx.lineTo(6, -8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f3e7cf"; roundRect(ctx, -9, 0, 18, 13, 2); ctx.fill();
      ctx.fillStyle = "#3f6b5a"; ctx.font = "bold 10px Georgia"; ctx.textAlign = "center";
      ctx.fillText("OIL", 0, 10);
      break;
    case "lantern":
    case "lit-lantern":
      drawLantern(ctx, 0, 2, t, id === "lit-lantern");
      break;
    default:
      ctx.fillStyle = "#d9c27a";
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
