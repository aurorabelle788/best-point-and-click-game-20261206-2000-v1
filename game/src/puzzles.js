// puzzles.js — the puzzle chain of Emberwick, solved from the story, not by
// combining everything with everything. Each step has exactly one sensible
// answer, and the game says why the wrong ones do not work.
//
//   jar (porch) -> fireflies (garden) -> oak hollow (key)
//   key -> lighthouse door -> oil can -> lantern -> matches -> LIGHT
import { ITEM_FIREFLIES, ITEM_JAR, ITEM_KEY, ITEM_MATCHES, ITEM_OIL, giveItem, swapItem, takeItem } from './state.js';
import { advanceDialogue, boardLines, catLines, maraLines, openDialogue } from './dialogue.js';

/**
 * Use the selected inventory item on a hotspot. Returns true when the click
 * was consumed by a puzzle interaction (right or wrong), false when nothing
 * sensible happens and the caller should fall back to walking / looking.
 */
export function useItemOn(state, itemId, hotspotId, now) {
  const f = state.flags;
  const toast = (text) => {
    state.toast = text;
    state.toastUntil = now + 2600;
  };

  // The firefly jar lights the oak hollow, and the key shows itself.
  if (hotspotId === 'oak' && itemId === ITEM_FIREFLIES) {
    if (f.oakLit) return false;
    f.oakLit = true;
    openDialogue(state, 'Pip', [
      'The fireflies light up the hollow — and there it is! Something brass, glinting.',
      'Biscuit hid the lighthouse key in here. Of course he did.',
    ]);
    return true;
  }
  // The brass key opens the lighthouse door and changes the scene.
  if (hotspotId === 'door' && itemId === ITEM_KEY) {
    if (f.doorUnlocked) return false;
    f.doorUnlocked = true;
    takeItem(state, ITEM_KEY);
    state.scene = 'lighthouse';
    state.pip.x = 300;
    state.pip.tx = 300;
    state.pip.walking = false;
    openDialogue(state, 'Pip', [
      'The key turns — CLICK — and the lighthouse door swings open.',
      'Inside it smells of cold stone, old oil, and dust. The lantern is up the stairs… no. Here. Right here.',
    ]);
    return true;
  }
  // Oil goes into the lantern, but only once, and only before it is lit.
  if (hotspotId === 'lantern' && itemId === ITEM_OIL) {
    if (f.lanternOiled) return false;
    f.lanternOiled = true;
    takeItem(state, ITEM_OIL);
    toast('You pour the oil in. The wick drinks it up, dark and ready.');
    openDialogue(state, 'Pip', ['Oil in. The wick is wet and waiting. Now — a spark.']);
    return true;
  }
  // Matches light the lantern — but only after it has oil.
  if (hotspotId === 'lantern' && itemId === ITEM_MATCHES) {
    if (f.lanternLit) return false;
    if (!f.lanternOiled) {
      toast('The wick is dry. A match would only singe it — it needs oil first.');
      return true;
    }
    f.lanternLit = true;
    takeItem(state, ITEM_MATCHES);
    state.screen = 'end';
    return true;
  }

  // Wrong combinations get a story reason, never a silent shrug.
  if (hotspotId === 'oak' && itemId === ITEM_JAR) {
    toast('The hollow is pitch black. You need light in the jar first — the fireflies, maybe?');
    return true;
  }
  if (hotspotId === 'door' && itemId !== ITEM_KEY) {
    toast('The door is locked fast. It wants a key — a brass one, stamped with a flame.');
    return true;
  }
  if (hotspotId === 'lantern' && itemId === ITEM_JAR) {
    toast('An empty jar will not light a lantern. It needs oil, then a flame.');
    return true;
  }
  if (hotspotId === 'lantern' && itemId === ITEM_FIREFLIES) {
    toast('The fireflies glow, but a lantern needs a proper flame. Oil, then a match.');
    return true;
  }
  if (hotspotId === 'mara' && itemId) {
    toast('Mara eyes the item and shakes her head. "Not for me, love. For the lantern."');
    return true;
  }
  return false;
}

/**
 * Click a hotspot with nothing selected: pick things up, talk, or look.
 * Returns true when the click was consumed.
 */
export function clickHotspot(state, hotspotId, now) {
  const f = state.flags;
  const toast = (text) => {
    state.toast = text;
    state.toastUntil = now + 2600;
  };

  switch (hotspotId) {
    case 'mara': {
      f.metMara = true;
      openDialogue(state, 'Old Mara', maraLines(state));
      return true;
    }
    case 'cat': {
      f.catPetted = true;
      openDialogue(state, 'Biscuit', catLines(state));
      return true;
    }
    case 'board': {
      openDialogue(state, 'Notice Board', boardLines());
      return true;
    }
    case 'jar': {
      if (f.hasJar) return false;
      f.hasJar = true;
      giveItem(state, ITEM_JAR);
      toast('Taken: Empty Jar. It smells faintly of jam.');
      return true;
    }
    case 'fireflies': {
      if (!state.inventory.includes(ITEM_JAR)) {
        toast('Fireflies drift over the garden. You would need something to catch them in… a jar?');
        return true;
      }
      if (f.caughtFireflies) return false;
      f.caughtFireflies = true;
      swapItem(state, ITEM_JAR, ITEM_FIREFLIES);
      toast('Caught! The jar glows warm green. A living lamp.');
      return true;
    }
    case 'oak': {
      if (f.keyTaken) {
        toast('The hollow is empty now, except for one very smug-looking acorn.');
        return true;
      }
      if (f.oakLit) {
        f.keyTaken = true;
        giveItem(state, ITEM_KEY);
        toast('Taken: Brass Key. Warm brass, stamped with a tiny flame.');
        return true;
      }
      toast('The oak hollow is black as pitch. You cannot see a thing in there.');
      return true;
    }
    case 'door': {
      if (f.doorUnlocked) {
        state.scene = 'lighthouse';
        state.pip.x = 300;
        state.pip.tx = 300;
        state.pip.walking = false;
        return true;
      }
      toast('Locked. The lighthouse door wants its brass key.');
      return true;
    }
    case 'shelf': {
      if (f.oilTaken) {
        toast('The shelf holds dust, a dead moth, and the memory of an oil can.');
        return true;
      }
      f.oilTaken = true;
      giveItem(state, ITEM_OIL);
      toast('Taken: Oil Can. Heavy, and it sloshes.');
      return true;
    }
    case 'desk': {
      if (f.matchesTaken) {
        toast('The desk drawer is empty now, except for a pencil stub and good intentions.');
        return true;
      }
      f.matchesTaken = true;
      giveItem(state, ITEM_MATCHES);
      toast('Taken: Matches. A box of long matches — strike anywhere.');
      return true;
    }
    case 'lantern': {
      if (f.lanternLit) return false;
      if (f.lanternOiled) {
        toast('The lantern is oiled and waiting. It needs a flame — a match would do it.');
      } else {
        toast('The Great Lantern, cold and dark. The wick is dry; it needs oil first.');
      }
      return true;
    }
    case 'stairs': {
      toast('The stairs wind up into the dark. The lantern itself is right here, at the foot.');
      return true;
    }
    case 'exit': {
      state.scene = 'square';
      state.pip.x = 980;
      state.pip.tx = 980;
      state.pip.walking = false;
      return true;
    }
    default:
      return false;
  }
}

/** Clicking while dialogue is open just advances the conversation. */
export function clickDuringDialogue(state) {
  return advanceDialogue(state);
}
