// inventory.js — the inventory strip: what Pip carries, drawn as little
// painted icons along the bottom of the screen, and how the player picks
// an item up to use it on the world.
import { ITEM_DEFS } from './state.js';

export const STRIP_Y = 648;      // top edge of the inventory strip
export const STRIP_HEIGHT = 72;  // the strip is the bottom 72 pixels
export const SLOT_SIZE = 56;
export const SLOT_GAP = 10;
export const STRIP_X0 = 24;      // first slot's left edge

/** Geometry of the strip: slots laid left to right, with a label at the end. */
export function slotRect(index) {
  return {
    x: STRIP_X0 + index * (SLOT_SIZE + SLOT_GAP),
    y: STRIP_Y + 8,
    w: SLOT_SIZE,
    h: SLOT_SIZE,
  };
}

/** Which slot (if any) sits under a point, or -1. */
export function slotAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i += 1) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

/**
 * Click a slot: select the item to use (click again, or click empty ground,
 * to put it away). Returns the item id now selected, or null.
 */
export function clickSlot(state, index) {
  const id = state.inventory[index];
  if (!id) return null;
  state.selected = state.selected === id ? null : id;
  return state.selected;
}

/** The item Pip is currently holding up to use, or null. */
export function selectedItem(state) {
  return state.selected;
}

/** Draw one item's icon inside a slot, in the game's painted style. */
export function drawItemIcon(ctx, itemId, x, y, size, t) {
  const cx = x + size / 2;
  const cy = y + size / 2;
  ctx.save();
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  if (itemId === 'jar') {
    // Empty glass jar: a rounded jar with a cork lid.
    ctx.fillStyle = 'rgba(190, 220, 235, 0.35)';
    ctx.strokeStyle = '#dfeef5';
    roundRect(ctx, x + 10, y + 16, size - 20, size - 24, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b98a4e';
    ctx.fillRect(x + 16, y + 10, size - 32, 8);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.moveTo(x + 16, y + 24);
    ctx.lineTo(x + 16, y + 42);
    ctx.stroke();
  } else if (itemId === 'fireflies') {
    // Jar of fireflies: the jar, glowing, with three pulsing dots inside.
    const glow = 0.55 + 0.35 * Math.sin(t / 300);
    ctx.fillStyle = `rgba(190, 255, 120, ${0.25 + glow * 0.2})`;
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2 - 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(190, 220, 235, 0.5)';
    ctx.strokeStyle = '#e8f6d8';
    roundRect(ctx, x + 10, y + 16, size - 20, size - 24, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d8ff7a';
    const dots = [[-8, 2], [6, -6], [2, 10]];
    for (const [dx, dy] of dots) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 3.2 + glow, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#b98a4e';
    ctx.fillRect(x + 16, y + 10, size - 32, 8);
  } else if (itemId === 'key') {
    // Brass key: a ring, a shaft, and two teeth, tilted like a prize.
    ctx.translate(cx, cy);
    ctx.rotate(-0.6);
    ctx.strokeStyle = '#e8b64c';
    ctx.fillStyle = '#f2c95c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-14, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(16, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(10, 8);
    ctx.moveTo(16, 0);
    ctx.lineTo(16, 8);
    ctx.stroke();
  } else if (itemId === 'oil') {
    // Oil can: a squat can with a spout and a handle.
    ctx.fillStyle = '#7a6a8a';
    ctx.strokeStyle = '#c9b8d8';
    roundRect(ctx, x + 12, y + 20, size - 26, size - 28, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + size - 14, y + 26);
    ctx.lineTo(x + size - 4, y + 14);
    ctx.lineTo(x + size - 4, y + 22);
    ctx.lineTo(x + size - 14, y + 32);
    ctx.closePath();
    ctx.fillStyle = '#8d7a9e';
    ctx.fill();
    ctx.strokeStyle = '#c9b8d8';
    ctx.beginPath();
    ctx.arc(x + 22, y + 16, 7, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(cx, cy + 8, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'matches') {
    // Matchbox: a little box, half open, with match heads peeking out.
    ctx.fillStyle = '#a34a3a';
    ctx.strokeStyle = '#e8c9a0';
    roundRect(ctx, x + 12, y + 22, size - 24, size - 32, 4);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#f2e3c8';
    ctx.beginPath();
    ctx.moveTo(x + 16, y + 26);
    ctx.lineTo(x + 16, y + 14);
    ctx.moveTo(x + 24, y + 26);
    ctx.lineTo(x + 24, y + 12);
    ctx.moveTo(x + 32, y + 26);
    ctx.lineTo(x + 32, y + 15);
    ctx.stroke();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(x + 16, y + 13, 2.5, 0, Math.PI * 2);
    ctx.arc(x + 24, y + 11, 2.5, 0, Math.PI * 2);
    ctx.arc(x + 32, y + 14, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A rounded rectangle path, filled and stroked by the caller. */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** The item's display name for tooltips and the status line. */
export function itemName(itemId) {
  return ITEM_DEFS[itemId] ? ITEM_DEFS[itemId].name : itemId;
}
