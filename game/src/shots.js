// Screenshot presets: ?shot=room|safe|keypad|win stages the room at a
// real mid-game moment so screenshots show the game itself, honestly.
// Each preset is a state a player can reach by playing.

import { give } from './puzzles.js';

export function applyShot(S, name, now) {
  if (!name) return false;
  S.started = true;
  S.startAt = now - 214000;
  S.lastProgressAt = now - 52000; // hint has ripened
  S.clicks = 23;

  const midGame = () => {
    S.gotCopper = true;
    S.drawerOpen = true;
    S.gotScrewdriver = true;
    S.gotNote = true;
    S.ventOpen = true;
    S.gotFuse = true;
    give(S, 'copper');
    give(S, 'screwdriver');
    give(S, 'note');
    give(S, 'fuse');
  };

  if (name === 'room') {
    midGame();
    S.overlay = null;
    S.message = 'A glass fuse, still warm. The fuse box is hungry.';
    S.messageUntil = now + 60000;
    return true;
  }
  if (name === 'safe') {
    midGame();
    S.fuseIn = true;
    S.gemStep = 2;
    S.overlay = 'safe';
    return true;
  }
  if (name === 'keypad') {
    midGame();
    S.fuseIn = true;
    S.gemStep = 4;
    S.safeOpen = true;
    S.gotBrass = true;
    S.gotCrank = true;
    give(S, 'brass');
    give(S, 'crank');
    S.keyTurned = true;
    S.code = '417';
    S.overlay = 'keypad';
    return true;
  }
  if (name === 'win') {
    midGame();
    S.fuseIn = true;
    S.gemStep = 4;
    S.safeOpen = true;
    S.gotBrass = true;
    S.gotCrank = true;
    give(S, 'brass');
    give(S, 'crank');
    S.keyTurned = true;
    S.keypadOk = true;
    S.crankIn = true;
    S.boltOff = true;
    S.escaped = true;
    S.elapsed = 386000;
    S.hintsUsed = 1;
    S.overlay = 'win';
    return true;
  }
  return false;
}
