// Puzzle chain for The Clockmaker's Last Hour.
//
//   plant pot ──copper key──▶ desk drawer ──screwdriver + note──▶ vent
//   vent ──glass fuse──▶ fuse box ──power──▶ door keypad
//   moth books (crimson→amber→teal→violet) ──▶ dial safe ──brass key + crank
//   clock stopped 4:17 + nine moths in the painting ──▶ keypad code 4179
//   door: turn brass key + enter code + crank the bolt ──▶ dawn
//
// Every step's clue is visible in the room before it is needed, and the
// final door asks for all three threads at once.

export const KEYPAD_CODE = '4179';
export const GEM_ORDER = ['crimson', 'amber', 'teal', 'violet'];
export const GEM_COLORS = { crimson: '#c23b4e', amber: '#e8a33d', teal: '#2fa8a0', violet: '#8e6cc9' };

export const ITEMS = {
  copper: { name: 'Copper key', icon: '🗝️', blurb: 'Small, warm from the soil. Fits a drawer.' },
  screwdriver: { name: 'Screwdriver', icon: '🪛', blurb: 'Flat-head. Four screws somewhere fear it.' },
  note: { name: 'Clockmaker’s note', icon: '📜', blurb: '“The hour, the minute, then count the moths.”' },
  fuse: { name: 'Glass fuse', icon: '🔌', blurb: 'Intact. The fuse box is hungry.' },
  brass: { name: 'Brass key', icon: '🔑', blurb: 'Heavy, moth-shaped bow. The door key.' },
  crank: { name: 'Crank handle', icon: '⚙️', blurb: 'Square shaft. Something round wants turning.' },
};

export function freshState() {
  return {
    started: false,
    escaped: false,
    gotCopper: false,
    drawerOpen: false,
    gotScrewdriver: false,
    gotNote: false,
    ventOpen: false,
    gotFuse: false,
    fuseIn: false,
    gemStep: 0,
    safeOpen: false,
    gotBrass: false,
    gotCrank: false,
    keyTurned: false,
    code: '',
    keypadOk: false,
    crankIn: false,
    boltOff: false,
    inventory: [],
    selected: null,
    overlay: 'title',
    message: '',
    messageUntil: 0,
    clicks: 0,
    wrong: 0,
    hintsUsed: 0,
    startAt: 0,
    elapsed: 0,
    lastProgressAt: 0,
    doorShakeUntil: 0,
  };
}

export function give(S, item) {
  if (!S.inventory.includes(item)) S.inventory.push(item);
  S.selected = item;
}

export function locksDone(S) {
  return (S.keyTurned ? 1 : 0) + (S.keypadOk ? 1 : 0) + (S.boltOff ? 1 : 0);
}

// The one thing to do next, in the clockmaker's voice.
export function objective(S) {
  if (S.escaped) return 'Out — into the dawn. ☀';
  if (!S.gotCopper) return 'Something glints in the plant pot…';
  if (!S.drawerOpen) return 'A copper key. What small lock does it fit?';
  if (!S.gotScrewdriver) return 'The drawer is open — take what’s inside.';
  if (!S.ventOpen) return 'A screwdriver, and a vent held by four screws.';
  if (!S.gotFuse) return 'Inside the vent: something glass.';
  if (!S.fuseIn) return 'Feed the fuse box; wake the keypad.';
  if (!S.safeOpen) return 'Four moth-marked books. Four gems on the safe.';
  if (!S.gotBrass) return 'The safe sighs open — take the brass key and crank.';
  const left = [];
  if (!S.keyTurned) left.push('turn the brass key');
  if (!S.keypadOk) left.push('enter the code (hour, minute, moths)');
  if (!S.boltOff) left.push('crank the bolt');
  return `The door: ${left.join(' · ')}.`;
}

export function hintFor(S) {
  if (!S.gotCopper) return 'Click the plant pot under the window — something copper glints in the soil.';
  if (!S.drawerOpen) return 'Select the copper key, then click the desk drawer.';
  if (!S.gotScrewdriver) return 'Click the open drawer to take the screwdriver and the note.';
  if (!S.ventOpen) return 'Select the screwdriver and click the vent above the fuse box.';
  if (!S.gotFuse) return 'Click the open vent to take the glass fuse.';
  if (!S.fuseIn) return 'Select the fuse and click the fuse box (the ⚡ panel).';
  if (!S.safeOpen) return 'The moth-marked books read crimson, amber, teal, violet. Click the safe and press its gems in that order.';
  if (!S.gotBrass) return 'Click the open safe to take the brass key and the crank handle.';
  if (!S.keyTurned) return 'Select the brass key and click the KEY plate on the door.';
  if (!S.keypadOk) return 'The clock stopped at 4:17 and the painting holds nine moths: the code is 4-1-7-9.';
  if (!S.boltOff) return 'Select the crank and click the CRANK socket on the door.';
  return 'Push the door. Dawn is waiting.';
}

// Clickable regions of the room, back to front.
export const HOTSPOTS = [
  { id: 'window', x: 76, y: 70, w: 256, h: 306, label: 'Moon window' },
  { id: 'plant', x: 36, y: 372, w: 132, h: 192, label: 'Plant pot' },
  { id: 'telescope', x: 196, y: 330, w: 190, h: 224, label: 'Telescope' },
  { id: 'painting', x: 372, y: 88, w: 196, h: 172, label: 'Painting — nine moths' },
  { id: 'clock', x: 572, y: 78, w: 120, h: 212, label: 'Clock — stopped at 4:17' },
  { id: 'books', x: 700, y: 84, w: 188, h: 362, label: 'Bookcase' },
  { id: 'vent', x: 900, y: 104, w: 100, h: 86, label: 'Vent' },
  { id: 'fusebox', x: 908, y: 224, w: 84, h: 112, label: 'Fuse box' },
  { id: 'desk', x: 350, y: 292, w: 342, h: 122, label: 'Clockmaker’s desk' },
  { id: 'drawer', x: 398, y: 422, w: 246, h: 80, label: 'Desk drawer' },
  { id: 'safe', x: 888, y: 388, w: 146, h: 160, label: 'Dial safe' },
  { id: 'door', x: 1032, y: 76, w: 224, h: 486, label: 'The door — three locks' },
  { id: 'keyplate', x: 1056, y: 420, w: 58, h: 78, label: 'Brass keyhole' },
  { id: 'keypad', x: 1170, y: 418, w: 70, h: 96, label: 'Keypad' },
  { id: 'cranksocket', x: 1118, y: 452, w: 52, h: 62, label: 'Crank socket' },
  { id: 'cat', x: 726, y: 570, w: 190, h: 68, label: 'Miso the cat (asleep)' },
];

export function hotspotAt(x, y) {
  // later entries are drawn on top, so search in reverse
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function score(S) {
  const seconds = Math.floor(S.elapsed / 1000);
  return Math.max(100, 3000 - seconds * 2 - S.hintsUsed * 200 - S.wrong * 40);
}
