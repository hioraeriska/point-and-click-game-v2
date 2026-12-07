// The Saltlight Inn — Second Bell: every word anyone says.
// One job: Bram's memory (one line per chain step), examination lines,
// Wren's cellar thoughts, and the win banner. Prose only — no logic here.

// Bram remembers each step. One sentence each, warm, wry, concrete.
export const BRAM_LINES = {
  intro: 'Welcome, Wren; the ferry can’t see this inn until we light the storm lamp, and I remember every move.',
  catFed: 'That’s a dried fish well spent; Moss has left you the brass cellar key, and I saw nothing.',
  keyTaken: 'Mind the cellar stairs; that brass key opens the hatch, and I’ve already noticed you pocket it.',
  hatchOpen: 'There we are; the cellar’s open, the keeper’s kit waits below, and the low bell won’t wait forever.',
  cellarLooted: 'Striker and oil, both in hand? Then the lamp is only a spark away, courier.',
  lampOiled: 'Oil in the lamp, good. Now give her a spark, and mind your eyebrows.',
  lampLit: 'There she burns! Ring the bell, courier — the ferry is watching.',
  win: 'The ferry has the shore, Wren. You lit the Saltlight, and the tide will remember it.',
};

// What Wren finds when she looks at things without using an item.
export const EXAMINE_LINES = {
  moss: 'Moss the hearth cat, curled tight as a knot. She guards the warmest stone — and something brass beside it.',
  mossFed: 'Moss is asleep, purring like a kettle. The brass key lies where she left it.',
  hatch: 'The cellar hatch, iron-bound and locked. The keyhole is brass, and shaped like a key I have seen.',
  hatchOpen: 'The hatch stands open, warm air rising from the cellar like the inn breathing out.',
  lamp: 'The storm lamp, cold and dark. Her wick is dry as old paper — she needs oil, then a spark.',
  lampOiled: 'The lamp is oiled and ready. One spark from the striker and she will burn.',
  lampLit: 'The storm lamp burns bright in the window. The ferry can see us now.',
  bram: 'Bram the innkeeper, polishing the same glass since I arrived. He misses nothing.',
  clock: 'The tide clock’s hand creeps toward the low bell. The ferry leaves with the tide, lamp or no lamp.',
  window: 'Rain hammers the round window. Beyond it the sea is black, and the ferry is blind without our light.',
  hearth: 'The hearth mutters to itself. Moss owns the warmest stone, and she knows it.',
  bell: 'The rope bell, waiting for a hand. One pull and the ferry knows the lamp is lit.',
  kit: 'The keeper’s kit: flint, steel and wick, laid out neat as a sailor’s bunk.',
  oilshelf: 'A shelf of oil cans, dusty but full. Lamp oil, for lamps that must not go dark.',
  lantern: 'The cellar lantern swings gently, though there is no wind down here. Old houses breathe.',
  stairs: 'Stone stairs climbing back to the common room, and the smell of hearth smoke.',
  letter: 'The sealed letter is damp at the edges. It says the ferry sails at the low bell — tonight.',
};

// Wren thinking aloud in the cellar, where Bram cannot hear her.
export const CELLAR_THOUGHTS = {
  kit: 'Flint and steel, wrapped in oilcloth. The keeper’s kit never lets a lamp go dark.',
  oilshelf: 'An oil can, still sloshing. The storm lamp drinks this gladly.',
  stairs: 'Up the stairs, then oil, spark, and light. The low bell is coming.',
};

// Wrong-use answers: short, in-world, never a dead end.
export const WRONG_USE = {
  default: 'That does nothing here.',
  lockedHatch: 'Locked fast. The brass keyhole waits for a brass key.',
  needOil: 'The striker sparks, but the wick is dry. She needs oil first.',
  needStriker: 'Oil is in, but no spark. The striker is still in the keeper’s kit.',
  alreadyLit: 'She already burns. No need to light the light.',
};

export const WIN_BANNER = {
  line1: 'THE FERRY HAS THE SHORE',
  line2: 'The storm lamp burns — Wren lit the Saltlight.',
};

export const HELP_LINES = [
  'Click a hotspot to walk to it and use it. Click an inventory object first,',
  'then click the world, to use that object there.',
  'Arrow keys walk · 1–5 pick an object · Tab cycles hotspots · Enter uses · H help',
];
