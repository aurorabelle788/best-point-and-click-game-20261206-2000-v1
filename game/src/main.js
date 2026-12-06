// main.js — the bootstrap of Emberwick: the game loop, the screen machine,
// and the actions every click and keypress runs through. Nothing here knows
// the story; the story lives in state.js, dialogue.js, puzzles.js and scene.js.
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, isWon, newGameState, sayToast } from './state.js';
import { advanceDialogue, openDialogue } from './dialogue.js';
import { clickHotspot, useItemOn } from './puzzles.js';
import { groundY, sceneEntryX } from './scene.js';
import { attachInput } from './input.js';
import { clickSlot, selectedItem } from './inventory.js';
import { drawDialogue, drawEnding, drawHoverLabel, drawHotspotGlints, drawInventoryStrip, drawMara, drawPip, drawTitle, drawToast } from './render.js';
import { paintLighthouse, paintSquare } from './paint.js';
import { playDialogue, playKeyTurn, playLanternLit, playPickup, playStep, playThunk, ensureAudio } from './audio.js';
import { runSelfTest, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(window.location.search);

let state = newGameState();
const mouse = { x: 0, y: 0 };

/** Pip walks toward his target at a steady, unhurried pace. */
function stepPip(dt) {
  const pip = state.pip;
  if (!pip.walking) return;
  const speed = 260; // logical pixels per second
  const dx = pip.tx - pip.x;
  if (Math.abs(dx) < 4) {
    pip.x = pip.tx;
    pip.walking = false;
    return;
  }
  pip.face = dx > 0 ? 1 : -1;
  pip.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
}

/** The one-line status screen readers announce, kept in step with the game. */
function announce() {
  if (!statusEl) return;
  const where = state.scene === 'lighthouse' ? 'inside the lighthouse' : 'in the village square';
  const items = state.inventory.length === 0 ? 'nothing' : state.inventory.join(', ');
  statusEl.textContent = state.screen === SCREEN_TITLE
    ? 'Emberwick, a point and click adventure. Click to begin.'
    : state.screen === SCREEN_END
      ? 'The lantern is lit. Emberwick is saved. Click to play again.'
      : `Pip is ${where}, carrying ${items}. ${state.dialogue ? 'Someone is talking.' : ''}`;
}

/** Everything a click or a keypress can ask the game to do. */
const actions = {
  start() {
    ensureAudio();
    state.screen = SCREEN_PLAY;
    state.playStartedAt = performance.now();
    state.pip.x = sceneEntryX(state);
    state.pip.tx = state.pip.x;
    sayToast(state, 'The festival is tonight, and the lantern is dark. Talk to Old Mara.', performance.now());
    announce();
  },
  restart() {
    state = newGameState();
    state.screen = SCREEN_PLAY;
    state.playStartedAt = performance.now();
    state.pip.x = sceneEntryX(state);
    state.pip.tx = state.pip.x;
    announce();
  },
  advanceDialogue() {
    playDialogue();
    if (!advanceDialogue(state)) announce();
  },
  walkTo(x, y) {
    if (state.dialogue) return;
    state.pip.tx = Math.min(Math.max(x, 40), 1240);
    state.pip.walking = true;
    state.moves += 1;
    playStep();
  },
  selectSlot(index) {
    const held = clickSlot(state, index);
    if (held) sayToast(state, `Holding up: ${held}. Click something in the world to use it.`, performance.now());
    announce();
  },
  deselect() {
    state.selected = null;
  },
  useHotspot(h) {
    if (state.dialogue) return;
    state.moves += 1;
    state.pip.tx = h.walkX;
    state.pip.walking = true;
    state.pip.face = h.walkX >= state.pip.x ? 1 : -1;
    const now = performance.now();
    const held = selectedItem(state);
    const wasLit = state.flags.lanternLit;
    let consumed = false;
    if (held) {
      consumed = useItemOn(state, held, h.id, now);
      if (consumed && h.id === 'door') playKeyTurn();
      if (consumed && h.id === 'lantern' && state.flags.lanternLit) playLanternLit();
      if (consumed && !state.flags.lanternLit && state.flags.lanternOiled && h.id === 'lantern') playThunk();
    }
    if (!consumed) {
      const before = state.inventory.length;
      consumed = clickHotspot(state, h.id, now);
      if (state.inventory.length > before) playPickup();
      else if (consumed && h.id === 'door' && !state.flags.doorUnlocked) playThunk();
    }
    if (state.flags.lanternLit && !wasLit) {
      playLanternLit();
      announce();
      return;
    }
    if (!consumed) {
      sayToast(state, 'Nothing to do there. Try talking to someone, or picking something up.', now);
    }
    announce();
  },
};

const input = attachInput(canvas, state, actions);
input.mouse.x = 0;
input.mouse.y = 0;

// A staged screenshot (?shot=cover|play|puzzle|end) sets a fixed state before
// the first frame, so the shot is reproducible. A self-test (?selftest=1)
// plays the whole game and reports in the document title.
const shot = params.get('shot');
if (shot) {
  stageShot(shot, state);
  if (shot === 'end') state.screen = SCREEN_END;
}
if (params.get('selftest') === '1') {
  runSelfTest(state, actions);
}

/** One frame: step Pip, then paint the current screen. */
function frame(now) {
  const t = now;
  const dt = Math.min(0.05, (now - (frame.last ?? now)) / 1000);
  frame.last = now;
  stepPip(dt);
  ctx.clearRect(0, 0, 1280, 720);

  if (state.screen === SCREEN_TITLE) {
    drawTitle(ctx, t);
  } else if (state.screen === SCREEN_END) {
    drawEnding(ctx, state, t);
  } else if (state.scene === 'lighthouse') {
    paintLighthouse(ctx, t, state.flags);
    drawHotspotGlints(ctx, state, t);
    drawPip(ctx, state.pip, t);
    drawInventoryStrip(ctx, state, t);
    drawDialogue(ctx, state, t);
    drawToast(ctx, state, now);
    drawHoverLabel(ctx, state, input.mouse);
  } else {
    paintSquare(ctx, t, state.flags);
    drawHotspotGlints(ctx, state, t);
    drawMara(ctx, t);
    drawPip(ctx, state.pip, t);
    drawInventoryStrip(ctx, state, t);
    drawDialogue(ctx, state, t);
    drawToast(ctx, state, now);
    drawHoverLabel(ctx, state, input.mouse);
  }
  requestAnimationFrame(frame);
}

// Keep the hover label honest about where the pointer is.
const hoverPoll = setInterval(() => {
  if (state.screen === SCREEN_PLAY && !state.dialogue) input.updateHover();
}, 120);
window.addEventListener('beforeunload', () => clearInterval(hoverPoll));

requestAnimationFrame(frame);
