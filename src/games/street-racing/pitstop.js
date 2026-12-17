// ═══════════════════════════════════════════════════════════
//  PIT STOP CHECKPOINTS & PROGRESSIVE TYPING CHALLENGES
//  Difficulty scales with every Pit Stop & distance driven
// ═══════════════════════════════════════════════════════════

export const FIRST_PIT_DISTANCE = 1000;

export function getNextPitStepDistance(pitNumberCompleted) {
  // Pit #1 -> 1000m, then 1350m, 1500m, 1650m, capped at 1800m
  if (pitNumberCompleted <= 0) return FIRST_PIT_DISTANCE;
  return Math.min(1800, 1200 + pitNumberCompleted * 150);
}

const TIER_TASKS = {
  1: [
    { label: 'Nitro Toggle', prompt: 'const nitro = true;' },
    { label: 'Fuel Setup', prompt: 'const fuel = 100;' },
    { label: 'Gear Setup', prompt: 'const gear = 2;' },
    { label: 'Tire Check', prompt: 'tires.check();' },
    { label: 'Engine Start', prompt: 'engine.start();' },
    { label: 'Brake Check', prompt: 'brakes.engaged = true;' },
    { label: 'Turbo Setup', prompt: 'const boost = 80;' },
    { label: 'Shift Up', prompt: 'car.shiftUp();' },
  ],
  2: [
    { label: 'Fuel Trim', prompt: 'fuel = fuel - 10;' },
    { label: 'Nitro Fill', prompt: 'car.nitro.fill(100);' },
    { label: 'ECU Mode', prompt: 'engine.setMode("race");' },
    { label: 'Gear Shift', prompt: 'car.shift(gear + 1);' },
    { label: 'Brake Check', prompt: 'brakes.check();' },
    { label: 'Tire Pressure', prompt: 'tires.pressure = 32;' },
    { label: 'Turbo Trim', prompt: 'car.speed += 5;' },
    { label: 'Exhaust Setup', prompt: 'exhaust.open();' },
  ],
  3: [
    { label: 'Fuel Check', prompt: 'if (fuel < 10) refuel();' },
    { label: 'Speed Check', prompt: 'if (speed > 120) brake();' },
    { label: 'Boost Target', prompt: 'const boost = Math.min(nitro + 20, 100);' },
    { label: 'Tire Check', prompt: 'tires.forEach((tire) => tire.check());' },
    { label: 'Grip Readout', prompt: 'const grip = tires.reduce((sum, tire) => sum + tire, 0);' },
    { label: 'Coolant Check', prompt: 'if (engine.temp > 90) engine.cool();' },
    { label: 'Gear Check', prompt: 'if (gear < 1) car.shiftUp();' },
    { label: 'Nitro Check', prompt: 'if (nitro > 0) nitro.activate();' },
  ],
  4: [
    { label: 'Launch Control', prompt: 'const launch = () => nitro.activate();' },
    { label: 'Speed Limit', prompt: 'const safeSpeed = Math.min(speed, 180);' },
    { label: 'Tire Grip', prompt: 'tires.every((tire) => tire.pressure > 30);' },
    { label: 'Damage Check', prompt: 'if (damage > 0) car.repair();' },
    { label: 'Race Setup', prompt: 'const setup = { tires: "slick", boost: 80 };' },
    { label: 'Turbo Control', prompt: 'engine.turbo.setLevel(boost + 10);' },
    { label: 'Fuel Balance', prompt: 'const reserve = Math.max(fuel - 10, 0);' },
    { label: 'Aero Trim', prompt: 'car.wing.setAngle(12);' },
  ],
  5: [
    { label: 'Race Setup', prompt: 'const setup = { gear: 2, nitro: true };' },
    { label: 'Launch Control', prompt: 'const launch = (car) => car.nitro.activate();' },
    { label: 'Tire Selection', prompt: 'const safeTires = tires.filter((tire) => tire.pressure > 30);' },
    { label: 'Pit Entry', prompt: 'if (car.fuel <= 10) car.pitStop();' },
    { label: 'Grip Readout', prompt: 'const grip = tires.reduce((sum, tire) => sum + tire.grip, 0);' },
    { label: 'Engine Tune', prompt: 'engine.tune({ mode: "race", limit: 9000 });' },
    { label: 'Gear Mapping', prompt: 'const nextGear = Math.min(car.gear + 1, 6);' },
  ],
  6: [
    { label: 'Async Launch', prompt: 'const launch = async (car) => await car.nitro.activate();' },
    { label: 'Telemetry Readout', prompt: 'const telemetry = cars.map((car) => ({ speed: car.speed, gear: car.gear }));' },
    { label: 'Damage Repair', prompt: 'if (car.damage > 0) await car.repair();' },
    { label: 'Race Readiness', prompt: 'const ready = car.fuel > 10 && tires.every((tire) => tire.ready);' },
    { label: 'Engine Tune', prompt: 'await engine.tune({ mode: "race" });' },
    { label: 'Grip Control', prompt: 'const grip = tires.filter((tire) => tire.ready).length;' },
    { label: 'Apex Check', prompt: 'if (track.ahead.clear) car.accelerate();' },
  ],
};

const TIER_META = {
  1: {
    tierName: 'TIER 1 · ROOKIE PIT',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    accentColor: '#34d399',
    desc: 'Short JavaScript statements',
    stepCount: 2,
  },
  2: {
    tierName: 'TIER 2 · STREET TUNER',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
    accentColor: '#38bdf8',
    desc: 'Assignments and method calls',
    stepCount: 2,
  },
  3: {
    tierName: 'TIER 3 · PRO CIRCUIT',
    badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-400/40',
    accentColor: '#60a5fa',
    desc: 'Conditions and function calls',
    stepCount: 2,
  },
  4: {
    tierName: 'TIER 4 · APEX ENGINEER',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    accentColor: '#fbbf24',
    desc: 'Functions, arrays, and expressions',
    stepCount: 2,
  },
  5: {
    tierName: 'TIER 5 · MASTER TELEMETRY',
    badgeClass: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
    accentColor: '#fb923c',
    desc: 'Multi-part race setup snippets',
    stepCount: 2,
  },
  6: {
    tierName: 'TIER 6+ · HYPERDRIVE',
    badgeClass: 'bg-rose-500/25 text-rose-300 border-rose-400/50',
    accentColor: '#fb7185',
    desc: 'Advanced JavaScript race logic',
    stepCount: 2,
  },
};

function pickUniqueItems(pool, count) {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

/**
 * Generates untimed pit stop code-typing challenges with progressive difficulty.
 */
export function createPitChallenge(pitNumber = 1, distanceMeters = 0) {
  const tier = Math.min(6, Math.max(1, pitNumber));
  const meta = TIER_META[tier];
  const stepCount = meta.stepCount;

  // Later checkpoints mix advanced snippets with familiar race-setup code.
  const pool =
    tier >= 6
      ? [...TIER_TASKS[6], ...TIER_TASKS[5]]
      : TIER_TASKS[tier];

  const steps = pickUniqueItems(pool, Math.min(stepCount, pool.length));
  const totalChars = steps.reduce((sum, st) => sum + st.prompt.length, 0);

  return {
    pitNumber,
    tier,
    distanceMeters: Math.floor(distanceMeters),
    tierName: pitNumber > 6 ? `TIER ${pitNumber} · APEX LEGEND` : meta.tierName,
    badgeClass: meta.badgeClass,
    accentColor: meta.accentColor,
    difficultyDesc: meta.desc,
    steps,
    totalChars,
  };
}
