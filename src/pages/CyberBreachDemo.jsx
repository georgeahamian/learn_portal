import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, Crosshair, Terminal as TerminalIcon, Zap, Volume2, VolumeX, 
  RotateCcw, CheckCircle2, ChevronRight, Play, Cpu, AlertTriangle, 
  Code2, Sparkles, ArrowLeft, Target, Eye, Radio, ThumbsUp, MessageSquare
} from 'lucide-react';
import { cyberAudio } from '../utils/cyberAudio';

export default function CyberBreachDemo() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  // UI States
  const [isMuted, setIsMuted] = useState(false);
  const [activeTerminal, setActiveTerminal] = useState(null); // null or terminal object
  const [cyberDeckOpen, setCyberDeckOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('lasers'); // 'lasers', 'turret', 'drone'
  const [consoleLogs, setConsoleLogs] = useState([]);
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [approvalSubmitted, setApprovalSubmitted] = useState(false);
  const [feedbackVote, setFeedbackVote] = useState('love_it');
  const [feedbackNote, setFeedbackNote] = useState('');
  const [missionComplete, setMissionComplete] = useState(false);
  const [playerDead, setPlayerDead] = useState(false);

  // HUD stats for React state
  const [hudStats, setHudStats] = useState({
    hp: 100,
    shield: 100,
    stamina: 100,
    ammo: 30,
    reserveAmmo: 90,
    isReloading: false,
    lasersBypassed: false,
    turretHacked: false,
    droneScripted: false,
    vaultHacked: false,
    enemiesRemaining: 4
  });

  // Code editor scripts
  const [codes, setCodes] = useState({
    lasers: `// TASK 1: Override Security Laser Grid
// Return true if frequency is EVEN to destabilize laser emitter harmonics.
function bypassLaser(laser) {
  // Check if laser frequency is an even integer:
  return laser.frequency % 2 === 0;
}`,
    turret: `// TASK 2: Reprogram Automated Defense Turret (Argus-9)
// Modify turret settings: change targetFaction to 'hostile' and overclock fireRate.
function reprogramTurret(turret) {
  turret.targetFaction = 'hostile'; // Target enemy guards!
  turret.fireRate = 2.5;            // 2.5x faster bursts
  turret.laserColor = '#06b6d4';     // Switch scanner to Friendly Cyan
  return true;
}`,
    drone: `// TASK 3: Companion Combat Drone (Aegis-1) Tactical AI
// Dictate drone behavior when enemies are within combat range.
function droneAI(drone, enemies, player) {
  const hostiles = enemies.filter(e => e.hp > 0);
  if (hostiles.length > 0) {
    // Attack closest hostile enemy
    const nearest = hostiles.sort((a, b) => a.dist - b.dist)[0];
    drone.target = nearest;
    drone.mode = 'ATTACK';
  } else {
    // Guard and recharge player shield
    drone.mode = 'DEFEND';
    drone.orbit(player, 55);
  }
}`
  });

  // Mutable Game Engine State
  const gameRef = useRef({
    keys: {},
    mouse: { x: 400, y: 300, isDown: false },
    bulletTime: 1.0, // 1.0 = normal, 0.15 = tactical slow-mo when cyberdeck open
    player: {
      x: 120,
      y: 420,
      vx: 0,
      vy: 0,
      radius: 16,
      angle: 0,
      hp: 100,
      maxHp: 100,
      shield: 100,
      maxShield: 100,
      stamina: 100,
      maxStamina: 100,
      isSprinting: false,
      isRolling: false,
      rollTimer: 0,
      ammo: 30,
      maxAmmo: 30,
      reserveAmmo: 90,
      isReloading: false,
      reloadProgress: 0,
      lastShotTime: 0,
      speed: 3.2
    },
    drone: {
      x: 120,
      y: 380,
      vx: 0,
      vy: 0,
      angle: 0,
      mode: 'DEFEND', // 'DEFEND' or 'ATTACK'
      target: null,
      lastShotTime: 0,
      scriptActive: false
    },
    // Map Obstacles (Walls & Crates)
    walls: [
      // Outer perimeter
      { x: 20, y: 20, w: 960, h: 20 },
      { x: 20, y: 560, w: 960, h: 20 },
      { x: 20, y: 20, w: 20, h: 560 },
      { x: 960, y: 20, w: 20, h: 560 },
      
      // Dividing walls
      { x: 260, y: 20, w: 20, h: 220 },
      { x: 260, y: 340, w: 20, h: 240 },
      
      { x: 580, y: 20, w: 20, h: 180 },
      { x: 580, y: 300, w: 20, h: 280 },
      
      // Internal cover crates & server racks
      { x: 120, y: 160, w: 60, h: 60, type: 'crate' },
      { x: 380, y: 120, w: 100, h: 40, type: 'server' },
      { x: 380, y: 380, w: 100, h: 40, type: 'server' },
      { x: 740, y: 180, w: 50, h: 50, type: 'crate' },
      { x: 740, y: 360, w: 50, h: 50, type: 'crate' }
    ],
    // Laser security grid blocking server corridor
    lasers: [
      { y: 240, x1: 280, x2: 580, frequency: 1024, active: true },
      { y: 270, x1: 280, x2: 580, frequency: 2048, active: true },
      { y: 300, x1: 280, x2: 580, frequency: 4096, active: true }
    ],
    // Automated defense turret
    turret: {
      x: 640,
      y: 240,
      angle: 0,
      targetFaction: 'player', // 'player' (hostile) or 'hostile' (hacked friendly)
      fireRate: 1.0,
      laserColor: '#ef4444',
      range: 260,
      lastShotTime: 0,
      hacked: false
    },
    // Interactive Terminals
    terminals: [
      { id: 'lasers', x: 230, y: 280, radius: 24, label: 'LASER CONTROLLER', completed: false },
      { id: 'turret', x: 640, y: 190, radius: 24, label: 'ARGUS TURRET NODE', completed: false },
      { id: 'drone', x: 120, y: 480, radius: 24, label: 'AEGIS DRONE LINK', completed: false },
      { id: 'vault', x: 880, y: 280, radius: 28, label: 'DATA VAULT CORE', completed: false }
    ],
    // Enemy patrolling guards
    enemies: [
      { id: 1, x: 420, y: 240, vx: 0, vy: 0, hp: 60, maxHp: 60, angle: 0, state: 'PATROL', waypoints: [{x: 420, y: 180}, {x: 420, y: 340}], wpIdx: 0, lastShotTime: 0 },
      { id: 2, x: 480, y: 460, vx: 0, vy: 0, hp: 60, maxHp: 60, angle: Math.PI, state: 'PATROL', waypoints: [{x: 340, y: 460}, {x: 520, y: 460}], wpIdx: 0, lastShotTime: 0 },
      { id: 3, x: 820, y: 140, vx: 0, vy: 0, hp: 70, maxHp: 70, angle: 0, state: 'PATROL', waypoints: [{x: 820, y: 140}, {x: 820, y: 260}], wpIdx: 0, lastShotTime: 0 },
      { id: 4, x: 820, y: 440, vx: 0, vy: 0, hp: 70, maxHp: 70, angle: Math.PI, state: 'PATROL', waypoints: [{x: 720, y: 440}, {x: 900, y: 440}], wpIdx: 0, lastShotTime: 0 }
    ],
    // Projectiles & FX
    bullets: [],
    casings: [],
    particles: [],
    shakeAmount: 0
  });

  // Reset Game Simulation
  const resetSimulation = useCallback(() => {
    const s = gameRef.current;
    s.player.x = 120;
    s.player.y = 420;
    s.player.vx = 0;
    s.player.vy = 0;
    s.player.hp = 100;
    s.player.shield = 100;
    s.player.stamina = 100;
    s.player.ammo = 30;
    s.player.reserveAmmo = 90;
    s.player.isReloading = false;
    s.player.isRolling = false;
    
    s.drone.x = 120;
    s.drone.y = 380;
    s.drone.mode = 'DEFEND';
    s.drone.scriptActive = false;

    s.lasers.forEach(l => l.active = true);
    s.turret.targetFaction = 'player';
    s.turret.fireRate = 1.0;
    s.turret.laserColor = '#ef4444';
    s.turret.hacked = false;

    s.terminals.forEach(t => t.completed = false);

    s.enemies = [
      { id: 1, x: 420, y: 240, vx: 0, vy: 0, hp: 60, maxHp: 60, angle: 0, state: 'PATROL', waypoints: [{x: 420, y: 180}, {x: 420, y: 340}], wpIdx: 0, lastShotTime: 0 },
      { id: 2, x: 480, y: 460, vx: 0, vy: 0, hp: 60, maxHp: 60, angle: Math.PI, state: 'PATROL', waypoints: [{x: 340, y: 460}, {x: 520, y: 460}], wpIdx: 0, lastShotTime: 0 },
      { id: 3, x: 820, y: 140, vx: 0, vy: 0, hp: 70, maxHp: 70, angle: 0, state: 'PATROL', waypoints: [{x: 820, y: 140}, {x: 820, y: 260}], wpIdx: 0, lastShotTime: 0 },
      { id: 4, x: 820, y: 440, vx: 0, vy: 0, hp: 70, maxHp: 70, angle: Math.PI, state: 'PATROL', waypoints: [{x: 720, y: 440}, {x: 900, y: 440}], wpIdx: 0, lastShotTime: 0 }
    ];

    s.bullets = [];
    s.casings = [];
    s.particles = [];
    s.bulletTime = 1.0;

    setPlayerDead(false);
    setMissionComplete(false);
    setCyberDeckOpen(false);
    setConsoleLogs(['[SYSTEM READY] Simulation rebooted. Operative deployed in staging area.']);
  }, []);

  // Safe Code Execution Engine
  const executeCode = useCallback((tabId) => {
    cyberAudio.playKeyClick();
    const s = gameRef.current;
    const code = codes[tabId];

    try {
      if (tabId === 'lasers') {
        // Evaluate laser bypass
        const func = new Function('laser', `${code}\nreturn bypassLaser(laser);`);
        const testEven = func({ frequency: 2048 });
        const testOdd = func({ frequency: 2049 });

        if (testEven === true && testOdd === false) {
          s.lasers.forEach(l => l.active = false);
          const term = s.terminals.find(t => t.id === 'lasers');
          if (term) term.completed = true;

          // Spawn celebration electrical spark particles
          for (let i = 0; i < 30; i++) {
            s.particles.push({
              x: 430 + (Math.random() - 0.5) * 200,
              y: 270 + (Math.random() - 0.5) * 50,
              vx: (Math.random() - 0.5) * 4,
              vy: (Math.random() - 0.5) * 4,
              life: 40,
              maxLife: 40,
              color: '#38bdf8',
              size: 3
            });
          }

          cyberAudio.playHackSuccess();
          cyberAudio.playEMP();
          setConsoleLogs(prev => [
            `> EXECUTE bypassLaser() ... OK!`,
            `[SYSTEM OVERRIDE SUCCESS] Laser grid deactivated! Harmonic frequency collapsed.`,
            ...prev
          ]);
        } else {
          setConsoleLogs(prev => [
            `> EXECUTE bypassLaser() ... FAILED!`,
            `[SYNTAX WARNING] Must return TRUE for even frequencies, and FALSE for odd.`,
            ...prev
          ]);
        }
      } else if (tabId === 'turret') {
        const func = new Function('turret', `${code}\nreturn reprogramTurret(turret);`);
        const dummyTurret = { targetFaction: 'player', fireRate: 1.0, laserColor: '#ef4444' };
        func(dummyTurret);

        if (dummyTurret.targetFaction === 'hostile') {
          s.turret.targetFaction = 'hostile';
          s.turret.fireRate = dummyTurret.fireRate || 2.0;
          s.turret.laserColor = dummyTurret.laserColor || '#06b6d4';
          s.turret.hacked = true;

          const term = s.terminals.find(t => t.id === 'turret');
          if (term) term.completed = true;

          cyberAudio.playHackSuccess();
          setConsoleLogs(prev => [
            `> EXECUTE reprogramTurret() ... OK!`,
            `[TURRET AI REFLASHED] Target faction changed to HOSTILE. Overclock active!`,
            ...prev
          ]);
        }
      } else if (tabId === 'drone') {
        const func = new Function('drone', 'enemies', 'player', `${code}\nreturn droneAI(drone, enemies, player);`);
        s.drone.customFunc = func;
        s.drone.scriptActive = true;
        const term = s.terminals.find(t => t.id === 'drone');
        if (term) term.completed = true;

        cyberAudio.playHackSuccess();
        setConsoleLogs(prev => [
          `> EXECUTE droneAI() ... OK!`,
          `[AEGIS-1 ONLINE] Custom autonomous tactical routine injected into combat drone.`,
          ...prev
        ]);
      }
    } catch (err) {
      setConsoleLogs(prev => [
        `[COMPILATION ERROR] ${err.message}`,
        ...prev
      ]);
    }
  }, [codes]);

  // Toggle Cyberdeck Modal & Bullet Time Slow-Mo
  const toggleCyberDeck = useCallback((tab = 'lasers') => {
    setActiveTab(tab);
    setCyberDeckOpen(prev => {
      const next = !prev;
      gameRef.current.bulletTime = next ? 0.15 : 1.0;
      cyberAudio.playBulletTime(next);
      return next;
    });
  }, []);

  // Controls Event Listeners
  useEffect(() => {
    const s = gameRef.current;

    const handleKeyDown = (e) => {
      s.keys[e.key.toLowerCase()] = true;
      s.keys[e.code] = true;

      // Quick hotkeys
      if (e.key === 'Tab' || e.key.toLowerCase() === 'c') {
        // Only toggle if not focused in textarea
        if (document.activeElement?.tagName !== 'TEXTAREA') {
          e.preventDefault();
          toggleCyberDeck(activeTab);
        }
      }

      // Reload
      if (e.key.toLowerCase() === 'r' && !s.player.isReloading && s.player.ammo < s.player.maxAmmo && s.player.reserveAmmo > 0) {
        s.player.isReloading = true;
        s.player.reloadProgress = 0;
        cyberAudio.playReload();
      }

      // Roll / Dash
      if (e.code === 'Space' && !s.player.isRolling && s.player.stamina >= 25) {
        if (document.activeElement?.tagName !== 'TEXTAREA') {
          e.preventDefault();
          s.player.isRolling = true;
          s.player.rollTimer = 18; // ~0.3s
          s.player.stamina -= 25;
          cyberAudio.playDash();
        }
      }

      // Interact with nearby terminal
      if (e.key.toLowerCase() === 'e') {
        if (activeTerminal) {
          toggleCyberDeck(activeTerminal.id);
        }
      }
    };

    const handleKeyUp = (e) => {
      s.keys[e.key.toLowerCase()] = false;
      s.keys[e.code] = false;
    };

    const handleMouseMove = (e) => {
      if (!canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const scaleX = 1000 / rect.width;
      const scaleY = 600 / rect.height;
      s.mouse.x = (e.clientX - rect.left) * scaleX;
      s.mouse.y = (e.clientY - rect.top) * scaleY;
    };

    const handleMouseDown = (e) => {
      if (e.button === 0) {
        s.mouse.isDown = true;
        // Resume audio on first click
        cyberAudio.init();
      }
    };

    const handleMouseUp = (e) => {
      if (e.button === 0) {
        s.mouse.isDown = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [activeTerminal, activeTab, toggleCyberDeck]);

  // Main 60FPS Game Loop
  useEffect(() => {
    let animationId;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const s = gameRef.current;

    // Helper: Collision box vs circle
    function checkWallCollision(px, py, radius) {
      for (const w of s.walls) {
        const closestX = Math.max(w.x, Math.min(px, w.x + w.w));
        const closestY = Math.max(w.y, Math.min(py, w.y + w.h));
        const dx = px - closestX;
        const dy = py - closestY;
        if (dx * dx + dy * dy < radius * radius) {
          return true;
        }
      }
      return false;
    }

    // Helper: Line of sight check
    function hasLineOfSight(x1, y1, x2, y2) {
      for (const w of s.walls) {
        // Simple bounding box line intersection
        const minX = Math.min(x1, x2);
        const maxX = Math.max(x1, x2);
        const minY = Math.min(y1, y2);
        const maxY = Math.max(y1, y2);

        if (maxX >= w.x && minX <= w.x + w.w && maxY >= w.y && minY <= w.y + w.h) {
          // Approximate segment intersection
          return false;
        }
      }
      return true;
    }

    let lastTime = performance.now();

    const loop = (currentTime) => {
      const dtMs = Math.min(currentTime - lastTime, 50);
      lastTime = currentTime;
      const dt = (dtMs / 16.666) * s.bulletTime; // scale by bullet-time

      // ──────────────────────────────────────────────
      // 1. UPDATE PLAYER
      // ──────────────────────────────────────────────
      if (s.player.hp > 0) {
        // Aim angle
        const dx = s.mouse.x - s.player.x;
        const dy = s.mouse.y - s.player.y;
        s.player.angle = Math.atan2(dy, dx);

        // Movement input
        let moveX = 0;
        let moveY = 0;
        if (s.keys['w'] || s.keys['arrowup']) moveY -= 1;
        if (s.keys['s'] || s.keys['arrowdown']) moveY += 1;
        if (s.keys['a'] || s.keys['arrowleft']) moveX -= 1;
        if (s.keys['d'] || s.keys['arrowright']) moveX += 1;

        // Normalize
        const len = Math.hypot(moveX, moveY);
        if (len > 0) {
          moveX /= len;
          moveY /= len;
        }

        // Sprinting
        s.player.isSprinting = (s.keys['shift'] || s.keys['shiftleft']) && len > 0 && s.player.stamina > 5;
        if (s.player.isSprinting) {
          s.player.stamina = Math.max(0, s.player.stamina - 0.4 * dt);
        } else {
          s.player.stamina = Math.min(s.player.maxStamina, s.player.stamina + 0.25 * dt);
        }

        const currentSpeed = s.player.isRolling ? 6.5 : (s.player.isSprinting ? 5.0 : s.player.speed);

        // Rolling state update
        if (s.player.isRolling) {
          s.player.rollTimer -= dt;
          if (s.player.rollTimer <= 0) {
            s.player.isRolling = false;
          }
        }

        // Apply movement with wall collisions
        const newX = s.player.x + moveX * currentSpeed * dt;
        const newY = s.player.y + moveY * currentSpeed * dt;

        if (!checkWallCollision(newX, s.player.y, s.player.radius)) {
          s.player.x = newX;
        }
        if (!checkWallCollision(s.player.x, newY, s.player.radius)) {
          s.player.y = newY;
        }

        // Reload update
        if (s.player.isReloading) {
          s.player.reloadProgress += 0.016 * dt;
          if (s.player.reloadProgress >= 1.0) {
            const needed = s.player.maxAmmo - s.player.ammo;
            const take = Math.min(needed, s.player.reserveAmmo);
            s.player.ammo += take;
            s.player.reserveAmmo -= take;
            s.player.isReloading = false;
            s.player.reloadProgress = 0;
          }
        }

        // Weapon firing
        if (s.mouse.isDown && !s.player.isReloading && !s.player.isRolling && s.player.ammo > 0 && !cyberDeckOpen) {
          const now = performance.now();
          if (now - s.player.lastShotTime > 130) { // ~460 RPM
            s.player.lastShotTime = now;
            s.player.ammo -= 1;

            // Recoil spread
            const spread = (s.player.isSprinting ? 0.12 : 0.035) * (Math.random() - 0.5);
            const shootAngle = s.player.angle + spread;

            // Spawn bullet
            const bX = s.player.x + Math.cos(s.player.angle) * 22;
            const bY = s.player.y + Math.sin(s.player.angle) * 22;
            s.bullets.push({
              x: bX,
              y: bY,
              vx: Math.cos(shootAngle) * 16,
              vy: Math.sin(shootAngle) * 16,
              faction: 'player',
              damage: 28,
              life: 45
            });

            // Muzzle flash particle
            s.particles.push({
              x: bX,
              y: bY,
              vx: Math.cos(shootAngle) * 2,
              vy: Math.sin(shootAngle) * 2,
              life: 4,
              maxLife: 4,
              color: '#38bdf8',
              size: 8
            });

            // Brass Shell Casing
            const casingAngle = s.player.angle + Math.PI / 2 + (Math.random() - 0.5) * 0.4;
            s.casings.push({
              x: s.player.x,
              y: s.player.y,
              vx: Math.cos(casingAngle) * (2 + Math.random() * 2),
              vy: Math.sin(casingAngle) * (2 + Math.random() * 2),
              rotation: Math.random() * Math.PI,
              rotSpeed: 0.3,
              bounce: 2,
              life: 240
            });

            cyberAudio.playGunshot(true);
            cyberAudio.playShellCasing();
            s.shakeAmount = 4;
          }
        }

        // Check laser damage
        s.lasers.forEach(laser => {
          if (laser.active && !s.player.isRolling) {
            if (s.player.y > laser.y - 12 && s.player.y < laser.y + 12 && s.player.x >= laser.x1 && s.player.x <= laser.x2) {
              s.player.hp = Math.max(0, s.player.hp - 1.2 * dt);
              s.shakeAmount = 6;
              cyberAudio.playRicochet();
            }
          }
        });
      } else {
        setPlayerDead(true);
      }

      // Check proximity to terminals
      let nearestTerm = null;
      s.terminals.forEach(term => {
        const dist = Math.hypot(s.player.x - term.x, s.player.y - term.y);
        if (dist < term.radius + 30) {
          nearestTerm = term;
        }
      });
      setActiveTerminal(nearestTerm);

      // Check Vault Core Victory Condition
      const vaultTerm = s.terminals.find(t => t.id === 'vault');
      if (vaultTerm && Math.hypot(s.player.x - vaultTerm.x, s.player.y - vaultTerm.y) < 40) {
        if (!missionComplete) {
          vaultTerm.completed = true;
          setMissionComplete(true);
          cyberAudio.playHackSuccess();
          setConsoleLogs(prev => [
            `[MISSION COMPLETE] Top Secret Core Data Extracted! Security protocol bypassed.`,
            ...prev
          ]);
        }
      }

      // ──────────────────────────────────────────────
      // 2. UPDATE COMPANION DRONE
      // ──────────────────────────────────────────────
      if (s.drone.scriptActive && s.drone.customFunc) {
        try {
          const droneApi = {
            target: null,
            mode: s.drone.mode,
            orbit: (target, dist = 50) => {
              const targetX = target.x + Math.cos(currentTime * 0.003) * dist;
              const targetY = target.y + Math.sin(currentTime * 0.003) * dist;
              s.drone.x += (targetX - s.drone.x) * 0.08 * dt;
              s.drone.y += (targetY - s.drone.y) * 0.08 * dt;
            }
          };

          const hostilesData = s.enemies.map(e => ({
            id: e.id,
            hp: e.hp,
            dist: Math.hypot(e.x - s.player.x, e.y - s.player.y),
            x: e.x,
            y: e.y
          }));

          s.drone.customFunc(droneApi, hostilesData, { x: s.player.x, y: s.player.y });

          // If drone chose a target and target is alive, fire pulse
          if (droneApi.mode === 'ATTACK' && droneApi.target) {
            const now = performance.now();
            if (now - s.drone.lastShotTime > 320) {
              s.drone.lastShotTime = now;
              const angle = Math.atan2(droneApi.target.y - s.drone.y, droneApi.target.x - s.drone.x);
              s.bullets.push({
                x: s.drone.x,
                y: s.drone.y,
                vx: Math.cos(angle) * 14,
                vy: Math.sin(angle) * 14,
                faction: 'player',
                damage: 20,
                life: 45
              });
              cyberAudio.playGunshot(true);
            }
          }
        } catch {
          // ignore
        }
      } else {
        // Default follow player
        const targetX = s.player.x - 30;
        const targetY = s.player.y - 30;
        s.drone.x += (targetX - s.drone.x) * 0.05 * dt;
        s.drone.y += (targetY - s.drone.y) * 0.05 * dt;
      }

      // ──────────────────────────────────────────────
      // 3. UPDATE AUTOMATED DEFENSE TURRET
      // ──────────────────────────────────────────────
      const turret = s.turret;
      let turretTarget = null;

      if (turret.targetFaction === 'player') {
        // Target player if in range and line of sight
        const pDist = Math.hypot(s.player.x - turret.x, s.player.y - turret.y);
        if (pDist < turret.range && hasLineOfSight(turret.x, turret.y, s.player.x, s.player.y) && s.player.hp > 0) {
          turretTarget = s.player;
        }
      } else {
        // Hacked! Target nearest living guard
        let closestGuard = null;
        let minDist = turret.range;
        s.enemies.forEach(e => {
          if (e.hp > 0) {
            const dist = Math.hypot(e.x - turret.x, e.y - turret.y);
            if (dist < minDist && hasLineOfSight(turret.x, turret.y, e.x, e.y)) {
              minDist = dist;
              closestGuard = e;
            }
          }
        });
        turretTarget = closestGuard;
      }

      if (turretTarget) {
        const targetAngle = Math.atan2(turretTarget.y - turret.y, turretTarget.x - turret.x);
        // Smooth rotation
        turret.angle += (targetAngle - turret.angle) * 0.1 * dt;

        const now = performance.now();
        if (now - turret.lastShotTime > 280 / turret.fireRate) {
          turret.lastShotTime = now;
          s.bullets.push({
            x: turret.x + Math.cos(turret.angle) * 20,
            y: turret.y + Math.sin(turret.angle) * 20,
            vx: Math.cos(turret.angle) * 15,
            vy: Math.sin(turret.angle) * 15,
            faction: turret.targetFaction === 'player' ? 'enemy' : 'player',
            damage: 22,
            life: 50
          });
          cyberAudio.playEnemyShot();
        }
      } else {
        // Idle scanner rotation
        turret.angle += 0.015 * dt;
      }

      // ──────────────────────────────────────────────
      // 4. UPDATE ENEMY GUARDS
      // ──────────────────────────────────────────────
      s.enemies.forEach(guard => {
        if (guard.hp <= 0) return;

        const distToPlayer = Math.hypot(s.player.x - guard.x, s.player.y - guard.y);
        const canSeePlayer = distToPlayer < 280 && hasLineOfSight(guard.x, guard.y, s.player.x, s.player.y) && s.player.hp > 0;

        if (canSeePlayer) {
          guard.state = 'COMBAT';
          guard.angle = Math.atan2(s.player.y - guard.y, s.player.x - guard.x);

          // Shoot in bursts
          const now = performance.now();
          if (now - guard.lastShotTime > 650) {
            guard.lastShotTime = now;
            const spread = (Math.random() - 0.5) * 0.15;
            s.bullets.push({
              x: guard.x + Math.cos(guard.angle) * 18,
              y: guard.y + Math.sin(guard.angle) * 18,
              vx: Math.cos(guard.angle + spread) * 12,
              vy: Math.sin(guard.angle + spread) * 12,
              faction: 'enemy',
              damage: 18,
              life: 50
            });
            cyberAudio.playEnemyShot();
          }

          // Advance towards player if too far, back off if too close
          if (distToPlayer > 180) {
            guard.x += Math.cos(guard.angle) * 1.5 * dt;
            guard.y += Math.sin(guard.angle) * 1.5 * dt;
          }
        } else {
          guard.state = 'PATROL';
          const targetWp = guard.waypoints[guard.wpIdx];
          const wpDist = Math.hypot(targetWp.x - guard.x, targetWp.y - guard.y);
          if (wpDist < 10) {
            guard.wpIdx = (guard.wpIdx + 1) % guard.waypoints.length;
          } else {
            guard.angle = Math.atan2(targetWp.y - guard.y, targetWp.x - guard.x);
            guard.x += Math.cos(guard.angle) * 1.2 * dt;
            guard.y += Math.sin(guard.angle) * 1.2 * dt;
          }
        }
      });

      // ──────────────────────────────────────────────
      // 5. UPDATE BULLETS & CASINGS
      // ──────────────────────────────────────────────
      for (let i = s.bullets.length - 1; i >= 0; i--) {
        const b = s.bullets[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;

        // Check wall hit
        if (checkWallCollision(b.x, b.y, 4) || b.life <= 0) {
          // Spark particle explosion
          for (let p = 0; p < 4; p++) {
            s.particles.push({
              x: b.x,
              y: b.y,
              vx: (Math.random() - 0.5) * 5,
              vy: (Math.random() - 0.5) * 5,
              life: 15,
              maxLife: 15,
              color: '#f59e0b',
              size: 2
            });
          }
          s.bullets.splice(i, 1);
          continue;
        }

        // Hit player
        if (b.faction === 'enemy' && s.player.hp > 0 && !s.player.isRolling) {
          const dist = Math.hypot(b.x - s.player.x, b.y - s.player.y);
          if (dist < s.player.radius) {
            // Shield absorbs first
            if (s.player.shield > 0) {
              s.player.shield = Math.max(0, s.player.shield - b.damage);
            } else {
              s.player.hp = Math.max(0, s.player.hp - b.damage);
            }
            s.shakeAmount = 8;
            cyberAudio.playRicochet();
            s.bullets.splice(i, 1);
            continue;
          }
        }

        // Hit enemies
        if (b.faction === 'player') {
          for (const guard of s.enemies) {
            if (guard.hp > 0) {
              const dist = Math.hypot(b.x - guard.x, b.y - guard.y);
              if (dist < 18) {
                guard.hp -= b.damage;
                // Spark hit effect
                for (let p = 0; p < 6; p++) {
                  s.particles.push({
                    x: guard.x,
                    y: guard.y,
                    vx: (Math.random() - 0.5) * 6,
                    vy: (Math.random() - 0.5) * 6,
                    life: 20,
                    maxLife: 20,
                    color: '#ef4444',
                    size: 3
                  });
                }
                cyberAudio.playRicochet();
                s.bullets.splice(i, 1);
                break;
              }
            }
          }
        }
      }

      // Update shell casings
      for (let i = s.casings.length - 1; i >= 0; i--) {
        const c = s.casings[i];
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vx *= 0.88;
        c.vy *= 0.88;
        c.rotation += c.rotSpeed;
        c.life -= dt;
        if (c.life <= 0) s.casings.splice(i, 1);
      }

      // Update particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) s.particles.splice(i, 1);
      }

      // Screen shake decay
      s.shakeAmount *= 0.88;

      // Update React HUD state periodically
      setHudStats({
        hp: Math.round(s.player.hp),
        shield: Math.round(s.player.shield),
        stamina: Math.round(s.player.stamina),
        ammo: s.player.ammo,
        reserveAmmo: s.player.reserveAmmo,
        isReloading: s.player.isReloading,
        lasersBypassed: !s.lasers[0]?.active,
        turretHacked: s.turret.hacked,
        droneScripted: s.drone.scriptActive,
        vaultHacked: s.terminals.find(t => t.id === 'vault')?.completed || false,
        enemiesRemaining: s.enemies.filter(e => e.hp > 0).length
      });

      // ──────────────────────────────────────────────
      // 6. RENDER CANVAS
      // ──────────────────────────────────────────────
      ctx.save();

      // Screen shake
      if (s.shakeAmount > 0.5) {
        ctx.translate((Math.random() - 0.5) * s.shakeAmount, (Math.random() - 0.5) * s.shakeAmount);
      }

      // Clear floor
      ctx.fillStyle = '#0a0d14';
      ctx.fillRect(0, 0, 1000, 600);

      // Floor grid tiles
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;
      for (let x = 0; x < 1000; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 600);
        ctx.stroke();
      }
      for (let y = 0; y < 600; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(1000, y);
        ctx.stroke();
      }

      // Render Shell Casings on floor
      ctx.fillStyle = '#f59e0b';
      s.casings.forEach(c => {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.fillRect(-3, -1, 6, 2.5);
        ctx.restore();
      });

      // Render Walls & Obstacles
      s.walls.forEach(w => {
        if (w.type === 'crate') {
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(w.x, w.y, w.w, w.h);
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 2;
          ctx.strokeRect(w.x, w.y, w.w, w.h);
          // Crate cross
          ctx.beginPath();
          ctx.moveTo(w.x, w.y);
          ctx.lineTo(w.x + w.w, w.y + w.h);
          ctx.moveTo(w.x + w.w, w.y);
          ctx.lineTo(w.x, w.y + w.h);
          ctx.stroke();
        } else if (w.type === 'server') {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(w.x, w.y, w.w, w.h);
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(w.x, w.y, w.w, w.h);
          // Blinking server lights
          for (let lx = w.x + 8; lx < w.x + w.w - 8; lx += 14) {
            ctx.fillStyle = Math.sin(currentTime * 0.005 + lx) > 0 ? '#38bdf8' : '#0369a1';
            ctx.fillRect(lx, w.y + 6, 6, 4);
          }
        } else {
          // Reinforced steel walls
          ctx.fillStyle = '#111827';
          ctx.fillRect(w.x, w.y, w.w, w.h);
          ctx.strokeStyle = '#1f2937';
          ctx.lineWidth = 2;
          ctx.strokeRect(w.x, w.y, w.w, w.h);
        }
      });

      // Render Lasers
      s.lasers.forEach(laser => {
        if (laser.active) {
          ctx.save();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 4 + Math.sin(currentTime * 0.02) * 1.5;
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(laser.x1, laser.y);
          ctx.lineTo(laser.x2, laser.y);
          ctx.stroke();
          ctx.restore();
        }
      });

      // Render Terminals
      s.terminals.forEach(term => {
        ctx.save();
        ctx.translate(term.x, term.y);

        // Terminal pedestal
        ctx.fillStyle = term.completed ? '#065f46' : '#1e1b4b';
        ctx.beginPath();
        ctx.arc(0, 0, term.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = term.completed ? '#10b981' : '#818cf8';
        ctx.lineWidth = 2;
        ctx.shadowColor = term.completed ? '#10b981' : '#6366f1';
        ctx.shadowBlur = 8;
        ctx.stroke();

        // Pulsing core icon
        ctx.fillStyle = term.completed ? '#34d399' : '#a5b4fc';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(term.completed ? '✓' : '</>', 0, 0);

        // Label above
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '10px monospace';
        ctx.fillText(term.label, 0, -term.radius - 8);

        ctx.restore();
      });

      // Render Automated Turret
      ctx.save();
      ctx.translate(turret.x, turret.y);
      // Base mount
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = turret.laserColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Gun barrel
      ctx.rotate(turret.angle);
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, -6, 26, 12);
      ctx.fillStyle = turret.laserColor;
      ctx.fillRect(24, -3, 6, 6);

      // Scanner laser beam
      ctx.strokeStyle = turret.laserColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(26, 0);
      ctx.lineTo(turret.range, 0);
      ctx.stroke();

      ctx.restore();

      // Render Enemies
      s.enemies.forEach(guard => {
        if (guard.hp <= 0) {
          // Dead guard on floor
          ctx.save();
          ctx.translate(guard.x, guard.y);
          ctx.rotate(guard.angle);
          ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#450a0a';
          ctx.fillRect(-10, -10, 20, 20);
          ctx.restore();
          return;
        }

        ctx.save();
        ctx.translate(guard.x, guard.y);
        ctx.rotate(guard.angle);

        // Guard flashlight cone
        const guardLight = ctx.createRadialGradient(0, 0, 10, 0, 0, 160);
        guardLight.addColorStop(0, guard.state === 'COMBAT' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(251, 191, 36, 0.15)');
        guardLight.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = guardLight;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 160, -0.4, 0.4);
        ctx.closePath();
        ctx.fill();

        // Guard body
        ctx.fillStyle = guard.state === 'COMBAT' ? '#991b1b' : '#334155';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Gun
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(10, 2, 12, 5);

        // Red laser sight
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.7)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(22, 4);
        ctx.lineTo(200, 4);
        ctx.stroke();

        // HP bar above guard
        ctx.rotate(-guard.angle);
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(-16, -24, 32, 5);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-16, -24, (guard.hp / guard.maxHp) * 32, 5);

        ctx.restore();
      });

      // Render Companion Drone
      ctx.save();
      ctx.translate(s.drone.x, s.drone.y);
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.stroke();

      // Drone rotors
      const rot = currentTime * 0.02;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
      ctx.beginPath();
      ctx.moveTo(-16 * Math.cos(rot), -16 * Math.sin(rot));
      ctx.lineTo(16 * Math.cos(rot), 16 * Math.sin(rot));
      ctx.stroke();

      ctx.restore();

      // Render Player Operative
      if (s.player.hp > 0) {
        ctx.save();
        ctx.translate(s.player.x, s.player.y);
        ctx.rotate(s.player.angle);

        // Flashlight beam
        const flashGradient = ctx.createRadialGradient(15, 0, 5, 15, 0, 280);
        flashGradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
        flashGradient.addColorStop(0.5, 'rgba(56, 189, 248, 0.15)');
        flashGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = flashGradient;
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.arc(15, 0, 280, -0.65, 0.65);
        ctx.closePath();
        ctx.fill();

        // Laser sight
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.8)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(22, 6);
        ctx.lineTo(400, 6);
        ctx.stroke();

        // Shield bubble glow if active
        if (s.player.shield > 20) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, s.player.radius + 6, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Operative body
        ctx.fillStyle = s.player.isRolling ? '#0369a1' : '#1e293b';
        ctx.beginPath();
        ctx.arc(0, 0, s.player.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Tactical Carbine weapon
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(8, 4, 18, 6);
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(24, 5, 4, 4);

        ctx.restore();
      }

      // Render Bullets
      s.bullets.forEach(b => {
        ctx.save();
        ctx.fillStyle = b.faction === 'player' ? '#38bdf8' : '#ef4444';
        ctx.shadowColor = b.faction === 'player' ? '#06b6d4' : '#dc2626';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Render Particles
      s.particles.forEach(p => {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / p.maxLife;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Render Crosshair
      ctx.save();
      ctx.translate(s.mouse.x, s.mouse.y);
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 1.5;
      const spread = s.player.isSprinting ? 12 : 7;
      ctx.beginPath();
      ctx.arc(0, 0, spread, 0, Math.PI * 2);
      ctx.moveTo(-spread - 6, 0);
      ctx.lineTo(-spread + 2, 0);
      ctx.moveTo(spread - 2, 0);
      ctx.lineTo(spread + 6, 0);
      ctx.moveTo(0, -spread - 6);
      ctx.lineTo(0, -spread + 2);
      ctx.moveTo(0, spread - 2);
      ctx.lineTo(0, spread + 6);
      ctx.stroke();
      ctx.restore();

      // Slow-mo / Bullet-time chromatic visual tint
      if (s.bulletTime < 0.5) {
        ctx.fillStyle = 'rgba(6, 182, 212, 0.08)';
        ctx.fillRect(0, 0, 1000, 600);
      }

      ctx.restore();

      animationId = requestAnimationFrame(loop);
    };

    animationId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationId);
  }, [cyberDeckOpen, missionComplete]);

  return (
    <div className="min-h-screen bg-void text-white pt-20 pb-16 px-4 select-none">
      <div className="max-w-6xl mx-auto space-y-4">
        
        {/* Top Prototype Demo Header Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-900/40 via-cyan-900/30 to-purple-900/40 border border-cyan-500/30 backdrop-blur-md flex flex-wrap items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
              title="Return to Hub"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Crosshair className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  PLAYABLE DEMO PROTOTYPE
                </span>
                <span className="text-xs font-mono text-white/40">v0.1-Alpha</span>
              </div>
              <h1 className="text-lg md:text-xl font-black tracking-wide text-white flex items-center gap-2">
                Cyber Breach: Protocol Zero
                <span className="text-xs font-normal text-white/50">Realistic Tactical Action + Live Coding</span>
              </h1>
            </div>
          </div>

          {/* Action & Feedback Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => {
                const muted = cyberAudio.toggleMute();
                setIsMuted(muted);
              }}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono flex items-center gap-1.5 transition-colors"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
              <span>{isMuted ? 'UNMUTE' : 'MUTE SFX'}</span>
            </button>

            <button
              onClick={resetSimulation}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-4 h-4 text-amber-400" />
              <span>RESTART DEMO</span>
            </button>

            <button
              onClick={() => toggleCyberDeck(activeTab)}
              className="px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-xs font-bold font-mono text-cyan-300 flex items-center gap-1.5 shadow-lg shadow-cyan-950/50 transition-all"
            >
              <TerminalIcon className="w-4 h-4" />
              <span>CYBER-DECK [TAB]</span>
            </button>

            <button
              onClick={() => setApprovalModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-xs font-bold uppercase tracking-wider text-black flex items-center gap-1.5 shadow-lg shadow-emerald-900/50 transition-all hover:scale-105"
            >
              <ThumbsUp className="w-4 h-4" />
              <span>APPROVE GAMEMODE</span>
            </button>
          </div>
        </div>

        {/* Tactical HUD + Canvas Container */}
        <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black/60 shadow-2xl">
          
          {/* In-Game Heads-Up Display (HUD) */}
          <div className="absolute top-3 left-3 right-3 flex items-start justify-between pointer-events-none z-10">
            {/* Health & Armor Gauges */}
            <div className="space-y-1.5 bg-black/70 backdrop-blur-md p-3 rounded-xl border border-white/10 text-xs font-mono min-w-[210px]">
              <div className="flex items-center justify-between text-cyan-300">
                <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> SHIELD</span>
                <span className="font-bold">{hudStats.shield} / 100</span>
              </div>
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div className="bg-cyan-400 h-full transition-all duration-150" style={{ width: `${hudStats.shield}%` }} />
              </div>

              <div className="flex items-center justify-between text-red-400 pt-1">
                <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5" /> HEALTH</span>
                <span className="font-bold">{hudStats.hp} / 100</span>
              </div>
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div className="bg-red-500 h-full transition-all duration-150" style={{ width: `${hudStats.hp}%` }} />
              </div>

              <div className="flex items-center justify-between text-amber-300 pt-1">
                <span>STAMINA (SPRINT/ROLL)</span>
                <span>{hudStats.stamina}%</span>
              </div>
              <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                <div className="bg-amber-400 h-full transition-all" style={{ width: `${hudStats.stamina}%` }} />
              </div>
            </div>

            {/* Mission Objectives Tracker */}
            <div className="hidden sm:block bg-black/70 backdrop-blur-md p-3 rounded-xl border border-white/10 text-xs font-mono space-y-1">
              <div className="text-white/40 uppercase tracking-widest text-[10px] pb-0.5">Tactical Objectives</div>
              <div className={`flex items-center gap-1.5 ${hudStats.lasersBypassed ? 'text-emerald-400' : 'text-white/70'}`}>
                <span>{hudStats.lasersBypassed ? '✓' : '○'}</span>
                <span>1. Bypass Laser Grid (JS Filter)</span>
              </div>
              <div className={`flex items-center gap-1.5 ${hudStats.turretHacked ? 'text-emerald-400' : 'text-white/70'}`}>
                <span>{hudStats.turretHacked ? '✓' : '○'}</span>
                <span>2. Reprogram Argus-9 Turret</span>
              </div>
              <div className={`flex items-center gap-1.5 ${hudStats.droneScripted ? 'text-emerald-400' : 'text-white/70'}`}>
                <span>{hudStats.droneScripted ? '✓' : '○'}</span>
                <span>3. Script Aegis-1 Drone AI</span>
              </div>
              <div className={`flex items-center gap-1.5 ${hudStats.vaultHacked ? 'text-emerald-400' : 'text-white/70'}`}>
                <span>{hudStats.vaultHacked ? '✓' : '○'}</span>
                <span>4. Breach Data Vault Core</span>
              </div>
            </div>

            {/* Ammo & Status */}
            <div className="bg-black/70 backdrop-blur-md p-3 rounded-xl border border-white/10 text-xs font-mono text-right min-w-[140px]">
              <div className="text-white/40 text-[10px] uppercase">Weapon Feed</div>
              <div className="text-2xl font-black text-cyan-400 tracking-wider">
                {hudStats.isReloading ? (
                  <span className="text-amber-400 text-sm animate-pulse">RELOADING...</span>
                ) : (
                  `${hudStats.ammo} / ${hudStats.reserveAmmo}`
                )}
              </div>
              <div className="text-[10px] text-white/50">Carbine Silenced 5.56</div>
              <div className="text-[10px] text-red-400 pt-0.5">
                Hostiles: {hudStats.enemiesRemaining} active
              </div>
            </div>
          </div>

          {/* Terminal Proximity Alert */}
          {activeTerminal && !cyberDeckOpen && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 pointer-events-auto">
              <button
                onClick={() => toggleCyberDeck(activeTerminal.id)}
                className="px-5 py-2.5 rounded-full bg-cyan-500 hover:bg-cyan-400 text-black font-bold font-mono text-sm shadow-xl shadow-cyan-500/40 flex items-center gap-2 animate-bounce transition-all"
              >
                <TerminalIcon className="w-4 h-4" />
                <span>PRESS [E] OR CLICK TO HACK {activeTerminal.label}</span>
              </button>
            </div>
          )}

          {/* Victory Modal Overlay */}
          {missionComplete && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md z-20 flex items-center justify-center p-6 text-center">
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="max-w-md w-full bg-surface border border-emerald-500/40 p-6 rounded-3xl shadow-2xl space-y-4"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center mx-auto text-emerald-400 text-3xl">
                  🏆
                </div>
                <h2 className="text-2xl font-black text-white">PROTOTYPE DEMO CONQUERED!</h2>
                <p className="text-sm text-white/70">
                  You successfully slipped past guards, hacked security lasers with JavaScript, reprogrammed defense turrets, and extracted the core!
                </p>
                <div className="flex gap-3 justify-center pt-2">
                  <button
                    onClick={() => setApprovalModalOpen(true)}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm shadow-lg shadow-emerald-900/50"
                  >
                    Approve Gamemode Now
                  </button>
                  <button
                    onClick={resetSimulation}
                    className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-mono text-sm"
                  >
                    Play Again
                  </button>
                </div>
              </motion.div>
            </div>
          )}

          {/* Player Death Overlay */}
          {playerDead && (
            <div className="absolute inset-0 bg-red-950/80 backdrop-blur-md z-20 flex items-center justify-center p-6 text-center">
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="max-w-md w-full bg-surface border border-red-500/40 p-6 rounded-3xl shadow-2xl space-y-4"
              >
                <div className="w-16 h-16 rounded-full bg-red-500/20 border border-red-500 flex items-center justify-center mx-auto text-red-400 text-3xl">
                  💀
                </div>
                <h2 className="text-2xl font-black text-red-400">OPERATIVE DOWN</h2>
                <p className="text-sm text-white/70">
                  Tactical shield collapsed under hostile fire. Remember: use <span className="text-white font-mono">[SPACE]</span> to combat roll away from bullets, or hack the turret to cover you!
                </p>
                <div className="flex gap-3 justify-center pt-2">
                  <button
                    onClick={resetSimulation}
                    className="px-5 py-2.5 rounded-xl bg-red-500 hover:bg-red-400 text-white font-bold text-sm shadow-lg shadow-red-900/50"
                  >
                    Deploy New Operative
                  </button>
                </div>
              </motion.div>
            </div>
          )}

          {/* The Game Canvas */}
          <canvas
            ref={canvasRef}
            width={1000}
            height={600}
            className="w-full h-auto block cursor-crosshair"
          />
        </div>

        {/* Controls Bar & Tactical Reference */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs font-mono">
          <div className="p-3 rounded-xl bg-white/5 border border-white/5">
            <span className="text-cyan-400 font-bold block">WASD / ARROWS</span>
            <span className="text-white/60">Tactical movement & positioning</span>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/5">
            <span className="text-cyan-400 font-bold block">MOUSE AIM + CLICK</span>
            <span className="text-white/60">360° laser aim & fire silenced carbine</span>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/5">
            <span className="text-cyan-400 font-bold block">SHIFT / SPACE / R</span>
            <span className="text-white/60">Sprint / Combat roll / Tactical reload</span>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/5">
            <span className="text-cyan-400 font-bold block">[TAB] / [C] / [E]</span>
            <span className="text-white/60">Activate Cyber-Deck & Slow-Mo Coding</span>
          </div>
        </div>

        {/* Tactical Cyber-Deck Overlay Drawer */}
        <AnimatePresence>
          {cyberDeckOpen && (
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="p-5 rounded-2xl bg-black/90 border border-cyan-500/40 backdrop-blur-xl shadow-2xl space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400">
                    <Cpu className="w-5 h-5 animate-spin" />
                  </div>
                  <div>
                    <h3 className="font-bold font-mono text-cyan-300 text-sm flex items-center gap-2">
                      TACTICAL CYBER-DECK TERMINAL
                      <span className="text-xs px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                        SLOW-MO ENGAGED (0.15x)
                      </span>
                    </h3>
                    <p className="text-xs text-white/50">Write or modify real JavaScript to exploit enemy systems in real-time.</p>
                  </div>
                </div>

                {/* Tab selector */}
                <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-xl">
                  <button
                    onClick={() => setActiveTab('lasers')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                      activeTab === 'lasers' ? 'bg-cyan-500 text-black font-bold' : 'text-white/60 hover:text-white'
                    }`}
                  >
                    lasers.js {hudStats.lasersBypassed && '✓'}
                  </button>
                  <button
                    onClick={() => setActiveTab('turret')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                      activeTab === 'turret' ? 'bg-cyan-500 text-black font-bold' : 'text-white/60 hover:text-white'
                    }`}
                  >
                    turret_ai.js {hudStats.turretHacked && '✓'}
                  </button>
                  <button
                    onClick={() => setActiveTab('drone')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                      activeTab === 'drone' ? 'bg-cyan-500 text-black font-bold' : 'text-white/60 hover:text-white'
                    }`}
                  >
                    drone_tactics.js {hudStats.droneScripted && '✓'}
                  </button>
                </div>

                <button
                  onClick={() => toggleCyberDeck(activeTab)}
                  className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-mono text-white/70"
                >
                  CLOSE [ESC]
                </button>
              </div>

              {/* Editor + Console Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Code input */}
                <div className="md:col-span-2 space-y-2">
                  <div className="text-xs font-mono text-white/50 flex justify-between">
                    <span>EDITING: {activeTab === 'lasers' ? 'laser_override.js' : activeTab === 'turret' ? 'turret_ai.js' : 'drone_tactics.js'}</span>
                    <span>JavaScript (ES6)</span>
                  </div>
                  <textarea
                    value={codes[activeTab]}
                    onChange={(e) => setCodes({ ...codes, [activeTab]: e.target.value })}
                    rows={8}
                    className="w-full p-3 rounded-xl bg-black/80 border border-cyan-500/30 text-cyan-300 font-mono text-xs focus:outline-none focus:border-cyan-400 resize-none shadow-inner"
                    spellCheck={false}
                  />
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] text-white/40">Tip: Click Execute to compile & apply immediately in the firefight!</span>
                    <button
                      onClick={() => executeCode(activeTab)}
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black font-bold font-mono text-xs shadow-lg shadow-cyan-950/60 flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      EXECUTE CODE
                    </button>
                  </div>
                </div>

                {/* Cyber Console output */}
                <div className="space-y-2 flex flex-col">
                  <div className="text-xs font-mono text-white/50">SYSTEM CONSOLE & TELEMETRY</div>
                  <div className="flex-1 p-3 rounded-xl bg-black/95 border border-white/10 font-mono text-[11px] overflow-y-auto max-h-48 space-y-1">
                    {consoleLogs.map((log, idx) => (
                      <div 
                        key={idx} 
                        className={
                          log.includes('OK') || log.includes('SUCCESS') 
                            ? 'text-emerald-400' 
                            : log.includes('ERROR') || log.includes('FAILED')
                            ? 'text-red-400'
                            : 'text-white/60'
                        }
                      >
                        {log}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* User Approval & Feedback Modal */}
        <AnimatePresence>
          {approvalModalOpen && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="max-w-2xl w-full bg-surface border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-black font-black text-xl shadow-lg">
                      ⚡
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-white">Approve "Cyber Breach" Gamemode?</h3>
                      <p className="text-xs text-white/60">Review proposed full-version roadmap and cast your approval!</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setApprovalModalOpen(false)}
                    className="text-white/40 hover:text-white text-lg p-1"
                  >
                    ✕
                  </button>
                </div>

                {approvalSubmitted ? (
                  <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3">
                    <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                    <h4 className="text-lg font-bold text-white">Feedback Recorded!</h4>
                    <p className="text-sm text-white/70">
                      Thank you! Your feedback will directly guide the final full game development. Tell the assistant in chat if you want any specific additions!
                    </p>
                    <button
                      onClick={() => setApprovalModalOpen(false)}
                      className="px-6 py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs"
                    >
                      Return to Game
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Planned Features in Full Gamemode */}
                    <div className="space-y-3">
                      <div className="text-xs font-mono uppercase text-cyan-400 tracking-wider">
                        Full Gamemode Feature Roadmap (If Approved):
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                          <span className="font-bold text-white flex items-center gap-1.5">
                            🎯 12 Campaign Missions
                          </span>
                          <p className="text-white/60 text-[11px]">Labs, rooftops, corporate towers, and cyber-vaults with evolving security.</p>
                        </div>
                        <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                          <span className="font-bold text-white flex items-center gap-1.5">
                            💻 Deep Coding Curriculum
                          </span>
                          <p className="text-white/60 text-[11px]">Learn arrays, regex, state machines, math trajectory intercepts, and algorithms.</p>
                        </div>
                        <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                          <span className="font-bold text-white flex items-center gap-1.5">
                            🤖 Rogue AI Boss Battles
                          </span>
                          <p className="text-white/60 text-[11px]">Epic showdowns against spider-tanks and rogue mechs requiring tactical code overrides.</p>
                        </div>
                        <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                          <span className="font-bold text-white flex items-center gap-1.5">
                            🛠️ Custom Weapon & Drone Mods
                          </span>
                          <p className="text-white/60 text-[11px]">Unlock EMP launchers, thermal scopes, and scriptable quad-rotor drone companions.</p>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Vote / Options */}
                    <div className="space-y-2">
                      <label className="text-xs font-mono text-white/70 block">Your Verdict on this Demo Prototype:</label>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setFeedbackVote('love_it')}
                          className={`p-3 rounded-xl border text-center transition-all ${
                            feedbackVote === 'love_it' 
                              ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 font-bold' 
                              : 'border-white/10 bg-white/5 text-white/60 hover:text-white'
                          }`}
                        >
                          <div className="text-lg">🔥</div>
                          <div className="text-xs mt-1">Love it! Build it!</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFeedbackVote('tweak_it')}
                          className={`p-3 rounded-xl border text-center transition-all ${
                            feedbackVote === 'tweak_it' 
                              ? 'border-amber-500 bg-amber-500/20 text-amber-300 font-bold' 
                              : 'border-white/10 bg-white/5 text-white/60 hover:text-white'
                          }`}
                        >
                          <div className="text-lg">🛠️</div>
                          <div className="text-xs mt-1">Needs tweaks</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFeedbackVote('try_other')}
                          className={`p-3 rounded-xl border text-center transition-all ${
                            feedbackVote === 'try_other' 
                              ? 'border-purple-500 bg-purple-500/20 text-purple-300 font-bold' 
                              : 'border-white/10 bg-white/5 text-white/60 hover:text-white'
                          }`}
                        >
                          <div className="text-lg">💡</div>
                          <div className="text-xs mt-1">Different idea</div>
                        </button>
                      </div>
                    </div>

                    {/* Optional Note */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono text-white/70 block">Specific mechanics or features you'd like to adjust?</label>
                      <input
                        type="text"
                        placeholder="e.g. More stealth takedowns, Python support, harder coding puzzles..."
                        value={feedbackNote}
                        onChange={(e) => setFeedbackNote(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-xs focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div className="flex gap-3 justify-end pt-2">
                      <button
                        onClick={() => setApprovalModalOpen(false)}
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white/70 text-xs font-mono"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          setApprovalSubmitted(true);
                          setConsoleLogs(prev => [
                            `[FEEDBACK LOGGED] Vote: ${feedbackVote}. Note: ${feedbackNote || 'None'}`,
                            ...prev
                          ]);
                        }}
                        className="px-6 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-950/50"
                      >
                        Submit Approval
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}

