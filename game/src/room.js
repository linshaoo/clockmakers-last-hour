// The room itself: one frame, drawn every tick on a 1280x720 canvas.
// A clockmaker's workshop at night — moon window, star-chart painting,
// bookcase, desk, iron safe, vent, fuse box and a door with three locks.
// Everything is vector shapes; there are no image assets.

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function label(ctx, text, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

const BOOK_COLORS = ['#7a2e35', '#b8862f', '#1f6f6b', '#5b3a8e', '#31517d', '#8a5a33', '#476b3a', '#93385a'];

function drawWallAndFloor(ctx, t) {
  const wall = ctx.createLinearGradient(0, 54, 0, 540);
  wall.addColorStop(0, '#22304d');
  wall.addColorStop(0.55, '#2c3a58');
  wall.addColorStop(1, '#1c2740');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 54, 1280, 486);
  // damask diamonds, faint
  ctx.fillStyle = 'rgba(255,214,150,0.045)';
  for (let x = 30; x < 1280; x += 64) {
    for (let y = 92; y < 520; y += 64) {
      ctx.save();
      ctx.translate(x + ((y / 64) % 2) * 32, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-7, -7, 14, 14);
      ctx.restore();
    }
  }
  // wainscot
  ctx.fillStyle = '#17233c';
  ctx.fillRect(0, 470, 1280, 70);
  ctx.fillStyle = '#c9a35c';
  ctx.fillRect(0, 468, 1280, 3);
  for (let x = 24; x < 1280; x += 128) {
    ctx.strokeStyle = 'rgba(201,163,92,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, 482, 96, 46);
  }
  // floorboards in perspective
  const floor = ctx.createLinearGradient(0, 540, 0, 648);
  floor.addColorStop(0, '#5a3d26');
  floor.addColorStop(1, '#33200f');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 540, 1280, 108);
  for (let i = -8; i <= 8; i++) {
    line(ctx, 640 + i * 70, 540, 640 + i * 150, 648, 'rgba(0,0,0,0.35)', 3);
  }
  for (let y = 556; y < 648; y += 22) line(ctx, 0, y, 1280, y, 'rgba(0,0,0,0.22)', 2);
  // rug
  ctx.beginPath();
  ctx.moveTo(330, 648); ctx.lineTo(430, 556); ctx.lineTo(880, 556); ctx.lineTo(990, 648);
  ctx.closePath();
  ctx.fillStyle = '#6d2436';
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(392, 648); ctx.lineTo(478, 572); ctx.lineTo(842, 572); ctx.lineTo(922, 648);
  ctx.closePath();
  ctx.strokeStyle = 'rgba(255,220,160,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // moonlight pool
  const pool = ctx.createRadialGradient(300, 600, 20, 300, 600, 340);
  pool.addColorStop(0, 'rgba(190,220,255,0.20)');
  pool.addColorStop(1, 'rgba(190,220,255,0)');
  ctx.fillStyle = pool;
  ctx.fillRect(0, 520, 720, 128);
  // dust motes
  ctx.fillStyle = 'rgba(255,235,190,0.5)';
  for (let i = 0; i < 42; i++) {
    const x = (i * 173 + Math.sin(t / 1600 + i) * 14) % 1280;
    const y = 90 + ((i * 97 + t / 90) % 440);
    ctx.fillRect(x, y, 2, 2);
  }
}

function drawWindow(ctx, t) {
  // arched window, moon, rooftops
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(84, 372);
  ctx.lineTo(84, 190);
  ctx.arc(204, 190, 120, Math.PI, 0);
  ctx.lineTo(324, 372);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 70, 0, 372);
  sky.addColorStop(0, '#0a1730');
  sky.addColorStop(0.7, '#1d3560');
  sky.addColorStop(1, '#35507e');
  ctx.fillStyle = sky;
  ctx.fillRect(70, 60, 270, 320);
  for (let i = 0; i < 70; i++) {
    const x = 84 + ((i * 61) % 240);
    const y = 84 + ((i * 83) % 250);
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t / 700 + i * 1.7));
    ctx.fillStyle = `rgba(255,246,214,${tw})`;
    ctx.fillRect(x, y, i % 7 === 0 ? 3 : 2, i % 7 === 0 ? 3 : 2);
  }
  circle(ctx, 262, 132, 34, '#f6ead0');
  circle(ctx, 250, 122, 7, '#e2d2ae');
  circle(ctx, 274, 146, 5, '#e2d2ae');
  circle(ctx, 262, 132, 52, 'rgba(246,234,208,0.10)');
  // rooftops + chimneys
  ctx.fillStyle = '#0d1526';
  ctx.beginPath();
  ctx.moveTo(70, 372); ctx.lineTo(70, 322); ctx.lineTo(140, 296); ctx.lineTo(205, 322);
  ctx.lineTo(258, 300); ctx.lineTo(338, 330); ctx.lineTo(338, 372);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(112, 272, 16, 34);
  ctx.fillRect(282, 278, 14, 30);
  ctx.fillStyle = '#ffd98a';
  [[108, 338], [168, 346], [238, 340], [300, 352]].forEach(([x, y]) => ctx.fillRect(x, y, 9, 12));
  ctx.restore();
  // frame + mullions
  ctx.beginPath();
  ctx.moveTo(84, 372); ctx.lineTo(84, 190); ctx.arc(204, 190, 120, Math.PI, 0); ctx.lineTo(324, 372);
  ctx.strokeStyle = '#8a6a35';
  ctx.lineWidth = 12;
  ctx.stroke();
  line(ctx, 204, 74, 204, 372, '#8a6a35', 8);
  line(ctx, 84, 238, 324, 238, '#8a6a35', 7);
  line(ctx, 84, 314, 324, 314, '#8a6a35', 6);
  ctx.fillStyle = '#6e5327';
  ctx.fillRect(70, 368, 268, 14);
  // curtains
  ctx.fillStyle = '#5d1f33';
  ctx.beginPath();
  ctx.moveTo(66, 70); ctx.quadraticCurveTo(128, 190, 92, 386); ctx.lineTo(52, 386); ctx.quadraticCurveTo(44, 200, 66, 70);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(342, 70); ctx.quadraticCurveTo(284, 190, 318, 386); ctx.lineTo(358, 386); ctx.quadraticCurveTo(364, 200, 342, 70);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(84, 300, 26, 8);
  ctx.fillRect(302, 300, 26, 8);
}

function drawTelescopeAndPlant(ctx, S, t) {
  // telescope aimed at the moon
  ctx.save();
  ctx.translate(300, 430);
  ctx.rotate(-0.62);
  const tube = ctx.createLinearGradient(0, -18, 0, 18);
  tube.addColorStop(0, '#d9b96a');
  tube.addColorStop(0.5, '#8a6a35');
  tube.addColorStop(1, '#5c451e');
  ctx.fillStyle = tube;
  rr(ctx, -30, -17, 190, 34, 14); ctx.fill();
  ctx.fillStyle = '#2c3a58';
  rr(ctx, 128, -21, 34, 42, 8); ctx.fill();
  ctx.fillStyle = '#bfe0ff';
  circle(ctx, 162, 0, 12, '#bfe0ff');
  ctx.fillStyle = '#3a2c14';
  rr(ctx, -58, -8, 30, 16, 6); ctx.fill();
  ctx.restore();
  line(ctx, 300, 438, 252, 548, '#4a3517', 9);
  line(ctx, 300, 438, 348, 548, '#4a3517', 9);
  line(ctx, 300, 438, 300, 552, '#5c451e', 8);
  circle(ctx, 300, 436, 13, '#c9a35c');
  // plant pot — something glints in the soil
  ctx.fillStyle = '#9a4a2e';
  ctx.beginPath();
  ctx.moveTo(52, 486); ctx.lineTo(150, 486); ctx.lineTo(136, 556); ctx.lineTo(66, 556);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b85c38';
  rr(ctx, 44, 468, 114, 24, 6); ctx.fill();
  ctx.fillStyle = '#2e1c10';
  ctx.beginPath(); ctx.ellipse(101, 472, 48, 9, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34 + Math.sin(t / 1400 + i) * 0.03;
    const len = 74 + (i % 3) * 22;
    const x2 = 101 + Math.cos(a) * len;
    const y2 = 468 + Math.sin(a) * len;
    line(ctx, 101, 468, x2, y2, '#2f6b46', 5);
    ctx.save();
    ctx.translate(x2, y2);
    ctx.rotate(a + 0.7);
    ctx.fillStyle = i % 2 ? '#3d8a58' : '#2f6b46';
    ctx.beginPath(); ctx.ellipse(0, 0, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (!S.gotCopper) {
    const glint = 0.55 + 0.45 * Math.sin(t / 260);
    ctx.save();
    ctx.globalAlpha = glint;
    label(ctx, '✦', 132, 458, 26, '#ffe9a8');
    ctx.restore();
    circle(ctx, 128, 466, 6, '#e8a558');
  }
}

function drawPainting(ctx, t) {
  // star-chart painting: nine moths around a crescent — a clue in plain sight
  ctx.fillStyle = '#8a6a35';
  rr(ctx, 372, 88, 196, 172, 8); ctx.fill();
  ctx.fillStyle = '#d9b96a';
  rr(ctx, 380, 96, 180, 156, 5); ctx.fill();
  const sky = ctx.createLinearGradient(0, 104, 0, 244);
  sky.addColorStop(0, '#14264a');
  sky.addColorStop(1, '#2c4470');
  ctx.fillStyle = sky;
  rr(ctx, 388, 104, 164, 140, 4); ctx.fill();
  circle(ctx, 470, 158, 30, '#f2e3bc');
  circle(ctx, 484, 148, 26, '#1c315c');
  const moths = [[414, 128], [448, 116], [500, 120], [530, 150], [522, 196], [492, 222], [448, 224], [414, 200], [406, 162]];
  moths.forEach(([x, y], i) => {
    const flap = Math.sin(t / 180 + i * 2) * 0.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(flap * 0.4);
    ctx.fillStyle = '#f4d98c';
    ctx.beginPath(); ctx.ellipse(-7, 0, 8, 4.5, -0.6 - flap, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(7, 0, 8, 4.5, 0.6 + flap, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a35';
    ctx.beginPath(); ctx.ellipse(0, 0, 2.6, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = 'rgba(255,246,214,0.8)';
    ctx.fillRect(396 + ((i * 47) % 148), 112 + ((i * 31) % 124), 2, 2);
  }
  label(ctx, 'NINE MOTHS, ONE MOON', 470, 236, 12, '#e8d9ae');
}

function drawClock(ctx, t) {
  circle(ctx, 632, 138, 54, '#8a6a35');
  circle(ctx, 632, 138, 47, '#f2e7cd');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    line(ctx,
      632 + Math.sin(a) * (big ? 36 : 40), 138 - Math.cos(a) * (big ? 36 : 40),
      632 + Math.sin(a) * 44, 138 - Math.cos(a) * 44, '#4a3517', big ? 4 : 2);
  }
  label(ctx, '12', 632, 104, 15, '#4a3517');
  label(ctx, '6', 632, 174, 15, '#4a3517');
  // stopped at 4:17 — the keypad remembers
  const hourA = ((4 + 17 / 60) / 12) * Math.PI * 2;
  const minA = (17 / 60) * Math.PI * 2;
  line(ctx, 632, 138, 632 + Math.sin(minA) * 40, 138 - Math.cos(minA) * 40, '#7a2e35', 4);
  line(ctx, 632, 138, 632 + Math.sin(hourA) * 24, 138 - Math.cos(hourA) * 24, '#2c2110', 8);
  const secA = ((t / 1000) % 60) / 60 * Math.PI * 2;
  line(ctx, 632, 138, 632 + Math.sin(secA) * 40, 138 - Math.cos(secA) * 40, '#b03a3a', 2);
  circle(ctx, 632, 138, 5, '#8a6a35');
  // pendulum case below
  ctx.fillStyle = '#5c451e';
  rr(ctx, 606, 192, 52, 92, 8); ctx.fill();
  ctx.fillStyle = 'rgba(190,220,255,0.16)';
  rr(ctx, 613, 199, 38, 78, 5); ctx.fill();
  const swing = Math.sin(t / 620) * 0.42;
  line(ctx, 632, 202, 632 + Math.sin(swing) * 62, 202 + Math.cos(swing) * 62, '#c9a35c', 3);
  circle(ctx, 632 + Math.sin(swing) * 62, 202 + Math.cos(swing) * 62, 11, '#d9b96a');
}

function drawBookcase(ctx) {
  ctx.fillStyle = '#4a3018';
  rr(ctx, 700, 84, 188, 362, 6); ctx.fill();
  ctx.fillStyle = '#5d3f20';
  rr(ctx, 710, 94, 168, 342, 4); ctx.fill();
  const special = [0, 1, 2, 3]; // crimson, amber, teal, violet carry a moth glyph
  for (let shelf = 0; shelf < 4; shelf++) {
    const y = 112 + shelf * 84;
    let x = 718;
    let idx = 0;
    while (x < 852) {
      const w = 15 + ((shelf * 7 + idx * 11) % 9);
      const h = 56 + ((shelf * 13 + idx * 7) % 12);
      const isSpecial = shelf === 1 && idx >= 2 && idx <= 5;
      ctx.fillStyle = isSpecial ? BOOK_COLORS[special[idx - 2]] : BOOK_COLORS[(shelf * 3 + idx) % BOOK_COLORS.length];
      rr(ctx, x, y + 68 - h, w, h, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,235,190,0.75)';
      ctx.fillRect(x + 2, y + 74 - h, w - 4, 2);
      ctx.fillRect(x + 2, y + 60, w - 4, 2);
      if (isSpecial) label(ctx, '🦋', x + w / 2, y + 38, 11, '#ffe9a8');
      x += w + 3;
      idx++;
    }
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(710, y + 68, 168, 9);
  }
  // globe on top shelf corner
  circle(ctx, 852, 128, 19, '#31517d');
  ctx.fillStyle = '#476b3a';
  ctx.beginPath(); ctx.ellipse(845, 122, 9, 6, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(860, 136, 7, 5, -0.4, 0, Math.PI * 2); ctx.fill();
}

function drawDesk(ctx, S, t) {
  // desk body + drawer
  ctx.fillStyle = '#5d3f20';
  rr(ctx, 356, 402, 330, 20, 5); ctx.fill();
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(368, 422, 22, 122);
  ctx.fillRect(652, 422, 22, 122);
  ctx.fillStyle = '#54381c';
  rr(ctx, 398, 426, 246, 74, 6); ctx.fill();
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 2;
  rr(ctx, 408, 434, 226, 58, 5); ctx.stroke();
  if (S.drawerOpen) {
    ctx.fillStyle = '#2e1c10';
    rr(ctx, 414, 440, 214, 46, 4); ctx.fill();
    label(ctx, S.gotScrewdriver ? 'empty but for dust' : 'a screwdriver + a note', 521, 463, 15, '#e8d9ae');
  } else {
    circle(ctx, 521, 452, 9, '#c9a35c');
    circle(ctx, 521, 452, 4, '#2e1c10');
    label(ctx, 'locked drawer', 521, 478, 13, 'rgba(232,217,174,0.8)');
  }
  // lamp with warm glow
  const flicker = 0.9 + Math.sin(t / 90) * 0.04 + Math.sin(t / 37) * 0.03;
  const glow = ctx.createRadialGradient(430, 330, 8, 430, 330, 190 * flicker);
  glow.addColorStop(0, 'rgba(255,196,96,0.42)');
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(220, 130, 430, 330);
  line(ctx, 430, 402, 430, 348, '#2e2a24', 7);
  ctx.fillStyle = '#1f6f6b';
  ctx.beginPath();
  ctx.moveTo(392, 348); ctx.lineTo(468, 348); ctx.lineTo(448, 306); ctx.lineTo(412, 306);
  ctx.closePath(); ctx.fill();
  circle(ctx, 430, 350, 10, '#ffd98a');
  ctx.fillStyle = '#2e2a24';
  ctx.beginPath(); ctx.ellipse(430, 404, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  // papers, gears, teacup, pocket watch
  ctx.save();
  ctx.translate(548, 392); ctx.rotate(-0.08);
  ctx.fillStyle = '#efe3c2'; ctx.fillRect(-46, -12, 92, 24);
  ctx.strokeStyle = 'rgba(90,70,40,0.6)';
  for (let i = 0; i < 3; i++) line(ctx, -38, -5 + i * 7, 36, -5 + i * 7, 'rgba(90,70,40,0.55)', 2);
  ctx.restore();
  [[612, 388, 17], [640, 396, 12]].forEach(([x, y, r], gi) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t / (gi ? -2600 : 3400));
    ctx.fillStyle = '#c9a35c';
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate((i / 8) * Math.PI * 2); ctx.fillRect(-3, -r - 4, 6, 8); ctx.restore();
    }
    circle(ctx, 0, 0, r, '#c9a35c');
    circle(ctx, 0, 0, r * 0.42, '#4a3018');
    ctx.restore();
  });
  ctx.fillStyle = '#e8eef4';
  ctx.beginPath(); ctx.ellipse(492, 394, 17, 9, 0, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#e8eef4'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(510, 390, 7, -1.1, 1.1); ctx.stroke();
  circle(ctx, 664, 384, 13, '#d9b96a');
  circle(ctx, 664, 384, 10, '#f2e7cd');
  line(ctx, 664, 384, 664, 376, '#4a3517', 2);
  line(ctx, 664, 384, 670, 387, '#4a3517', 2);
}

function drawVentAndFuse(ctx, S, t) {
  // vent with four screws
  ctx.fillStyle = '#39445c';
  rr(ctx, 904, 108, 92, 76, 6); ctx.fill();
  ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 2;
  rr(ctx, 904, 108, 92, 76, 6); ctx.stroke();
  if (S.ventOpen) {
    ctx.fillStyle = '#0a0f1c';
    rr(ctx, 912, 116, 76, 60, 4); ctx.fill();
    label(ctx, S.gotFuse ? 'dark + empty' : 'something glass…', 950, 146, 13, '#9fb6d9');
  } else {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#222c42';
      rr(ctx, 916, 120 + i * 13, 68, 7, 3); ctx.fill();
    }
    [[914, 118], [986, 118], [914, 174], [986, 174]].forEach(([x, y]) => {
      circle(ctx, x, y, 5, '#d9d9d9');
      line(ctx, x - 3, y, x + 3, y, '#555', 2);
    });
  }
  label(ctx, 'VENT', 950, 198, 12, 'rgba(232,217,174,0.75)');
  // fuse box
  ctx.fillStyle = S.fuseIn ? '#274d3d' : '#4d2730';
  rr(ctx, 912, 228, 76, 104, 8); ctx.fill();
  ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 2;
  rr(ctx, 912, 228, 76, 104, 8); ctx.stroke();
  label(ctx, '⚡', 950, 252, 24, S.fuseIn ? '#ffe9a8' : '#8a7a6a');
  if (S.fuseIn) {
    const pulse = 0.6 + 0.4 * Math.sin(t / 300);
    ctx.save(); ctx.globalAlpha = pulse;
    circle(ctx, 950, 292, 9, '#7dffb0');
    ctx.restore();
    label(ctx, 'POWER ON', 950, 316, 12, '#b9ffd2');
  } else {
    circle(ctx, 950, 292, 9, '#5a4a4a');
    label(ctx, 'NO FUSE', 950, 316, 12, '#e8b4b4');
  }
}

function drawSafe(ctx, S) {
  ctx.fillStyle = '#232b3a';
  rr(ctx, 892, 392, 122, 152, 10); ctx.fill();
  ctx.strokeStyle = '#8a97ad'; ctx.lineWidth = 3;
  rr(ctx, 892, 392, 122, 152, 10); ctx.stroke();
  ctx.fillStyle = '#2e3850';
  rr(ctx, 904, 404, 98, 128, 8); ctx.fill();
  if (S.safeOpen) {
    ctx.fillStyle = '#0a0f1c';
    rr(ctx, 912, 412, 82, 112, 6); ctx.fill();
    label(ctx, S.gotBrass ? 'empty' : 'brass + crank!', 953, 468, 15, '#ffe9a8');
    // swung door
    ctx.fillStyle = '#39445c';
    ctx.beginPath();
    ctx.moveTo(1002, 404); ctx.lineTo(1032, 424); ctx.lineTo(1032, 516); ctx.lineTo(1002, 532);
    ctx.closePath(); ctx.fill();
  } else {
    circle(ctx, 953, 456, 34, '#39445c');
    circle(ctx, 953, 456, 27, '#d9d9d9');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      line(ctx, 953 + Math.sin(a) * 20, 456 - Math.cos(a) * 20, 953 + Math.sin(a) * 25, 456 - Math.cos(a) * 25, '#39445c', 3);
    }
    line(ctx, 953, 456, 953, 434, '#b03a3a', 4);
    circle(ctx, 953, 456, 7, '#39445c');
    // four gem lights
    ['#c23b4e', '#e8a33d', '#2fa8a0', '#8e6cc9'].forEach((c, i) => {
      circle(ctx, 920 + i * 22, 512, 7, S.gemStep > i ? c : '#4a5468');
    });
    label(ctx, 'DIAL SAFE', 953, 414, 12, '#c9d4e8');
  }
}

function drawDoor(ctx, S, t) {
  const open = S.escaped;
  // dawn beyond
  if (open) {
    const dawn = ctx.createLinearGradient(0, 80, 0, 560);
    dawn.addColorStop(0, '#ffe3ae');
    dawn.addColorStop(0.55, '#ffb37a');
    dawn.addColorStop(1, '#e87a5a');
    ctx.fillStyle = dawn;
    rr(ctx, 1046, 84, 196, 476, 90); ctx.fill();
    circle(ctx, 1144, 330, 44, '#fff3d0');
    ctx.fillStyle = 'rgba(90,50,60,0.75)';
    ctx.beginPath();
    ctx.moveTo(1046, 560); ctx.lineTo(1046, 470); ctx.lineTo(1120, 430); ctx.lineTo(1190, 468); ctx.lineTo(1242, 448); ctx.lineTo(1242, 560);
    ctx.closePath(); ctx.fill();
  }
  // frame
  ctx.beginPath();
  ctx.moveTo(1036, 562);
  ctx.lineTo(1036, 190);
  ctx.arc(1144, 190, 108, Math.PI, 0);
  ctx.lineTo(1252, 562);
  ctx.strokeStyle = '#8a6a35';
  ctx.lineWidth = 14;
  ctx.stroke();
  if (!open) {
    const wood = ctx.createLinearGradient(1046, 0, 1242, 0);
    wood.addColorStop(0, '#4a2c18');
    wood.addColorStop(0.5, '#654023');
    wood.addColorStop(1, '#422712');
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(1046, 560); ctx.lineTo(1046, 194); ctx.arc(1144, 194, 98, Math.PI, 0); ctx.lineTo(1242, 560);
    ctx.closePath(); ctx.clip();
    ctx.fillStyle = wood;
    ctx.fillRect(1040, 80, 210, 490);
    for (let x = 1078; x < 1242; x += 36) line(ctx, x, 90, x, 560, 'rgba(0,0,0,0.35)', 3);
    // iron bands
    [250, 400, 510].forEach((y) => {
      ctx.fillStyle = '#232b3a';
      ctx.fillRect(1046, y, 196, 20);
      for (let x = 1064; x < 1240; x += 34) circle(ctx, x, y + 10, 4, '#8a97ad');
    });
    // round window with moth
    circle(ctx, 1144, 176, 42, '#14264a');
    circle(ctx, 1144, 176, 42, null);
    ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(1144, 176, 42, 0, Math.PI * 2); ctx.stroke();
    label(ctx, '🦋', 1144, 178, 34, '#f4d98c');
    ctx.restore();
    // chain across (bolt lock)
    if (!S.boltOff) {
      ctx.strokeStyle = '#aab6c8';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(1048, 330);
      ctx.quadraticCurveTo(1144, 372, 1240, 330);
      ctx.stroke();
      for (let i = 0; i <= 10; i++) {
        const x = 1056 + i * 17.6;
        const y = 332 + Math.sin((i / 10) * Math.PI) * 26;
        ctx.save(); ctx.translate(x, y); ctx.rotate(i % 2 ? 0.7 : -0.7);
        ctx.strokeStyle = '#d7dee9'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, 0, 9, 5, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      rr(ctx, 1122, 352, 44, 40, 7);
      ctx.fillStyle = '#39445c'; ctx.fill();
      ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 3; ctx.stroke();
      circle(ctx, 1144, 368, 7, '#0a0f1c');
      label(ctx, 'BOLT', 1144, 384, 10, '#ffe9a8');
    }
    // brass keyhole plate
    rr(ctx, 1062, 428, 46, 64, 10);
    ctx.fillStyle = S.keyTurned ? '#2f7a4d' : '#8a6a35'; ctx.fill();
    circle(ctx, 1085, 452, 10, '#0a0f1c');
    ctx.fillStyle = '#0a0f1c';
    ctx.fillRect(1080, 452, 10, 20);
    label(ctx, S.keyTurned ? 'KEY ✓' : 'KEY', 1085, 484, 11, '#fff3d0');
    // keypad panel
    rr(ctx, 1176, 424, 58, 86, 9);
    ctx.fillStyle = '#1c2436'; ctx.fill();
    ctx.strokeStyle = S.keypadOk ? '#2f7a4d' : (S.fuseIn ? '#7dffb0' : '#5a6a84');
    ctx.lineWidth = 3; ctx.stroke();
    rr(ctx, 1184, 432, 42, 20, 4);
    ctx.fillStyle = S.fuseIn ? '#b9ffd2' : '#39445c'; ctx.fill();
    label(ctx, S.keypadOk ? 'OPEN' : (S.fuseIn ? (S.code || '····') : '----'), 1205, 443, 13, '#14301f');
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        circle(ctx, 1192 + c * 13, 466 + r * 14, 5, '#39445c');
      }
    }
    label(ctx, S.keypadOk ? 'CODE ✓' : 'CODE', 1205, 502, 10, '#c9d4e8');
    // crank socket
    circle(ctx, 1144, 478, 17, S.boltOff ? '#2f7a4d' : '#39445c');
    ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(1144, 478, 17, 0, Math.PI * 2); ctx.stroke();
    if (S.crankIn) {
      const a = S.boltOff ? 2.4 : -0.6 + Math.sin(t / 500) * 0.05;
      line(ctx, 1144, 478, 1144 + Math.cos(a) * 34, 478 + Math.sin(a) * 34, '#d9b96a', 8);
      circle(ctx, 1144 + Math.cos(a) * 38, 478 + Math.sin(a) * 38, 9, '#8a4a2e');
    } else {
      ctx.fillStyle = '#0a0f1c';
      ctx.fillRect(1136, 470, 16, 16);
    }
    label(ctx, S.boltOff ? 'BOLT ✓' : 'CRANK', 1144, 508, 10, '#ffe9a8');
  } else {
    // swung-open door edge
    ctx.fillStyle = '#54381c';
    ctx.beginPath();
    ctx.moveTo(1242, 150); ctx.lineTo(1274, 196); ctx.lineTo(1274, 560); ctx.lineTo(1242, 560);
    ctx.closePath(); ctx.fill();
  }
}

function drawCat(ctx, t) {
  // sleeping cat on the rug, tail tip twitching
  ctx.save();
  ctx.translate(884, 614);
  ctx.fillStyle = '#2e2a33';
  ctx.beginPath(); ctx.ellipse(0, 0, 52, 24, 0, 0, Math.PI * 2); ctx.fill();
  circle(ctx, -44, -10, 20, '#2e2a33');
  ctx.beginPath();
  ctx.moveTo(-58, -24); ctx.lineTo(-52, -42); ctx.lineTo(-42, -26);
  ctx.moveTo(-40, -27); ctx.lineTo(-30, -42); ctx.lineTo(-26, -22);
  ctx.fill();
  ctx.strokeStyle = '#2e2a33';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(48, 6);
  ctx.quadraticCurveTo(84, 2, 88, -16 + Math.sin(t / 700) * 6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,180,0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(-50, -10, 6, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.beginPath(); ctx.arc(-36, -10, 6, 0.3, Math.PI - 0.3); ctx.stroke();
  label(ctx, 'z', -66, -44 + Math.sin(t / 800) * 3, 16, 'rgba(200,220,255,0.8)');
  label(ctx, 'Z', -80, -62 + Math.sin(t / 800 + 1) * 3, 21, 'rgba(200,220,255,0.6)');
  ctx.restore();
}

export function drawRoom(ctx, S, t) {
  drawWallAndFloor(ctx, t);
  drawWindow(ctx, t);
  drawPainting(ctx, t);
  drawClock(ctx, t);
  drawBookcase(ctx);
  drawVentAndFuse(ctx, S, t);
  drawDesk(ctx, S, t);
  drawTelescopeAndPlant(ctx, S, t);
  drawSafe(ctx, S);
  drawDoor(ctx, S, t);
  drawCat(ctx, t);
  // vignette
  const v = ctx.createRadialGradient(640, 360, 320, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(4,6,14,0.5)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 54, 1280, 594);
}
