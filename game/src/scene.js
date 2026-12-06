// scene.js — the places of Emberwick: where the hotspots are, what they are
// called, and where Pip walks to use them. Two scenes, plus the ending view.
//
//   square     — the village square at dusk (Mara, the oak, the lighthouse)
//   lighthouse — the lighthouse interior (lantern, shelf, desk)
//   beacon     — the lit lantern over the village (the ending, drawn, not walked)
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 560; // where Pip's feet walk in the square
export const LIGHTHOUSE_GROUND_Y = 580;

/**
 * A hotspot: an id, a painted shape on the canvas, the label the cursor
 * shows, and where Pip stands to use it. Shapes are ellipses (cx, cy, rx, ry)
 * so hover tests are cheap and the painted glint sits on the same spot.
 */
export function hotspotsFor(state) {
  const f = state.flags;
  if (state.scene === 'lighthouse') {
    return [
      { id: 'lantern', cx: 640, cy: 300, rx: 130, ry: 150, label: f.lanternOiled ? 'Light the lantern' : 'The Great Lantern', walkX: 640, verb: 'Look at' },
      { id: 'shelf', cx: 180, cy: 330, rx: 110, ry: 90, label: f.oilTaken ? 'Empty shelf' : 'Take the oil can', walkX: 220, verb: 'Take' },
      { id: 'desk', cx: 1100, cy: 420, rx: 110, ry: 80, label: f.matchesTaken ? 'Empty desk' : 'Take the matches', walkX: 1060, verb: 'Take' },
      { id: 'stairs', cx: 905, cy: 300, rx: 80, ry: 170, label: 'Stairs up into the dark', walkX: 900, verb: 'Look at' },
      { id: 'exit', cx: 60, cy: 420, rx: 60, ry: 130, label: 'Step back outside', walkX: 90, verb: 'Go' },
    ];
  }
  // The village square.
  const list = [
    { id: 'mara', cx: 300, cy: 430, rx: 70, ry: 110, label: 'Talk to Old Mara', walkX: 380, verb: 'Talk to' },
    { id: 'cat', cx: 520, cy: 505, rx: 55, ry: 35, label: 'Pet Biscuit the cat', walkX: 520, verb: 'Pet' },
    { id: 'board', cx: 780, cy: 380, rx: 70, ry: 90, label: 'Read the notice board', walkX: 780, verb: 'Read' },
    { id: 'door', cx: 1085, cy: 380, rx: 85, ry: 150, label: f.doorUnlocked ? 'Enter the lighthouse' : 'The lighthouse door (locked)', walkX: 1000, verb: 'Open' },
    { id: 'oak', cx: 90, cy: 360, rx: 80, ry: 160, label: f.oakLit ? (f.keyTaken ? 'The empty oak hollow' : 'Take the brass key') : 'Peek into the oak hollow', walkX: 160, verb: 'Look in' },
    { id: 'fireflies', cx: 640, cy: 250, rx: 120, ry: 60, label: f.caughtFireflies ? 'Fireflies, drifting' : 'Catch a firefly', walkX: 640, verb: 'Catch' },
  ];
  if (!f.hasJar) {
    list.push({ id: 'jar', cx: 205, cy: 520, rx: 45, ry: 30, label: 'Take the empty jar', walkX: 230, verb: 'Take' });
  }
  return list;
}

/** The hotspot under a point, or null. Nearest wins when shapes overlap. */
export function hotspotAt(state, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const h of hotspotsFor(state)) {
    const dx = (x - h.cx) / h.rx;
    const dy = (y - h.cy) / h.ry;
    const d = dx * dx + dy * dy;
    if (d <= 1 && d < bestD) {
      best = h;
      bestD = d;
    }
  }
  return best;
}

/** The walkable ground line for the current scene. */
export function groundY(state) {
  return state.scene === 'lighthouse' ? LIGHTHOUSE_GROUND_Y : GROUND_Y;
}

/** Where Pip stands when a scene opens. */
export function sceneEntryX(state) {
  return state.scene === 'lighthouse' ? 300 : 640;
}
