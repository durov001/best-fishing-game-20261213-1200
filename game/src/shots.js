// Screenshot states — each frame is the real game, frozen mid-fork
// or on a real screen, never a mock-up.
import { coverState } from './state.js';

export function shotState(name) {
  const g = coverState();
  g.time = 1.2;
  if (name === 'map') g.screen = 'map';
  else if (name === 'codex') g.screen = 'codex';
  else if (name === 'ledger') g.screen = 'ledger';
  else g.screen = 'pond';       // cover: Pike in hand, fork on screen
  return g;
}
