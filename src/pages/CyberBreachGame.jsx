import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, Crosshair, Terminal as TerminalIcon, Zap, Volume2, VolumeX, 
  RotateCcw, CheckCircle2, ChevronRight, Play, Cpu, AlertTriangle, 
  Code2, Sparkles, ArrowLeft, Target, Eye, Radio, Trophy, Star,
  Lock, Flame, Layers, Award, RefreshCw, Send
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { cyberAudio } from '../utils/cyberAudio';
import { MISSIONS, WEAPONS } from '../data/cyberBreachMissions';

export default function CyberBreachGame() {
  const navigate = useNavigate();
  const { state: gameState, dispatch } = useGame();
  const canvasRef = useRef(null);

  // Campaign State (saved in localStorage)
  const [campaign, setCampaign] = useState(() => {
    try {
      const saved = localStorage.getItem('cyberBreachCampaign');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return {
      unlockedMissions: [1],
      completedMissions: {}, // { [missionId]: { stars: 3, bestTime: 45 } }
      selectedWeapon: 'carbine',
      unlockedWeapons: ['carbine']
    };
  });

  const saveCampaignState = useCallback((newCampaign) => {
    setCampaign(newCampaign);
    try {
      localStorage.setItem('cyberBreachCampaign', JSON.stringify(newCampaign));
    } catch {
      // ignore
    }
  }, []);

  // UI Flow: 'menu' (Mission Select & Loadout) or 'playing'
  const [screen, setScreen] = useState('menu');
  const [activeMissionId, setActiveMissionId] = useState(1);
  const activeMission = MISSIONS.find(m => m.id === activeMissionId) || MISSIONS[0];

  // Sound state
  const [isMuted, setIsMuted] = useState(false);

  // In-Game UI States
  const [activeTerminal, setActiveTerminal] = useState(null);
  const [cyberDeckOpen, setCyberDeckOpen] = useState(false);
  const [currentCode, setCurrentCode] = useState('');
  const [consoleLogs, setConsoleLogs] = useState([]);
  const [missionCompleteModal, setMissionCompleteModal] = useState(false);
  const [gameOverModal, setGameOverModal] = useState(false);
  const [missionStats, setMissionStats] = useState({ time: 0, accuracy: 100, shotsFired: 0, hits: 0, stars: 3 });

  // HUD stats for React state
  const [hudStats, setHudStats] = useState({
    hp: 100,
    shield: 100,
    stamina: 100,
    ammo: 30,
    reserveAmmo: 120,
    isReloading: false,
    weaponName: 'Silenced Recon Carbine',
    enemiesRemaining: 4,
    bossHp: 0,
    bossMaxHp: 800,
    bossShield: 0,
    isBoss: false
  });

  // Mutable Game Engine Ref
  const gameRef = useRef({
    keys: {},
    mouse: { x: 500, y: 300, isDown: false },
    bulletTime: 1.0,
    missionStartTime: 0,
    shotsFired: 0,
    shotsHit: 0,
    player: {
      x: 100,
      y: 300,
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
      reserveAmmo: 120,
      isReloading: false,
      reloadProgress: 0,
      lastShotTime: 0,
      speed: 3.2
    },
    weapon: WEAPONS.carbine,
    drone: {
      x: 100,
      y: 260,
      mode: 'DEFEND',
      target: null,
      lastShotTime: 0,
      scriptActive: false,
      customFunc: null
    },
    boss: null,
    walls: [],
    lasers: [],
    turrets: [],
    terminals: [],
    enemies: [],
    bullets: [],
    casings: [],
    particles: [],
    missiles: [],
    shakeAmount: 0
  });

  // Initialize Game World for Selected Mission
  const startMission = useCallback((missionId) => {
    const mission = MISSIONS.find(m => m.id === missionId) || MISSIONS[0];
    const s = gameRef.current;
    const selectedWeapon = WEAPONS[campaign.selectedWeapon] || WEAPONS.carbine;

    s.weapon = selectedWeapon;
    s.missionStartTime = performance.now();
    s.shotsFired = 0;
    s.shotsHit = 0;
    s.bulletTime = 1.0;

    // Reset Player
    s.player.x = mission.playerStart.x;
    s.player.y = mission.playerStart.y;
    s.player.hp = 100;
    s.player.shield = 100;
    s.player.stamina = 100;
    s.player.ammo = selectedWeapon.magSize;
    s.player.reserveAmmo = selectedWeapon.reserveAmmo;
    s.player.isReloading = false;
    s.player.isRolling = false;

    // Reset Drone
    s.drone.x = mission.playerStart.x;
    s.drone.y = mission.playerStart.y - 40;
    s.drone.mode = 'DEFEND';
    s.drone.scriptActive = false;
    s.drone.customFunc = null;

    // Deep copy walls, lasers, turrets, terminals
    s.walls = JSON.parse(JSON.stringify(mission.walls));
    s.lasers = JSON.parse(JSON.stringify(mission.lasers || []));
    s.turrets = JSON.parse(JSON.stringify(mission.turrets || []));
    s.terminals = JSON.parse(JSON.stringify(mission.terminals || [])).map(t => ({
      ...t,
      completed: false
    }));

    // Deep copy enemies
    s.enemies = JSON.parse(JSON.stringify(mission.enemies || [])).map(e => ({
      ...e,
      vx: 0,
      vy: 0,
      angle: 0,
      state: 'PATROL',
      lastShotTime: 0
    }));

    // Boss initialization if boss mission
    if (mission.isBossMission && mission.bossDef) {
      s.boss = JSON.parse(JSON.stringify(mission.bossDef));
    } else {
      s.boss = null;
    }

    s.bullets = [];
    s.casings = [];
    s.particles = [];
    s.missiles = [];
    s.shakeAmount = 0;

    setMissionCompleteModal(false);
    setGameOverModal(false);
    setCyberDeckOpen(false);
    setActiveTerminal(null);
    setConsoleLogs([
      `[MISSION ENGAGED] ${mission.title}`,
      `[INTEL] ${mission.briefing.substring(0, 85)}...`
    ]);

    setScreen('playing');
  }, [campaign.selectedWeapon]);

  // Open Cyberdeck for Active Terminal
  const openCyberDeck = useCallback((terminal) => {
    if (!terminal) return;
    setActiveTerminal(terminal);
    setCurrentCode(terminal.starterCode || '');
    setCyberDeckOpen(true);
    gameRef.current.bulletTime = 0.15; // Slow-mo
    cyberAudio.playBulletTime(true);
  }, []);

  // Close Cyberdeck
  const closeCyberDeck = useCallback(() => {
    setCyberDeckOpen(false);
    gameRef.current.bulletTime = 1.0;
    cyberAudio.playBulletTime(false);
  }, []);

  // Safe Code Execution Engine
  const executeCode = useCallback(() => {
    cyberAudio.playKeyClick();
    const s = gameRef.current;
    if (!activeTerminal) return;

    try {
      const isValid = activeTerminal.validator(currentCode);
      if (isValid) {
        cyberAudio.playHackSuccess();
        activeTerminal.completed = true;

        // Perform in-game action based on terminal task
        if (activeTerminal.action === 'disable_lasers') {
          s.lasers.forEach(l => l.active = false);
          cyberAudio.playEMP();
          setConsoleLogs(prev => [
            `> EXECUTE bypassLaser() ... SUCCESS [200 OK]`,
            `[SECURITY GRID DEFEATED] Harmonic emitters overloaded. Corridor clear!`,
            ...prev
          ]);
        } else if (activeTerminal.action === 'hack_all_turrets') {
          s.turrets.forEach(t => {
            t.targetFaction = 'hostile';
            t.laserColor = '#06b6d4';
            t.fireRate = 2.5;
            t.hacked = true;
          });
          setConsoleLogs(prev => [
            `> EXECUTE reprogramTurrets() ... SUCCESS [200 OK]`,
            `[TURRET AI REFLASHED] Target allegiance set to HOSTILE. Friendly fire protocol engaged!`,
            ...prev
          ]);
        } else if (activeTerminal.action === 'activate_drone_script') {
          const fn = new Function('drone', 'enemies', 'player', `${currentCode}\nreturn updateDroneAI(drone, enemies, player);`);
          s.drone.customFunc = fn;
          s.drone.scriptActive = true;
          setConsoleLogs(prev => [
            `> EXECUTE updateDroneAI() ... SUCCESS [200 OK]`,
            `[AEGIS-1 ENGAGED] Autonomous threat sorting algorithm compiled & uploaded to companion drone!`,
            ...prev
          ]);
        } else if (activeTerminal.action === 'disable_lasers_and_hack_turret') {
          s.lasers.forEach(l => l.active = false);
          s.turrets.forEach(t => {
            t.targetFaction = 'hostile';
            t.laserColor = '#06b6d4';
            t.fireRate = 2.0;
            t.hacked = true;
          });
          cyberAudio.playEMP();
          setConsoleLogs(prev => [
            `> EXECUTE decryptToken() ... SUCCESS [200 OK]`,
            `[QUANTUM VAULT UNLOCKED] Blast door unlocked & laser maze bypassed!`,
            ...prev
          ]);
        } else if (activeTerminal.action === 'collapse_boss_shield') {
          if (s.boss) {
            s.boss.shieldActive = false;
            s.boss.shieldHp = 0;
            cyberAudio.playEMP();
            s.shakeAmount = 14;
            setConsoleLogs(prev => [
              `> EXECUTE overloadShield() ... SUCCESS [200 OK]`,
              `[TITAN-X SHIELD COLLAPSED] Kinetic shielding offline! Boss vulnerable to weapon fire!`,
              ...prev
            ]);
          }
        } else if (activeTerminal.action === 'jam_boss_missiles') {
          s.missiles.forEach(m => {
            m.homing = false;
            m.speed *= 1.8;
          });
          setConsoleLogs(prev => [
            `> EXECUTE jamMissiles() ... SUCCESS [200 OK]`,
            `[GUIDANCE JAMMED] Titan-X rocket salvos scrambled! Missiles missing target!`,
            ...prev
          ]);
        } else if (activeTerminal.action === 'boss_critical_damage') {
          if (s.boss) {
            s.boss.hp = 0; // Destroy boss
            s.shakeAmount = 24;
            cyberAudio.playEMP();
            setConsoleLogs(prev => [
              `> EXECUTE calculateCriticalSurge() ... CATASTROPHIC PULSE!`,
              `[TITAN-X DESTROYED] Reactor core meltdown confirmed! Apex threat neutralized!`,
              ...prev
            ]);
          }
        }

        // Close after brief moment
        setTimeout(() => {
          closeCyberDeck();
        }, 1200);

      } else {
        setConsoleLogs(prev => [
          `> EXECUTE ... FAILED!`,
          `[LOGIC ERROR] Test cases failed. Check instructions and review edge cases.`,
          ...prev
        ]);
      }
    } catch (err) {
      setConsoleLogs(prev => [
        `[SYNTAX ERROR] ${err.message}`,
        ...prev
      ]);
    }
  }, [activeTerminal, currentCode, closeCyberDeck]);

  // Complete Mission Handler
  const handleMissionVictory = useCallback(() => {
    const s = gameRef.current;
    const elapsedSec = Math.round((performance.now() - s.missionStartTime) / 1000);
    const accuracy = s.shotsFired > 0 ? Math.round((s.shotsHit / s.shotsFired) * 100) : 100;
    
    // Star rating
    let stars = 1;
    if (s.player.hp > 50) stars++;
    if (elapsedSec < 90) stars++;

    setMissionStats({
      time: elapsedSec,
      accuracy,
      shotsFired: s.shotsFired,
      hits: s.shotsHit,
      stars
    });

    // Update campaign progress
    const nextMissionId = activeMissionId + 1;
    const newUnlocked = (nextMissionId <= MISSIONS.length && !campaign.unlockedMissions.includes(nextMissionId))
      ? [...campaign.unlockedMissions, nextMissionId]
      : campaign.unlockedMissions;

    // Check weapon unlocks
    const weaponReward = activeMission.unlockedWeapon;
    const newUnlockedWeapons = (weaponReward && !campaign.unlockedWeapons.includes(weaponReward))
      ? [...campaign.unlockedWeapons, weaponReward]
      : campaign.unlockedWeapons;

    const newCompleted = {
      ...campaign.completedMissions,
      [activeMissionId]: {
        stars,
        bestTime: elapsedSec
      }
    };

    saveCampaignState({
      ...campaign,
      unlockedMissions: newUnlocked,
      completedMissions: newCompleted,
      unlockedWeapons: newUnlockedWeapons
    });

    // Award XP in global context
    dispatch({ type: 'ADD_XP', payload: activeMission.xpReward });

    cyberAudio.playHackSuccess();
    setMissionCompleteModal(true);
  }, [activeMissionId, activeMission, campaign, dispatch, saveCampaignState]);

  // Keyboard & Mouse Listeners
  useEffect(() => {
    if (screen !== 'playing') return;
    const s = gameRef.current;

    const handleKeyDown = (e) => {
      s.keys[e.key.toLowerCase()] = true;
      s.keys[e.code] = true;

      // Cyberdeck Toggle
      if ((e.key === 'Tab' || e.key.toLowerCase() === 'c') && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        if (cyberDeckOpen) {
          closeCyberDeck();
        } else if (activeTerminal) {
          openCyberDeck(activeTerminal);
        } else {
          // Open default terminal if any exists
          const term = s.terminals[0];
          if (term) openCyberDeck(term);
        }
      }

      // Reload
      if (e.key.toLowerCase() === 'r' && !s.player.isReloading && s.player.ammo < s.weapon.magSize && s.player.reserveAmmo > 0) {
        s.player.isReloading = true;
        s.player.reloadProgress = 0;
        cyberAudio.playReload();
      }

      // Tactical Roll
      if (e.code === 'Space' && !s.player.isRolling && s.player.stamina >= 25 && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        s.player.isRolling = true;
        s.player.rollTimer = 18;
        s.player.stamina -= 25;
        cyberAudio.playDash();
      }

      // Interact with nearby terminal
      if (e.key.toLowerCase() === 'e') {
        if (activeTerminal && !cyberDeckOpen) {
          openCyberDeck(activeTerminal);
        }
      }

      // Quick Switch Weapons (1, 2, 3)
      if (e.key === '1' && campaign.unlockedWeapons.includes('carbine')) {
        s.weapon = WEAPONS.carbine;
        s.player.ammo = WEAPONS.carbine.magSize;
        s.player.reserveAmmo = WEAPONS.carbine.reserveAmmo;
      }
      if (e.key === '2' && campaign.unlockedWeapons.includes('shotgun')) {
        s.weapon = WEAPONS.shotgun;
        s.player.ammo = WEAPONS.shotgun.magSize;
        s.player.reserveAmmo = WEAPONS.shotgun.reserveAmmo;
      }
      if (e.key === '3' && campaign.unlockedWeapons.includes('railgun')) {
        s.weapon = WEAPONS.railgun;
        s.player.ammo = WEAPONS.railgun.magSize;
        s.player.reserveAmmo = WEAPONS.railgun.reserveAmmo;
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
        cyberAudio.init();
      }
    };

    const handleMouseUp = (e) => {
      if (e.button === 0) s.mouse.isDown = false;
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
  }, [screen, cyberDeckOpen, activeTerminal, campaign.unlockedWeapons, openCyberDeck, closeCyberDeck]);

  // Main 60FPS Game Loop
  useEffect(() => {
    if (screen !== 'playing') return;

    let animationId;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const s = gameRef.current;

    function checkWallCollision(px, py, radius) {
      for (const w of s.walls) {
        const closestX = Math.max(w.x, Math.min(px, w.x + w.w));
        const closestY = Math.max(w.y, Math.min(py, w.y + w.h));
        const dx = px - closestX;
        const dy = py - closestY;
        if (dx * dx + dy * dy < radius * radius) return true;
      }
      return false;
    }

    function hasLineOfSight(x1, y1, x2, y2) {
      for (const w of s.walls) {
        const minX = Math.min(x1, x2);
        const maxX = Math.max(x1, x2);
        const minY = Math.min(y1, y2);
        const maxY = Math.max(y1, y2);
        if (maxX >= w.x && minX <= w.x + w.w && maxY >= w.y && minY <= w.y + w.h) {
          return false;
        }
      }
      return true;
    }

    let lastTime = performance.now();

    const loop = (currentTime) => {
      const dtMs = Math.min(currentTime - lastTime, 50);
      lastTime = currentTime;
      const dt = (dtMs / 16.666) * s.bulletTime;

      // ──────────────────────────────────────────────
      // 1. UPDATE PLAYER
      // ──────────────────────────────────────────────
      if (s.player.hp > 0) {
        // Aim angle
        const dx = s.mouse.x - s.player.x;
        const dy = s.mouse.y - s.player.y;
        s.player.angle = Math.atan2(dy, dx);

        // Movement input
        let mx = 0;
        let my = 0;
        if (s.keys['w'] || s.keys['arrowup']) my -= 1;
        if (s.keys['s'] || s.keys['arrowdown']) my += 1;
        if (s.keys['a'] || s.keys['arrowleft']) mx -= 1;
        if (s.keys['d'] || s.keys['arrowright']) mx += 1;

        const mLen = Math.hypot(mx, my);
        if (mLen > 0) {
          mx /= mLen;
          my /= mLen;
        }

        // Sprinting
        s.player.isSprinting = (s.keys['shift'] || s.keys['shiftleft']) && mLen > 0 && s.player.stamina > 5;
        if (s.player.isSprinting) {
          s.player.stamina = Math.max(0, s.player.stamina - 0.4 * dt);
        } else {
          s.player.stamina = Math.min(s.player.maxStamina, s.player.stamina + 0.25 * dt);
        }

        // Rolling
        if (s.player.isRolling) {
          s.player.rollTimer -= dt;
          if (s.player.rollTimer <= 0) s.player.isRolling = false;
        }

        const curSpeed = s.player.isRolling ? 6.8 : (s.player.isSprinting ? 5.2 : s.player.speed);
        const nextX = s.player.x + mx * curSpeed * dt;
        const nextY = s.player.y + my * curSpeed * dt;

        if (!checkWallCollision(nextX, s.player.y, s.player.radius)) s.player.x = nextX;
        if (!checkWallCollision(s.player.x, nextY, s.player.radius)) s.player.y = nextY;

        // Reload
        if (s.player.isReloading) {
          s.player.reloadProgress += 0.018 * dt;
          if (s.player.reloadProgress >= 1.0) {
            const needed = s.weapon.magSize - s.player.ammo;
            const take = Math.min(needed, s.player.reserveAmmo);
            s.player.ammo += take;
            s.player.reserveAmmo -= take;
            s.player.isReloading = false;
            s.player.reloadProgress = 0;
          }
        }

        // Weapon Firing
        if (s.mouse.isDown && !s.player.isReloading && !s.player.isRolling && s.player.ammo > 0 && !cyberDeckOpen) {
          const now = performance.now();
          if (now - s.player.lastShotTime > s.weapon.fireRate) {
            s.player.lastShotTime = now;
            s.player.ammo -= 1;
            s.shotsFired++;

            const pellets = s.weapon.pellets || 1;
            for (let p = 0; p < pellets; p++) {
              const spread = (s.player.isSprinting ? s.weapon.spread * 2 : s.weapon.spread) * (Math.random() - 0.5);
              const shootAngle = s.player.angle + spread;
              const bx = s.player.x + Math.cos(s.player.angle) * 22;
              const by = s.player.y + Math.sin(s.player.angle) * 22;

              s.bullets.push({
                x: bx,
                y: by,
                vx: Math.cos(shootAngle) * s.weapon.speed,
                vy: Math.sin(shootAngle) * s.weapon.speed,
                faction: 'player',
                damage: s.weapon.damage,
                life: 55,
                piercing: s.weapon.id === 'railgun',
                color: s.weapon.color
              });
            }

            // Muzzle flash particle
            s.particles.push({
              x: s.player.x + Math.cos(s.player.angle) * 24,
              y: s.player.y + Math.sin(s.player.angle) * 24,
              vx: Math.cos(s.player.angle) * 2,
              vy: Math.sin(s.player.angle) * 2,
              life: 4,
              maxLife: 4,
              color: s.weapon.color,
              size: 10
            });

            // Shell casing ejection
            const casingAngle = s.player.angle + Math.PI / 2 + (Math.random() - 0.5) * 0.4;
            s.casings.push({
              x: s.player.x,
              y: s.player.y,
              vx: Math.cos(casingAngle) * (2.5 + Math.random() * 2),
              vy: Math.sin(casingAngle) * (2.5 + Math.random() * 2),
              rotation: Math.random() * Math.PI,
              rotSpeed: 0.35,
              life: 250
            });

            if (s.weapon.id === 'shotgun') {
              cyberAudio.playEnemyShot();
              s.shakeAmount = 6;
            } else if (s.weapon.id === 'railgun') {
              cyberAudio.playEMP();
              s.shakeAmount = 10;
            } else {
              cyberAudio.playGunshot(true);
              s.shakeAmount = 3;
            }
            cyberAudio.playShellCasing();
          }
        }

        // Lasers damage
        s.lasers.forEach(laser => {
          if (laser.active && !s.player.isRolling) {
            if (s.player.y > laser.y - 12 && s.player.y < laser.y + 12 && s.player.x >= laser.x1 && s.player.x <= laser.x2) {
              s.player.hp = Math.max(0, s.player.hp - 1.5 * dt);
              s.shakeAmount = 6;
              cyberAudio.playRicochet();
            }
          }
        });
      } else {
        setGameOverModal(true);
      }

      // Check proximity to terminals
      let nearestT = null;
      s.terminals.forEach(term => {
        const dist = Math.hypot(s.player.x - term.x, s.player.y - term.y);
        if (dist < term.radius + 32) nearestT = term;
      });
      setActiveTerminal(nearestT);

      // Check Mission Victory condition
      const remainingEnemies = s.enemies.filter(e => e.hp > 0).length;
      const allTerminalsHacked = s.terminals.every(t => t.completed);
      const bossDead = s.boss ? s.boss.hp <= 0 : true;

      if (remainingEnemies === 0 && allTerminalsHacked && bossDead && !missionCompleteModal) {
        handleMissionVictory();
      }

      // ──────────────────────────────────────────────
      // 2. UPDATE COMPANION DRONE
      // ──────────────────────────────────────────────
      if (s.drone.scriptActive && s.drone.customFunc) {
        try {
          const droneApi = {
            target: null,
            mode: s.drone.mode,
            orbit: (target, dist = 55) => {
              const tx = target.x + Math.cos(currentTime * 0.003) * dist;
              const ty = target.y + Math.sin(currentTime * 0.003) * dist;
              s.drone.x += (tx - s.drone.x) * 0.08 * dt;
              s.drone.y += (ty - s.drone.y) * 0.08 * dt;
            }
          };

          const hostiles = s.enemies.map(e => ({
            id: e.id,
            hp: e.hp,
            dist: Math.hypot(e.x - s.player.x, e.y - s.player.y),
            x: e.x,
            y: e.y
          }));

          if (s.boss && s.boss.hp > 0) {
            hostiles.push({
              id: 'boss',
              hp: s.boss.hp,
              dist: Math.hypot(s.boss.x - s.player.x, s.boss.y - s.player.y),
              x: s.boss.x,
              y: s.boss.y
            });
          }

          s.drone.customFunc(droneApi, hostiles, { x: s.player.x, y: s.player.y });

          if (droneApi.mode === 'ATTACK' && droneApi.target) {
            const now = performance.now();
            if (now - s.drone.lastShotTime > 280) {
              s.drone.lastShotTime = now;
              const ang = Math.atan2(droneApi.target.y - s.drone.y, droneApi.target.x - s.drone.x);
              s.bullets.push({
                x: s.drone.x,
                y: s.drone.y,
                vx: Math.cos(ang) * 15,
                vy: Math.sin(ang) * 15,
                faction: 'player',
                damage: 22,
                life: 45,
                color: '#38bdf8'
              });
              cyberAudio.playGunshot(true);
            }
          }
        } catch {
          // ignore
        }
      } else {
        // Follow player gently
        const tx = s.player.x - 30;
        const ty = s.player.y - 30;
        s.drone.x += (tx - s.drone.x) * 0.06 * dt;
        s.drone.y += (ty - s.drone.y) * 0.06 * dt;
      }

      // ──────────────────────────────────────────────
      // 3. UPDATE ROTARY TURRETS
      // ──────────────────────────────────────────────
      s.turrets.forEach(turret => {
        let tTarget = null;
        if (turret.targetFaction === 'player') {
          const pDist = Math.hypot(s.player.x - turret.x, s.player.y - turret.y);
          if (pDist < turret.range && hasLineOfSight(turret.x, turret.y, s.player.x, s.player.y) && s.player.hp > 0) {
            tTarget = s.player;
          }
        } else {
          // Friendly turret! Shoot guards or boss
          let minDist = turret.range;
          s.enemies.forEach(e => {
            if (e.hp > 0) {
              const dist = Math.hypot(e.x - turret.x, e.y - turret.y);
              if (dist < minDist && hasLineOfSight(turret.x, turret.y, e.x, e.y)) {
                minDist = dist;
                tTarget = e;
              }
            }
          });
          if (!tTarget && s.boss && s.boss.hp > 0) tTarget = s.boss;
        }

        if (tTarget) {
          const tAngle = Math.atan2(tTarget.y - turret.y, tTarget.x - turret.x);
          turret.angle += (tAngle - turret.angle) * 0.12 * dt;

          const now = performance.now();
          if (now - turret.lastShotTime > 300 / turret.fireRate) {
            turret.lastShotTime = now;
            s.bullets.push({
              x: turret.x + Math.cos(turret.angle) * 22,
              y: turret.y + Math.sin(turret.angle) * 22,
              vx: Math.cos(turret.angle) * 14,
              vy: Math.sin(turret.angle) * 14,
              faction: turret.targetFaction === 'player' ? 'enemy' : 'player',
              damage: 20,
              life: 50,
              color: turret.laserColor
            });
            cyberAudio.playEnemyShot();
          }
        } else {
          turret.angle += 0.015 * dt;
        }
      });

      // ──────────────────────────────────────────────
      // 4. UPDATE ENEMY GUARDS & ENFORCERS
      // ──────────────────────────────────────────────
      s.enemies.forEach(enemy => {
        if (enemy.hp <= 0) return;

        const distP = Math.hypot(s.player.x - enemy.x, s.player.y - enemy.y);
        const canSee = distP < 300 && hasLineOfSight(enemy.x, enemy.y, s.player.x, s.player.y) && s.player.hp > 0;

        if (canSee) {
          enemy.state = 'COMBAT';
          enemy.angle = Math.atan2(s.player.y - enemy.y, s.player.x - enemy.x);

          const now = performance.now();
          if (now - enemy.lastShotTime > (enemy.type === 'enforcer' ? 850 : 600)) {
            enemy.lastShotTime = now;
            const spread = (Math.random() - 0.5) * 0.12;
            s.bullets.push({
              x: enemy.x + Math.cos(enemy.angle) * 18,
              y: enemy.y + Math.sin(enemy.angle) * 18,
              vx: Math.cos(enemy.angle + spread) * 12,
              vy: Math.sin(enemy.angle + spread) * 12,
              faction: 'enemy',
              damage: enemy.type === 'enforcer' ? 24 : 16,
              life: 50,
              color: '#ef4444'
            });
            cyberAudio.playEnemyShot();
          }

          if (distP > 190) {
            enemy.x += Math.cos(enemy.angle) * enemy.speed * dt;
            enemy.y += Math.sin(enemy.angle) * enemy.speed * dt;
          }
        } else {
          enemy.state = 'PATROL';
          const wp = enemy.waypoints[enemy.wpIdx];
          const wDist = Math.hypot(wp.x - enemy.x, wp.y - enemy.y);
          if (wDist < 12) {
            enemy.wpIdx = (enemy.wpIdx + 1) % enemy.waypoints.length;
          } else {
            enemy.angle = Math.atan2(wp.y - enemy.y, wp.x - enemy.x);
            enemy.x += Math.cos(enemy.angle) * enemy.speed * dt;
            enemy.y += Math.sin(enemy.angle) * enemy.speed * dt;
          }
        }
      });

      // ──────────────────────────────────────────────
      // 5. UPDATE BOSS ("TITAN-X")
      // ──────────────────────────────────────────────
      if (s.boss && s.boss.hp > 0) {
        const boss = s.boss;
        const bAngle = Math.atan2(s.player.y - boss.y, s.player.x - boss.x);
        boss.angle += (bAngle - boss.angle) * 0.05 * dt;

        // Dual Gatling firing
        const now = performance.now();
        if (now - boss.lastShotTime > 160 && s.player.hp > 0) {
          boss.lastShotTime = now;
          // Left & Right vulcan barrels
          [-18, 18].forEach(offsetY => {
            const bx = boss.x + Math.cos(boss.angle) * 36 - Math.sin(boss.angle) * offsetY;
            const by = boss.y + Math.sin(boss.angle) * 36 + Math.cos(boss.angle) * offsetY;
            s.bullets.push({
              x: bx,
              y: by,
              vx: Math.cos(boss.angle + (Math.random() - 0.5) * 0.1) * 13,
              vy: Math.sin(boss.angle + (Math.random() - 0.5) * 0.1) * 13,
              faction: 'enemy',
              damage: 18,
              life: 55,
              color: '#f97316'
            });
          });
          cyberAudio.playEnemyShot();
        }

        // Homing Missile Salvos every 4s
        if (now - boss.lastMissileTime > 4000 && s.player.hp > 0) {
          boss.lastMissileTime = now;
          for (let m = 0; m < 2; m++) {
            s.missiles.push({
              x: boss.x + (m === 0 ? -30 : 30),
              y: boss.y - 20,
              vx: 0,
              vy: -3,
              homing: true,
              speed: 4.5,
              life: 140
            });
          }
          cyberAudio.playEMP();
        }
      }

      // Update Homing Missiles
      for (let i = s.missiles.length - 1; i >= 0; i--) {
        const m = s.missiles[i];
        if (m.homing) {
          const mAngle = Math.atan2(s.player.y - m.y, s.player.x - m.x);
          m.vx += Math.cos(mAngle) * 0.25 * dt;
          m.vy += Math.sin(mAngle) * 0.25 * dt;
        }
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.life -= dt;

        // Smoke trail
        s.particles.push({
          x: m.x,
          y: m.y,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          life: 12,
          maxLife: 12,
          color: '#fdba74',
          size: 4
        });

        // Hit player
        if (Math.hypot(m.x - s.player.x, m.y - s.player.y) < s.player.radius + 8 && !s.player.isRolling) {
          s.player.hp = Math.max(0, s.player.hp - 35);
          s.shakeAmount = 16;
          cyberAudio.playEMP();
          s.missiles.splice(i, 1);
          continue;
        }

        if (m.life <= 0) s.missiles.splice(i, 1);
      }

      // ──────────────────────────────────────────────
      // 6. UPDATE BULLETS & IMPACTS
      // ──────────────────────────────────────────────
      for (let i = s.bullets.length - 1; i >= 0; i--) {
        const b = s.bullets[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;

        // Wall hit (unless piercing)
        if (checkWallCollision(b.x, b.y, 4)) {
          if (!b.piercing) {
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
        }

        if (b.life <= 0) {
          s.bullets.splice(i, 1);
          continue;
        }

        // Hit player
        if (b.faction === 'enemy' && s.player.hp > 0 && !s.player.isRolling) {
          if (Math.hypot(b.x - s.player.x, b.y - s.player.y) < s.player.radius) {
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
          // Check guards
          for (const guard of s.enemies) {
            if (guard.hp > 0 && Math.hypot(b.x - guard.x, b.y - guard.y) < 18) {
              guard.hp -= b.damage;
              s.shotsHit++;
              cyberAudio.playRicochet();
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
              if (!b.piercing) s.bullets.splice(i, 1);
              break;
            }
          }

          // Check Boss
          if (s.boss && s.boss.hp > 0 && Math.hypot(b.x - s.boss.x, b.y - s.boss.y) < s.boss.radius) {
            s.shotsHit++;
            if (s.boss.shieldActive) {
              // Absorbed by shield!
              cyberAudio.playRicochet();
              for (let p = 0; p < 5; p++) {
                s.particles.push({
                  x: b.x,
                  y: b.y,
                  vx: (Math.random() - 0.5) * 6,
                  vy: (Math.random() - 0.5) * 6,
                  life: 15,
                  maxLife: 15,
                  color: '#06b6d4',
                  size: 3
                });
              }
            } else {
              // Boss damaged
              s.boss.hp -= b.damage;
              cyberAudio.playRicochet();
              for (let p = 0; p < 6; p++) {
                s.particles.push({
                  x: b.x,
                  y: b.y,
                  vx: (Math.random() - 0.5) * 7,
                  vy: (Math.random() - 0.5) * 7,
                  life: 20,
                  maxLife: 20,
                  color: '#f97316',
                  size: 4
                });
              }
            }
            if (!b.piercing) s.bullets.splice(i, 1);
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

      s.shakeAmount *= 0.88;

      // Update HUD telemetry
      setHudStats({
        hp: Math.round(s.player.hp),
        shield: Math.round(s.player.shield),
        stamina: Math.round(s.player.stamina),
        ammo: s.player.ammo,
        reserveAmmo: s.player.reserveAmmo,
        isReloading: s.player.isReloading,
        weaponName: s.weapon.name,
        enemiesRemaining: s.enemies.filter(e => e.hp > 0).length,
        bossHp: s.boss ? Math.max(0, Math.round(s.boss.hp)) : 0,
        bossMaxHp: s.boss ? s.boss.maxHp : 800,
        bossShield: s.boss?.shieldActive ? 100 : 0,
        isBoss: !!s.boss
      });

      // ──────────────────────────────────────────────
      // 7. RENDER HIGH-RES CANVAS
      // ──────────────────────────────────────────────
      ctx.save();
      if (s.shakeAmount > 0.5) {
        ctx.translate((Math.random() - 0.5) * s.shakeAmount, (Math.random() - 0.5) * s.shakeAmount);
      }

      // Tactical floor
      ctx.fillStyle = '#070a10';
      ctx.fillRect(0, 0, 1000, 600);

      // Floor grid lines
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

      // Floor Casings
      ctx.fillStyle = '#f59e0b';
      s.casings.forEach(c => {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.fillRect(-3, -1, 6, 2.5);
        ctx.restore();
      });

      // Walls & Cover
      s.walls.forEach(w => {
        if (w.type === 'crate') {
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(w.x, w.y, w.w, w.h);
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 2;
          ctx.strokeRect(w.x, w.y, w.w, w.h);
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
          for (let lx = w.x + 8; lx < w.x + w.w - 8; lx += 14) {
            ctx.fillStyle = Math.sin(currentTime * 0.005 + lx) > 0 ? '#38bdf8' : '#0369a1';
            ctx.fillRect(lx, w.y + 6, 6, 4);
          }
        } else {
          ctx.fillStyle = '#111827';
          ctx.fillRect(w.x, w.y, w.w, w.h);
          ctx.strokeStyle = '#1f2937';
          ctx.lineWidth = 2;
          ctx.strokeRect(w.x, w.y, w.w, w.h);
        }
      });

      // Lasers
      s.lasers.forEach(l => {
        if (l.active) {
          ctx.save();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 4 + Math.sin(currentTime * 0.02) * 1.5;
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(l.x1, l.y);
          ctx.lineTo(l.x2, l.y);
          ctx.stroke();
          ctx.restore();
        }
      });

      // Terminals
      s.terminals.forEach(term => {
        ctx.save();
        ctx.translate(term.x, term.y);
        ctx.fillStyle = term.completed ? '#065f46' : '#1e1b4b';
        ctx.beginPath();
        ctx.arc(0, 0, term.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = term.completed ? '#10b981' : '#818cf8';
        ctx.lineWidth = 2;
        ctx.shadowColor = term.completed ? '#10b981' : '#6366f1';
        ctx.shadowBlur = 8;
        ctx.stroke();

        ctx.fillStyle = term.completed ? '#34d399' : '#a5b4fc';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(term.completed ? '✓' : '</>', 0, 0);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '10px monospace';
        ctx.fillText(term.label, 0, -term.radius - 8);
        ctx.restore();
      });

      // Turrets
      s.turrets.forEach(turret => {
        ctx.save();
        ctx.translate(turret.x, turret.y);
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = turret.laserColor;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.rotate(turret.angle);
        ctx.fillStyle = '#475569';
        ctx.fillRect(0, -6, 26, 12);
        ctx.fillStyle = turret.laserColor;
        ctx.fillRect(24, -3, 6, 6);

        ctx.strokeStyle = turret.laserColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(26, 0);
        ctx.lineTo(turret.range, 0);
        ctx.stroke();
        ctx.restore();
      });

      // Enemies
      s.enemies.forEach(guard => {
        if (guard.hp <= 0) {
          ctx.save();
          ctx.translate(guard.x, guard.y);
          ctx.rotate(guard.angle);
          ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          return;
        }

        ctx.save();
        ctx.translate(guard.x, guard.y);
        ctx.rotate(guard.angle);

        // Flashlight
        const gl = ctx.createRadialGradient(0, 0, 10, 0, 0, 160);
        gl.addColorStop(0, guard.state === 'COMBAT' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(251, 191, 36, 0.15)');
        gl.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = gl;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 160, -0.4, 0.4);
        ctx.closePath();
        ctx.fill();

        // Body
        ctx.fillStyle = guard.type === 'enforcer' ? '#581c87' : (guard.state === 'COMBAT' ? '#991b1b' : '#334155');
        ctx.beginPath();
        ctx.arc(0, 0, guard.type === 'enforcer' ? 17 : 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = guard.type === 'enforcer' ? '#c084fc' : '#dc2626';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Gun & Laser
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(10, 2, 12, 5);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.7)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(22, 4);
        ctx.lineTo(200, 4);
        ctx.stroke();

        // HP bar
        ctx.rotate(-guard.angle);
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(-16, -26, 32, 5);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-16, -26, (guard.hp / guard.maxHp) * 32, 5);
        ctx.restore();
      });

      // Boss ("Titan-X")
      if (s.boss && s.boss.hp > 0) {
        const boss = s.boss;
        ctx.save();
        ctx.translate(boss.x, boss.y);

        // Rotating Shield Bubble if active
        if (boss.shieldActive) {
          ctx.save();
          ctx.rotate(currentTime * 0.002);
          ctx.strokeStyle = 'rgba(6, 182, 212, 0.8)';
          ctx.lineWidth = 3;
          ctx.shadowColor = '#06b6d4';
          ctx.shadowBlur = 15;
          ctx.setLineDash([14, 8]);
          ctx.beginPath();
          ctx.arc(0, 0, boss.radius + 14, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.rotate(boss.angle);
        // Heavy armor chassis
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.arc(0, 0, boss.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Dual Vulcan Turrets
        ctx.fillStyle = '#374151';
        ctx.fillRect(10, -22, 38, 10);
        ctx.fillRect(10, 12, 38, 10);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(44, -20, 6, 6);
        ctx.fillRect(44, 14, 6, 6);

        // Glowing Core Eye
        ctx.fillStyle = '#ef4444';
        ctx.shadowColor = '#dc2626';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(8, 0, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // Companion Drone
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

      const rot = currentTime * 0.02;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
      ctx.beginPath();
      ctx.moveTo(-16 * Math.cos(rot), -16 * Math.sin(rot));
      ctx.lineTo(16 * Math.cos(rot), 16 * Math.sin(rot));
      ctx.stroke();
      ctx.restore();

      // Player Operative
      if (s.player.hp > 0) {
        ctx.save();
        ctx.translate(s.player.x, s.player.y);
        ctx.rotate(s.player.angle);

        // Flashlight beam
        const flashGrad = ctx.createRadialGradient(15, 0, 5, 15, 0, 300);
        flashGrad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
        flashGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.15)');
        flashGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = flashGrad;
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.arc(15, 0, 300, -0.65, 0.65);
        ctx.closePath();
        ctx.fill();

        // Laser sight
        ctx.strokeStyle = s.weapon.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(22, 6);
        ctx.lineTo(450, 6);
        ctx.stroke();

        // Shield aura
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
        ctx.strokeStyle = s.weapon.color;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Weapon
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(8, 4, 20, 6);
        ctx.fillStyle = s.weapon.color;
        ctx.fillRect(26, 5, 4, 4);

        ctx.restore();
      }

      // Homing Missiles
      s.missiles.forEach(m => {
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(-3, -8, 6, 16);
        ctx.restore();
      });

      // Bullets
      s.bullets.forEach(b => {
        ctx.save();
        ctx.fillStyle = b.color || (b.faction === 'player' ? '#38bdf8' : '#ef4444');
        ctx.shadowColor = b.color || '#38bdf8';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.piercing ? 4.5 : 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Particles
      s.particles.forEach(p => {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / p.maxLife;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Crosshair
      ctx.save();
      ctx.translate(s.mouse.x, s.mouse.y);
      ctx.strokeStyle = s.weapon.color;
      ctx.lineWidth = 1.5;
      const sp = s.player.isSprinting ? 14 : 8;
      ctx.beginPath();
      ctx.arc(0, 0, sp, 0, Math.PI * 2);
      ctx.moveTo(-sp - 6, 0);
      ctx.lineTo(-sp + 2, 0);
      ctx.moveTo(sp - 2, 0);
      ctx.lineTo(sp + 6, 0);
      ctx.moveTo(0, -sp - 6);
      ctx.lineTo(0, -sp + 2);
      ctx.moveTo(0, sp - 2);
      ctx.lineTo(0, sp + 6);
      ctx.stroke();
      ctx.restore();

      // Bullet time slow-mo visual tint
      if (s.bulletTime < 0.5) {
        ctx.fillStyle = 'rgba(6, 182, 212, 0.08)';
        ctx.fillRect(0, 0, 1000, 600);
      }

      ctx.restore();

      animationId = requestAnimationFrame(loop);
    };

    animationId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationId);
  }, [screen, cyberDeckOpen, missionCompleteModal, handleMissionVictory]);

  return (
    <div className="min-h-screen bg-void text-white pt-20 pb-16 px-4 select-none">
      <div className="max-w-6xl mx-auto space-y-4">

        {/* ============================================================== */}
        {/* VIEW 1: CAMPAIGN MISSION SELECT & WEAPON LOADOUT HUB           */}
        {/* ============================================================== */}
        {screen === 'menu' && (
          <div className="space-y-6">
            
            {/* Header Banner */}
            <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-950/60 via-cyan-950/50 to-purple-950/60 border border-cyan-500/30 backdrop-blur-md shadow-2xl flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 text-3xl font-black shadow-lg">
                  ⚡
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                      OFFICIAL GAMEMODE
                    </span>
                    <span className="text-xs text-white/50 font-mono">12 Campaigns &bull; Tactical Action</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
                    CYBER BREACH: BLACK PROTOCOL
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="px-4 py-2 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 font-mono text-sm flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-yellow-400" />
                  <span>{gameState.totalXp} XP</span>
                </div>
                <button
                  onClick={() => navigate('/')}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-white/70 hover:text-white"
                >
                  Return to Hub
                </button>
              </div>
            </div>

            {/* Campaign Missions Map */}
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-mono uppercase tracking-widest text-cyan-400 font-bold flex items-center gap-2">
                  <Target className="w-4 h-4" /> Tactical Operations (Campaign Missions)
                </h2>
                <span className="text-xs text-white/50 font-mono">
                  Completed: {Object.keys(campaign.completedMissions).length} / {MISSIONS.length}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {MISSIONS.map((mission) => {
                  const isUnlocked = campaign.unlockedMissions.includes(mission.id);
                  const isSelected = activeMissionId === mission.id;
                  const stats = campaign.completedMissions[mission.id];

                  return (
                    <motion.div
                      key={mission.id}
                      whileHover={isUnlocked ? { scale: 1.02 } : {}}
                      onClick={() => isUnlocked && setActiveMissionId(mission.id)}
                      className={`p-5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                        isSelected 
                          ? 'bg-cyan-950/40 border-cyan-400 shadow-xl shadow-cyan-950/50' 
                          : isUnlocked 
                          ? 'bg-surface/80 border-white/10 hover:border-white/30' 
                          : 'bg-black/40 border-white/5 opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div>
                        {/* Header badge */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${
                            mission.isBossMission 
                              ? 'bg-red-500/20 text-red-300 border-red-500/40' 
                              : 'bg-white/5 text-white/60 border-white/10'
                          }`}>
                            {mission.difficulty}
                          </span>

                          {stats ? (
                            <div className="flex items-center gap-1 text-yellow-400 text-xs">
                              {Array.from({ length: 3 }).map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`w-3.5 h-3.5 ${i < stats.stars ? 'fill-yellow-400' : 'text-white/20'}`} 
                                />
                              ))}
                            </div>
                          ) : (
                            <span className="text-[10px] font-mono text-cyan-400">+{mission.xpReward} XP</span>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-white flex items-center gap-2">
                          {!isUnlocked && <Lock className="w-4 h-4 text-white/40" />}
                          Mission {mission.id}: {mission.title}
                        </h3>
                        <p className="text-xs text-white/50 line-clamp-2 mt-1.5 leading-relaxed">
                          {mission.briefing}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-white/5 mt-4 flex items-center justify-between text-xs font-mono">
                        <span className="text-white/40">{mission.sector}</span>
                        {isSelected && isUnlocked && (
                          <span className="text-cyan-400 font-bold flex items-center gap-1">
                            SELECTED <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Operative Arsenal / Weapon Loadout */}
            <div className="p-6 rounded-3xl bg-surface/80 border border-white/10 space-y-4">
              <h2 className="text-sm font-mono uppercase tracking-widest text-cyan-400 font-bold flex items-center gap-2">
                <Shield className="w-4 h-4" /> Operative Loadout (Primary Firearm)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {Object.values(WEAPONS).map((w) => {
                  const isUnlocked = campaign.unlockedWeapons.includes(w.id);
                  const isSelected = campaign.selectedWeapon === w.id;

                  return (
                    <div
                      key={w.id}
                      onClick={() => isUnlocked && saveCampaignState({ ...campaign, selectedWeapon: w.id })}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                        isSelected 
                          ? 'bg-cyan-500/20 border-cyan-400 text-white' 
                          : isUnlocked 
                          ? 'bg-black/40 border-white/10 hover:border-white/20 text-white/80' 
                          : 'bg-black/20 border-white/5 opacity-40 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-cyan-300">{w.type}</span>
                        {!isUnlocked && <Lock className="w-3.5 h-3.5 text-white/40" />}
                        {isSelected && <span className="text-xs font-bold text-cyan-400">EQUIPPED</span>}
                      </div>
                      <div className="text-sm font-bold mt-1 text-white">{w.name}</div>
                      <p className="text-[11px] text-white/60 mt-1 leading-snug">{w.desc}</p>
                      <div className="mt-3 pt-2 border-t border-white/5 flex justify-between text-[10px] font-mono text-white/40">
                        <span>Mag: {w.magSize}</span>
                        <span>Dmg: {w.damage}</span>
                        <span>Reserve: {w.reserveAmmo}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Deploy Button */}
              <div className="flex justify-end pt-2">
                <button
                  onClick={() => startMission(activeMissionId)}
                  className="px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-black text-sm uppercase tracking-wider flex items-center gap-3 shadow-xl shadow-cyan-950/60 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  Deploy to Mission {activeMission.id}
                </button>
              </div>
            </div>

          </div>
        )}

        {/* ============================================================== */}
        {/* VIEW 2: ACTIVE TACTICAL COMBAT SIMULATION                      */}
        {/* ============================================================== */}
        {screen === 'playing' && (
          <div className="space-y-3">
            {/* Tactical Control Bar */}
            <div className="p-3.5 rounded-2xl bg-black/60 border border-white/10 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 shadow-xl">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setScreen('menu')}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-white/70 hover:text-white flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Abort Mission
                </button>
                <div className="text-xs font-mono">
                  <span className="text-cyan-400 font-bold">MISSION {activeMission.id}: </span>
                  <span className="text-white font-bold">{activeMission.title}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const muted = cyberAudio.toggleMute();
                    setIsMuted(muted);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono flex items-center gap-1"
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
                  <span>{isMuted ? 'UNMUTE' : 'MUTE SFX'}</span>
                </button>

                <button
                  onClick={() => startMission(activeMissionId)}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono flex items-center gap-1 text-amber-300"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  RESTART
                </button>

                <button
                  onClick={() => {
                    if (activeTerminal) openCyberDeck(activeTerminal);
                    else if (gameRef.current.terminals[0]) openCyberDeck(gameRef.current.terminals[0]);
                  }}
                  className="px-4 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-xs font-mono font-bold text-cyan-300 flex items-center gap-1.5 shadow-lg shadow-cyan-950/50"
                >
                  <TerminalIcon className="w-3.5 h-3.5" />
                  CYBER-DECK [TAB]
                </button>
              </div>
            </div>

            {/* In-Game HUD + Canvas */}
            <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black/80 shadow-2xl">
              
              {/* HUD Telemetry Overlay */}
              <div className="absolute top-3 left-3 right-3 flex items-start justify-between pointer-events-none z-10">
                {/* Health & Armor */}
                <div className="space-y-1.5 bg-black/75 backdrop-blur-md p-3 rounded-xl border border-white/10 text-xs font-mono min-w-[210px]">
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

                  <div className="flex items-center justify-between text-amber-300 pt-0.5">
                    <span>STAMINA</span>
                    <span>{hudStats.stamina}%</span>
                  </div>
                  <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                    <div className="bg-amber-400 h-full transition-all" style={{ width: `${hudStats.stamina}%` }} />
                  </div>
                </div>

                {/* Boss Health Bar if Boss Mission */}
                {hudStats.isBoss && (
                  <div className="bg-black/80 backdrop-blur-md p-3 rounded-xl border border-red-500/40 text-xs font-mono min-w-[280px] text-center space-y-1">
                    <div className="flex items-center justify-between text-red-400 font-bold">
                      <span>⚡ TITAN-X WAR-MECH</span>
                      <span>{hudStats.bossHp} / {hudStats.bossMaxHp}</span>
                    </div>
                    <div className="w-full bg-white/10 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-red-600 h-full transition-all" style={{ width: `${(hudStats.bossHp / hudStats.bossMaxHp) * 100}%` }} />
                    </div>
                    <div className="text-[10px] text-white/60">
                      {hudStats.bossShield > 0 ? (
                        <span className="text-cyan-400 animate-pulse font-bold">SHIELD ACTIVE (HACK CAPACITOR TO COLLAPSE)</span>
                      ) : (
                        <span className="text-emerald-400 font-bold">SHIELD COMPROMISED! VULNERABLE!</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Ammo & Weapon */}
                <div className="bg-black/75 backdrop-blur-md p-3 rounded-xl border border-white/10 text-xs font-mono text-right min-w-[150px]">
                  <div className="text-white/40 text-[10px] uppercase">{hudStats.weaponName}</div>
                  <div className="text-2xl font-black text-cyan-400 tracking-wider">
                    {hudStats.isReloading ? (
                      <span className="text-amber-400 text-sm animate-pulse">RELOADING...</span>
                    ) : (
                      `${hudStats.ammo} / ${hudStats.reserveAmmo}`
                    )}
                  </div>
                  <div className="text-[10px] text-red-400 pt-0.5">
                    Hostiles: {hudStats.enemiesRemaining}
                  </div>
                </div>
              </div>

              {/* Terminal Proximity Alert Prompt */}
              {activeTerminal && !cyberDeckOpen && (
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 pointer-events-auto">
                  <button
                    onClick={() => openCyberDeck(activeTerminal)}
                    className="px-6 py-3 rounded-full bg-cyan-500 hover:bg-cyan-400 text-black font-black font-mono text-sm shadow-2xl shadow-cyan-500/50 flex items-center gap-2 animate-bounce transition-all cursor-pointer"
                  >
                    <TerminalIcon className="w-5 h-5" />
                    <span>PRESS [E] TO HACK {activeTerminal.label}</span>
                  </button>
                </div>
              )}

              {/* Game Over Modal */}
              {gameOverModal && (
                <div className="absolute inset-0 bg-red-950/85 backdrop-blur-md z-20 flex items-center justify-center p-6 text-center">
                  <div className="max-w-md w-full bg-surface border border-red-500/40 p-6 rounded-3xl shadow-2xl space-y-4">
                    <div className="w-16 h-16 rounded-full bg-red-500/20 border border-red-500 flex items-center justify-center mx-auto text-red-400 text-3xl">
                      💀
                    </div>
                    <h2 className="text-2xl font-black text-red-400">OPERATIVE DOWN</h2>
                    <p className="text-sm text-white/70">
                      Shield collapsed under sustained enemy fire. Use <span className="text-white font-mono">[SPACE]</span> to combat roll away or reprogram defense turrets to cover you!
                    </p>
                    <div className="flex gap-3 justify-center pt-2">
                      <button
                        onClick={() => startMission(activeMissionId)}
                        className="px-5 py-2.5 rounded-xl bg-red-500 hover:bg-red-400 text-white font-bold text-sm shadow-lg shadow-red-900/50 cursor-pointer"
                      >
                        Redeploy Operative
                      </button>
                      <button
                        onClick={() => setScreen('menu')}
                        className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-mono text-sm cursor-pointer"
                      >
                        Mission Select
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Mission Complete Modal */}
              {missionCompleteModal && (
                <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-20 flex items-center justify-center p-6 text-center">
                  <div className="max-w-md w-full bg-surface border border-emerald-500/40 p-6 rounded-3xl shadow-2xl space-y-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center mx-auto text-emerald-400 text-3xl">
                      🏆
                    </div>
                    <h2 className="text-2xl font-black text-white">MISSION ACCOMPLISHED!</h2>
                    <p className="text-sm text-white/70">
                      Objectives cleared! Sector security compromised and data secured.
                    </p>

                    <div className="flex justify-center gap-2 py-1 text-yellow-400">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-6 h-6 ${i < missionStats.stars ? 'fill-yellow-400' : 'text-white/20'}`} 
                        />
                      ))}
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-xs font-mono grid grid-cols-2 gap-2 text-left">
                      <div>Time Elapsed: <span className="text-cyan-300 font-bold">{missionStats.time}s</span></div>
                      <div>Accuracy: <span className="text-cyan-300 font-bold">{missionStats.accuracy}%</span></div>
                      <div>XP Awarded: <span className="text-yellow-300 font-bold">+{activeMission.xpReward} XP</span></div>
                      <div>Shots Fired: <span className="text-white font-bold">{missionStats.shotsFired}</span></div>
                    </div>

                    <div className="flex gap-3 justify-center pt-2">
                      {activeMissionId < MISSIONS.length && (
                        <button
                          onClick={() => {
                            setActiveMissionId(activeMissionId + 1);
                            startMission(activeMissionId + 1);
                          }}
                          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm shadow-lg shadow-emerald-900/50 cursor-pointer"
                        >
                          Next Mission &rarr;
                        </button>
                      )}
                      <button
                        onClick={() => setScreen('menu')}
                        className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-mono text-sm cursor-pointer"
                      >
                        Campaign Map
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Canvas Rendering Context */}
              <canvas
                ref={canvasRef}
                width={1000}
                height={600}
                className="w-full h-auto block cursor-crosshair"
              />
            </div>

            {/* Controls Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                <span className="text-cyan-400 font-bold block">WASD</span>
                <span className="text-white/60">Tactical movement</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                <span className="text-cyan-400 font-bold block">AIM & CLICK</span>
                <span className="text-white/60">Fire equipped weapon</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                <span className="text-cyan-400 font-bold block">SHIFT / SPACE / R</span>
                <span className="text-white/60">Sprint / Roll / Reload</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                <span className="text-cyan-400 font-bold block">[TAB] / [E] / 1-2-3</span>
                <span className="text-white/60">Cyber-Deck / Quick Switch</span>
              </div>
            </div>

            {/* Cyber-Deck Live Code Editor Drawer */}
            <AnimatePresence>
              {cyberDeckOpen && activeTerminal && (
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
                          {activeTerminal.label}
                          <span className="text-xs px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                            TACTICAL SLOW-MO (0.15x)
                          </span>
                        </h3>
                        <p className="text-xs text-white/50">{activeTerminal.instructions}</p>
                      </div>
                    </div>

                    <button
                      onClick={closeCyberDeck}
                      className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-mono text-white/70"
                    >
                      RESUME COMBAT [ESC]
                    </button>
                  </div>

                  {/* Code Area */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2 space-y-2">
                      <div className="text-xs font-mono text-white/50 flex justify-between">
                        <span>{activeTerminal.scriptFile || 'script.js'}</span>
                        <span>JavaScript (ES6)</span>
                      </div>
                      <textarea
                        value={currentCode}
                        onChange={(e) => setCurrentCode(e.target.value)}
                        rows={8}
                        className="w-full p-3 rounded-xl bg-black/85 border border-cyan-500/30 text-cyan-300 font-mono text-xs focus:outline-none focus:border-cyan-400 resize-none shadow-inner"
                        spellCheck={false}
                      />
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] text-white/40">Tip: Click Execute to run your script and neutralize security!</span>
                        <button
                          onClick={executeCode}
                          className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black font-bold font-mono text-xs shadow-lg shadow-cyan-950/60 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          EXECUTE CODE
                        </button>
                      </div>
                    </div>

                    {/* Console Telemetry */}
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

          </div>
        )}

      </div>
    </div>
  );
}

