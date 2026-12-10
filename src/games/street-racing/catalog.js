export const CAR_PRESETS = [
  {
    id: 'crimson',
    name: 'Apex Sprint',
    description: 'Lightweight roadster inspired by classic track-day sports cars.',
    color: 0xe11d48,
    accent: '#f43f5e',
    topSpeed: 84,
    handling: 1,
    acceleration: 1,
    bodyScale: [1, 1, 1],
    price: 0,
  },
  {
    id: 'cyan',
    name: 'Veloce GT',
    description: 'Mid-engine Italian-inspired grand touring supercar.',
    color: 0x0284c7,
    accent: '#38bdf8',
    topSpeed: 91,
    handling: 1.06,
    acceleration: 1.08,
    bodyScale: [1.01, 1, 1.04],
    price: 3000,
  },
  {
    id: 'gold',
    name: 'Solstice R',
    description: 'Sculpted hybrid coupe inspired by modern touring racers.',
    color: 0xd97706,
    accent: '#fbbf24',
    topSpeed: 98,
    handling: 1.12,
    acceleration: 1.16,
    bodyScale: [1.04, 1.02, 1.08],
    price: 9000,
  },
  {
    id: 'emerald',
    name: 'Viper RS',
    description: 'Wide-bodied American muscle coupe built for fast straights.',
    color: 0x059669,
    accent: '#34d399',
    topSpeed: 106,
    handling: 1.18,
    acceleration: 1.25,
    bodyScale: [1.08, 1.02, 1.12],
    price: 27000,
  },
  {
    id: 'silver',
    name: 'Tempest GT3',
    description: 'Precision German-inspired endurance car with race aero.',
    color: 0x94a3b8,
    accent: '#cbd5e1',
    topSpeed: 115,
    handling: 1.25,
    acceleration: 1.34,
    bodyScale: [1.1, 1.04, 1.16],
    price: 81000,
  },
  {
    id: 'violet',
    name: 'Apex Hyperion',
    description: 'Track-focused hypercar with the strongest speed and grip.',
    color: 0x7c3aed,
    accent: '#a78bfa',
    topSpeed: 126,
    handling: 1.34,
    acceleration: 1.45,
    bodyScale: [1.12, 1.05, 1.2],
    price: 243000,
  },
];

export const COSMETIC_ITEMS = [
  { id: 'paint-arctic', category: 'paint', name: 'Arctic Pearl Paint', description: 'A cool, polished pearl finish.', price: 100, paintHex: 0x67e8f9, accent: '#67e8f9' },
  { id: 'paint-obsidian', category: 'paint', name: 'Obsidian Paint', description: 'Deep metallic black with a violet sheen.', price: 500, paintHex: 0x312e81, accent: '#6366f1' },
  { id: 'paint-lime', category: 'paint', name: 'Volt Lime Paint', description: 'High-visibility electric lime.', price: 1500, paintHex: 0x84cc16, accent: '#a3e635' },
  { id: 'paint-rose', category: 'paint', name: 'Rose Gold Paint', description: 'Warm rose-metallic body paint.', price: 5000, paintHex: 0xfb7185, accent: '#fb7185' },
  { id: 'wheels-forged', category: 'wheels', name: 'Forged Silver Wheels', description: 'Lightweight polished multi-spoke rims.', price: 250, rimHex: 0xe2e8f0, wheelSpokes: 7, accent: '#cbd5e1' },
  { id: 'wheels-gold', category: 'wheels', name: 'Gold Mesh Wheels', description: 'Warm gold performance mesh rims.', price: 1200, rimHex: 0xfbbf24, wheelSpokes: 9, accent: '#fbbf24' },
  { id: 'wheels-carbon', category: 'wheels', name: 'Carbon Black Wheels', description: 'Dark forged wheels with a stealth finish.', price: 4500, rimHex: 0x475569, wheelSpokes: 5, accent: '#64748b' },
  { id: 'sticker-bolt', category: 'stickers', name: 'Lightning Bolt Decal', description: 'A bold electric bolt across the hood.', price: 300, decal: 'bolt', accent: '#facc15' },
  { id: 'sticker-stripes', category: 'stickers', name: 'Double Stripe Decal', description: 'Twin racing stripes down the hood.', price: 1800, decal: 'stripes', accent: '#f8fafc' },
  { id: 'sticker-flame', category: 'stickers', name: 'Afterburn Decal', description: 'A vivid pair of flame-inspired hood marks.', price: 6000, decal: 'flames', accent: '#fb923c' },
  { id: 'design-aero', category: 'designs', name: 'Street Aero Kit', description: 'A wider, lower race-ready stance.', price: 1000, bodyScale: [1.08, 0.98, 1.06], accent: '#38bdf8' },
  { id: 'design-track', category: 'designs', name: 'Track Spec Kit', description: 'Aggressive proportions for a circuit look.', price: 4000, bodyScale: [1.12, 1.02, 1.14], accent: '#f97316' },
  { id: 'design-hyper', category: 'designs', name: 'Hyper Aero Kit', description: 'The widest, longest custom body profile.', price: 10000, bodyScale: [1.16, 1.04, 1.2], accent: '#a78bfa' },
];

export const GARAGE_KEY = 'street_racing_garage_v1';

export function getInitialGarage() {
  const defaults = {
    coins: 0,
    ownedCars: ['crimson'],
    ownedMaps: ['sunset'],
    ownedCosmetics: [],
    selectedCarId: 'crimson',
    selectedMapId: 'sunset',
    equipped: {},
  };

  try {
    const saved = JSON.parse(localStorage.getItem(GARAGE_KEY) || 'null');
    if (!saved || typeof saved !== 'object') return defaults;

    const ownedCars = Array.isArray(saved.ownedCars)
      ? [...new Set(['crimson', ...saved.ownedCars.filter((id) => CAR_PRESETS.some((car) => car.id === id))])]
      : defaults.ownedCars;
    const ownedMaps = Array.isArray(saved.ownedMaps)
      ? [...new Set(['sunset', ...saved.ownedMaps])]
      : defaults.ownedMaps;
    const ownedCosmetics = Array.isArray(saved.ownedCosmetics)
      ? [...new Set(saved.ownedCosmetics.filter((id) => COSMETIC_ITEMS.some((item) => item.id === id)))]
      : defaults.ownedCosmetics;
    const equipped = saved.equipped && typeof saved.equipped === 'object' ? saved.equipped : {};

    return {
      ...defaults,
      coins: Number.isFinite(saved.coins) ? Math.max(0, Math.floor(saved.coins)) : 0,
      ownedCars,
      ownedMaps,
      ownedCosmetics,
      selectedCarId: ownedCars.includes(saved.selectedCarId) ? saved.selectedCarId : 'crimson',
      selectedMapId: ownedMaps.includes(saved.selectedMapId) ? saved.selectedMapId : 'sunset',
      equipped: Object.fromEntries(
        Object.entries(equipped).filter(([category, id]) =>
          ['paint', 'wheels', 'stickers', 'designs'].includes(category) &&
          ownedCosmetics.includes(id) &&
          COSMETIC_ITEMS.some((item) => item.id === id && item.category === category)
        )
      ),
    };
  } catch {
    return defaults;
  }
}

export function getCarCustomization(garage) {
  const car = CAR_PRESETS.find((preset) => preset.id === garage.selectedCarId) || CAR_PRESETS[0];
  const customization = { bodyScale: car.bodyScale };

  for (const id of Object.values(garage.equipped)) {
    const item = COSMETIC_ITEMS.find((entry) => entry.id === id);
    if (!item) continue;
    if (item.paintHex) customization.paintHex = item.paintHex;
    if (item.rimHex) customization.rimHex = item.rimHex;
    if (item.wheelSpokes) customization.wheelSpokes = item.wheelSpokes;
    if (item.decal) {
      customization.decal = item.decal;
      customization.decalHex = Number.parseInt(item.accent.slice(1), 16);
    }
    if (item.bodyScale) customization.bodyScale = item.bodyScale;
  }

  return customization;
}
