// dialogue.js — every spoken line in Emberwick, and Old Mara's memory.
// Mara is the game's memory: what she says depends on what Pip has already
// done, so a second visit to her is never the same conversation twice.

/** Open a dialogue box: a speaker name and the lines to read through. */
export function openDialogue(state, speaker, lines) {
  state.dialogue = { speaker, lines, index: 0 };
}

/** The line currently on screen, or null when no dialogue is open. */
export function currentLine(state) {
  if (!state.dialogue) return null;
  return state.dialogue.lines[state.dialogue.index];
}

/** Advance one line; returns true while dialogue is still open. */
export function advanceDialogue(state) {
  if (!state.dialogue) return false;
  state.dialogue.index += 1;
  if (state.dialogue.index >= state.dialogue.lines.length) {
    state.dialogue = null;
    return false;
  }
  return true;
}

/**
 * What Old Mara says when Pip talks to her. She remembers everything:
 * the first meeting, the jar, the key, and the lit lantern each get their
 * own greeting, so the scene is worth re-reading after every puzzle step.
 */
export function maraLines(state) {
  const f = state.flags;
  if (f.lanternLit) {
    return [
      'Look at it burn, Pip! The whole valley can see our light again.',
      'Your master would be proud. Tonight, you are the Lantern Keeper.',
      'Now go — the festival bonfire is lit, and they are saving you a seat.',
    ];
  }
  if (f.keyTaken) {
    return [
      'You found it! Biscuit does love hiding shiny things in that oak.',
      'The lighthouse door is waiting, Pip. Oil the lantern, then strike a match.',
      'Mind the stairs. And mind the dark — it bites, down there.',
    ];
  }
  if (f.caughtFireflies) {
    return [
      'Oh! Fireflies in a jar — just like your master used to carry.',
      'Shine them into the oak hollow. Whatever Biscuit hid in there will show itself.',
      'That cat has stolen three of my thimbles and one good key. Thief. Darling thief.',
    ];
  }
  if (f.hasJar) {
    return [
      'A jar! Good. The fireflies are thick over the garden tonight.',
      'Catch a few in it — their light will reach where the moon cannot.',
      'Then look in the old oak. Biscuit hid something shiny in the hollow.',
    ];
  }
  if (f.metMara) {
    return [
      'The lantern, Pip. The festival starts at moonrise and the light is out.',
      'Take the empty jar from my porch. You will need light to find the key.',
      'Biscuit hid it, I am sure of it. That cat collects keys like other cats collect mice.',
    ];
  }
  return [
    'Pip! There you are. The Great Lantern has gone dark, and the festival is tonight!',
    'The lighthouse door is locked, and the key is gone. Biscuit — my cat — took it.',
    'I saw him run to the old oak. But the hollow is black as pitch inside.',
    'Take the empty jar from my porch. Fireflies will light the way, if you catch them.',
  ];
}

/** Biscuit the cat, who says nothing but means a great deal. */
export function catLines(state) {
  if (state.flags.catPetted) {
    return ['Biscuit purrs, and butts his head against your hand. He looks… almost sorry.'];
  }
  return [
    'Biscuit the cat sits on the wall, tail curled around his paws, looking innocent.',
    'Somewhere under that innocent face is a stolen brass key.',
  ];
}

/** The notice board by the square, for flavour and a hint. */
export function boardLines() {
  return [
    'FESTIVAL OF LIGHTS — TONIGHT AT MOONRISE. Bring a lantern, a song, and a friend.',
    'LOST: one brass key, stamped with a flame. Reward: one (1) honey cake. — M. Emberwick',
    'FOUND: one (1) left glove. If it is yours, you already know where it was.',
  ];
}
