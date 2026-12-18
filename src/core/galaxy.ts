export type RegionId = 'republic-core' | 'free-worlds' | 'syndicate-frontier';

export type CommodityId =
  | 'Food'
  | 'Medical'
  | 'Electronics'
  | 'Heavy Metals'
  | 'Luxury Goods'
  | 'Industrial';

export const COMMODITIES: readonly CommodityId[] = Object.freeze([
  'Food',
  'Medical',
  'Electronics',
  'Heavy Metals',
  'Luxury Goods',
  'Industrial',
]);

export const REGION_META: Readonly<
  Record<
    RegionId,
    {
      readonly name: string;
      readonly factionName: string;
      readonly color: string;
      readonly glow: string;
      readonly badgeClass: string;
    }
  >
> = Object.freeze({
  'republic-core': {
    name: 'Republic Core',
    factionName: 'Republic',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.45)',
    badgeClass: 'es-region-republic',
  },
  'free-worlds': {
    name: 'Free Worlds',
    factionName: 'Free Worlds',
    color: '#34d399',
    glow: 'rgba(52, 211, 153, 0.45)',
    badgeClass: 'es-region-free',
  },
  'syndicate-frontier': {
    name: 'Syndicate Frontier',
    factionName: 'Syndicate',
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.45)',
    badgeClass: 'es-region-syndicate',
  },
});

export interface StarSystem {
  readonly id: string;
  readonly name: string;
  readonly region: RegionId;
  readonly planetName: string;
  readonly planetSubtitle: string;
  readonly starClass: string;
  readonly starColor: string;
  readonly planetColor: string;
  readonly x: number;
  readonly y: number;
  readonly links: readonly string[];
  readonly hasShipyard: boolean;
  readonly hasOutfitter: boolean;
  readonly dangerLevel: 1 | 2 | 3;
  readonly basePrices: Readonly<Record<CommodityId, number>>;
  readonly description: string;
}

const RAW_SYSTEMS: readonly StarSystem[] = [
  // === Republic Core (6) ===
  {
    id: 'sol',
    name: 'Sol',
    region: 'republic-core',
    planetName: 'Earth',
    planetSubtitle: 'Cradle of Humanity · Republic Capital',
    starClass: 'G2V',
    starColor: '#fde68a',
    planetColor: '#38bdf8',
    x: 310,
    y: 205,
    links: ['alpha-centauri', 'sirius', 'vega', 'altair', 'pollux'],
    hasShipyard: true,
    hasOutfitter: true,
    dangerLevel: 1,
    basePrices: {
      Food: 510,
      Medical: 520,
      Electronics: 740,
      'Heavy Metals': 890,
      'Luxury Goods': 1240,
      Industrial: 690,
    },
    description:
      'Orbital shipyards and deep-space customs ring the blue homeworld. High demand for refined metals and luxury goods.',
  },
  {
    id: 'alpha-centauri',
    name: 'Alpha Centauri',
    region: 'republic-core',
    planetName: 'New Britain',
    planetSubtitle: 'Core Commercial Hub',
    starClass: 'G2V',
    starColor: '#fef08a',
    planetColor: '#60a5fa',
    x: 222,
    y: 238,
    links: ['sol', 'pollux', 'rutilicus'],
    hasShipyard: true,
    hasOutfitter: true,
    dangerLevel: 1,
    basePrices: {
      Food: 545,
      Medical: 480,
      Electronics: 695,
      'Heavy Metals': 875,
      'Luxury Goods': 1110,
      Industrial: 660,
    },
    description:
      'First extra-solar colony and busy republic trading port bridging the core worlds to the Free Worlds rim.',
  },
  {
    id: 'sirius',
    name: 'Sirius',
    region: 'republic-core',
    planetName: 'Canyon',
    planetSubtitle: 'Arid Research Enclave',
    starClass: 'A1V',
    starColor: '#bae6fd',
    planetColor: '#fb923c',
    x: 356,
    y: 122,
    links: ['sol', 'aldebaran', 'pollux'],
    hasShipyard: false,
    hasOutfitter: true,
    dangerLevel: 1,
    basePrices: {
      Food: 495,
      Medical: 455,
      Electronics: 660,
      'Heavy Metals': 950,
      'Luxury Goods': 1310,
      Industrial: 615,
    },
    description:
      'Brilliant blue-white star illuminating glass laboratories famous for affordable medical and electronics shipments.',
  },
  {
    id: 'vega',
    name: 'Vega',
    region: 'republic-core',
    planetName: 'Vega Prime',
    planetSubtitle: 'Southern Republic Crossroads',
    starClass: 'A0V',
    starColor: '#7dd3fc',
    planetColor: '#22d3ee',
    x: 318,
    y: 298,
    links: ['sol', 'altair', 'rutilicus', 'tarazed'],
    hasShipyard: true,
    hasOutfitter: true,
    dangerLevel: 1,
    basePrices: {
      Food: 420,
      Medical: 560,
      Electronics: 810,
      'Heavy Metals': 860,
      'Luxury Goods': 1070,
      Industrial: 685,
    },
    description:
      'Major hyperspace junction connecting Republic patrols with Free Worlds merchants and Syndicate haulers.',
  },
  {
    id: 'aldebaran',
    name: 'Aldebaran',
    region: 'republic-core',
    planetName: 'New Iceland',
    planetSubtitle: 'Glacial Naval Listening Post',
    starClass: 'K5III',
    starColor: '#fdba74',
    planetColor: '#a5f3fc',
    x: 432,
    y: 72,
    links: ['sirius', 'rigel', 'mintaka'],
    hasShipyard: false,
    hasOutfitter: true,
    dangerLevel: 2,
    basePrices: {
      Food: 455,
      Medical: 530,
      Electronics: 640,
      'Heavy Metals': 970,
      'Luxury Goods': 1425,
      Industrial: 730,
    },
    description:
      'An orange giant overlooking icy domes; affluent citizens pay steep premiums for Luxury Goods from the rim.',
  },
  {
    id: 'pollux',
    name: 'Pollux',
    region: 'republic-core',
    planetName: 'Valhalla',
    planetSubtitle: 'High-Orbit Shipwright Guild',
    starClass: 'K0III',
    starColor: '#fcd34d',
    planetColor: '#94a3b8',
    x: 196,
    y: 138,
    links: ['sol', 'alpha-centauri', 'sirius', 'delta-velorum'],
    hasShipyard: true,
    hasOutfitter: true,
    dangerLevel: 1,
    basePrices: {
      Food: 485,
      Medical: 660,
      Electronics: 750,
      'Heavy Metals': 990,
      'Luxury Goods': 1390,
      Industrial: 760,
    },
    description:
      'Renowned naval drydocks and outfitting bays guarding the western hyperlane approaches.',
  },

  // === Free Worlds (6) ===
  {
    id: 'rutilicus',
    name: 'Rutilicus',
    region: 'free-worlds',
    planetName: 'New Boston',
    planetSubtitle: 'Free Worlds Civic Assembly',
    starClass: 'G8IV',
    starColor: '#fde047',
    planetColor: '#34d399',
    x: 206,
    y: 344,
    links: ['alpha-centauri', 'vega', 'sargas', 'delta-velorum'],
    hasShipyard: true,
    hasOutfitter: true,
    dangerLevel: 2,
    basePrices: {
      Food: 315,
      Medical: 645,
      Electronics: 845,
      'Heavy Metals': 915,
      'Luxury Goods': 1155,
      Industrial: 790,
    },
    description:
      'Agrarian strongholds and independent militia patrols; abundant Food exports and brisk demand for Electronics.',
  },
  {
    id: 'sargas',
    name: 'Sargas',
    region: 'free-worlds',
    planetName: 'Clink',
    planetSubtitle: 'Southern Rim Breadbasket',
    starClass: 'F1II',
    starColor: '#fef9c3',
    planetColor: '#4ade80',
    x: 192,
    y: 438,
    links: ['rutilicus', 'zubenelgenubi', 'tarazed', 'betelgeuse'],
    hasShipyard: false,
    hasOutfitter: true,
    dangerLevel: 2,
    basePrices: {
      Food: 215,
      Medical: 745,
      Electronics: 820,
      'Heavy Metals': 1105,
      'Luxury Goods': 965,
      Industrial: 620,
    },
    description:
      'Vast orbital grain silos offer the lowest Food prices in human space, while medical bays pay top credit.',
  },
  {
    id: 'tarazed',
    name: 'Tarazed',
    region: 'free-worlds',
    planetName: 'Wayfarer',
    planetSubtitle: 'Independent Corvette Shipyards',
    starClass: 'K3II',
    starColor: '#fb923c',
    planetColor: '#2dd4bf',
    x: 334,
    y: 404,
    links: ['vega', 'sargas', 'deneb', 'betelgeuse'],
    hasShipyard: true,
    hasOutfitter: true,
    dangerLevel: 2,
    basePrices: {
      Food: 255,
      Medical: 615,
      Electronics: 775,
      'Heavy Metals': 895,
      'Luxury Goods': 1345,
      Industrial: 805,
    },
    description:
      'Famed Tarazed Corporation yards build agile interceptors and freighters along the south-east border.',
  },
  {
    id: 'delta-velorum',
    name: 'Delta Velorum',
    region: 'free-worlds',
    planetName: 'Kraz',
    planetSubtitle: 'Artisan Foundry & Cybernetics',
    starClass: 'A1V',
    starColor: '#e0f2fe',
    planetColor: '#10b981',
    x: 96,
    y: 232,
    links: ['pollux', 'rutilicus', 'zubenelgenubi'],
    hasShipyard: true,
    hasOutfitter: true,
    dangerLevel: 2,
    basePrices: {
      Food: 230,
      Medical: 710,
      Electronics: 680,
      'Heavy Metals': 810,
      'Luxury Goods': 990,
      Industrial: 645,
    },
    description:
      'Independent rim workshops refining high-output reactors and shield systems away from Republic tariffs.',
  },
  {
    id: 'zubenelgenubi',
    name: 'Zubenelgenubi',
    region: 'free-worlds',
    planetName: 'Bourne',
    planetSubtitle: 'Free Worlds Charter World',
    starClass: 'A3IV',
    starColor: '#bae6fd',
    planetColor: '#6ee7b7',
    x: 92,
    y: 368,
    links: ['delta-velorum', 'sargas', 'betelgeuse'],
    hasShipyard: false,
    hasOutfitter: true,
    dangerLevel: 2,
    basePrices: {
      Food: 195,
      Medical: 630,
      Electronics: 735,
      'Heavy Metals': 1150,
      'Luxury Goods': 980,
      Industrial: 675,
    },
    description:
      'Fertile plains and lively spaceport bars where merchant captains trade rim gossip and charter contracts.',
  },
  {
    id: 'betelgeuse',
    name: 'Betelgeuse',
    region: 'free-worlds',
    planetName: 'New Austria',
    planetSubtitle: 'Deep Rim Mining Outpost',
    starClass: 'M1I',
    starColor: '#f87171',
    planetColor: '#fca5a5',
    x: 266,
    y: 498,
    links: ['sargas', 'tarazed', 'zubenelgenubi'],
    hasShipyard: true,
    hasOutfitter: true,
    dangerLevel: 3,
    basePrices: {
      Food: 475,
      Medical: 590,
      Electronics: 655,
      'Heavy Metals': 1165,
      'Luxury Goods': 1335,
      Industrial: 640,
    },
    description:
      'Crimson supergiant casting dramatic flares across pirate-haunted rim lanes with lucrative bounty payouts.',
  },

  // === Syndicate Frontier (6) ===
  {
    id: 'altair',
    name: 'Altair',
    region: 'syndicate-frontier',
    planetName: 'Altair Forge',
    planetSubtitle: 'Syndicate Border Exchange',
    starClass: 'A7V',
    starColor: '#e0f2fe',
    planetColor: '#fbbf24',
    x: 428,
    y: 242,
    links: ['sol', 'vega', 'deneb', 'markab'],
    hasShipyard: false,
    hasOutfitter: true,
    dangerLevel: 2,
    basePrices: {
      Food: 465,
      Medical: 545,
      Electronics: 790,
      'Heavy Metals': 760,
      'Luxury Goods': 1035,
      Industrial: 590,
    },
    description:
      'Corporate customs hub funneling Syndicate alloys toward Sol while importing Republic luxury cargoes.',
  },
  {
    id: 'deneb',
    name: 'Deneb',
    region: 'syndicate-frontier',
    planetName: 'Deneb Station',
    planetSubtitle: 'Deep-Space Telemetry Citadel',
    starClass: 'A2Ia',
    starColor: '#93c5fd',
    planetColor: '#f59e0b',
    x: 462,
    y: 348,
    links: ['altair', 'tarazed', 'markab', 'achernar'],
    hasShipyard: true,
    hasOutfitter: true,
    dangerLevel: 2,
    basePrices: {
      Food: 490,
      Medical: 650,
      Electronics: 775,
      'Heavy Metals': 745,
      'Luxury Goods': 1175,
      Industrial: 695,
    },
    description:
      'Colossal ring station orbiting a luminous supergiant; prized staging ground for frontier expeditions.',
  },
  {
    id: 'markab',
    name: 'Markab',
    region: 'syndicate-frontier',
    planetName: 'Foundry',
    planetSubtitle: 'Heavy Ore Smelting Metropolis',
    starClass: 'B9III',
    starColor: '#cbd5e1',
    planetColor: '#d97706',
    x: 544,
    y: 246,
    links: ['altair', 'deneb', 'achernar', 'rigel'],
    hasShipyard: true,
    hasOutfitter: true,
    dangerLevel: 2,
    basePrices: {
      Food: 520,
      Medical: 565,
      Electronics: 700,
      'Heavy Metals': 640,
      'Luxury Goods': 1065,
      Industrial: 540,
    },
    description:
      'Automated orbital smelters produce the cheapest Heavy Metals and Industrial goods in the sector.',
  },
  {
    id: 'achernar',
    name: 'Achernar',
    region: 'syndicate-frontier',
    planetName: 'Hephaestus',
    planetSubtitle: 'Syndicate Fleet Shipyard',
    starClass: 'B6V',
    starColor: '#93c5fd',
    planetColor: '#ea580c',
    x: 616,
    y: 346,
    links: ['deneb', 'markab', 'mintaka'],
    hasShipyard: true,
    hasOutfitter: true,
    dangerLevel: 3,
    basePrices: {
      Food: 530,
      Medical: 590,
      Electronics: 735,
      'Heavy Metals': 705,
      'Luxury Goods': 945,
      Industrial: 575,
    },
    description:
      'Massive corporate hull yards turning raw asteroid ore into Argosies, Bastions, and proton armaments.',
  },
  {
    id: 'rigel',
    name: 'Rigel',
    region: 'syndicate-frontier',
    planetName: 'Syndicate Yard',
    planetSubtitle: 'Northern Frontier Refinery',
    starClass: 'B8Ia',
    starColor: '#60a5fa',
    planetColor: '#f59e0b',
    x: 542,
    y: 124,
    links: ['aldebaran', 'markab', 'mintaka'],
    hasShipyard: true,
    hasOutfitter: true,
    dangerLevel: 3,
    basePrices: {
      Food: 545,
      Medical: 605,
      Electronics: 725,
      'Heavy Metals': 1190,
      'Luxury Goods': 1235,
      Industrial: 605,
    },
    description:
      'High-radiation blue supergiant supplying northern mining rigs; high-value trade runs require strong shields.',
  },
  {
    id: 'mintaka',
    name: 'Mintaka',
    region: 'syndicate-frontier',
    planetName: 'Frontier Relay',
    planetSubtitle: 'Outer Belt Patrol Station',
    starClass: 'O9.5II',
    starColor: '#818cf8',
    planetColor: '#facc15',
    x: 628,
    y: 192,
    links: ['aldebaran', 'rigel', 'achernar'],
    hasShipyard: false,
    hasOutfitter: true,
    dangerLevel: 3,
    basePrices: {
      Food: 560,
      Medical: 695,
      Electronics: 860,
      'Heavy Metals': 1085,
      'Luxury Goods': 1155,
      Industrial: 735,
    },
    description:
      'Distant Syndicate listening relay on the eastern frontier where skilled pilots collect rich escort contracts.',
  },
];

export const STAR_SYSTEMS: readonly StarSystem[] = Object.freeze(RAW_SYSTEMS);

export const STAR_SYSTEM_BY_ID: Readonly<Record<string, StarSystem>> = Object.freeze(
  Object.fromEntries(STAR_SYSTEMS.map((s) => [s.id, s])),
);

export function getStarSystem(id: string): StarSystem | undefined {
  return STAR_SYSTEM_BY_ID[id];
}

export function resolveStarSystemByNameOrId(query: string): StarSystem | undefined {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return undefined;
  if (STAR_SYSTEM_BY_ID[normalized]) return STAR_SYSTEM_BY_ID[normalized];
  return STAR_SYSTEMS.find(
    (s) =>
      s.name.toLowerCase() === normalized ||
      s.planetName.toLowerCase() === normalized ||
      s.id.replace(/-/gu, ' ') === normalized,
  );
}

/**
 * Breadth-First Search shortest-path hyperspace route planner.
 * Returns inclusive system ID list `[fromId, ..., toId]` or `null` if unreachable.
 */
export function findHyperspacePath(fromId: string, toId: string): readonly string[] | null {
  if (!STAR_SYSTEM_BY_ID[fromId] || !STAR_SYSTEM_BY_ID[toId]) return null;
  if (fromId === toId) return [fromId];

  const queue: string[] = [fromId];
  const visited = new Set<string>([fromId]);
  const parent = new Map<string, string>();

  while (queue.length > 0) {
    const current = queue.shift()!;
    const sys = STAR_SYSTEM_BY_ID[current];
    if (!sys) continue;

    for (const neighbor of sys.links) {
      if (visited.has(neighbor)) continue;
      visited.add(neighbor);
      parent.set(neighbor, current);
      if (neighbor === toId) {
        const path: string[] = [toId];
        let cursor: string | undefined = toId;
        while (cursor && cursor !== fromId) {
          cursor = parent.get(cursor);
          if (cursor) path.push(cursor);
        }
        return path.reverse();
      }
      queue.push(neighbor);
    }
  }

  return null;
}

/**
 * Deterministic daily commodity price calculation per system.
 */
export function getSystemMarketPrices(
  systemId: string,
  day: number,
): Readonly<Record<CommodityId, number>> {
  const sys = STAR_SYSTEM_BY_ID[systemId] ?? STAR_SYSTEMS[0]!;
  const out = {} as Record<CommodityId, number>;
  let seed = 0;
  for (let i = 0; i < sys.id.length; i += 1) {
    seed += sys.id.charCodeAt(i) * (i + 3);
  }
  COMMODITIES.forEach((commodity, idx) => {
    const base = sys.basePrices[commodity];
    // Deterministic gentle wave ±7% as days advance so trade timing feels alive
    const wave = Math.sin((day + seed * 0.17 + idx * 1.9) * 0.45);
    const adjusted = Math.round(base * (1 + wave * 0.065));
    out[commodity] = Math.max(80, adjusted);
  });
  return out;
}

export interface TradeRouteSuggestion {
  readonly commodity: CommodityId;
  readonly fromSystemId: string;
  readonly fromSystemName: string;
  readonly toSystemId: string;
  readonly toSystemName: string;
  readonly buyPrice: number;
  readonly sellPrice: number;
  readonly profitPerTon: number;
  readonly hops: number;
  readonly profitPerHop: number;
}

export function findTopTradeRoutesFrom(
  originSystemId: string,
  day: number,
  limit = 5,
): readonly TradeRouteSuggestion[] {
  const origin = STAR_SYSTEM_BY_ID[originSystemId];
  if (!origin) return [];
  const originPrices = getSystemMarketPrices(origin.id, day);
  const routes: TradeRouteSuggestion[] = [];

  for (const dest of STAR_SYSTEMS) {
    if (dest.id === origin.id) continue;
    const path = findHyperspacePath(origin.id, dest.id);
    if (!path || path.length < 2) continue;
    const hops = path.length - 1;
    const destPrices = getSystemMarketPrices(dest.id, day + hops);

    for (const commodity of COMMODITIES) {
      const buyPrice = originPrices[commodity];
      const sellPrice = destPrices[commodity];
      const profitPerTon = sellPrice - buyPrice;
      if (profitPerTon > 45) {
        routes.push({
          commodity,
          fromSystemId: origin.id,
          fromSystemName: origin.name,
          toSystemId: dest.id,
          toSystemName: dest.name,
          buyPrice,
          sellPrice,
          profitPerTon,
          hops,
          profitPerHop: Math.round(profitPerTon / hops),
        });
      }
    }
  }

  return routes
    .sort((a, b) => b.profitPerHop - a.profitPerHop || b.profitPerTon - a.profitPerTon)
    .slice(0, limit);
}

// === Outfits & Ships (Authentic Endless Sky Stats) ===

export type OutfitCategory = 'engine' | 'power' | 'system' | 'weapon';

export interface OutfitSpec {
  readonly id: string;
  readonly name: string;
  readonly category: OutfitCategory;
  readonly cost: number;
  readonly mass: number;
  readonly outfitSpace: number;
  readonly weaponSpace: number;
  readonly engineSpace: number;
  readonly energyGen: number;
  readonly energyUse: number;
  readonly heatGen: number;
  readonly coolingBonus: number;
  readonly thrustBonus: number;
  readonly shieldBonus: number;
  readonly cargoBonus: number;
  readonly fuelBonus: number;
  readonly dps: number;
  readonly providesHyperdrive?: boolean;
  readonly jumpFuelCost?: number;
  readonly description: string;
}

export const OUTFIT_CATALOG: readonly OutfitSpec[] = Object.freeze([
  // Engines
  {
    id: 'x1700-ion',
    name: 'X1700 Ion Thruster',
    category: 'engine',
    cost: 26_000,
    mass: 24,
    outfitSpace: 24,
    weaponSpace: 0,
    engineSpace: 24,
    energyGen: 0,
    energyUse: 4,
    heatGen: 12,
    coolingBonus: 0,
    thrustBonus: 14,
    shieldBonus: 0,
    cargoBonus: 0,
    fuelBonus: 0,
    dps: 0,
    description: 'Compact ion drive suited for light shuttles and barges.',
  },
  {
    id: 'x2700-ion',
    name: 'X2700 Ion Thruster',
    category: 'engine',
    cost: 48_000,
    mass: 42,
    outfitSpace: 42,
    weaponSpace: 0,
    engineSpace: 42,
    energyGen: 0,
    energyUse: 7,
    heatGen: 20,
    coolingBonus: 0,
    thrustBonus: 24,
    shieldBonus: 0,
    cargoBonus: 0,
    fuelBonus: 0,
    dps: 0,
    description: 'Reliable Republic ion thruster balancing thrust and thermal efficiency.',
  },
  {
    id: 'chipmunk-plasma',
    name: 'Chipmunk Plasma Thruster',
    category: 'engine',
    cost: 38_000,
    mass: 32,
    outfitSpace: 32,
    weaponSpace: 0,
    engineSpace: 32,
    energyGen: 0,
    energyUse: 8,
    heatGen: 26,
    coolingBonus: 0,
    thrustBonus: 22,
    shieldBonus: 0,
    cargoBonus: 0,
    fuelBonus: 0,
    dps: 0,
    description: 'High-acceleration Free Worlds plasma thruster; runs warmer than ion.',
  },
  {
    id: 'greyhound-plasma',
    name: 'Greyhound Plasma Thruster',
    category: 'engine',
    cost: 96_000,
    mass: 64,
    outfitSpace: 64,
    weaponSpace: 0,
    engineSpace: 64,
    energyGen: 0,
    energyUse: 15,
    heatGen: 46,
    coolingBonus: 0,
    thrustBonus: 44,
    shieldBonus: 0,
    cargoBonus: 0,
    fuelBonus: 0,
    dps: 0,
    description: 'Heavy plasma thruster built for Clippers, Argosies, and Bastions.',
  },

  // Power
  {
    id: 'ngvf-bb-cell',
    name: 'nGVF-BB Fuel Cell',
    category: 'power',
    cost: 35_000,
    mass: 25,
    outfitSpace: 25,
    weaponSpace: 0,
    engineSpace: 0,
    energyGen: 18,
    energyUse: 0,
    heatGen: 14,
    coolingBonus: 0,
    thrustBonus: 0,
    shieldBonus: 0,
    cargoBonus: 0,
    fuelBonus: 0,
    dps: 0,
    description: 'Standard Syndicate fuel cell providing steady baseline power.',
  },
  {
    id: 'ngvf-dd-cell',
    name: 'nGVF-DD Fuel Cell',
    category: 'power',
    cost: 68_000,
    mass: 45,
    outfitSpace: 45,
    weaponSpace: 0,
    engineSpace: 0,
    energyGen: 34,
    energyUse: 0,
    heatGen: 24,
    coolingBonus: 0,
    thrustBonus: 0,
    shieldBonus: 0,
    cargoBonus: 0,
    fuelBonus: 0,
    dps: 0,
    description: 'Upgraded twin-core fuel cell for armed freighters.',
  },
  {
    id: 'rt-i-radiothermal',
    name: 'RT-I Radiothermal',
    category: 'power',
    cost: 145_000,
    mass: 55,
    outfitSpace: 55,
    weaponSpace: 0,
    engineSpace: 0,
    energyGen: 48,
    energyUse: 0,
    heatGen: 36,
    coolingBonus: 0,
    thrustBonus: 0,
    shieldBonus: 0,
    cargoBonus: 0,
    fuelBonus: 0,
    dps: 0,
    description: 'Dense radioisotope generator delivering high wattage with noticeable heat.',
  },
  {
    id: 's3-thermionic',
    name: 'S3 Thermionic',
    category: 'power',
    cost: 340_000,
    mass: 75,
    outfitSpace: 75,
    weaponSpace: 0,
    engineSpace: 0,
    energyGen: 82,
    energyUse: 0,
    heatGen: 54,
    coolingBonus: 0,
    thrustBonus: 0,
    shieldBonus: 0,
    cargoBonus: 0,
    fuelBonus: 0,
    dps: 0,
    description: 'Warship-grade Syndicate thermionic reactor powering heavy turrets.',
  },

  // Systems
  {
    id: 'hyperdrive',
    name: 'Hyperdrive',
    category: 'system',
    cost: 50_000,
    mass: 20,
    outfitSpace: 20,
    weaponSpace: 0,
    engineSpace: 0,
    energyGen: 0,
    energyUse: 0,
    heatGen: 0,
    coolingBonus: 0,
    thrustBonus: 0,
    shieldBonus: 0,
    cargoBonus: 0,
    fuelBonus: 0,
    dps: 0,
    providesHyperdrive: true,
    jumpFuelCost: 100,
    description: 'Essential faster-than-light drive consuming 100 fuel per hyperspace jump.',
  },
  {
    id: 'cargo-expansion',
    name: 'Cargo Expansion',
    category: 'system',
    cost: 22_000,
    mass: 20,
    outfitSpace: 20,
    weaponSpace: 0,
    engineSpace: 0,
    energyGen: 0,
    energyUse: 0,
    heatGen: 0,
    coolingBonus: 0,
    thrustBonus: 0,
    shieldBonus: 0,
    cargoBonus: 15,
    fuelBonus: 0,
    dps: 0,
    description: 'Converts 20 tons of outfit space into +15 tons of pressurized cargo hold.',
  },
  {
    id: 'fuel-pod',
    name: 'Fuel Pod',
    category: 'system',
    cost: 18_000,
    mass: 12,
    outfitSpace: 12,
    weaponSpace: 0,
    engineSpace: 0,
    energyGen: 0,
    energyUse: 0,
    heatGen: 0,
    coolingBonus: 0,
    thrustBonus: 0,
    shieldBonus: 0,
    cargoBonus: 0,
    fuelBonus: 100,
    dps: 0,
    description: 'Auxiliary hyperspace fuel tank granting +100 fuel (+1 extra jump range).',
  },
  {
    id: 'cooling-ducts',
    name: 'Cooling Ducts',
    category: 'system',
    cost: 16_000,
    mass: 10,
    outfitSpace: 10,
    weaponSpace: 0,
    engineSpace: 0,
    energyGen: 0,
    energyUse: 0,
    heatGen: 0,
    coolingBonus: 28,
    thrustBonus: 0,
    shieldBonus: 0,
    cargoBonus: 0,
    fuelBonus: 0,
    dps: 0,
    description: 'Radiator baffles adding +28 thermal dissipation for hot plasma builds.',
  },
  {
    id: 'd23-shield',
    name: 'D23-QP Shield Generator',
    category: 'system',
    cost: 54_000,
    mass: 22,
    outfitSpace: 22,
    weaponSpace: 0,
    engineSpace: 0,
    energyGen: 0,
    energyUse: 6,
    heatGen: 8,
    coolingBonus: 0,
    thrustBonus: 0,
    shieldBonus: 550,
    cargoBonus: 0,
    fuelBonus: 0,
    dps: 0,
    description: 'Reinforces deflector arrays by +550 shield capacity.',
  },

  // Weapons
  {
    id: 'beam-laser',
    name: 'Beam Laser',
    category: 'weapon',
    cost: 29_000,
    mass: 8,
    outfitSpace: 8,
    weaponSpace: 8,
    engineSpace: 0,
    energyGen: 0,
    energyUse: 5,
    heatGen: 10,
    coolingBonus: 0,
    thrustBonus: 0,
    shieldBonus: 0,
    cargoBonus: 0,
    fuelBonus: 0,
    dps: 18,
    description: 'Precision coherent-beam laser favored by Republic interceptors.',
  },
  {
    id: 'blaster-turret',
    name: 'Blaster Turret',
    category: 'weapon',
    cost: 85_000,
    mass: 18,
    outfitSpace: 18,
    weaponSpace: 18,
    engineSpace: 0,
    energyGen: 0,
    energyUse: 9,
    heatGen: 18,
    coolingBonus: 0,
    thrustBonus: 0,
    shieldBonus: 0,
    cargoBonus: 0,
    fuelBonus: 0,
    dps: 34,
    description: '360-degree dual energy blaster mount for merchant defense.',
  },
  {
    id: 'heavy-laser-turret',
    name: 'Heavy Laser Turret',
    category: 'weapon',
    cost: 210_000,
    mass: 36,
    outfitSpace: 36,
    weaponSpace: 36,
    engineSpace: 0,
    energyGen: 0,
    energyUse: 18,
    heatGen: 34,
    coolingBonus: 0,
    thrustBonus: 0,
    shieldBonus: 0,
    cargoBonus: 0,
    fuelBonus: 0,
    dps: 68,
    description: 'Capital-grade twin beam turret capable of melting pirate raiders.',
  },
]);

export const OUTFIT_BY_ID: Readonly<Record<string, OutfitSpec>> = Object.freeze(
  Object.fromEntries(OUTFIT_CATALOG.map((o) => [o.id, o])),
);

export interface ShipHullSpec {
  readonly id: string;
  readonly name: string;
  readonly category: 'Transport' | 'Light Freighter' | 'Interceptor' | 'Heavy Freighter' | 'Medium Warship';
  readonly cost: number;
  readonly shields: number;
  readonly hull: number;
  readonly bunks: number;
  readonly baseMass: number;
  readonly fuelCapacity: number;
  readonly cargoSpace: number;
  readonly outfitSpace: number;
  readonly weaponCapacity: number;
  readonly engineCapacity: number;
  readonly heatDissipation: number;
  readonly defaultOutfits: readonly string[];
  readonly description: string;
}

export const SHIP_CATALOG: readonly ShipHullSpec[] = Object.freeze([
  {
    id: 'shuttle',
    name: 'Shuttle',
    category: 'Transport',
    cost: 180_000,
    shields: 500,
    hull: 600,
    bunks: 6,
    baseMass: 80,
    fuelCapacity: 400,
    cargoSpace: 20,
    outfitSpace: 120,
    weaponCapacity: 10,
    engineCapacity: 60,
    heatDissipation: 77,
    defaultOutfits: ['x2700-ion', 'ngvf-bb-cell', 'hyperdrive', 'cargo-expansion', 'beam-laser'],
    description: 'Nimble starter transport with 400 fuel range and room for passengers or light freight.',
  },
  {
    id: 'star-barge',
    name: 'Star Barge',
    category: 'Light Freighter',
    cost: 190_000,
    shields: 600,
    hull: 1000,
    bunks: 3,
    baseMass: 80,
    fuelCapacity: 300,
    cargoSpace: 50,
    outfitSpace: 130,
    weaponCapacity: 20,
    engineCapacity: 40,
    heatDissipation: 77,
    defaultOutfits: ['x1700-ion', 'ngvf-bb-cell', 'hyperdrive', 'cargo-expansion', 'blaster-turret'],
    description: 'Syndicate box-hull workhorse built for maximum starter cargo volume per credit.',
  },
  {
    id: 'sparrow',
    name: 'Sparrow',
    category: 'Interceptor',
    cost: 225_000,
    shields: 1400,
    hull: 300,
    bunks: 3,
    baseMass: 60,
    fuelCapacity: 300,
    cargoSpace: 15,
    outfitSpace: 130,
    weaponCapacity: 25,
    engineCapacity: 40,
    heatDissipation: 77,
    defaultOutfits: ['chipmunk-plasma', 'ngvf-bb-cell', 'hyperdrive', 'beam-laser', 'beam-laser'],
    description: 'Razor-fast Tarazed interceptor prized by bounty hunters across the frontier.',
  },
  {
    id: 'clipper',
    name: 'Clipper',
    category: 'Light Freighter',
    cost: 900_000,
    shields: 2700,
    hull: 800,
    bunks: 9,
    baseMass: 210,
    fuelCapacity: 500,
    cargoSpace: 70,
    outfitSpace: 260,
    weaponCapacity: 60,
    engineCapacity: 80,
    heatDissipation: 88,
    defaultOutfits: [
      'greyhound-plasma',
      'ngvf-dd-cell',
      'hyperdrive',
      'cooling-ducts',
      'beam-laser',
      'blaster-turret',
    ],
    description: 'Fast blockade-running freighter with 500 fuel range and balanced armament.',
  },
  {
    id: 'argosy',
    name: 'Argosy',
    category: 'Heavy Freighter',
    cost: 1_960_000,
    shields: 4200,
    hull: 2600,
    bunks: 14,
    baseMass: 480,
    fuelCapacity: 400,
    cargoSpace: 120,
    outfitSpace: 270,
    weaponCapacity: 90,
    engineCapacity: 80,
    heatDissipation: 92,
    defaultOutfits: [
      'greyhound-plasma',
      'rt-i-radiothermal',
      'hyperdrive',
      'cooling-ducts',
      'blaster-turret',
      'blaster-turret',
    ],
    description: 'Armored Southbound merchant cruiser capable of hauling 120+ tons through hostile lanes.',
  },
  {
    id: 'bastion',
    name: 'Bastion',
    category: 'Medium Warship',
    cost: 3_860_000,
    shields: 8600,
    hull: 5300,
    bunks: 40,
    baseMass: 1100,
    fuelCapacity: 500,
    cargoSpace: 110,
    outfitSpace: 470,
    weaponCapacity: 190,
    engineCapacity: 120,
    heatDissipation: 145,
    defaultOutfits: [
      'greyhound-plasma',
      's3-thermionic',
      'hyperdrive',
      'cooling-ducts',
      'd23-shield',
      'heavy-laser-turret',
      'blaster-turret',
    ],
    description: 'Free Worlds heavy combat bastion engineered to anchor sector defense and lucrative escorts.',
  },
]);

export const SHIP_BY_ID: Readonly<Record<string, ShipHullSpec>> = Object.freeze(
  Object.fromEntries(SHIP_CATALOG.map((s) => [s.id, s])),
);

export interface OwnedShip {
  readonly uid: string;
  readonly hullId: string;
  readonly name: string;
  readonly outfits: readonly string[];
  readonly fuel: number;
  readonly hullDamage: number;
}

export interface ComputedShipStats {
  readonly hullSpec: ShipHullSpec;
  readonly baseMass: number;
  readonly outfitMass: number;
  readonly totalMass: number;
  readonly outfitSpaceUsed: number;
  readonly outfitSpaceMax: number;
  readonly outfitSpaceFree: number;
  readonly weaponSpaceUsed: number;
  readonly weaponSpaceMax: number;
  readonly weaponSpaceFree: number;
  readonly engineSpaceUsed: number;
  readonly engineSpaceMax: number;
  readonly engineSpaceFree: number;
  readonly energyGeneration: number;
  readonly energyConsumption: number;
  readonly netPower: number;
  readonly heatGeneration: number;
  readonly coolingCapacity: number;
  readonly netThermalMargin: number;
  readonly cargoSpace: number;
  readonly fuelCapacity: number;
  readonly shields: number;
  readonly hull: number;
  readonly bunks: number;
  readonly thrust: number;
  readonly dps: number;
  readonly hasHyperdrive: boolean;
  readonly jumpFuelCost: number;
}

export function computeShipStats(ship: OwnedShip, cargoTons = 0): ComputedShipStats {
  const hullSpec = SHIP_BY_ID[ship.hullId] ?? SHIP_CATALOG[0]!;
  let outfitMass = 0;
  let outfitSpaceUsed = 0;
  let weaponSpaceUsed = 0;
  let engineSpaceUsed = 0;
  let energyGeneration = 0;
  let energyConsumption = 0;
  let heatGeneration = 0;
  let coolingBonus = 0;
  let thrustBonus = 0;
  let shieldBonus = 0;
  let cargoBonus = 0;
  let fuelBonus = 0;
  let dps = 0;
  let hasHyperdrive = false;
  let jumpFuelCost = 100;

  for (const outfitId of ship.outfits) {
    const o = OUTFIT_BY_ID[outfitId];
    if (!o) continue;
    outfitMass += o.mass;
    outfitSpaceUsed += o.outfitSpace;
    weaponSpaceUsed += o.weaponSpace;
    engineSpaceUsed += o.engineSpace;
    energyGeneration += o.energyGen;
    energyConsumption += o.energyUse;
    heatGeneration += o.heatGen;
    coolingBonus += o.coolingBonus;
    thrustBonus += o.thrustBonus;
    shieldBonus += o.shieldBonus;
    cargoBonus += o.cargoBonus;
    fuelBonus += o.fuelBonus;
    dps += o.dps;
    if (o.providesHyperdrive) {
      hasHyperdrive = true;
      jumpFuelCost = o.jumpFuelCost ?? 100;
    }
  }

  const coolingCapacity = hullSpec.heatDissipation + coolingBonus;

  return {
    hullSpec,
    baseMass: hullSpec.baseMass,
    outfitMass,
    totalMass: hullSpec.baseMass + outfitMass + Math.max(0, cargoTons),
    outfitSpaceUsed,
    outfitSpaceMax: hullSpec.outfitSpace,
    outfitSpaceFree: hullSpec.outfitSpace - outfitSpaceUsed,
    weaponSpaceUsed,
    weaponSpaceMax: hullSpec.weaponCapacity,
    weaponSpaceFree: hullSpec.weaponCapacity - weaponSpaceUsed,
    engineSpaceUsed,
    engineSpaceMax: hullSpec.engineCapacity,
    engineSpaceFree: hullSpec.engineCapacity - engineSpaceUsed,
    energyGeneration,
    energyConsumption,
    netPower: energyGeneration - energyConsumption,
    heatGeneration,
    coolingCapacity,
    netThermalMargin: coolingCapacity - heatGeneration,
    cargoSpace: hullSpec.cargoSpace + cargoBonus,
    fuelCapacity: hullSpec.fuelCapacity + fuelBonus,
    shields: hullSpec.shields + shieldBonus,
    hull: hullSpec.hull,
    bunks: hullSpec.bunks,
    thrust: Math.max(8, thrustBonus),
    dps,
    hasHyperdrive,
    jumpFuelCost,
  };
}

// === Cargo, Missions & Pilot State ===

export interface CargoLot {
  readonly commodity: CommodityId;
  readonly tons: number;
  readonly avgUnitCost: number;
}

export type MissionKind = 'freight' | 'passenger' | 'bounty' | 'story';

export interface MissionContract {
  readonly id: string;
  readonly title: string;
  readonly kind: MissionKind;
  readonly patron: string;
  readonly originSystemId: string;
  readonly destinationSystemId: string;
  readonly cargoTons: number;
  readonly passengers: number;
  readonly rewardCredits: number;
  readonly reputationBonus: number;
  readonly faction: RegionId;
  readonly status: 'active' | 'completed';
  readonly source: 'job-board' | 'ai-astrogator';
  readonly narrativeHook?: string;
  readonly tradeTip?: string;
  readonly acceptedDay: number;
  readonly completedDay?: number;
}

export interface JobOffer {
  readonly id: string;
  readonly title: string;
  readonly kind: Exclude<MissionKind, 'story'>;
  readonly patron: string;
  readonly originSystemId: string;
  readonly destinationSystemId: string;
  readonly cargoTons: number;
  readonly passengers: number;
  readonly rewardCredits: number;
  readonly reputationBonus: number;
  readonly faction: RegionId;
  readonly hops: number;
  readonly description: string;
}

export interface FlightLogEntry {
  readonly id: string;
  readonly day: number;
  readonly systemName: string;
  readonly text: string;
}

export interface PilotProfileState {
  readonly version: 1;
  readonly pilotName: string;
  readonly day: number;
  readonly credits: number;
  readonly lifetimeTradeProfit: number;
  readonly currentSystemId: string;
  readonly selectedSystemId: string;
  readonly docked: boolean;
  readonly fleet: readonly OwnedShip[];
  readonly activeShipUid: string;
  readonly cargo: readonly CargoLot[];
  readonly missions: readonly MissionContract[];
  readonly reputation: Readonly<Record<RegionId, number>>;
  readonly log: readonly FlightLogEntry[];
}

export interface ActionResult {
  readonly ok: boolean;
  readonly state: PilotProfileState;
  readonly message: string;
  readonly profitDelta?: number;
}

export function getActiveShip(state: PilotProfileState): OwnedShip {
  return state.fleet.find((s) => s.uid === state.activeShipUid) ?? state.fleet[0]!;
}

export function getCommodityCargoTons(state: PilotProfileState): number {
  return state.cargo.reduce((sum, lot) => sum + lot.tons, 0);
}

export function getMissionCargoTons(state: PilotProfileState): number {
  return state.missions
    .filter((m) => m.status === 'active')
    .reduce((sum, m) => sum + m.cargoTons, 0);
}

export function getMissionPassengers(state: PilotProfileState): number {
  return state.missions
    .filter((m) => m.status === 'active')
    .reduce((sum, m) => sum + m.passengers, 0);
}

export function getUsedCargoTons(state: PilotProfileState): number {
  return getCommodityCargoTons(state) + getMissionCargoTons(state);
}

export function getFreeCargoTons(state: PilotProfileState): number {
  const stats = computeShipStats(getActiveShip(state), getUsedCargoTons(state));
  return Math.max(0, stats.cargoSpace - getUsedCargoTons(state));
}

export function getFreeBunks(state: PilotProfileState): number {
  const stats = computeShipStats(getActiveShip(state));
  // Reserve 1 bunk for the captain
  return Math.max(0, stats.bunks - 1 - getMissionPassengers(state));
}

export function getActiveMissions(state: PilotProfileState): readonly MissionContract[] {
  return state.missions.filter((m) => m.status === 'active');
}

export function getCargoUnrealizedPnl(state: PilotProfileState): number {
  const prices = getSystemMarketPrices(state.currentSystemId, state.day);
  return state.cargo.reduce((sum, lot) => {
    const currentPrice = prices[lot.commodity];
    return sum + Math.round((currentPrice - lot.avgUnitCost) * lot.tons);
  }, 0);
}

function appendLog(
  state: PilotProfileState,
  text: string,
  overrideSystemId?: string,
  overrideDay?: number,
): readonly FlightLogEntry[] {
  const sys = getStarSystem(overrideSystemId ?? state.currentSystemId);
  const entry: FlightLogEntry = {
    id: `log-${overrideDay ?? state.day}-${state.log.length + 1}-${Math.abs(text.length * 37)}`,
    day: overrideDay ?? state.day,
    systemName: sys?.name ?? 'Deep Space',
    text,
  };
  return [entry, ...state.log].slice(0, 40);
}

export function createInitialPilotState(pilotName = 'Capt. Aria Vance'): PilotProfileState {
  const starterHull = SHIP_BY_ID['shuttle']!;
  const starterShip: OwnedShip = {
    uid: 'ship-1',
    hullId: starterHull.id,
    name: 'UEF Dawnbreaker',
    outfits: [...starterHull.defaultOutfits],
    fuel: starterHull.fuelCapacity,
    hullDamage: 0,
  };

  return {
    version: 1,
    pilotName,
    day: 1,
    credits: 250_000,
    lifetimeTradeProfit: 0,
    currentSystemId: 'sol',
    selectedSystemId: 'sirius',
    docked: true,
    fleet: [starterShip],
    activeShipUid: starterShip.uid,
    cargo: [],
    missions: [
      {
        id: 'mission-starter-sirius',
        title: 'Republic Diplomatic Pouch to Canyon',
        kind: 'freight',
        patron: 'Earth Customs Consulate',
        originSystemId: 'sol',
        destinationSystemId: 'sirius',
        cargoTons: 5,
        passengers: 0,
        rewardCredits: 18_500,
        reputationBonus: 8,
        faction: 'republic-core',
        status: 'active',
        source: 'job-board',
        narrativeHook: 'Deliver sealed diplomatic dispatches from Earth to the Sirius enclave on Canyon.',
        acceptedDay: 1,
      },
    ],
    reputation: {
      'republic-core': 15,
      'free-worlds': 10,
      'syndicate-frontier': 5,
    },
    log: [
      {
        id: 'log-init-1',
        day: 1,
        systemName: 'Sol',
        text: 'Cleared Earth Spaceport customs aboard UEF Dawnbreaker with 250,000 cr and full hyperspace fuel.',
      },
    ],
  };
}

// === Hyperspace Jumps & Refuel ===

export function refuelActiveShip(state: PilotProfileState): ActionResult {
  const ship = getActiveShip(state);
  const stats = computeShipStats(ship, getUsedCargoTons(state));
  const missing = stats.fuelCapacity - ship.fuel;
  if (missing <= 0) {
    return { ok: false, state, message: 'Hyperspace fuel tanks are already at maximum capacity.' };
  }
  const refuelCost = Math.round(missing * 2);
  if (state.credits < refuelCost) {
    return { ok: false, state, message: `Refueling requires ${refuelCost.toLocaleString()} cr.` };
  }
  const updatedFleet = state.fleet.map((s) =>
    s.uid === ship.uid ? { ...s, fuel: stats.fuelCapacity } : s,
  );
  const next: PilotProfileState = {
    ...state,
    credits: state.credits - refuelCost,
    docked: true,
    fleet: updatedFleet,
    log: appendLog(state, `Refueled ${missing} units of hyperspace fuel for ${refuelCost.toLocaleString()} cr.`),
  };
  return { ok: true, state: next, message: `Refueled +${missing} fuel (${refuelCost.toLocaleString()} cr).` };
}

export function executeHyperspaceJump(
  state: PilotProfileState,
  destinationSystemId: string,
): ActionResult {
  if (destinationSystemId === state.currentSystemId) {
    return { ok: false, state, message: 'Already in that star system.' };
  }
  const path = findHyperspacePath(state.currentSystemId, destinationSystemId);
  if (!path || path.length < 2) {
    return { ok: false, state, message: 'No hyperspace lane connects to the requested star system.' };
  }

  const ship = getActiveShip(state);
  const stats = computeShipStats(ship, getUsedCargoTons(state));
  if (!stats.hasHyperdrive) {
    return {
      ok: false,
      state,
      message: 'No Hyperdrive installed on your flagship. Install one in the Outfitter before jumping.',
    };
  }

  const hops = path.length - 1;
  const fuelNeeded = hops * stats.jumpFuelCost;
  if (ship.fuel < fuelNeeded) {
    return {
      ok: false,
      state,
      message: `Insufficient fuel: ${hops}-hop route needs ${fuelNeeded} fuel, but ship has ${ship.fuel}. Dock and refuel or jump closer.`,
    };
  }

  const dest = getStarSystem(destinationSystemId)!;
  const nextDay = state.day + hops;
  const updatedFleet = state.fleet.map((s) =>
    s.uid === ship.uid ? { ...s, fuel: Math.max(0, s.fuel - fuelNeeded) } : s,
  );

  const nextState: PilotProfileState = {
    ...state,
    day: nextDay,
    currentSystemId: dest.id,
    selectedSystemId: dest.id,
    docked: true,
    fleet: updatedFleet,
    log: appendLog(
      state,
      `Completed ${hops}-hop hyperspace jump to ${dest.name} (${dest.planetName}), burning ${fuelNeeded} fuel.`,
      dest.id,
      nextDay,
    ),
  };

  return {
    ok: true,
    state: nextState,
    message: `Arrived in ${dest.name} (${hops} ${hops === 1 ? 'hop' : 'hops'}, -${fuelNeeded} fuel).`,
  };
}

// === Commodity Trading ===

export function buyCommodity(
  state: PilotProfileState,
  commodity: CommodityId,
  tons: number,
): ActionResult {
  const qty = Math.floor(tons);
  if (!Number.isFinite(qty) || qty <= 0) {
    return { ok: false, state, message: 'Specify a positive tonnage to purchase.' };
  }
  const freeCargo = getFreeCargoTons(state);
  if (qty > freeCargo) {
    return {
      ok: false,
      state,
      message: `Insufficient cargo hold: need ${qty}t, only ${freeCargo}t free.`,
    };
  }
  const prices = getSystemMarketPrices(state.currentSystemId, state.day);
  const unitPrice = prices[commodity];
  const totalCost = unitPrice * qty;
  if (totalCost > state.credits) {
    return {
      ok: false,
      state,
      message: `Insufficient credits: ${qty}t of ${commodity} costs ${totalCost.toLocaleString()} cr.`,
    };
  }

  const existing = state.cargo.find((c) => c.commodity === commodity);
  const nextCargo: CargoLot[] = existing
    ? state.cargo.map((c) => {
        if (c.commodity !== commodity) return c;
        const newTons = c.tons + qty;
        const weightedCost = (c.tons * c.avgUnitCost + qty * unitPrice) / newTons;
        return {
          commodity,
          tons: newTons,
          avgUnitCost: Math.round(weightedCost * 100) / 100,
        };
      })
    : [...state.cargo, { commodity, tons: qty, avgUnitCost: unitPrice }];

  const nextState: PilotProfileState = {
    ...state,
    credits: state.credits - totalCost,
    cargo: nextCargo,
    log: appendLog(
      state,
      `Bought ${qty}t ${commodity} at ${unitPrice.toLocaleString()} cr/t (-${totalCost.toLocaleString()} cr).`,
    ),
  };

  return {
    ok: true,
    state: nextState,
    message: `Loaded ${qty}t ${commodity} for ${totalCost.toLocaleString()} cr.`,
  };
}

export function sellCommodity(
  state: PilotProfileState,
  commodity: CommodityId,
  tons: number,
): ActionResult {
  const qty = Math.floor(tons);
  if (!Number.isFinite(qty) || qty <= 0) {
    return { ok: false, state, message: 'Specify a positive tonnage to sell.' };
  }
  const existing = state.cargo.find((c) => c.commodity === commodity);
  if (!existing || existing.tons < qty) {
    return { ok: false, state, message: `You do not hold ${qty}t of ${commodity} to sell.` };
  }

  const prices = getSystemMarketPrices(state.currentSystemId, state.day);
  const unitPrice = prices[commodity];
  const revenue = unitPrice * qty;
  const costBasis = Math.round(existing.avgUnitCost * qty);
  const profit = revenue - costBasis;

  const nextCargo = state.cargo
    .map((c) => (c.commodity === commodity ? { ...c, tons: c.tons - qty } : c))
    .filter((c) => c.tons > 0);

  const profitSign = profit >= 0 ? `+${profit.toLocaleString()}` : profit.toLocaleString();
  const nextState: PilotProfileState = {
    ...state,
    credits: state.credits + revenue,
    lifetimeTradeProfit: state.lifetimeTradeProfit + profit,
    cargo: nextCargo,
    log: appendLog(
      state,
      `Sold ${qty}t ${commodity} at ${unitPrice.toLocaleString()} cr/t (+${revenue.toLocaleString()} cr, P/L ${profitSign} cr).`,
    ),
  };

  return {
    ok: true,
    state: nextState,
    profitDelta: profit,
    message: `Sold ${qty}t ${commodity} for ${revenue.toLocaleString()} cr (P/L ${profitSign} cr).`,
  };
}

// === Shipyard & Outfitter ===

export function buyShip(
  state: PilotProfileState,
  hullId: string,
  customName?: string,
): ActionResult {
  const hull = SHIP_BY_ID[hullId];
  if (!hull) {
    return { ok: false, state, message: 'Unknown ship hull class.' };
  }
  const sys = getStarSystem(state.currentSystemId);
  if (sys && !sys.hasShipyard) {
    return { ok: false, state, message: `${sys.planetName} does not operate a Shipyard.` };
  }
  if (state.credits < hull.cost) {
    return {
      ok: false,
      state,
      message: `Need ${hull.cost.toLocaleString()} cr to commission a ${hull.name}.`,
    };
  }

  const shipNumber = state.fleet.length + 1;
  const newShip: OwnedShip = {
    uid: `ship-${shipNumber}-${hull.id}`,
    hullId: hull.id,
    name: customName?.trim() || `SS ${hull.name} ${shipNumber}`,
    outfits: [...hull.defaultOutfits],
    fuel: hull.fuelCapacity,
    hullDamage: 0,
  };

  const nextState: PilotProfileState = {
    ...state,
    credits: state.credits - hull.cost,
    fleet: [...state.fleet, newShip],
    activeShipUid: newShip.uid,
    log: appendLog(
      state,
      `Commissioned ${newShip.name} (${hull.name}) for ${hull.cost.toLocaleString()} cr and transferred flag.`,
    ),
  };

  return {
    ok: true,
    state: nextState,
    message: `Commissioned ${newShip.name} (${hull.name}) as your active flagship.`,
  };
}

export function setActiveFlagship(state: PilotProfileState, shipUid: string): ActionResult {
  const target = state.fleet.find((s) => s.uid === shipUid);
  if (!target) {
    return { ok: false, state, message: 'Ship not found in your fleet.' };
  }
  const targetStats = computeShipStats(target);
  const usedCargo = getUsedCargoTons(state);
  if (usedCargo > targetStats.cargoSpace) {
    return {
      ok: false,
      state,
      message: `Cannot switch flagship: current cargo (${usedCargo}t) exceeds ${target.name}'s hold (${targetStats.cargoSpace}t).`,
    };
  }
  const passengers = getMissionPassengers(state);
  if (passengers > Math.max(0, targetStats.bunks - 1)) {
    return {
      ok: false,
      state,
      message: `Cannot switch flagship: active passengers (${passengers}) exceed ${target.name}'s guest bunks.`,
    };
  }

  return {
    ok: true,
    state: {
      ...state,
      activeShipUid: target.uid,
      log: appendLog(state, `Transferred captain's flag to ${target.name}.`),
    },
    message: `Active flagship switched to ${target.name}.`,
  };
}

export function installOutfit(state: PilotProfileState, outfitId: string): ActionResult {
  const outfit = OUTFIT_BY_ID[outfitId];
  if (!outfit) {
    return { ok: false, state, message: 'Unknown outfit module.' };
  }
  if (state.credits < outfit.cost) {
    return {
      ok: false,
      state,
      message: `Insufficient credits: ${outfit.name} costs ${outfit.cost.toLocaleString()} cr.`,
    };
  }

  const ship = getActiveShip(state);
  const before = computeShipStats(ship, getUsedCargoTons(state));
  if (outfit.outfitSpace > before.outfitSpaceFree) {
    return {
      ok: false,
      state,
      message: `Insufficient outfit space: need ${outfit.outfitSpace}t, only ${before.outfitSpaceFree}t free.`,
    };
  }
  if (outfit.weaponSpace > before.weaponSpaceFree) {
    return {
      ok: false,
      state,
      message: `Insufficient weapon space: need ${outfit.weaponSpace}t, only ${before.weaponSpaceFree}t free.`,
    };
  }
  if (outfit.engineSpace > before.engineSpaceFree) {
    return {
      ok: false,
      state,
      message: `Insufficient engine space: need ${outfit.engineSpace}t, only ${before.engineSpaceFree}t free.`,
    };
  }

  const candidateShip: OwnedShip = {
    ...ship,
    outfits: [...ship.outfits, outfit.id],
  };
  const after = computeShipStats(candidateShip, getUsedCargoTons(state));

  if (after.netPower < 0) {
    return {
      ok: false,
      state,
      message: `Reactor power deficit (${after.netPower} MW): install a stronger Fuel Cell or Reactor first.`,
    };
  }
  if (after.netThermalMargin < 0) {
    return {
      ok: false,
      state,
      message: `Thermal overload (${after.netThermalMargin} cooling margin): install Cooling Ducts before adding ${outfit.name}.`,
    };
  }

  const updatedFleet = state.fleet.map((s) =>
    s.uid === ship.uid
      ? {
          ...candidateShip,
          fuel: Math.min(after.fuelCapacity, s.fuel),
        }
      : s,
  );

  const nextState: PilotProfileState = {
    ...state,
    credits: state.credits - outfit.cost,
    fleet: updatedFleet,
    log: appendLog(
      state,
      `Installed ${outfit.name} on ${ship.name} (-${outfit.cost.toLocaleString()} cr).`,
    ),
  };

  return {
    ok: true,
    state: nextState,
    message: `Installed ${outfit.name} (-${outfit.cost.toLocaleString()} cr).`,
  };
}

export function removeOutfit(state: PilotProfileState, outfitId: string): ActionResult {
  const outfit = OUTFIT_BY_ID[outfitId];
  if (!outfit) {
    return { ok: false, state, message: 'Unknown outfit module.' };
  }
  const ship = getActiveShip(state);
  const idx = ship.outfits.indexOf(outfitId);
  if (idx < 0) {
    return { ok: false, state, message: `${outfit.name} is not installed on ${ship.name}.` };
  }

  const nextOutfits = [...ship.outfits.slice(0, idx), ...ship.outfits.slice(idx + 1)];
  const candidateShip: OwnedShip = { ...ship, outfits: nextOutfits };
  const after = computeShipStats(candidateShip, getUsedCargoTons(state));

  if (getUsedCargoTons(state) > after.cargoSpace) {
    return {
      ok: false,
      state,
      message: `Cannot remove ${outfit.name}: loaded cargo (${getUsedCargoTons(state)}t) exceeds reduced cargo capacity (${after.cargoSpace}t).`,
    };
  }
  if (after.netPower < 0) {
    return {
      ok: false,
      state,
      message: `Cannot remove ${outfit.name}: remaining outfits would exceed reactor power (${after.netPower} MW).`,
    };
  }
  if (after.netThermalMargin < 0) {
    return {
      ok: false,
      state,
      message: `Cannot remove ${outfit.name}: ship would overheat (${after.netThermalMargin} cooling margin).`,
    };
  }

  const refund = Math.round(outfit.cost * 0.8);
  const updatedFleet = state.fleet.map((s) =>
    s.uid === ship.uid
      ? {
          ...candidateShip,
          fuel: Math.min(after.fuelCapacity, s.fuel),
        }
      : s,
  );

  const nextState: PilotProfileState = {
    ...state,
    credits: state.credits + refund,
    fleet: updatedFleet,
    log: appendLog(
      state,
      `Uninstalled ${outfit.name} from ${ship.name} (+${refund.toLocaleString()} cr resale).`,
    ),
  };

  return {
    ok: true,
    state: nextState,
    message: `Removed ${outfit.name} (+${refund.toLocaleString()} cr resale).`,
  };
}

// === Job Board & Missions ===

const JOB_PATRONS: Readonly<Record<RegionId, readonly string[]>> = Object.freeze({
  'republic-core': ['Republic Navy Quartermaster', 'Sol Merchant Guild', 'Earth Bio-Research Council'],
  'free-worlds': ['Free Worlds Militia Dispatch', 'Wayfarer Freight Collective', 'Rim Miners Union'],
  'syndicate-frontier': ['Syndicate Logistics Division', 'Hephaestus Ore Syndicate', 'Frontier Security Office'],
});

export function generateSystemJobs(systemId: string, day: number): readonly JobOffer[] {
  const origin = STAR_SYSTEM_BY_ID[systemId];
  if (!origin) return [];

  const others = STAR_SYSTEMS.filter((s) => s.id !== origin.id);
  const seed = origin.id.split('').reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 5), day * 13);
  const pickDest = (offset: number): StarSystem => {
    const idx = Math.abs(seed + offset * 7) % others.length;
    return others[idx]!;
  };

  const d1 = pickDest(1);
  const d2 = pickDest(3);
  const d3 = pickDest(5);
  const patrons = JOB_PATRONS[origin.region];

  const hops1 = (findHyperspacePath(origin.id, d1.id)?.length ?? 2) - 1;
  const hops2 = (findHyperspacePath(origin.id, d2.id)?.length ?? 2) - 1;
  const hops3 = (findHyperspacePath(origin.id, d3.id)?.length ?? 2) - 1;

  const freightTons = 8 + (seed % 10);
  const passengerCount = 2 + (seed % 3);

  return [
    {
      id: `job-freight-${origin.id}-${d1.id}-${day}`,
      title: `Bulk Freight to ${d1.name}`,
      kind: 'freight',
      patron: patrons[0]!,
      originSystemId: origin.id,
      destinationSystemId: d1.id,
      cargoTons: freightTons,
      passengers: 0,
      rewardCredits: 12_000 + hops1 * 9_500 + freightTons * 450,
      reputationBonus: 6,
      faction: origin.region,
      hops: hops1,
      description: `Haul ${freightTons}t of priority crates from ${origin.planetName} to ${d1.planetName} (${hops1} ${hops1 === 1 ? 'jump' : 'jumps'}).`,
    },
    {
      id: `job-pax-${origin.id}-${d2.id}-${day}`,
      title: `Charter Passage to ${d2.planetName}`,
      kind: 'passenger',
      patron: patrons[1]!,
      originSystemId: origin.id,
      destinationSystemId: d2.id,
      cargoTons: 0,
      passengers: passengerCount,
      rewardCredits: 10_500 + hops2 * 8_000 + passengerCount * 3_500,
      reputationBonus: 5,
      faction: d2.region,
      hops: hops2,
      description: `Transport ${passengerCount} specialists safely from ${origin.name} to ${d2.name} (${hops2} ${hops2 === 1 ? 'jump' : 'jumps'}).`,
    },
    {
      id: `job-bounty-${origin.id}-${d3.id}-${day}`,
      title: `Pirate Patrol Bounty near ${d3.name}`,
      kind: 'bounty',
      patron: patrons[2]!,
      originSystemId: origin.id,
      destinationSystemId: d3.id,
      cargoTons: 0,
      passengers: 0,
      rewardCredits: 24_000 + hops3 * 11_000 + d3.dangerLevel * 8_000,
      reputationBonus: 12,
      faction: origin.region,
      hops: hops3,
      description: `Intercept raider scouts reported along the ${d3.name} approach and report back at ${d3.planetName}.`,
    },
  ];
}

export function acceptJobOffer(state: PilotProfileState, offer: JobOffer): ActionResult {
  if (state.missions.some((m) => m.id === offer.id)) {
    return { ok: false, state, message: 'This contract is already in your Mission Log.' };
  }
  if (offer.cargoTons > getFreeCargoTons(state)) {
    return {
      ok: false,
      state,
      message: `Insufficient cargo hold: contract needs ${offer.cargoTons}t, only ${getFreeCargoTons(state)}t free.`,
    };
  }
  if (offer.passengers > getFreeBunks(state)) {
    return {
      ok: false,
      state,
      message: `Insufficient guest bunks: contract needs ${offer.passengers} bunks, only ${getFreeBunks(state)} free.`,
    };
  }

  const mission: MissionContract = {
    id: offer.id,
    title: offer.title,
    kind: offer.kind,
    patron: offer.patron,
    originSystemId: offer.originSystemId,
    destinationSystemId: offer.destinationSystemId,
    cargoTons: offer.cargoTons,
    passengers: offer.passengers,
    rewardCredits: offer.rewardCredits,
    reputationBonus: offer.reputationBonus,
    faction: offer.faction,
    status: 'active',
    source: 'job-board',
    narrativeHook: offer.description,
    acceptedDay: state.day,
  };

  const nextState: PilotProfileState = {
    ...state,
    missions: [mission, ...state.missions],
    log: appendLog(state, `Accepted contract "${mission.title}" (+${mission.rewardCredits.toLocaleString()} cr on delivery).`),
  };

  return {
    ok: true,
    state: nextState,
    message: `Accepted "${mission.title}".`,
  };
}

export function acceptStoryMission(
  state: PilotProfileState,
  input: {
    readonly title: string;
    readonly patron: string;
    readonly originSystemId: string;
    readonly destinationSystemId: string;
    readonly cargoTons: number;
    readonly rewardCredits: number;
    readonly narrativeHook: string;
    readonly tradeTip?: string;
  },
): ActionResult {
  const freeCargo = getFreeCargoTons(state);
  const safeCargo = Math.max(0, Math.min(Math.round(input.cargoTons), freeCargo));
  const destSys = getStarSystem(input.destinationSystemId) ?? STAR_SYSTEMS[0]!;
  const mission: MissionContract = {
    id: `mission-ai-${Date.now()}-${state.missions.length + 1}`,
    title: input.title,
    kind: 'story',
    patron: input.patron,
    originSystemId: getStarSystem(input.originSystemId)?.id ?? state.currentSystemId,
    destinationSystemId: destSys.id,
    cargoTons: safeCargo,
    passengers: 0,
    rewardCredits: Math.max(5_000, Math.round(input.rewardCredits)),
    reputationBonus: 10,
    faction: destSys.region,
    status: 'active',
    source: 'ai-astrogator',
    narrativeHook: input.narrativeHook,
    ...(input.tradeTip ? { tradeTip: input.tradeTip } : {}),
    acceptedDay: state.day,
  };

  const nextState: PilotProfileState = {
    ...state,
    selectedSystemId: destSys.id,
    missions: [mission, ...state.missions],
    log: appendLog(
      state,
      `Accepted AI Astrogator contract "${mission.title}" -> ${destSys.name} (${mission.rewardCredits.toLocaleString()} cr).`,
    ),
  };

  return {
    ok: true,
    state: nextState,
    message: `Contract "${mission.title}" added to Mission Log.`,
  };
}

export function completeMission(state: PilotProfileState, missionId: string): ActionResult {
  const mission = state.missions.find((m) => m.id === missionId);
  if (!mission) {
    return { ok: false, state, message: 'Mission not found.' };
  }
  if (mission.status === 'completed') {
    return { ok: false, state, message: 'Mission is already completed.' };
  }
  if (mission.destinationSystemId !== state.currentSystemId) {
    const dest = getStarSystem(mission.destinationSystemId);
    return {
      ok: false,
      state,
      message: `Fly to ${dest?.name ?? mission.destinationSystemId} (${dest?.planetName ?? 'Spaceport'}) to complete this contract.`,
    };
  }

  const nextMissions = state.missions.map((m) =>
    m.id === missionId
      ? { ...m, status: 'completed' as const, completedDay: state.day }
      : m,
  );
  const nextRep = {
    ...state.reputation,
    [mission.faction]: (state.reputation[mission.faction] ?? 0) + mission.reputationBonus,
  };

  const nextState: PilotProfileState = {
    ...state,
    credits: state.credits + mission.rewardCredits,
    missions: nextMissions,
    reputation: nextRep,
    log: appendLog(
      state,
      `Completed "${mission.title}"! Paid ${mission.rewardCredits.toLocaleString()} cr (+${mission.reputationBonus} ${REGION_META[mission.faction].factionName} rep).`,
    ),
  };

  return {
    ok: true,
    state: nextState,
    message: `Contract completed! Earned ${mission.rewardCredits.toLocaleString()} cr.`,
  };
}

export function abandonMission(state: PilotProfileState, missionId: string): ActionResult {
  const mission = state.missions.find((m) => m.id === missionId && m.status === 'active');
  if (!mission) {
    return { ok: false, state, message: 'Active mission not found.' };
  }
  const nextState: PilotProfileState = {
    ...state,
    missions: state.missions.filter((m) => m.id !== missionId),
    log: appendLog(state, `Abandoned contract "${mission.title}".`),
  };
  return { ok: true, state: nextState, message: `Abandoned "${mission.title}".` };
}

export function validateAndHydratePilotState(raw: unknown): PilotProfileState | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.pilotName !== 'string' || !obj.pilotName.trim()) return null;
  if (typeof obj.credits !== 'number' || !Number.isFinite(obj.credits) || obj.credits < 0) return null;
  if (typeof obj.currentSystemId !== 'string' || !STAR_SYSTEM_BY_ID[obj.currentSystemId]) return null;
  if (!Array.isArray(obj.fleet) || obj.fleet.length === 0) return null;

  const fleet: OwnedShip[] = [];
  for (const s of obj.fleet) {
    if (!s || typeof s !== 'object') continue;
    const rec = s as Record<string, unknown>;
    if (typeof rec.uid !== 'string' || typeof rec.hullId !== 'string' || !SHIP_BY_ID[rec.hullId]) continue;
    const hull = SHIP_BY_ID[rec.hullId]!;
    const outfits = Array.isArray(rec.outfits)
      ? rec.outfits.filter((id): id is string => typeof id === 'string' && Boolean(OUTFIT_BY_ID[id]))
      : [...hull.defaultOutfits];
    fleet.push({
      uid: rec.uid,
      hullId: rec.hullId,
      name: typeof rec.name === 'string' && rec.name.trim() ? rec.name.trim() : hull.name,
      outfits,
      fuel: typeof rec.fuel === 'number' && Number.isFinite(rec.fuel) ? Math.max(0, Math.round(rec.fuel)) : hull.fuelCapacity,
      hullDamage: typeof rec.hullDamage === 'number' && Number.isFinite(rec.hullDamage) ? Math.max(0, rec.hullDamage) : 0,
    });
  }
  if (fleet.length === 0) return null;

  const activeShipUid =
    typeof obj.activeShipUid === 'string' && fleet.some((s) => s.uid === obj.activeShipUid)
      ? obj.activeShipUid
      : fleet[0]!.uid;

  const cargo: CargoLot[] = [];
  if (Array.isArray(obj.cargo)) {
    for (const c of obj.cargo) {
      if (!c || typeof c !== 'object') continue;
      const rec = c as Record<string, unknown>;
      if (
        typeof rec.commodity === 'string' &&
        (COMMODITIES as readonly string[]).includes(rec.commodity) &&
        typeof rec.tons === 'number' &&
        rec.tons > 0 &&
        typeof rec.avgUnitCost === 'number' &&
        rec.avgUnitCost >= 0
      ) {
        cargo.push({
          commodity: rec.commodity as CommodityId,
          tons: Math.floor(rec.tons),
          avgUnitCost: rec.avgUnitCost,
        });
      }
    }
  }

  const missions: MissionContract[] = [];
  if (Array.isArray(obj.missions)) {
    for (const m of obj.missions) {
      if (!m || typeof m !== 'object') continue;
      const rec = m as Record<string, unknown>;
      if (
        typeof rec.id === 'string' &&
        typeof rec.title === 'string' &&
        typeof rec.destinationSystemId === 'string' &&
        STAR_SYSTEM_BY_ID[rec.destinationSystemId]
      ) {
        const dest = STAR_SYSTEM_BY_ID[rec.destinationSystemId]!;
        missions.push({
          id: rec.id,
          title: rec.title,
          kind:
            rec.kind === 'freight' || rec.kind === 'passenger' || rec.kind === 'bounty' || rec.kind === 'story'
              ? rec.kind
              : 'freight',
          patron: typeof rec.patron === 'string' ? rec.patron : 'Spaceport Guild',
          originSystemId:
            typeof rec.originSystemId === 'string' && STAR_SYSTEM_BY_ID[rec.originSystemId]
              ? rec.originSystemId
              : obj.currentSystemId,
          destinationSystemId: dest.id,
          cargoTons: typeof rec.cargoTons === 'number' && rec.cargoTons >= 0 ? Math.floor(rec.cargoTons) : 0,
          passengers: typeof rec.passengers === 'number' && rec.passengers >= 0 ? Math.floor(rec.passengers) : 0,
          rewardCredits: typeof rec.rewardCredits === 'number' && rec.rewardCredits > 0 ? Math.round(rec.rewardCredits) : 10_000,
          reputationBonus: typeof rec.reputationBonus === 'number' ? Math.round(rec.reputationBonus) : 5,
          faction:
            rec.faction === 'republic-core' || rec.faction === 'free-worlds' || rec.faction === 'syndicate-frontier'
              ? rec.faction
              : dest.region,
          status: rec.status === 'completed' ? 'completed' : 'active',
          source: rec.source === 'ai-astrogator' ? 'ai-astrogator' : 'job-board',
          ...(typeof rec.narrativeHook === 'string' ? { narrativeHook: rec.narrativeHook } : {}),
          ...(typeof rec.tradeTip === 'string' ? { tradeTip: rec.tradeTip } : {}),
          acceptedDay: typeof rec.acceptedDay === 'number' ? Math.max(1, Math.floor(rec.acceptedDay)) : 1,
          ...(typeof rec.completedDay === 'number' ? { completedDay: Math.max(1, Math.floor(rec.completedDay)) } : {}),
        });
      }
    }
  }

  const rawRep =
    obj.reputation && typeof obj.reputation === 'object' && !Array.isArray(obj.reputation)
      ? (obj.reputation as Record<string, unknown>)
      : {};

  const log: FlightLogEntry[] = Array.isArray(obj.log)
    ? obj.log
        .filter((e): e is FlightLogEntry => Boolean(e && typeof e === 'object' && typeof (e as FlightLogEntry).text === 'string'))
        .slice(0, 40)
    : [];

  return {
    version: 1,
    pilotName: obj.pilotName.trim(),
    day: typeof obj.day === 'number' && obj.day >= 1 ? Math.floor(obj.day) : 1,
    credits: Math.round(obj.credits),
    lifetimeTradeProfit:
      typeof obj.lifetimeTradeProfit === 'number' && Number.isFinite(obj.lifetimeTradeProfit)
        ? Math.round(obj.lifetimeTradeProfit)
        : 0,
    currentSystemId: obj.currentSystemId,
    selectedSystemId:
      typeof obj.selectedSystemId === 'string' && STAR_SYSTEM_BY_ID[obj.selectedSystemId]
        ? obj.selectedSystemId
        : obj.currentSystemId,
    docked: obj.docked !== false,
    fleet,
    activeShipUid,
    cargo,
    missions,
    reputation: {
      'republic-core': typeof rawRep['republic-core'] === 'number' ? Math.round(rawRep['republic-core']) : 15,
      'free-worlds': typeof rawRep['free-worlds'] === 'number' ? Math.round(rawRep['free-worlds']) : 10,
      'syndicate-frontier': typeof rawRep['syndicate-frontier'] === 'number' ? Math.round(rawRep['syndicate-frontier']) : 5,
    },
    log,
  };
}
