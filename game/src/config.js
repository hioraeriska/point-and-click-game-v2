// The Saltlight Inn — Second Bell: canvas, palette and hotspot layout.
// One job: every number the painter and the input handler agree on.

export const VIEW = { width: 1280, height: 720 };

// Palette from the art packet: dusk indigo against hearth fire and brass.
export const PALETTE = {
  night: '#0d1b2a',
  storm: '#3b4f6b',
  stormLight: '#6b84a8',
  fire: '#f5c642',
  ember: '#e07b39',
  brass: '#b8860b',
  brassBright: '#e8c25a',
  wood: '#8b5e3c',
  woodDark: '#5a3a28',
  woodLight: '#a97a4e',
  plaster: '#d9c7a7',
  plasterShade: '#b39a72',
  cream: '#f2e3c6',
  scarf: '#c41e3a',
  coat: '#2e4a6b',
  coatDark: '#1e3247',
  floor: '#6b4a30',
  floorDark: '#4e3421',
  stone: '#7a7468',
  stoneDark: '#57524a',
  ink: '#241a12',
  dialogue: '#1a130c',
  gold: '#ffd970',
};

// Where Wren's feet stand on the inn floor, and the cellar floor.
export const INN_FLOOR_Y = 512;
export const CELLAR_FLOOR_Y = 520;

// Item definitions: id, display name, short verb line, tint for the icon.
export const ITEMS = {
  letter: { name: 'Sealed letter', tint: '#f2e3c6', blurb: 'Damp at the edges. The ferry sails at the low bell.' },
  fish: { name: 'Dried fish', tint: '#d8a05a', blurb: 'Salty, stiff, and exactly what a hearth cat wants.' },
  key: { name: 'Brass key', tint: '#e8c25a', blurb: 'Warm from the hearth stone. It fits the cellar hatch.' },
  striker: { name: 'Lamp striker', tint: '#c8ccd4', blurb: 'Flint and steel, from the keeper’s kit. One good spark.' },
  oil: { name: 'Oil can', tint: '#8a6f3f', blurb: 'Lamp oil, sloshing. The storm lamp drinks it gladly.' },
  lamp: { name: 'Storm lamp', tint: '#ffd970', blurb: 'Lit and burning bright. The ferry can see us now.' },
};

// Hotspots. rect is the clickable box in canvas pixels, standX is where Wren
// walks to before acting, verb is the cursor word, label is the chip text.
export const HOTSPOTS = {
  inn: [
    { id: 'moss', label: 'Moss the cat', verb: 'Feed', rect: [318, 452, 96, 62], standX: 430 },
    { id: 'hatch', label: 'Cellar hatch', verb: 'Open', rect: [700, 470, 190, 56], standX: 795 },
    { id: 'lamp', label: 'Storm lamp', verb: 'Light', rect: [548, 396, 84, 78], standX: 590 },
    { id: 'bram', label: 'Bram the innkeeper', verb: 'Talk', rect: [1040, 330, 130, 180], standX: 1000 },
    { id: 'clock', label: 'Tide clock', verb: 'Look', rect: [872, 96, 64, 84], standX: 900 },
    { id: 'window', label: 'Storm window', verb: 'Look', rect: [540, 84, 200, 200], standX: 640 },
    { id: 'hearth', label: 'Hearth', verb: 'Look', rect: [70, 300, 240, 210], standX: 330 },
    { id: 'bell', label: 'Rope bell', verb: 'Ring', rect: [828, 120, 44, 150], standX: 850 },
  ],
  cellar: [
    { id: 'kit', label: 'Keeper’s kit', verb: 'Search', rect: [180, 380, 170, 130], standX: 300 },
    { id: 'oilshelf', label: 'Oil shelf', verb: 'Take', rect: [880, 300, 180, 120], standX: 940 },
    { id: 'lantern', label: 'Cellar lantern', verb: 'Look', rect: [590, 150, 90, 110], standX: 640 },
    { id: 'stairs', label: 'Stairs up', verb: 'Climb', rect: [1080, 300, 130, 210], standX: 1120 },
  ],
};

// The four staged screenshot scenes. Each names the state the real loop
// must reach, so a shot is a real game position, never a mockup.
export const SHOTS = {
  1: { scene: 'inn', title: 'Arrival' },
  2: { scene: 'inn', title: 'The key' },
  3: { scene: 'cellar', title: 'The cellar' },
  4: { scene: 'inn', title: 'The light' },
};
