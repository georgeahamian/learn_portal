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
    { label: 'Tire Grip', prompt: 'slick' },
    { label: 'Nitro Fill', prompt: 'boost' },
    { label: 'Fuel Injection', prompt: 'refuel' },
    { label: 'Turbo Spool', prompt: 'turbo' },
    { label: 'Brake Check', prompt: 'brake' },
    { label: 'Apex Line', prompt: 'drift' },
    { label: 'Spark Plugs', prompt: 'spark' },
    { label: 'Gear Shift', prompt: 'clutch' },
  ],
  2: [
    { label: 'Tire Change', prompt: 'swap slicks' },
    { label: 'Nitro Flush', prompt: 'purge nitro' },
    { label: 'ECU Flash', prompt: 'flash map' },
    { label: 'Suspension', prompt: 'lock camber' },
    { label: 'Exhaust Valve', prompt: 'open exhaust' },
    { label: 'Air Intake', prompt: 'cool intake' },
    { label: 'Drive Train', prompt: 'check axles' },
    { label: 'Spoiler Trim', prompt: 'tilt wing' },
  ],
  3: [
    { label: 'Tire Pressure', prompt: 'set tire psi' },
    { label: 'Boost Target', prompt: 'boost level' },
    { label: 'Fuel Mixture', prompt: 'check fuel' },
    { label: 'Aero Trim', prompt: 'set wing' },
    { label: 'Gear Mapping', prompt: 'check gears' },
    { label: 'Coolant Temp', prompt: 'cool engine' },
    { label: 'Nitro Flow', prompt: 'fill nitro' },
    { label: 'Diff Ratio', prompt: 'check grip' },
  ],
  4: [
    { label: 'ECU Timing', prompt: 'tune engine' },
    { label: 'Aero Profile', prompt: 'set wing' },
    { label: 'Nitro Valve', prompt: 'fill nitro' },
    { label: 'Turbo Core', prompt: 'check turbo' },
    { label: 'Brake Bias', prompt: 'check brakes' },
    { label: 'Tire Compound', prompt: 'change tires' },
    { label: 'Fuel Cell', prompt: 'fill fuel' },
    { label: 'RPM Limit', prompt: 'check rpm' },
  ],
  5: [
    { label: 'ECU Tune', prompt: 'tune the engine' },
    { label: 'Shift Check', prompt: 'check the gears' },
    { label: 'Nitro Refill', prompt: 'refill the nitro' },
    { label: 'Traction Check', prompt: 'check tire grip' },
    { label: 'Downforce', prompt: 'set the wing' },
    { label: 'Launch Prep', prompt: 'ready the car' },
    { label: 'Coolant Check', prompt: 'cool the engine' },
  ],
  6: [
    { label: 'Turbo Sync', prompt: 'check the turbo' },
    { label: 'Telemetry Check', prompt: 'check car status' },
    { label: 'Torque Tune', prompt: 'tune the wheels' },
    { label: 'Hybrid Boost', prompt: 'charge the boost' },
    { label: 'Overdrive', prompt: 'ready overdrive' },
    { label: 'Slip Control', prompt: 'check tire grip' },
    { label: 'Apex Sensors', prompt: 'check the track' },
  ],
};

const TIER_META = {
  1: {
    tierName: 'TIER 1 · ROOKIE PIT',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    accentColor: '#34d399',
    desc: 'Quick single-word pit calls',
    stepCount: 2,
  },
  2: {
    tierName: 'TIER 2 · STREET TUNER',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
    accentColor: '#38bdf8',
    desc: 'Multi-word tuning commands',
    stepCount: 2,
  },
  3: {
    tierName: 'TIER 3 · PRO CIRCUIT',
    badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-400/40',
    accentColor: '#60a5fa',
    desc: 'Short tuning phrases',
    stepCount: 2,
  },
  4: {
    tierName: 'TIER 4 · APEX ENGINEER',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    accentColor: '#fbbf24',
    desc: 'Simple two-word pit commands',
    stepCount: 2,
  },
  5: {
    tierName: 'TIER 5 · MASTER TELEMETRY',
    badgeClass: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
    accentColor: '#fb923c',
    desc: 'Short, familiar tuning phrases',
    stepCount: 2,
  },
  6: {
    tierName: 'TIER 6+ · HYPERDRIVE',
    badgeClass: 'bg-rose-500/25 text-rose-300 border-rose-400/50',
    accentColor: '#fb7185',
    desc: 'Quick pit commands',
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
 * Generates untimed pit stop typing challenges with a gentle difficulty
 * progression and a consistent two-command limit at later checkpoints.
 */
export function createPitChallenge(pitNumber = 1, distanceMeters = 0) {
  const tier = Math.min(6, Math.max(1, pitNumber));
  const meta = TIER_META[tier];
  const stepCount = meta.stepCount;

  // Later checkpoints reuse short, plain-language commands instead of code syntax.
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
