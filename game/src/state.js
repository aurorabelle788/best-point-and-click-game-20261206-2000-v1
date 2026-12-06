// state.js — the single source of truth for a playthrough of Emberwick.
// Every flag here is a story fact the NPCs and puzzles read: Mara remembers
// what Pip has done, the oak remembers the light, the lantern remembers oil.
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

// Inventory item ids, in the order the player can first earn them.
export const ITEM_JAR = 'jar';           // empty glass jar, from the porch
export const ITEM_FIREFLIES = 'fireflies'; // jar full of fireflies, a living lamp
export const ITEM_KEY = 'key';           // brass lighthouse key, from the oak
export const ITEM_OIL = 'oil';           // oil can, from the lighthouse shelf
export const ITEM_MATCHES = 'matches';   // matches, from the lighthouse desk

export const ITEM_DEFS = {
  [ITEM_JAR]: { name: 'Empty Jar', blurb: 'A clean glass jar. It smells faintly of jam.' },
  [ITEM_FIREFLIES]: { name: 'Jar of Fireflies', blurb: 'Warm green light, gently pulsing.' },
  [ITEM_OIL]: { name: 'Oil Can', blurb: 'Lamp oil. Heavy, and it sloshes.' },
  [ITEM_KEY]: { name: 'Brass Key', blurb: 'Warm brass, stamped with a tiny flame.' },
  [ITEM_MATCHES]: { name: 'Matches', blurb: 'A box of long matches. Strike anywhere.' },
};

/** A fresh playthrough. Deterministic: no random values live in state. */
export function newGameState() {
  return {
    screen: SCREEN_TITLE,
    scene: 'square',
    // Pip, the apprentice lantern-keeper, in logical canvas coordinates.
    pip: { x: 640, y: 470, tx: 640, walking: false, face: 1, bob: 0 },
    // Story flags. Mara reads these to remember what Pip did.
    flags: {
      metMara: false,        // Pip has spoken to Old Mara at least once
      hasJar: false,         // picked the jar up off the porch
      caughtFireflies: false,// jar now glows with fireflies
      oakLit: false,         // firefly light shone into the oak hollow
      keyTaken: false,       // brass key taken from the oak
      doorUnlocked: false,   // lighthouse door opened with the key
      oilTaken: false,       // oil can taken from the shelf
      lanternOiled: false,   // oil poured into the lantern
      matchesTaken: false,   // matches taken from the desk
      lanternLit: false,     // the lantern burns again — the win state
      catPetted: false,      // Biscuit the cat has been petted (flavour)
    },
    inventory: [],           // item ids, in pickup order
    selected: null,          // item id the player is holding up to use
    dialogue: null,          // { speaker, lines, index } or null
    toast: '',               // one-line feedback shown under the scene
    toastUntil: 0,           // performance.now() deadline for the toast
    hover: null,             // hotspot id under the mouse, or null
    hoverLabel: '',          // what the cursor says it will do
    walkedTo: '',            // last place Pip walked to, for the status line
    playStartedAt: 0,        // ms timestamp of the first click past the title
    moves: 0,                // clicks that moved Pip or used something
  };
}

/** True once the win state is reached: the lantern burns. */
export function isWon(state) {
  return state.flags.lanternLit;
}

/** Add an item to the strip, keeping pickup order and no duplicates. */
export function giveItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  if (state.selected === ITEM_JAR && itemId === ITEM_FIREFLIES) state.selected = ITEM_FIREFLIES;
}

/** Remove an item from the strip (used up or transformed). */
export function takeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selected === itemId) state.selected = null;
}

/** Swap one item for another in place (the jar becomes the jar of fireflies). */
export function swapItem(state, fromId, toId) {
  state.inventory = state.inventory.map((id) => (id === fromId ? toId : id));
  if (state.selected === fromId) state.selected = toId;
}

/** Show a one-line feedback message for a couple of seconds. */
export function sayToast(state, text, now) {
  state.toast = text;
  state.toastUntil = now + 2600;
}
