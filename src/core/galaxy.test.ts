import { describe, expect, it } from 'vitest';
import {
  acceptJobOffer,
  buyCommodity,
  buyShip,
  COMMODITIES,
  completeMission,
  computeShipStats,
  createInitialPilotState,
  executeHyperspaceJump,
  findHyperspacePath,
  findTopTradeRoutesFrom,
  generateSystemJobs,
  getActiveShip,
  getCargoUnrealizedPnl,
  getFreeCargoTons,
  getSystemMarketPrices,
  installOutfit,
  refuelActiveShip,
  removeOutfit,
  sellCommodity,
  setActiveFlagship,
  SHIP_CATALOG,
  STAR_SYSTEMS,
} from './galaxy';
import { exportPilotProfileJson, parseImportedPilotProfileJson } from './storage';

describe('Endless Sky galaxy graph & BFS hyperspace pathfinding', () => {
  it('defines 18 connected star systems across 3 balanced regions with symmetric lanes', () => {
    expect(STAR_SYSTEMS).toHaveLength(18);
    const ids = new Set(STAR_SYSTEMS.map((s) => s.id));
    expect(ids.size).toBe(18);

    const byRegion = {
      'republic-core': 0,
      'free-worlds': 0,
      'syndicate-frontier': 0,
    };
    for (const sys of STAR_SYSTEMS) {
      byRegion[sys.region] += 1;
      for (const link of sys.links) {
        const neighbor = STAR_SYSTEMS.find((s) => s.id === link);
        expect(neighbor, `Missing neighbor ${link} from ${sys.id}`).toBeDefined();
        expect(
          neighbor!.links.includes(sys.id),
          `Asymmetric hyperspace lane ${sys.id} <-> ${link}`,
        ).toBe(true);
      }
      // Every system reachable from Sol
      const path = findHyperspacePath('sol', sys.id);
      expect(path).not.toBeNull();
    }

    expect(byRegion['republic-core']).toBe(6);
    expect(byRegion['free-worlds']).toBe(6);
    expect(byRegion['syndicate-frontier']).toBe(6);
  });

  it('finds shortest BFS paths across multi-hop regional corridors', () => {
    expect(findHyperspacePath('sol', 'sol')).toEqual(['sol']);
    expect(findHyperspacePath('sol', 'sirius')).toEqual(['sol', 'sirius']);

    const solToMintaka = findHyperspacePath('sol', 'mintaka');
    expect(solToMintaka).not.toBeNull();
    // Sol -> Sirius -> Aldebaran -> Mintaka = 3 hops (4 nodes)
    expect(solToMintaka).toHaveLength(4);
    expect(solToMintaka![0]).toBe('sol');
    expect(solToMintaka![solToMintaka!.length - 1]).toBe('mintaka');

    expect(findHyperspacePath('sol', 'nonexistent')).toBeNull();
  });

  it('burns exact fuel on hyperspace jumps and blocks jumps when fuel or hyperdrive is insufficient', () => {
    const initial = createInitialPilotState();
    const jump1 = executeHyperspaceJump(initial, 'sirius');
    expect(jump1.ok).toBe(true);
    expect(jump1.state.currentSystemId).toBe('sirius');
    expect(jump1.state.day).toBe(2);
    expect(getActiveShip(jump1.state).fuel).toBe(300);

    // Multi-hop jump from Sirius -> Sol -> Vega -> Tarazed -> Betelgeuse (4 hops = 400 fuel) fails with 300 fuel
    const tooFar = executeHyperspaceJump(jump1.state, 'betelgeuse');
    expect(tooFar.ok).toBe(false);
    expect(tooFar.message).toMatch(/Insufficient fuel/i);

    // Refueling restores full 400 fuel and charges credits
    const refueled = refuelActiveShip(jump1.state);
    expect(refueled.ok).toBe(true);
    expect(getActiveShip(refueled.state).fuel).toBe(400);
    expect(refueled.state.credits).toBe(jump1.state.credits - 200);

    // Removing Hyperdrive blocks jumping
    const stripped = removeOutfit(refueled.state, 'hyperdrive');
    expect(stripped.ok).toBe(true);
    const noDriveJump = executeHyperspaceJump(stripped.state, 'sol');
    expect(noDriveJump.ok).toBe(false);
    expect(noDriveJump.message).toMatch(/No Hyperdrive/i);
  });
});

describe('Cargo hold trading & dynamic profit/loss math', () => {
  it('tracks weighted average cost basis, unrealized P/L, and exact realized profit across systems', () => {
    const start = createInitialPilotState();
    // Jump from Sol -> Sargas (via Vega -> Tarazed -> Sargas or Alpha Centauri -> Rutilicus -> Sargas = 3 hops)
    const toSargas = executeHyperspaceJump(start, 'sargas');
    expect(toSargas.ok).toBe(true);
    const sargasFoodPrice = getSystemMarketPrices('sargas', toSargas.state.day).Food;

    const buy1 = buyCommodity(toSargas.state, 'Food', 10);
    expect(buy1.ok).toBe(true);
    expect(buy1.state.credits).toBe(toSargas.state.credits - sargasFoodPrice * 10);
    expect(buy1.state.cargo[0]).toEqual({
      commodity: 'Food',
      tons: 10,
      avgUnitCost: sargasFoodPrice,
    });

    // Refuel and jump back to Sol where Food sells much higher
    const refueled = refuelActiveShip(buy1.state);
    expect(refueled.ok).toBe(true);
    const backToSol = executeHyperspaceJump(refueled.state, 'sol');
    expect(backToSol.ok).toBe(true);

    const solFoodPrice = getSystemMarketPrices('sol', backToSol.state.day).Food;
    expect(solFoodPrice).toBeGreaterThan(sargasFoodPrice);

    const expectedProfit = (solFoodPrice - sargasFoodPrice) * 10;
    expect(getCargoUnrealizedPnl(backToSol.state)).toBe(expectedProfit);

    const sold = sellCommodity(backToSol.state, 'Food', 10);
    expect(sold.ok).toBe(true);
    expect(sold.profitDelta).toBe(expectedProfit);
    expect(sold.state.lifetimeTradeProfit).toBe(expectedProfit);
    expect(sold.state.cargo).toHaveLength(0);
  });

  it('rejects purchases exceeding free cargo space and surfaces top arbitrage routes', () => {
    const state = createInitialPilotState();
    const free = getFreeCargoTons(state);
    const overBuy = buyCommodity(state, 'Food', free + 5);
    expect(overBuy.ok).toBe(false);
    expect(overBuy.message).toMatch(/Insufficient cargo hold/i);

    const routes = findTopTradeRoutesFrom('sargas', 1, 3);
    expect(routes.length).toBeGreaterThan(0);
    expect(routes[0]!.profitPerTon).toBeGreaterThan(45);
    expect(COMMODITIES).toContain(routes[0]!.commodity);
  });
});

describe('Shipyard & Outfitter tonnage, power, and cooling budgets', () => {
  it('ensures every stock ship hull starts within outfit, weapon, engine, power, and thermal limits', () => {
    for (const hull of SHIP_CATALOG) {
      const stats = computeShipStats({
        uid: `test-${hull.id}`,
        hullId: hull.id,
        name: hull.name,
        outfits: hull.defaultOutfits,
        fuel: hull.fuelCapacity,
        hullDamage: 0,
      });
      expect(stats.outfitSpaceFree, `${hull.name} outfitSpace`).toBeGreaterThanOrEqual(0);
      expect(stats.weaponSpaceFree, `${hull.name} weaponSpace`).toBeGreaterThanOrEqual(0);
      expect(stats.engineSpaceFree, `${hull.name} engineSpace`).toBeGreaterThanOrEqual(0);
      expect(stats.netPower, `${hull.name} netPower`).toBeGreaterThanOrEqual(0);
      expect(stats.netThermalMargin, `${hull.name} netThermalMargin`).toBeGreaterThanOrEqual(0);
      expect(stats.hasHyperdrive, `${hull.name} hyperdrive`).toBe(true);
    }
  });

  it('enforces outfit space, weapon capacity, power balance, and thermal cooling limits', () => {
    // Rich pilot with a Clipper to test power/thermal/weapon constraints cleanly
    const rich = {
      ...createInitialPilotState(),
      credits: 5_000_000,
    };

    // Starter Shuttle has 115/120 outfit space used -> installing 20t Cargo Expansion fails
    const outfitOverflow = installOutfit(rich, 'cargo-expansion');
    expect(outfitOverflow.ok).toBe(false);
    expect(outfitOverflow.message).toMatch(/Insufficient outfit space/i);

    // Commission a Clipper (260 outfit space, 60 weapon cap, netPower +5, netThermal +18)
    const bought = buyShip(rich, 'clipper', 'SS Nebula Runner');
    expect(bought.ok).toBe(true);
    expect(getActiveShip(bought.state).hullId).toBe('clipper');

    // Heavy Laser Turret needs 36t weapon space, Clipper only has 34t free -> weapon capacity check
    const weaponFail = installOutfit(bought.state, 'heavy-laser-turret');
    expect(weaponFail.ok).toBe(false);
    expect(weaponFail.message).toMatch(/Insufficient weapon space/i);

    // D23-QP Shield Generator needs 6 MW power, Clipper only has +5 MW free -> reactor power deficit
    const powerFail = installOutfit(bought.state, 'd23-shield');
    expect(powerFail.ok).toBe(false);
    expect(powerFail.message).toMatch(/Reactor power deficit/i);

    // Upgrade power with RT-I Radiothermal (+48 MW, +36 heat) — Clipper only has +18 cooling -> thermal overload!
    const thermalFail = installOutfit(bought.state, 'rt-i-radiothermal');
    expect(thermalFail.ok).toBe(false);
    expect(thermalFail.message).toMatch(/Thermal overload/i);

    // Install Cooling Ducts (+28 cooling) first, then RT-I Radiothermal and D23-QP Shield Generator succeed!
    const cooled = installOutfit(bought.state, 'cooling-ducts');
    expect(cooled.ok).toBe(true);
    const powered = installOutfit(cooled.state, 'rt-i-radiothermal');
    expect(powered.ok).toBe(true);
    const shielded = installOutfit(powered.state, 'd23-shield');
    expect(shielded.ok).toBe(true);

    // Can switch flagship back to starter Shuttle
    const switched = setActiveFlagship(shielded.state, 'ship-1');
    expect(switched.ok).toBe(true);
    expect(switched.state.activeShipUid).toBe('ship-1');
  });
});

describe('Mission contracts & pilot profile persistence', () => {
  it('accepts job offers, delivers at destination, pays reward + reputation, and round-trips JSON', () => {
    const start = createInitialPilotState();
    const offers = generateSystemJobs('sol', 1);
    expect(offers).toHaveLength(3);

    const accepted = acceptJobOffer(start, offers[0]!);
    expect(accepted.ok).toBe(true);
    expect(accepted.state.missions.length).toBe(start.missions.length + 1);

    // Starter mission goes Sol -> Sirius; cannot complete in Sol
    const earlyComplete = completeMission(accepted.state, 'mission-starter-sirius');
    expect(earlyComplete.ok).toBe(false);

    // Jump to Sirius and complete starter mission
    const arrived = executeHyperspaceJump(accepted.state, 'sirius');
    expect(arrived.ok).toBe(true);
    const done = completeMission(arrived.state, 'mission-starter-sirius');
    expect(done.ok).toBe(true);
    expect(done.state.credits).toBe(arrived.state.credits + 18_500);
    expect(done.state.reputation['republic-core']).toBe(start.reputation['republic-core'] + 8);

    // JSON export & import round-trip
    const exported = exportPilotProfileJson(done.state);
    const imported = parseImportedPilotProfileJson(exported);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.state.credits).toBe(done.state.credits);
      expect(imported.state.currentSystemId).toBe('sirius');
    }

    const badImport = parseImportedPilotProfileJson('{invalid json');
    expect(badImport.ok).toBe(false);
  });
});
