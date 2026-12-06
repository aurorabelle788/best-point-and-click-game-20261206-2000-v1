// render.js — everything drawn over the painted backgrounds: Pip walking,
// Old Mara, hotspot glints, the inventory strip, dialogue, toasts, the title
// screen and the ending. One clear focal point per scene is kept by drawing
// the characters small against the big painted world.
import { SLOT_GAP, SLOT_SIZE, STRIP_HEIGHT, STRIP_X0, STRIP_Y, drawItemIcon, roundRect, slotRect } from './inventory.js';
import { ITEM_DEFS } from './state.js';
import { currentLine } from './dialogue.js';
import { hotspotsFor } from './scene.js';
import { paintBeacon, paintLighthouse, paintSquare } from './paint.js';

/** Draw Pip, the apprentice: a small figure in a teal coat and a red scarf,
 *  readable by silhouette — round head, pointed hood, scarf trailing behind. */
export function drawPip(ctx, pip, t) {
  const bob = pip.walking ? Math.abs(Math.sin(t / 110)) * 4 : Math.sin(t / 900) * 1.5;
  const x = pip.x;
  const y = pip.y - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pip.face, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(10, 8, 20, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs, stepping when walking.
  const step = pip.walking ? Math.sin(t / 110) * 7 : 0;
  ctx.strokeStyle = '#2e2438';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -22);
  ctx.lineTo(-4 + step, 0);
  ctx.moveTo(4, -22);
  ctx.lineTo(4 - step, 0);
  ctx.stroke();
  // Teal coat.
  ctx.fillStyle = '#2e7a6a';
  ctx.beginPath();
  ctx.moveTo(-13, -20);
  ctx.quadraticCurveTo(-15, -46, 0, -48);
  ctx.quadraticCurveTo(15, -46, 13, -20);
  ctx.quadraticCurveTo(0, -14, -13, -20);
  ctx.closePath();
  ctx.fill();
  // Red scarf, trailing behind, fluttering.
  ctx.fillStyle = '#c94a3a';
  ctx.beginPath();
  ctx.moveTo(-4, -44);
  ctx.quadraticCurveTo(-26 - Math.sin(t / 200) * 3, -38, -30, -30);
  ctx.quadraticCurveTo(-20, -30, -12, -38);
  ctx.closePath();
  ctx.fill();
  // Head and hood.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(2, -58, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e7a6a';
  ctx.beginPath();
  ctx.arc(0, -60, 13, Math.PI * 0.95, Math.PI * 2.05);
  ctx.closePath();
  ctx.fill();
  // The little brass lantern Pip carries on his belt, always glowing faintly.
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(12, -26, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw Old Mara: a round-shouldered figure in a shawl, by the cottage. */
export function drawMara(ctx, t) {
  const x = 300;
  const y = 470;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(10, 8, 20, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Shawl and dress.
  ctx.fillStyle = '#6a4a6a';
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.quadraticCurveTo(-24, -52, 0, -56);
  ctx.quadraticCurveTo(24, -52, 20, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6a8a';
  ctx.beginPath();
  ctx.moveTo(-18, -34);
  ctx.quadraticCurveTo(0, -46, 18, -34);
  ctx.lineTo(14, -52);
  ctx.lineTo(-14, -52);
  ctx.closePath();
  ctx.fill();
  // Grey bun and face, with two small kind eyes.
  ctx.fillStyle = '#d8c8b8';
  ctx.beginPath();
  ctx.arc(0, -64, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1e16';
  ctx.beginPath();
  ctx.arc(-4, -65, 1.6, 0, Math.PI * 2);
  ctx.arc(4, -65, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8b8a8';
  ctx.beginPath();
  ctx.arc(0, -76, 7, 0, Math.PI * 2);
  ctx.fill();
  // Her walking stick, planted beside her.
  ctx.strokeStyle = '#5b4630';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(28, -58);
  ctx.stroke();
  ctx.restore();
}

/** The pulsing glint over each hotspot, so usable things look usable. */
export function drawHotspotGlints(ctx, state, t) {
  for (const h of hotspotsFor(state)) {
    const pulse = 0.45 + 0.35 * Math.sin(t / 350 + h.cx);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffe9a0';
    ctx.beginPath();
    ctx.arc(h.cx, h.cy - h.ry * 0.55, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 233, 160, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(h.cx, h.cy - h.ry * 0.55, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // The hovered hotspot gets a soft ring around its whole shape.
    if (state.hover === h.id) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 233, 160, 0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(h.cx, h.cy, h.rx + 6, h.ry + 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

/** The inventory strip: a dark band with one painted slot per item. */
export function drawInventoryStrip(ctx, state, t) {
  ctx.fillStyle = 'rgba(16, 12, 26, 0.92)';
  ctx.fillRect(0, STRIP_Y, 1280, STRIP_HEIGHT);
  ctx.fillStyle = 'rgba(255, 233, 160, 0.35)';
  ctx.fillRect(0, STRIP_Y, 1280, 2);
  for (let i = 0; i < state.inventory.length; i += 1) {
    const id = state.inventory[i];
    const r = slotRect(i);
    const selected = state.selected === id;
    ctx.fillStyle = selected ? 'rgba(255, 233, 160, 0.35)' : 'rgba(255, 255, 255, 0.08)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffe9a0' : 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, r.x, r.y, r.w, t);
  }
  // The strip's label sits just after the last filled slot, clear of the icons.
  ctx.fillStyle = '#c9b8d8';
  ctx.font = '600 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('PIP’S POCKETS', STRIP_X0 + state.inventory.length * (SLOT_SIZE + SLOT_GAP) + 8, STRIP_Y + STRIP_HEIGHT / 2);
  ctx.textBaseline = 'alphabetic';
  // The selected item's name, and a hint, at the right end of the strip.
  const hint = state.selected
    ? `${ITEM_DEFS[state.selected].name} — click something to use it`
    : state.inventory.length === 0
      ? 'Click things in the world to pick them up. Tab cycles hotspots.'
      : 'Click an item to hold it up, then click the world to use it.';
  ctx.fillStyle = '#e8dcc8';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(hint, 1256, STRIP_Y + STRIP_HEIGHT / 2);
  ctx.textAlign = 'left';
}

/** The dialogue box: speaker name, the line, and a "click to continue" cue. */
export function drawDialogue(ctx, state, t) {
  const line = currentLine(state);
  if (!line || !state.dialogue) return;
  const boxY = 470;
  ctx.fillStyle = 'rgba(16, 12, 26, 0.94)';
  roundRect(ctx, 140, boxY, 1000, 150, 14);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  roundRect(ctx, 140, boxY, 1000, 150, 14);
  ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.font = '600 17px Georgia, serif';
  ctx.fillText(state.dialogue.speaker, 170, boxY + 30);
  ctx.fillStyle = '#f2e8d8';
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, line, 170, boxY + 62, 940, 26);
  const more = state.dialogue.index < state.dialogue.lines.length - 1;
  ctx.fillStyle = '#c9b8d8';
  ctx.font = 'italic 14px Georgia, serif';
  const blink = 0.5 + 0.5 * Math.sin(t / 300);
  ctx.globalAlpha = blink;
  ctx.fillText(more ? '▼ click to continue' : '▼ click to close', 170, boxY + 128);
  ctx.globalAlpha = 1;
}

/** A one-line feedback toast under the scene. */
export function drawToast(ctx, state, now) {
  if (!state.toast || now > state.toastUntil) return;
  ctx.font = 'italic 17px Georgia, serif';
  const w = ctx.measureText(state.toast).width + 36;
  ctx.fillStyle = 'rgba(16, 12, 26, 0.9)';
  roundRect(ctx, (1280 - w) / 2, 600, w, 36, 10);
  ctx.fill();
  ctx.fillStyle = '#ffe9a0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast, 640, 618);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

/** The hover label: what the cursor will do, drawn by the pointer. */
export function drawHoverLabel(ctx, state, mouse) {
  if (!state.hoverLabel || !mouse) return;
  ctx.font = '600 15px Georgia, serif';
  const w = ctx.measureText(state.hoverLabel).width + 24;
  const x = Math.min(Math.max(mouse.x + 14, 8), 1280 - w - 8);
  const y = Math.max(mouse.y - 34, 8);
  ctx.fillStyle = 'rgba(16, 12, 26, 0.92)';
  roundRect(ctx, x, y, w, 28, 8);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, 28, 8);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a0';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.hoverLabel, x + 12, y + 15);
  ctx.textBaseline = 'alphabetic';
}

/** The title screen: the game name over the painted square, click to begin. */
export function drawTitle(ctx, t) {
  paintSquare(ctx, t, { lanternLit: false, oakLit: false, keyTaken: false, hasJar: false, caughtFireflies: false });
  ctx.fillStyle = 'rgba(10, 8, 20, 0.45)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a0';
  ctx.font = '600 64px Georgia, serif';
  ctx.fillText('EMBERWICK', 640, 230);
  ctx.fillStyle = '#f2e8d8';
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText('The Lantern Keeper’s Last Night', 640, 285);
  ctx.fillStyle = '#c9b8d8';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('A point-and-click adventure in one small village, on one dark night.', 640, 340);
  const blink = 0.6 + 0.4 * Math.sin(t / 400);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#ffe9a0';
  ctx.font = '600 22px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', 640, 440);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#c9b8d8';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Mouse: walk, talk, take and use · Tab: cycle hotspots · Enter: use · Esc: close', 640, 500);
  ctx.fillText('Headphones on: the village hums, the lantern sings.', 640, 528);
  ctx.textAlign = 'left';
}

/** The ending screen: the lit lantern, the festival, and Pip's triumph.
 *  The text sits on a soft dark panel so it stays readable over the tower. */
export function drawEnding(ctx, state, t) {
  paintBeacon(ctx, t);
  ctx.fillStyle = 'rgba(10, 8, 20, 0.55)';
  roundRect(ctx, 220, 130, 840, 340, 18);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a0';
  ctx.font = '600 54px Georgia, serif';
  ctx.fillText('THE LIGHT IS BACK', 640, 200);
  ctx.fillStyle = '#f2e8d8';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('The Great Lantern burns again over Emberwick.', 640, 255);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Down in the square, the festival bonfire is lit, and Old Mara is saving Pip a seat.', 640, 300);
  ctx.fillText('Biscuit the cat, meanwhile, is already planning his next theft.', 640, 332);
  const blink = 0.6 + 0.4 * Math.sin(t / 400);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#ffe9a0';
  ctx.font = '600 20px Georgia, serif';
  ctx.fillText('— Click to play again —', 640, 420);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#c9b8d8';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`Finished in ${state.moves} moves. Thank you for playing Emberwick.`, 640, 452);
  ctx.textAlign = 'left';
}

/** Word-wrap a paragraph into lines inside the dialogue box. */
export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}
