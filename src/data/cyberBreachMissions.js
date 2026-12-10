// Cyber Breach: Black Protocol - Full Campaign Missions & Coding Curriculum

export const WEAPONS = {
  carbine: {
    id: 'carbine',
    name: 'Silenced Recon Carbine',
    type: 'Suppressed 5.56mm',
    desc: 'High fire rate, pinpoint laser accuracy, stealthy sound signature.',
    fireRate: 130, // ms between shots
    damage: 28,
    magSize: 30,
    reserveAmmo: 120,
    pellets: 1,
    spread: 0.035,
    speed: 16,
    sound: 'carbine',
    color: '#38bdf8',
    icon: 'Crosshair'
  },
  shotgun: {
    id: 'shotgun',
    name: 'Tactical Combat Shotgun',
    type: '12-Gauge Buckshot',
    desc: 'Devastating close-quarters kinetic impact. Fires 6 heavy pellets per shell.',
    fireRate: 480,
    damage: 18, // per pellet * 6 = 108 max dmg
    magSize: 8,
    reserveAmmo: 32,
    pellets: 6,
    spread: 0.22,
    speed: 14,
    sound: 'shotgun',
    color: '#f59e0b',
    icon: 'Zap'
  },
  railgun: {
    id: 'railgun',
    name: 'Anti-Material Rail-Rifle',
    type: 'Hyper-Velocity Slug',
    desc: 'Penetrates straight through multiple enemies and metal cover with a devastating shockwave beam.',
    fireRate: 850,
    damage: 140,
    magSize: 4,
    reserveAmmo: 16,
    pellets: 1,
    spread: 0.005,
    speed: 26,
    sound: 'railgun',
    color: '#a855f7',
    icon: 'Radio'
  }
};

export const MISSIONS = [
  {
    id: 1,
    title: 'Operation: Black Site',
    subtitle: 'Perimeter Infiltration & Laser Bypass',
    difficulty: 'Normal',
    sector: 'Outer Quarantine Zone',
    briefing: 'Infiltrate the covert Black Site subterranean laboratory. Security has locked down the transit corridors with high-voltage harmonic lasers. Slip past the armed mercenary patrols, access the security terminal, and execute a JavaScript filter script to collapse the laser grid harmonics.',
    xpReward: 250,
    unlockedWeapon: 'carbine',
    playerStart: { x: 100, y: 380 },
    vaultPos: { x: 880, y: 280, label: 'VAULT KEYCARD CORE' },
    walls: [
      { x: 20, y: 20, w: 960, h: 20 },
      { x: 20, y: 560, w: 960, h: 20 },
      { x: 20, y: 20, w: 20, h: 560 },
      { x: 960, y: 20, w: 20, h: 560 },
      
      { x: 280, y: 20, w: 20, h: 200 },
      { x: 280, y: 360, w: 20, h: 220 },
      
      { x: 600, y: 20, w: 20, h: 180 },
      { x: 600, y: 320, w: 20, h: 260 },
      
      { x: 140, y: 160, w: 60, h: 60, type: 'crate' },
      { x: 420, y: 120, w: 100, h: 40, type: 'server' },
      { x: 420, y: 420, w: 100, h: 40, type: 'server' },
      { x: 740, y: 160, w: 50, h: 50, type: 'crate' },
      { x: 740, y: 400, w: 50, h: 50, type: 'crate' }
    ],
    lasers: [
      { id: 'l1', y: 230, x1: 300, x2: 600, frequency: 1024, active: true },
      { id: 'l2', y: 270, x1: 300, x2: 600, frequency: 2048, active: true },
      { id: 'l3', y: 310, x1: 300, x2: 600, frequency: 4096, active: true }
    ],
    turrets: [],
    enemies: [
      { id: 1, type: 'guard', x: 440, y: 240, hp: 60, maxHp: 60, speed: 1.2, waypoints: [{x: 440, y: 180}, {x: 440, y: 340}], wpIdx: 0 },
      { id: 2, type: 'guard', x: 500, y: 480, hp: 60, maxHp: 60, speed: 1.2, waypoints: [{x: 360, y: 480}, {x: 540, y: 480}], wpIdx: 0 },
      { id: 3, type: 'guard', x: 800, y: 160, hp: 65, maxHp: 65, speed: 1.3, waypoints: [{x: 800, y: 160}, {x: 800, y: 300}], wpIdx: 0 },
      { id: 4, type: 'guard', x: 800, y: 420, hp: 65, maxHp: 65, speed: 1.3, waypoints: [{x: 700, y: 420}, {x: 880, y: 420}], wpIdx: 0 }
    ],
    terminals: [
      {
        id: 'term_laser',
        x: 250,
        y: 280,
        radius: 24,
        label: 'LASER HARMONIZER SUBSTATION',
        scriptFile: 'laser_filter.js',
        taskTitle: 'Filter Even Harmonic Frequencies',
        instructions: 'The laser defense network pulses along multiple harmonic frequencies. Return true if laser.frequency is an even integer (frequency % 2 === 0) to short-circuit the grid!',
        starterCode: `// Mission 1: Bypass Laser Security Grid
// Return true if frequency is an even integer to short-circuit the emitter!
function bypassLaser(laser) {
  // Your code here:
  return laser.frequency % 2 === 0;
}`,
        validator: (code) => {
          const fn = new Function('laser', `${code}\nreturn bypassLaser(laser);`);
          return fn({ frequency: 1024 }) === true && fn({ frequency: 1025 }) === false;
        },
        action: 'disable_lasers'
      }
    ]
  },

  {
    id: 2,
    title: 'Sector 7: Automated Armory',
    subtitle: 'Heavy Turret Reprogramming & Kinetic Breach',
    difficulty: 'Hard',
    sector: 'Munitions Depot & Automated Testing',
    briefing: 'Sector 7 manufactures automated defense turrets and heavy armor. The courtyard is guarded by heavily armed enforcers and two automated Argus-9 rotary turrets. Infiltrate the courtyard, access the Turret Sub-Routine terminal, and reflash the AI targeting matrix so the turrets eliminate the mercenaries for you!',
    xpReward: 350,
    unlockedWeapon: 'shotgun',
    playerStart: { x: 80, y: 300 },
    vaultPos: { x: 890, y: 300, label: 'HEAVY ORDNANCE CACHE' },
    walls: [
      { x: 20, y: 20, w: 960, h: 20 },
      { x: 20, y: 560, w: 960, h: 20 },
      { x: 20, y: 20, w: 20, h: 560 },
      { x: 960, y: 20, w: 20, h: 560 },
      
      { x: 240, y: 80, w: 30, h: 160 },
      { x: 240, y: 360, w: 30, h: 160 },
      
      { x: 500, y: 160, w: 40, h: 280, type: 'server' },
      
      { x: 720, y: 80, w: 30, h: 150 },
      { x: 720, y: 370, w: 30, h: 150 },
      
      { x: 140, y: 140, w: 50, h: 50, type: 'crate' },
      { x: 140, y: 410, w: 50, h: 50, type: 'crate' },
      { x: 620, y: 140, w: 60, h: 60, type: 'crate' },
      { x: 620, y: 400, w: 60, h: 60, type: 'crate' }
    ],
    lasers: [],
    turrets: [
      { id: 't1', x: 380, y: 160, angle: 0, targetFaction: 'player', fireRate: 1.0, laserColor: '#ef4444', range: 280, hacked: false },
      { id: 't2', x: 380, y: 440, angle: 0, targetFaction: 'player', fireRate: 1.0, laserColor: '#ef4444', range: 280, hacked: false }
    ],
    enemies: [
      { id: 1, type: 'enforcer', x: 460, y: 200, hp: 90, maxHp: 90, speed: 1.0, waypoints: [{x: 460, y: 140}, {x: 460, y: 260}], wpIdx: 0 },
      { id: 2, type: 'enforcer', x: 460, y: 400, hp: 90, maxHp: 90, speed: 1.0, waypoints: [{x: 460, y: 340}, {x: 460, y: 460}], wpIdx: 0 },
      { id: 3, type: 'guard', x: 680, y: 300, hp: 70, maxHp: 70, speed: 1.4, waypoints: [{x: 680, y: 220}, {x: 680, y: 380}], wpIdx: 0 },
      { id: 4, type: 'guard', x: 820, y: 180, hp: 70, maxHp: 70, speed: 1.3, waypoints: [{x: 820, y: 180}, {x: 820, y: 320}], wpIdx: 0 },
      { id: 5, type: 'guard', x: 820, y: 420, hp: 70, maxHp: 70, speed: 1.3, waypoints: [{x: 750, y: 420}, {x: 890, y: 420}], wpIdx: 0 }
    ],
    terminals: [
      {
        id: 'term_turrets',
        x: 240,
        y: 300,
        radius: 26,
        label: 'ARGUS FIRE CONTROL AI NODE',
        scriptFile: 'turret_matrix.js',
        taskTitle: 'Reprogram Turret Target Faction & Overclock',
        instructions: 'Modify the turret configuration object: set targetFaction to "hostile", change laserColor to "#06b6d4" (friendly cyan), and overclock fireRate to at least 2.5!',
        starterCode: `// Mission 2: Reprogram Argus-9 Rotary Defense Turrets
function reprogramTurrets(turret) {
  // Turn turrets against hostile mercenaries:
  turret.targetFaction = 'hostile';
  turret.laserColor = '#06b6d4';
  turret.fireRate = 2.5; // Overclock firing cycle
  return true;
}`,
        validator: (code) => {
          const fn = new Function('turret', `${code}\nreturn reprogramTurrets(turret);`);
          const test = { targetFaction: 'player', laserColor: '#ef4444', fireRate: 1.0 };
          fn(test);
          return test.targetFaction === 'hostile' && test.fireRate >= 2.0;
        },
        action: 'hack_all_turrets'
      }
    ]
  },

  {
    id: 3,
    title: 'Cyber-Grid: Drone Vanguard',
    subtitle: 'Autonomous AI Companion Scripting',
    difficulty: 'Expert',
    sector: 'Central Quantum Mainframe',
    briefing: 'Deep inside the Quantum Mainframe, communications are jammed. You must deploy the Aegis-1 Tactical Drone and script its autonomous target selection algorithm. The enemy has deployed fast cyber-scouts and snipers. Program your drone to prioritize the closest threats and provide shield recharging when idle.',
    xpReward: 450,
    unlockedWeapon: 'railgun',
    playerStart: { x: 100, y: 300 },
    vaultPos: { x: 890, y: 300, label: 'QUANTUM DATA CORE' },
    hasDrone: true,
    walls: [
      { x: 20, y: 20, w: 960, h: 20 },
      { x: 20, y: 560, w: 960, h: 20 },
      { x: 20, y: 20, w: 20, h: 560 },
      { x: 960, y: 20, w: 20, h: 560 },
      
      { x: 300, y: 20, w: 20, h: 180 },
      { x: 300, y: 400, w: 20, h: 180 },
      
      { x: 500, y: 140, w: 40, h: 140, type: 'server' },
      { x: 500, y: 320, w: 40, h: 140, type: 'server' },
      
      { x: 700, y: 20, w: 20, h: 180 },
      { x: 700, y: 400, w: 20, h: 180 },
      
      { x: 400, y: 260, w: 40, h: 80, type: 'crate' },
      { x: 600, y: 260, w: 40, h: 80, type: 'crate' }
    ],
    lasers: [],
    turrets: [],
    enemies: [
      { id: 1, type: 'guard', x: 400, y: 140, hp: 70, maxHp: 70, speed: 1.6, waypoints: [{x: 350, y: 140}, {x: 480, y: 140}], wpIdx: 0 },
      { id: 2, type: 'guard', x: 400, y: 460, hp: 70, maxHp: 70, speed: 1.6, waypoints: [{x: 350, y: 460}, {x: 480, y: 460}], wpIdx: 0 },
      { id: 3, type: 'enforcer', x: 600, y: 160, hp: 100, maxHp: 100, speed: 1.1, waypoints: [{x: 600, y: 120}, {x: 600, y: 240}], wpIdx: 0 },
      { id: 4, type: 'enforcer', x: 600, y: 440, hp: 100, maxHp: 100, speed: 1.1, waypoints: [{x: 600, y: 360}, {x: 600, y: 480}], wpIdx: 0 },
      { id: 5, type: 'guard', x: 820, y: 300, hp: 80, maxHp: 80, speed: 1.5, waypoints: [{x: 820, y: 200}, {x: 820, y: 400}], wpIdx: 0 }
    ],
    terminals: [
      {
        id: 'term_drone_ai',
        x: 180,
        y: 300,
        radius: 26,
        label: 'AEGIS DRONE NEURAL LINK',
        scriptFile: 'drone_tactics.js',
        taskTitle: 'Program Drone Priority Sort & Combat Mode',
        instructions: 'Write the drone targeting algorithm using Array.prototype.sort or filter to locate the closest hostile within 350px. Set drone.target and drone.mode to "ATTACK", or "DEFEND" when no hostiles remain.',
        starterCode: `// Mission 3: Script Autonomous Companion Drone Tactics
function updateDroneAI(drone, enemies, player) {
  // 1. Filter living hostiles
  const hostiles = enemies.filter(e => e.hp > 0 && e.dist < 350);

  if (hostiles.length > 0) {
    // 2. Sort by distance (closest first):
    hostiles.sort((a, b) => a.dist - b.dist);
    drone.target = hostiles[0];
    drone.mode = 'ATTACK';
  } else {
    // 3. Fallback to defensive orbit
    drone.mode = 'DEFEND';
    drone.orbit(player, 60);
  }
}`,
        validator: (code) => {
          const fn = new Function('drone', 'enemies', 'player', `${code}\nreturn updateDroneAI(drone, enemies, player);`);
          const testDrone = { target: null, mode: 'DEFEND', orbit: () => {} };
          const mockEnemies = [
            { id: 1, hp: 50, dist: 200 },
            { id: 2, hp: 50, dist: 100 },
            { id: 3, hp: 0, dist: 50 }
          ];
          fn(testDrone, mockEnemies, { x: 0, y: 0 });
          return testDrone.mode === 'ATTACK' && testDrone.target?.id === 2;
        },
        action: 'activate_drone_script'
      }
    ]
  },

  {
    id: 4,
    title: 'Quantum Vault: The Cipher Matrix',
    subtitle: 'Dynamic Laser Maze & String Decryption',
    difficulty: 'Nightmare',
    sector: 'Sub-Zero Cryo Storage Vault',
    briefing: 'The deepest level of the facility houses the Quantum Encryption Vault. Dynamic security lasers sweep the floor, and the blast door is locked with a rotating cryptographic token. You must reverse the encrypted security string, strip the corrupted salt prefix, and calculate the numeric hash to unlock the blast doors!',
    xpReward: 550,
    unlockedWeapon: 'railgun',
    playerStart: { x: 80, y: 300 },
    vaultPos: { x: 890, y: 300, label: 'MASTER QUANTUM CORE' },
    hasDrone: true,
    walls: [
      { x: 20, y: 20, w: 960, h: 20 },
      { x: 20, y: 560, w: 960, h: 20 },
      { x: 20, y: 20, w: 20, h: 560 },
      { x: 960, y: 20, w: 20, h: 560 },
      
      { x: 240, y: 20, w: 20, h: 220 },
      { x: 240, y: 340, w: 20, h: 240 },
      
      { x: 500, y: 120, w: 30, h: 180, type: 'server' },
      { x: 500, y: 300, w: 30, h: 180, type: 'server' },
      
      { x: 740, y: 20, w: 20, h: 200 },
      { x: 740, y: 380, w: 20, h: 200 },
      
      { x: 360, y: 200, w: 50, h: 50, type: 'crate' },
      { x: 360, y: 350, w: 50, h: 50, type: 'crate' },
      { x: 620, y: 160, w: 60, h: 60, type: 'crate' },
      { x: 620, y: 380, w: 60, h: 60, type: 'crate' }
    ],
    lasers: [
      { id: 'l1', y: 220, x1: 260, x2: 480, frequency: 1024, active: true },
      { id: 'l2', y: 260, x1: 260, x2: 480, frequency: 2048, active: true },
      { id: 'l3', y: 300, x1: 260, x2: 480, frequency: 3072, active: true },
      { id: 'l4', y: 340, x1: 260, x2: 480, frequency: 4096, active: true }
    ],
    turrets: [
      { id: 't1', x: 650, y: 280, angle: Math.PI, targetFaction: 'player', fireRate: 1.2, laserColor: '#ef4444', range: 290, hacked: false }
    ],
    enemies: [
      { id: 1, type: 'enforcer', x: 400, y: 280, hp: 110, maxHp: 110, speed: 1.1, waypoints: [{x: 400, y: 220}, {x: 400, y: 340}], wpIdx: 0 },
      { id: 2, type: 'guard', x: 580, y: 160, hp: 80, maxHp: 80, speed: 1.6, waypoints: [{x: 580, y: 140}, {x: 580, y: 260}], wpIdx: 0 },
      { id: 3, type: 'guard', x: 580, y: 440, hp: 80, maxHp: 80, speed: 1.6, waypoints: [{x: 580, y: 340}, {x: 580, y: 460}], wpIdx: 0 },
      { id: 4, type: 'enforcer', x: 820, y: 240, hp: 120, maxHp: 120, speed: 1.2, waypoints: [{x: 820, y: 180}, {x: 820, y: 320}], wpIdx: 0 },
      { id: 5, type: 'enforcer', x: 820, y: 360, hp: 120, maxHp: 120, speed: 1.2, waypoints: [{x: 820, y: 280}, {x: 820, y: 420}], wpIdx: 0 }
    ],
    terminals: [
      {
        id: 'term_cipher',
        x: 210,
        y: 280,
        radius: 26,
        label: 'QUANTUM CIPHER DECRYPTION TERMINAL',
        scriptFile: 'cipher_solver.js',
        taskTitle: 'Decrypt Rotating Hex Security Token',
        instructions: 'The encrypted token is in the format "CORRUPT_HEXCODE". Strip the prefix "CORRUPT_", reverse the remaining string, and return it in uppercase to bypass the vault lock!',
        starterCode: `// Mission 4: Decrypt Encrypted Vault Token
function decryptToken(rawToken) {
  // 1. Remove "CORRUPT_" prefix:
  const cleaned = rawToken.replace("CORRUPT_", "");
  
  // 2. Reverse the string and return uppercase:
  return cleaned.split("").reverse().join("").toUpperCase();
}`,
        validator: (code) => {
          const fn = new Function('rawToken', `${code}\nreturn decryptToken(rawToken);`);
          return fn("CORRUPT_7f8a") === "A8F7" && fn("CORRUPT_pass123") === "321SSAP";
        },
        action: 'disable_lasers_and_hack_turret'
      }
    ]
  },

  {
    id: 5,
    title: 'Final Showdown: "Titan-X" War Mech',
    subtitle: 'Rogue War-Machine Boss Encounter',
    difficulty: 'Apex Threat',
    sector: 'Central Geothermal Reactor Core',
    briefing: 'The facility is guarded by the ultimate autonomous weapon: "Titan-X". This colossal walker mech possesses 800 HP, dual vulcan rotary cannons, homing missile salvos, and an invulnerable Energy Shield Matrix. Conventional weapons cannot penetrate its shield! You must sprint between 3 reactor terminals while dodging bullet storms to write the shield overload algorithm and trigger reactor meltdown!',
    xpReward: 1000,
    unlockedWeapon: 'railgun',
    playerStart: { x: 100, y: 300 },
    vaultPos: { x: 500, y: 300, label: 'TITAN-X REACTOR CHAMBER' },
    hasDrone: true,
    isBossMission: true,
    bossDef: {
      name: 'TITAN-X WAR-MECH',
      hp: 800,
      maxHp: 800,
      x: 500,
      y: 290,
      radius: 42,
      shieldActive: true,
      shieldHp: 300,
      maxShieldHp: 300,
      phase: 1, // 1 = Gatling, 2 = Missiles, 3 = Reactor Meltdown
      lastShotTime: 0,
      lastMissileTime: 0,
      angle: 0
    },
    walls: [
      { x: 20, y: 20, w: 960, h: 20 },
      { x: 20, y: 560, w: 960, h: 20 },
      { x: 20, y: 20, w: 20, h: 560 },
      { x: 960, y: 20, w: 20, h: 560 },
      
      // Reinforced concrete pillars providing tactical cover
      { x: 260, y: 140, w: 70, h: 70, type: 'crate' },
      { x: 260, y: 390, w: 70, h: 70, type: 'crate' },
      { x: 670, y: 140, w: 70, h: 70, type: 'crate' },
      { x: 670, y: 390, w: 70, h: 70, type: 'crate' }
    ],
    lasers: [],
    turrets: [],
    enemies: [],
    terminals: [
      {
        id: 'term_boss_shield',
        x: 180,
        y: 200,
        radius: 28,
        label: 'SHIELD OVERLOAD CAPACITOR',
        scriptFile: 'shield_disruptor.js',
        taskTitle: 'Collapse Titan-X Shield Harmonic Resonance',
        instructions: 'The boss shield frequency matrix oscillates. Write a function that accepts an array of capacitor frequencies and returns the sum of all frequencies greater than 100 to trigger a circuit overload!',
        starterCode: `// Mission 5 (Step 1): Overload Titan-X Shield Matrix
// Return the sum of all capacitor frequencies > 100:
function overloadShield(frequencies) {
  return frequencies
    .filter(f => f > 100)
    .reduce((sum, f) => sum + f, 0);
}`,
        validator: (code) => {
          const fn = new Function('frequencies', `${code}\nreturn overloadShield(frequencies);`);
          return fn([50, 150, 20, 200]) === 350 && fn([10, 20, 30]) === 0;
        },
        action: 'collapse_boss_shield'
      },
      {
        id: 'term_missile_jam',
        x: 180,
        y: 400,
        radius: 28,
        label: 'MISSILE GUIDANCE SCRAMBLER',
        scriptFile: 'missile_jam.js',
        taskTitle: 'Invert Boss Homing Missile Trajectories',
        instructions: 'Scramble the incoming missile targeting table: iterate over the missiles array and set each missile.homing to false and increase missile.speed by 1.5x so they overshoot!',
        starterCode: `// Mission 5 (Step 2): Jam Boss Missile Guidance
function jamMissiles(missiles) {
  missiles.forEach(m => {
    m.homing = false;
    m.speed = m.speed * 1.5;
  });
  return true;
}`,
        validator: (code) => {
          const fn = new Function('missiles', `${code}\nreturn jamMissiles(missiles);`);
          const testList = [{ homing: true, speed: 4 }, { homing: true, speed: 6 }];
          fn(testList);
          return testList[0].homing === false && testList[0].speed === 6;
        },
        action: 'jam_boss_missiles'
      },
      {
        id: 'term_reactor_overclock',
        x: 820,
        y: 300,
        radius: 28,
        label: 'GEOTHERMAL REACTOR MELTDOWN CORE',
        scriptFile: 'core_meltdown.js',
        taskTitle: 'Initiate Reactor Overheat Pulse',
        instructions: 'To deliver the final coup de grace, calculate the critical power surge: return Math.pow(corePower, 2) * efficiency to trigger the catastrophic reactor explosion!',
        starterCode: `// Mission 5 (Step 3): Trigger Geothermal Core Pulse
function calculateCriticalSurge(corePower, efficiency) {
  // Return (corePower squared) * efficiency:
  return Math.pow(corePower, 2) * efficiency;
}`,
        validator: (code) => {
          const fn = new Function('corePower', 'efficiency', `${code}\nreturn calculateCriticalSurge(corePower, efficiency);`);
          return fn(10, 2) === 200 && fn(5, 4) === 100;
        },
        action: 'boss_critical_damage'
      }
    ]
  }
];

