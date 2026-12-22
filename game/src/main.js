// The Clockmaker's Last Hour — a one-room escape game.
// Click the room, chain the clues, open the door's three locks before dawn.
// Mouse plays everything; keyboard: Esc closes, H hints, M mutes, R restarts,
// digits type on the keypad. Static files only, no network, no assets.

import { drawRoom, rr, circle } from './room.js';
import {
  freshState, give, objective, hintFor, hotspotAt, locksDone, score,
  ITEMS, KEYPAD_CODE, GEM_ORDER, GEM_COLORS,
} from './puzzles.js';
import { applyShot } from './shots.js';
import { sfx, wakeAudio, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280;
const H = 720;
const DAWN_MS = 12 * 60 * 1000;

let S = freshState();
let mouse = { x: 0, y: 0 };
let hover = null;
let hoverButton = null;
const shotName = new URLSearchParams(location.search).get('shot');
applyShot(S, shotName, performance.now());

function say(text, ms = 4200) {
  S.message = text;
  S.messageUntil = performance.now() + ms;
}

function progress() {
  S.lastProgressAt = performance.now();
}

function fmtTime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function text(str, x, y, size, color, align = 'center', weight = 'bold', style = '') {
  ctx.font = `${style} ${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function panel(x, y, w, h, fill = 'rgba(16,22,40,0.94)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 8;
  rr(ctx, x, y, w, h, 16);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 16);
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

const BUTTONS = [
  { id: 'hint', x: 1052, y: 10, w: 92, h: 34, label: '💡 Hint' },
  { id: 'help', x: 1152, y: 10, w: 52, h: 34, label: '?' },
  { id: 'mute', x: 1210, y: 10, w: 52, h: 34, label: '🔊' },
];

function hintReady(now) {
  return S.started && !S.escaped && now - S.lastProgressAt > 35000;
}

function drawTopBar(now) {
  ctx.fillStyle = '#10182c';
  ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = '#c9a35c';
  ctx.fillRect(0, 53, W, 2);
  text('🦋', 30, 28, 24, '#f4d98c');
  text('The Clockmaker’s Last Hour', 52, 28, 19, '#f2e7cd', 'left');
  // objective (shrinks to fit between title and lock pills)
  const obj = objective(S);
  let objSize = 17;
  ctx.font = `italic bold ${objSize}px Georgia, 'Times New Roman', serif`;
  while (ctx.measureText(obj).width > 470 && objSize > 12) {
    objSize -= 1;
    ctx.font = `italic bold ${objSize}px Georgia, 'Times New Roman', serif`;
  }
  text(obj, 592, 28, objSize, '#ffe9a8', 'center', 'bold', 'italic');
  // lock pills
  const locks = [
    ['🔑 KEY', S.keyTurned],
    ['⌨ CODE', S.keypadOk],
    ['⚙ BOLT', S.boltOff],
  ];
  locks.forEach(([name, done], i) => {
    const x = 838 + i * 70;
    rr(ctx, x, 12, 64, 30, 15);
    ctx.fillStyle = done ? '#2f7a4d' : '#232c42';
    ctx.fill();
    ctx.strokeStyle = done ? '#7dffb0' : '#5a6a84';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(done ? `${name} ✓` : name, x + 32, 28, 11, done ? '#eafff0' : '#9fb6d9');
  });
  for (const b of BUTTONS) {
    const isHint = b.id === 'hint';
    const ready = isHint && hintReady(now);
    rr(ctx, b.x, b.y, b.w, b.h, 9);
    ctx.fillStyle = ready ? '#8a6a1f' : (hoverButton === b.id ? '#2c3a58' : '#1c2740');
    ctx.fill();
    ctx.strokeStyle = ready ? '#ffe9a8' : '#5a6a84';
    ctx.lineWidth = ready ? 2.5 : 1.5;
    ctx.stroke();
    const label = b.id === 'mute' ? (isMuted() ? '🔇' : '🔊') : b.label;
    text(label, b.x + b.w / 2, b.y + b.h / 2 + 1, 15, ready ? '#fff3d0' : '#dbe6f5');
  }
}

function drawInventory(now) {
  ctx.fillStyle = '#10182c';
  ctx.fillRect(0, 648, W, 72);
  ctx.fillStyle = '#c9a35c';
  ctx.fillRect(0, 648, W, 2);
  text('🎒', 34, 684, 24, '#f4d98c');
  const slots = Object.keys(ITEMS);
  slots.forEach((id, i) => {
    const x = 66 + i * 96;
    const has = S.inventory.includes(id);
    const sel = S.selected === id;
    rr(ctx, x, 658, 86, 52, 10);
    ctx.fillStyle = sel ? '#3d3418' : '#1c2740';
    ctx.fill();
    ctx.strokeStyle = sel ? '#ffe9a8' : '#44536e';
    ctx.lineWidth = sel ? 3 : 1.5;
    ctx.stroke();
    if (has) {
      text(ITEMS[id].icon, x + 43, 678, 26, '#fff');
      text(ITEMS[id].name, x + 43, 700, 10.5, sel ? '#ffe9a8' : '#c9d4e8');
    } else {
      text('·', x + 43, 684, 22, '#44536e');
    }
  });
  // selected item blurb / clock
  const sel = S.selected && ITEMS[S.selected];
  if (sel) {
    text(`${sel.icon} ${sel.name}`, 660, 672, 16, '#ffe9a8', 'left');
    text(sel.blurb, 660, 696, 14, '#c9d4e8', 'left', 'normal', 'italic');
  } else {
    text('Click the room. Click an item to hold it.', 660, 684, 15, '#8fa3c4', 'left', 'normal', 'italic');
  }
  if (S.started) {
    const elapsed = S.escaped ? S.elapsed : now - S.startAt;
    const left = DAWN_MS - elapsed;
    text(`⏱ ${fmtTime(elapsed)}`, 1196, 672, 19, '#f2e7cd');
    text(left >= 0 ? `dawn bell in ${fmtTime(left)}` : 'past the dawn bell…', 1196, 698, 13, left >= 0 ? '#9fb6d9' : '#ff9a9a');
  }
}

function drawToast(now) {
  if (!S.message || now > S.messageUntil) return;
  const w = Math.min(920, 60 + S.message.length * 8.4);
  panel(640 - w / 2, 596, w, 42, 'rgba(16,22,40,0.92)');
  text(S.message, 640, 618, 17, '#fff3d0', 'center', 'bold', 'italic');
}

function drawHoverTag() {
  if (!hover || S.overlay) return;
  const label = hover.label;
  const w = 34 + label.length * 8;
  const x = Math.min(W - w - 8, Math.max(8, mouse.x + 16));
  const y = Math.max(62, mouse.y - 38);
  rr(ctx, x, y, w, 30, 8);
  ctx.fillStyle = 'rgba(16,22,40,0.9)';
  ctx.fill();
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(label, x + w / 2, y + 16, 14, '#ffe9a8');
}

function closeButton(x, y) {
  circle(ctx, x, y, 17, '#232c42');
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
  text('✕', x, y + 1, 16, '#ffe9a8');
  return { x: x - 20, y: y - 20, w: 40, h: 40 };
}

let overlayButtons = [];

function drawTitle() {
  ctx.fillStyle = 'rgba(6,9,20,0.62)';
  ctx.fillRect(0, 54, W, 594);
  panel(340, 128, 600, 430);
  text('🦋', 640, 186, 44, '#f4d98c');
  text('The Clockmaker’s', 640, 238, 42, '#f2e7cd');
  text('Last Hour', 640, 286, 52, '#ffe9a8');
  text('You woke locked in the clockmaker’s workshop.', 640, 340, 18, '#dbe6f5', 'center', 'normal');
  text('Three locks guard the door — a brass key, a keypad code,', 640, 368, 18, '#dbe6f5', 'center', 'normal');
  text('and a bolt that wants cranking. Every clue is in this room.', 640, 394, 18, '#dbe6f5', 'center', 'normal');
  text('Escape before the dawn bell. Miso the cat is no help.', 640, 430, 17, '#9fb6d9', 'center', 'normal', 'italic');
  const b = { id: 'start', x: 520, y: 462, w: 240, h: 58 };
  rr(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.fillStyle = hoverButton === 'start' ? '#a87f24' : '#8a6a1f';
  ctx.fill();
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text('▶  Wake up & escape', 640, 492, 21, '#fff8e2');
  overlayButtons = [b];
}

function drawPaintingCloseup(t) {
  panel(390, 104, 500, 470);
  text('Nine Moths, One Moon', 640, 142, 26, '#ffe9a8');
  const sky = ctx.createLinearGradient(0, 170, 0, 470);
  sky.addColorStop(0, '#14264a');
  sky.addColorStop(1, '#2c4470');
  ctx.fillStyle = sky;
  rr(ctx, 440, 170, 400, 300, 10); ctx.fill();
  ctx.strokeStyle = '#d9b96a'; ctx.lineWidth = 4; ctx.stroke();
  circle(ctx, 640, 320, 72, '#f2e3bc');
  circle(ctx, 672, 296, 62, '#1c315c');
  const moths = [[500, 224], [580, 200], [700, 204], [782, 262], [764, 368], [692, 430], [592, 434], [508, 388], [486, 300]];
  moths.forEach(([x, y], i) => {
    const flap = Math.sin(t / 180 + i * 2) * 0.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(flap * 0.4);
    ctx.fillStyle = '#f4d98c';
    ctx.beginPath(); ctx.ellipse(-16, 0, 18, 10, -0.6 - flap, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(16, 0, 18, 10, 0.6 + flap, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a35';
    ctx.beginPath(); ctx.ellipse(0, 0, 5, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  text('Count them. The clockmaker painted nothing by accident.', 640, 508, 17, '#dbe6f5', 'center', 'normal', 'italic');
  text('Click anywhere to step back.', 640, 540, 14, '#8fa3c4', 'center', 'normal');
  overlayButtons = [{ id: 'close', x: 390, y: 104, w: 500, h: 470 }];
}

function drawBooksCloseup() {
  panel(340, 104, 600, 470);
  text('The Moth-Marked Books', 640, 142, 26, '#ffe9a8');
  text('Four spines carry a gold moth. Left to right, they read:', 640, 180, 17, '#dbe6f5', 'center', 'normal');
  GEM_ORDER.forEach((gem, i) => {
    const x = 442 + i * 104;
    rr(ctx, x, 216, 84, 220, 8);
    ctx.fillStyle = GEM_COLORS[gem];
    ctx.fill();
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 2;
    ctx.stroke();
    text('🦋', x + 42, 268, 34, '#ffe9a8');
    text(gem.toUpperCase(), x + 42, 392, 15, '#fff8e2');
    if (i < 3) text('›', x + 94, 326, 30, '#c9a35c');
  });
  text('A safe with four gems is listening somewhere in this room.', 640, 482, 17, '#dbe6f5', 'center', 'normal', 'italic');
  text('Click anywhere to step back.', 640, 522, 14, '#8fa3c4', 'center', 'normal');
  overlayButtons = [{ id: 'close', x: 340, y: 104, w: 600, h: 470 }];
}

function drawNoteCloseup() {
  panel(400, 150, 480, 380);
  ctx.fillStyle = '#efe3c2';
  rr(ctx, 436, 186, 408, 250, 6); ctx.fill();
  text('— the clockmaker’s hand —', 640, 226, 16, '#8a6a35', 'center', 'bold', 'italic');
  text('“The hour, the minute,', 640, 282, 26, '#3a2c14', 'center', 'bold', 'italic');
  text('then count the moths.”', 640, 320, 26, '#3a2c14', 'center', 'bold', 'italic');
  text('🦋', 640, 382, 30, '#8a6a35');
  text('The clock stopped. The painting waits.', 640, 472, 17, '#dbe6f5', 'center', 'normal', 'italic');
  text('Click anywhere to put it down.', 640, 504, 14, '#8fa3c4', 'center', 'normal');
  overlayButtons = [{ id: 'close', x: 400, y: 150, w: 480, h: 380 }];
}

function drawSafeCloseup(t) {
  panel(390, 96, 500, 486);
  text('🔐  The Dial Safe', 640, 136, 27, '#ffe9a8');
  text('Four gems. The moth books know their order.', 640, 168, 16, '#dbe6f5', 'center', 'normal', 'italic');
  // dial
  circle(ctx, 640, 316, 104, '#232b3a');
  circle(ctx, 640, 316, 92, '#39445c');
  circle(ctx, 640, 316, 78, '#d9d9d9');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(640 + Math.sin(a) * 62, 316 - Math.cos(a) * 62);
    ctx.lineTo(640 + Math.sin(a) * 74, 316 - Math.cos(a) * 74);
    ctx.strokeStyle = '#39445c';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  const needle = -Math.PI / 2 + S.gemStep * (Math.PI / 2) + Math.sin(t / 900) * 0.02;
  ctx.beginPath();
  ctx.moveTo(640, 316);
  ctx.lineTo(640 + Math.cos(needle) * 66, 316 + Math.sin(needle) * 66);
  ctx.strokeStyle = '#b03a3a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.stroke();
  circle(ctx, 640, 316, 15, '#39445c');
  text(`${S.gemStep} / 4`, 640, 316, 17, '#ffe9a8');
  // gems, deliberately not in book order around the dial
  const spots = [
    ['crimson', 640, 196],
    ['teal', 762, 316],
    ['violet', 640, 436],
    ['amber', 518, 316],
  ];
  overlayButtons = [];
  for (const [gem, x, y] of spots) {
    const lit = GEM_ORDER.indexOf(gem) < S.gemStep;
    circle(ctx, x, y, 30, lit ? GEM_COLORS[gem] : '#2c3648');
    ctx.strokeStyle = lit ? '#ffe9a8' : GEM_COLORS[gem];
    ctx.lineWidth = lit ? 4 : 3;
    ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.stroke();
    text(lit ? '✓' : '◆', x, y + 1, 22, lit ? '#fff8e2' : GEM_COLORS[gem]);
    const labelY = gem === 'crimson' ? y - 44 : y + 46;
    text(gem, x, labelY, 14, '#c9d4e8');
    overlayButtons.push({ id: `gem:${gem}`, x: x - 34, y: y - 34, w: 68, h: 68 });
  }
  text(S.gemStep === 0 ? 'Press the first gem…' : 'The dial turns. Keep going…', 640, 512, 16, '#9fb6d9', 'center', 'normal', 'italic');
  const c = closeButton(856, 130);
  overlayButtons.push({ id: 'close', ...c });
}

function drawKeypadCloseup() {
  panel(460, 96, 360, 486);
  text('⌨  Door Keypad', 640, 136, 27, '#ffe9a8');
  rr(ctx, 520, 164, 240, 58, 10);
  ctx.fillStyle = S.keypadOk ? '#b9ffd2' : '#d8f4e2';
  ctx.fill();
  ctx.strokeStyle = '#2f7a4d';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const shown = S.keypadOk ? 'OPEN ✓' : (S.code.padEnd(4, '·').split('').join(' '));
  text(shown, 640, 194, 34, '#14301f');
  text('hour · minute · moths', 640, 242, 15, '#9fb6d9', 'center', 'normal', 'italic');
  overlayButtons = [];
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  keys.forEach((k, i) => {
    const x = 532 + (i % 3) * 76;
    const y = 268 + Math.floor(i / 3) * 70;
    rr(ctx, x, y, 64, 58, 12);
    ctx.fillStyle = hoverButton === `key:${k}` ? '#2c3a58' : '#1c2740';
    ctx.fill();
    ctx.strokeStyle = '#5a6a84';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(k, x + 32, y + 30, 25, '#f2e7cd');
    overlayButtons.push({ id: `key:${k}`, x, y, w: 64, h: 58 });
  });
  const c = closeButton(786, 130);
  overlayButtons.push({ id: 'close', ...c });
}

function drawHelp() {
  panel(370, 120, 540, 440);
  text('How to escape', 640, 162, 28, '#ffe9a8');
  const lines = [
    '🖱  Click anything in the room to examine or use it.',
    '🎒  Picked-up items land in your bag; click one to hold it,',
    '      then click where it belongs.',
    '🔐  The door has three locks: brass key, keypad code, bolt.',
    '🦋  Every clue is in plain sight — clock, painting, books.',
    '💡  A hint ripens after 35 seconds without progress.',
    '⌨  Esc steps back · H hint · M mute · R restart.',
    '🐈  Miso the cat knows everything and says nothing.',
  ];
  lines.forEach((line, i) => text(line, 430, 214 + i * 40, 17, '#dbe6f5', 'left', 'normal'));
  text('Click anywhere to return.', 640, 524, 14, '#8fa3c4', 'center', 'normal');
  overlayButtons = [{ id: 'close', x: 370, y: 120, w: 540, h: 440 }];
}

function drawWin() {
  ctx.fillStyle = 'rgba(60,30,20,0.35)';
  ctx.fillRect(0, 54, W, 594);
  panel(360, 140, 560, 410, 'rgba(30,24,34,0.94)');
  text('☀', 640, 196, 46, '#ffd98a');
  text('You escaped!', 640, 250, 44, '#ffe9a8');
  text('The door sighs, the bolt slides, and dawn pours in.', 640, 296, 18, '#f2e7cd', 'center', 'normal', 'italic');
  text('Behind you, Miso stretches — she knew all along. 🐈', 640, 326, 17, '#dbe6f5', 'center', 'normal', 'italic');
  const stats = [
    [`⏱ Time`, fmtTime(S.elapsed)],
    [`🖱 Clicks`, String(S.clicks)],
    [`💡 Hints`, String(S.hintsUsed)],
    [`✦ Score`, String(score(S))],
  ];
  stats.forEach(([k, v], i) => {
    const x = 452 + (i % 2) * 220;
    const y = 382 + Math.floor(i / 2) * 56;
    text(k, x, y, 17, '#9fb6d9', 'left', 'normal');
    text(v, x + 150, y, 21, '#ffe9a8', 'right');
  });
  const b = { id: 'again', x: 520, y: 478, w: 240, h: 52 };
  rr(ctx, b.x, b.y, b.w, b.h, 13);
  ctx.fillStyle = hoverButton === 'again' ? '#a87f24' : '#8a6a1f';
  ctx.fill();
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text('↻  Play again', 640, 505, 20, '#fff8e2');
  overlayButtons = [b];
}

function draw(now) {
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  if (now < S.doorShakeUntil) {
    ctx.translate(Math.sin(now / 18) * 4, 0);
  }
  drawRoom(ctx, S, now);
  ctx.restore();
  drawTopBar(now);
  drawInventory(now);
  if (S.overlay === 'title') drawTitle();
  else if (S.overlay === 'painting') drawPaintingCloseup(now);
  else if (S.overlay === 'books') drawBooksCloseup();
  else if (S.overlay === 'note') drawNoteCloseup();
  else if (S.overlay === 'safe') drawSafeCloseup(now);
  else if (S.overlay === 'keypad') drawKeypadCloseup();
  else if (S.overlay === 'help') drawHelp();
  else if (S.overlay === 'win') drawWin();
  else overlayButtons = [];
  drawToast(now);
  drawHoverTag();
  if (S.started && !S.escaped) sfx.tick(now);
  requestAnimationFrame(draw);
}

function checkEscape() {
  if (locksDone(S) === 3 && !S.escaped) {
    S.escaped = true;
    S.elapsed = performance.now() - S.startAt;
    S.overlay = 'win';
    sfx.win();
    progress();
  }
}

function wrongMove(textMsg) {
  S.wrong++;
  S.doorShakeUntil = performance.now() + 260;
  sfx.denied();
  say(textMsg);
}

function useHotspot(id) {
  const now = performance.now();
  switch (id) {
    case 'plant':
      if (!S.gotCopper) {
        S.gotCopper = true;
        give(S, 'copper');
        sfx.pickup();
        say('🗝️ A copper key, buried in the soil. Someone hid this on purpose.');
        progress();
      } else say('Just soil and roots now. The plant approves of you.');
      break;
    case 'drawer':
      if (!S.drawerOpen) {
        if (S.inventory.includes('copper')) {
          S.drawerOpen = true;
          sfx.keyTurn();
          setTimeout(() => sfx.drawer(), 180);
          say('The copper key turns. The drawer slides open…');
          progress();
        } else wrongMove('Locked. A small keyhole, copper-coloured inside.');
      } else if (!S.gotScrewdriver) {
        S.gotScrewdriver = true;
        S.gotNote = true;
        give(S, 'screwdriver');
        give(S, 'note');
        sfx.pickup();
        say('🪛 A screwdriver — and a note in the clockmaker’s hand.');
        progress();
        S.overlay = 'note';
      } else say('Empty but for dust and a paperclip shaped like a moth.');
      break;
    case 'vent':
      if (!S.ventOpen) {
        if (S.inventory.includes('screwdriver')) {
          S.ventOpen = true;
          sfx.screw();
          setTimeout(() => sfx.clank(), 420);
          say('Four screws out. The vent cover clatters to the floor.');
          progress();
        } else wrongMove('Four flat-head screws. You need a screwdriver.');
      } else if (!S.gotFuse) {
        S.gotFuse = true;
        give(S, 'fuse');
        sfx.pickup();
        say('🔌 A glass fuse, hidden in the vent. Of course.');
        progress();
      } else say('Dark, dusty, empty. A spider has moved in already.');
      break;
    case 'fusebox':
      if (!S.fuseIn) {
        if (S.inventory.includes('fuse')) {
          S.fuseIn = true;
          sfx.power();
          say('⚡ The fuse clicks home. Somewhere, a keypad wakes up.');
          progress();
        } else wrongMove('An empty fuse slot. The keypad is dead without power.');
      } else say('Humming happily. Power: on.');
      break;
    case 'safe':
      if (!S.safeOpen) { S.overlay = 'safe'; sfx.dial(); }
      else if (!S.gotBrass) {
        S.gotBrass = true;
        S.gotCrank = true;
        give(S, 'brass');
        give(S, 'crank');
        sfx.pickup();
        say('🔑 The brass door key — and ⚙️ a crank handle beside it.');
        progress();
      } else say('Empty. The safe keeps its secrets no longer.');
      break;
    case 'painting':
      S.overlay = 'painting';
      sfx.click();
      break;
    case 'books':
      S.overlay = 'books';
      sfx.click();
      break;
    case 'clock':
      sfx.click();
      say('The clock stopped at 4:17. Its pendulum still swings — rude.');
      break;
    case 'window':
      sfx.click();
      say('Moonlight, rooftops, one lit window. Not yours. Not yet.');
      break;
    case 'telescope':
      sfx.click();
      say('Pointed at the moon. The clockmaker liked moths and moons.');
      break;
    case 'desk':
      sfx.click();
      say('Gears, a cold tea, a pocket watch. The drawer is the interesting part.');
      break;
    case 'cat':
      sfx.click();
      say('Miso opens one eye. “Mrrp.” She knows the code. She won’t tell.');
      break;
    case 'keyplate':
      if (S.keyTurned) say('The brass key already turned. One lock down.');
      else if (S.inventory.includes('brass')) {
        S.keyTurned = true;
        sfx.keyTurn();
        say('🔑 The brass key turns with a deep, satisfying clunk. Lock 1 of 3.');
        progress();
        checkEscape();
      } else wrongMove('A heavy brass keyhole. The key is somewhere in this room.');
      break;
    case 'keypad':
      if (S.keypadOk) say('The keypad glows OPEN. Lock 2 of 3 done.');
      else if (!S.fuseIn) wrongMove('Dead. No power — the fuse box wants its fuse.');
      else { S.overlay = 'keypad'; sfx.beep(); }
      break;
    case 'cranksocket':
      if (S.boltOff) say('The bolt is drawn. Lock 3 of 3 done.');
      else if (S.inventory.includes('crank')) {
        S.crankIn = true;
        S.boltOff = true;
        sfx.bolt();
        say('⚙️ The crank bites, the chain slackens, the bolt slides free. Lock 3 of 3.');
        progress();
        checkEscape();
      } else wrongMove('A square socket. Something with a square shaft turns here.');
      break;
    case 'door': {
      const done = locksDone(S);
      if (done === 3) checkEscape();
      else {
        sfx.clank();
        S.doorShakeUntil = now + 300;
        say(`The door rattles. ${done} of 3 locks open — key, code and bolt all guard it.`);
      }
      break;
    }
    default:
      sfx.click();
  }
}

function pressGem(gem) {
  if (GEM_ORDER[S.gemStep] === gem) {
    sfx.gem(S.gemStep);
    S.gemStep++;
    if (S.gemStep === 4) {
      S.safeOpen = true;
      S.overlay = null;
      sfx.safeOpen();
      say('🔐 Crimson, amber, teal, violet — the safe sighs open!');
      progress();
    }
  } else {
    S.gemStep = 0;
    S.wrong++;
    sfx.denied();
    say('The dial spins back to zero. The moth books know the order…');
  }
}

function pressKey(k) {
  if (S.keypadOk) return;
  if (k === 'C') { S.code = ''; sfx.beep(false); return; }
  if (k === '⌫') { S.code = S.code.slice(0, -1); sfx.beep(); return; }
  if (S.code.length >= 4) return;
  S.code += k;
  sfx.beep();
  if (S.code.length === 4) {
    if (S.code === KEYPAD_CODE) {
      S.keypadOk = true;
      S.overlay = null;
      sfx.power();
      say('⌨ 4-1-7-9 — hour, minute, moths. The keypad glows OPEN. Lock 2 of 3.');
      progress();
      checkEscape();
    } else {
      S.wrong++;
      sfx.denied();
      say(`“${S.code}” — a flat buzz. Hour, minute, then count the moths.`);
      S.code = '';
    }
  }
}

function startGame() {
  S = freshState();
  S.started = true;
  S.overlay = null;
  S.startAt = performance.now();
  S.lastProgressAt = S.startAt;
  say('Locked in. Three locks, one room, until dawn. Start anywhere.');
}

function doHint() {
  const now = performance.now();
  if (!S.started || S.escaped) return;
  if (!hintReady(now)) {
    const wait = Math.ceil((35000 - (now - S.lastProgressAt)) / 1000);
    say(`💡 The room lets you stew a little longer — hint in ${wait}s.`, 2600);
    sfx.click();
    return;
  }
  S.hintsUsed++;
  S.lastProgressAt = now;
  sfx.pickup();
  say(`💡 ${hintFor(S)}`, 7000);
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
  };
}

function buttonAt(list, x, y) {
  return list.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

canvas.addEventListener('mousemove', (event) => {
  mouse = toLogical(event);
  hover = S.overlay ? null : hotspotAt(mouse.x, mouse.y);
  const b = buttonAt(BUTTONS, mouse.x, mouse.y) || buttonAt(overlayButtons, mouse.x, mouse.y);
  hoverButton = b ? b.id : null;
  canvas.style.cursor = (hover || b) ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  wakeAudio();
  const { x, y } = toLogical(event);
  const top = buttonAt(BUTTONS, x, y);
  if (top) {
    if (top.id === 'hint') doHint();
    else if (top.id === 'help') { S.overlay = S.overlay === 'help' ? null : 'help'; sfx.click(); }
    else if (top.id === 'mute') { setMuted(!isMuted()); if (!isMuted()) sfx.click(); }
    return;
  }
  if (S.overlay) {
    const b = buttonAt(overlayButtons, x, y);
    if (b) {
      if (b.id === 'start' || b.id === 'again') { sfx.click(); startGame(); }
      else if (b.id === 'close') { S.overlay = null; sfx.click(); }
      else if (b.id.startsWith('gem:')) pressGem(b.id.slice(4));
      else if (b.id.startsWith('key:')) pressKey(b.id.slice(4));
    } else if (S.overlay !== 'title' && S.overlay !== 'win') {
      S.overlay = null;
      sfx.click();
    }
    return;
  }
  if (!S.started || S.escaped) return;
  // inventory
  if (y >= 648) {
    const ids = Object.keys(ITEMS);
    for (let i = 0; i < ids.length; i++) {
      const sx = 66 + i * 96;
      if (x >= sx && x <= sx + 86 && S.inventory.includes(ids[i])) {
        S.selected = S.selected === ids[i] ? null : ids[i];
        sfx.click();
        if (ids[i] === 'note' && S.selected === 'note') S.overlay = 'note';
        return;
      }
    }
    return;
  }
  S.clicks++;
  const spot = hotspotAt(x, y);
  if (spot) useHotspot(spot.id);
  else sfx.click();
});

window.addEventListener('keydown', (event) => {
  wakeAudio();
  if (event.key === 'Escape' && S.overlay && S.overlay !== 'title' && S.overlay !== 'win') {
    S.overlay = null;
  } else if (event.key === 'h' || event.key === 'H') doHint();
  else if (event.key === 'm' || event.key === 'M') setMuted(!isMuted());
  else if (event.key === 'r' || event.key === 'R') startGame();
  else if (S.overlay === 'keypad' && /^[0-9]$/.test(event.key)) pressKey(event.key);
  else if (S.overlay === 'keypad' && event.key === 'Backspace') pressKey('⌫');
  else if ((S.overlay === 'title' || S.overlay === 'win') && (event.key === 'Enter' || event.key === ' ')) startGame();
});

requestAnimationFrame(draw);
