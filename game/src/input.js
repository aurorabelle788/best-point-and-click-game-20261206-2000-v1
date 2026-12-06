// input.js — mouse and keyboard for Emberwick. The mouse does the talking:
// hover a hotspot and the cursor says what it will do; click and Pip walks
// there at once and uses it. The keyboard mirrors everything: Tab cycles
// the hotspots, Enter uses the one under the cursor, Esc steps back.
import { VIEW_H, VIEW_W, groundY, hotspotAt, hotspotsFor } from './scene.js';
import { STRIP_Y, slotAt } from './inventory.js';
import { ensureAudio } from './audio.js';

/** Map a browser pointer position onto the game's 1280x720 logical canvas. */
export function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_W,
    y: ((clientY - rect.top) / rect.height) * VIEW_H,
  };
}

/**
 * Wire the canvas up. `actions` is what the game does with each gesture:
 *   start()            — leave the title screen
 *   restart()          — play again from the ending
 *   advanceDialogue()  — read the next line (or close the box)
 *   walkTo(x)          — send Pip walking to a ground point
 *   useHotspot(h)      — use the hotspot under the pointer (or the keyboard's)
 *   selectSlot(i)      — pick an inventory item up to use
 *   deselect()         — put the held item away
 */
export function attachInput(canvas, state, actions) {
  const mouse = { x: 0, y: 0, inside: false };
  let tabIndex = -1;

  /** Refresh the hover label and cursor for the pointer's current spot. */
  function updateHover() {
    if (!mouse.inside || state.screen !== 'play' || state.dialogue) {
      state.hover = null;
      state.hoverLabel = '';
      canvas.style.cursor = 'default';
      return;
    }
    if (mouse.y >= STRIP_Y) {
      const slot = slotAt(state, mouse.x, mouse.y);
      state.hover = null;
      state.hoverLabel = slot >= 0 ? `Hold up ${state.inventory[slot]}` : '';
      canvas.style.cursor = slot >= 0 ? 'pointer' : 'default';
      return;
    }
    const h = hotspotAt(state, mouse.x, mouse.y);
    state.hover = h ? h.id : null;
    if (h) {
      const prefix = state.selected ? `Use ${state.selected} on` : h.verb;
      state.hoverLabel = `${prefix} — ${h.label}`;
      canvas.style.cursor = 'pointer';
    } else {
      state.hoverLabel = '';
      canvas.style.cursor = 'crosshair';
    }
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toLogical(canvas, event.clientX, event.clientY);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    updateHover();
  });
  canvas.addEventListener('mouseleave', () => {
    mouse.inside = false;
    updateHover();
  });

  canvas.addEventListener('click', (event) => {
    ensureAudio();
    const p = toLogical(canvas, event.clientX, event.clientY);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    if (state.screen === 'title') {
      actions.start();
      return;
    }
    if (state.screen === 'end') {
      actions.restart();
      return;
    }
    if (state.dialogue) {
      actions.advanceDialogue();
      return;
    }
    if (p.y >= STRIP_Y) {
      const slot = slotAt(state, p.x, p.y);
      if (slot >= 0) actions.selectSlot(slot);
      return;
    }
    const h = hotspotAt(state, p.x, p.y);
    if (h) {
      actions.useHotspot(h);
      return;
    }
    actions.walkTo(p.x, groundY(state));
    updateHover();
  });

  window.addEventListener('keydown', (event) => {
    if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      actions.start();
      return;
    }
    if (state.screen === 'end' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      actions.restart();
      return;
    }
    if (state.screen !== 'play') return;
    if (event.key === 'Escape') {
      if (state.dialogue) actions.advanceDialogue();
      else if (state.selected) actions.deselect();
      return;
    }
    if (state.dialogue) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        actions.advanceDialogue();
      }
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const list = hotspotsFor(state);
      if (list.length === 0) return;
      tabIndex = (tabIndex + 1) % list.length;
      const h = list[tabIndex];
      state.hover = h.id;
      state.hoverLabel = `${h.verb} — ${h.label}`;
      mouse.x = h.cx;
      mouse.y = h.cy;
      mouse.inside = true;
      return;
    }
    if (event.key === 'Enter' && state.hover) {
      const h = hotspotsFor(state).find((item) => item.id === state.hover);
      if (h) actions.useHotspot(h);
      return;
    }
    if (/^[1-9]$/.test(event.key)) {
      const index = Number(event.key) - 1;
      if (index < state.inventory.length) actions.selectSlot(index);
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const step = event.key === 'ArrowLeft' ? -60 : 60;
      actions.walkTo(Math.min(Math.max(state.pip.x + step, 40), 1240), groundY(state));
    }
  });

  return { mouse, updateHover };
}
