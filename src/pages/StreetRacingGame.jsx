import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  Music,
  Camera,
  Maximize2,
  Minimize2,
  Zap,
  Gauge,
  Shield,
  Smartphone,
  Sparkles,
  Sliders,
  Wrench,
  Keyboard,
  CheckCircle2,
  ShoppingBag,
  MapPinned,
  Coins,
  Users,
  Copy,
} from 'lucide-react';
import * as THREE from 'three';
import { useGame } from '../context/GameContext';
import { RacingAudio } from '../games/street-racing/audio';
import { createRacingTextures } from '../games/street-racing/textures';
import {
  createSportsCar,
  createTrafficVehicle,
  createRampMesh,
  createCoinMesh,
  createObstacleMesh,
  createPitStopMesh,
} from '../games/street-racing/models';
import {
  createPitChallenge,
  getNextPitStepDistance,
  FIRST_PIT_DISTANCE,
} from '../games/street-racing/pitstop';
import {
  ROAD_HALF,
  LANE_CENTERS,
  CHUNK_LEN,
  getRoadX,
  getRoadY,
  getRoadDX,
  getRoadYaw,
  getRoadPitch,
  getBiomeAtZ,
  getBiomeLabel,
  TRACK_PRESETS,
  setActiveTrack,
  applyTrackTheme,
  createGarageShowroom,
  createRacingSky,
  createEnvironmentMaterials,
  createRoadChunk,
} from '../games/street-racing/environment';
import {
  CAR_PRESETS,
  COSMETIC_ITEMS,
  GARAGE_KEY,
  getCarCustomization,
  getInitialGarage,
} from '../games/street-racing/catalog';
import { useRacingMultiplayer } from '../games/street-racing/useRacingMultiplayer';

// ═══════════════════════════════════════════════════════════
//  CONSTANTS & PHYSICS TUNING
// ═══════════════════════════════════════════════════════════
const BEST_SCORE_KEY = 'street_racing_ultimate_hs';
const MAX_ARMOR = 3;
const BOT_RACE_DISTANCE = 1800;
const MULTIPLAYER_SETTINGS_KEY = 'street_racing_multiplayer_settings_v1';
const BOT_RACERS = [
  { id: 'nova', name: 'Nova', color: 0x38bdf8, laneX: -6.1, speed: 47 },
  { id: 'drift', name: 'Drift', color: 0xa78bfa, laneX: -2.05, speed: 52 },
  { id: 'apex', name: 'Apex', color: 0xfbbf24, laneX: 6.1, speed: 57 },
];
const BASE_TOP_SPEED = 84;   // ~240 km/h
const NITRO_TOP_SPEED = 116; // ~330 km/h
const NITRO_REGEN_INTERVAL = 15; // seconds per nitro regeneration
const CAMERA_MODES = ['chase', 'hood', 'bumper'];
const getHighQualityPixelRatio = () => Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2);

function normalizeMultiplayerServerUrl(value) {
  const input = value.trim();
  if (!input) return '';

  try {
    const url = new URL(input.includes('://') ? input : `ws://${input}`);
    if (url.protocol === 'http:') url.protocol = 'ws:';
    else if (url.protocol === 'https:') url.protocol = 'wss:';
    else if (url.protocol !== 'ws:' && url.protocol !== 'wss:') return '';
    if (!url.hostname) return '';
    if (!url.pathname || url.pathname === '/') url.pathname = '/multiplayer';
    return url.toString();
  } catch {
    return '';
  }
}

function normalizeInviteBaseUrl(value) {
  const input = value.trim();
  if (!input) return '';

  try {
    const url = new URL(input.includes('://') ? input : `http://${input}`);
    if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !url.hostname) return '';
    return `${url.origin}${url.pathname.replace(/\/+$/, '')}`;
  } catch {
    return '';
  }
}

function makeInviteLink(roomId, baseUrl) {
  const inviteUrl = new URL(baseUrl);
  const basePath = inviteUrl.pathname.replace(/\/+$/, '');
  inviteUrl.pathname = `${basePath}/street-racing` || '/street-racing';
  inviteUrl.search = '';
  inviteUrl.hash = '';
  inviteUrl.searchParams.set('room', roomId);
  return inviteUrl.toString();
}

function isLocalInviteBaseUrl(value) {
  try {
    const hostname = new URL(value).hostname;
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
  } catch {
    return false;
  }
}

function isPagesDeploymentBuild() {
  return import.meta.env.VITE_PAGES_DEPLOY === 'true' || import.meta.env.BASE_URL !== '/';
}

function getDefaultMultiplayerServerUrl() {
  const configuredUrl = import.meta.env.VITE_MULTIPLAYER_URL;
  if (configuredUrl) return normalizeMultiplayerServerUrl(configuredUrl) || configuredUrl;
  if (isPagesDeploymentBuild()) return '';

  const url = new URL('/multiplayer', window.location.href);
  if (import.meta.env.DEV) {
    url.port = '3001';
    url.protocol = 'ws:';
  } else {
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  }
  return url.toString();
}

function getInitialMultiplayerSettings() {
  const defaultInviteBaseUrl = new URL(import.meta.env.BASE_URL, window.location.origin).toString();
  const defaults = {
    enabled: !isPagesDeploymentBuild() || Boolean(import.meta.env.VITE_MULTIPLAYER_URL),
    serverUrl: getDefaultMultiplayerServerUrl(),
    inviteBaseUrl: import.meta.env.VITE_PUBLIC_APP_URL
      ? normalizeInviteBaseUrl(import.meta.env.VITE_PUBLIC_APP_URL) || defaultInviteBaseUrl
      : defaultInviteBaseUrl,
  };
  try {
    const saved = JSON.parse(localStorage.getItem(MULTIPLAYER_SETTINGS_KEY) || 'null');
    if (!saved || typeof saved !== 'object') return defaults;
    return {
      enabled: typeof saved.enabled === 'boolean' ? saved.enabled : defaults.enabled,
      serverUrl: normalizeMultiplayerServerUrl(saved.serverUrl) || defaults.serverUrl,
      inviteBaseUrl: normalizeInviteBaseUrl(saved.inviteBaseUrl) || defaults.inviteBaseUrl,
    };
  } catch {
    return defaults;
  }
}

export default function StreetRacingGame() {
  const navigate = useNavigate();
  const { dispatch: gameDispatch } = useGame();

  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const audioRef = useRef(new RacingAudio());

  // ── UI & GAME STATE ────────────────────────────────────
  const [loadingPct, setLoadingPct] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [phase, setPhase] = useState('menu'); // 'menu' | 'countdown' | 'playing' | 'paused' | 'gameover'
  const [raceMode, setRaceMode] = useState('solo');
  const [botStandings, setBotStandings] = useState([]);
  const [raceResult, setRaceResult] = useState('');
  const [countdownText, setCountdownText] = useState('3');
  const [garage, setGarage] = useState(getInitialGarage);
  const [showGarage, setShowGarage] = useState(false);
  const [shopTab, setShopTab] = useState('cars');
  const [garageMode, setGarageMode] = useState('garage');
  const [tuneTab, setTuneTab] = useState('paint');
  const [lastRaceCoins, setLastRaceCoins] = useState(0);
  const selectedCarIdx = Math.max(0, CAR_PRESETS.findIndex((car) => car.id === garage.selectedCarId));
  const selectedCar = CAR_PRESETS[selectedCarIdx] || CAR_PRESETS[0];
  const currentPaintHex = getCarCustomization(garage).paintHex ?? selectedCar.color;
  const playerColorHex = `#${Number(currentPaintHex).toString(16).padStart(6, '0').slice(-6)}`;
  const [cameraMode, setCameraMode] = useState('chase');
  const [graphicsQuality, setGraphicsQuality] = useState(() => {
    const lowMem = typeof navigator !== 'undefined' && navigator.deviceMemory && navigator.deviceMemory <= 4;
    return lowMem ? 'low' : 'high';
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fxMuted, setFxMuted] = useState(false);
  const [musicMuted, setMusicMuted] = useState(false);
  const [showTouchControls, setShowTouchControls] = useState(() => {
    if (typeof window === 'undefined') return false;
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 900;
  });

  // Live HUD State (throttled neatly to React or updated cleanly for crisp DOM gauges)
  const [hud, setHud] = useState({
    score: 0,
    kmh: 0,
    gear: 1,
    rpmRatio: 0.2,
    nitro: 100,
    nitroRegenIn: NITRO_REGEN_INTERVAL,
    nitroActive: false,
    drifting: false,
    distance: 0,
    armor: MAX_ARMOR,
    multiplier: 1.0,
    coins: 0,
    nearMisses: 0,
    maxKmh: 0,
    nextPitDist: FIRST_PIT_DISTANCE,
    pitCount: 0,
    biome: '🌅 Sunset Coastway',
  });
  const [pitHud, setPitHud] = useState(null);
  const [eventBanner, setEventBanner] = useState(null);
  const [highScore, setHighScore] = useState(() => {
    try {
      return parseInt(localStorage.getItem(BEST_SCORE_KEY) || '0', 10);
    } catch {
      return 0;
    }
  });
  const [isNewRecord, setIsNewRecord] = useState(false);

  // Synced mutable refs for 60fps loop
  const phaseRef = useRef(phase);
  const raceModeRef = useRef(raceMode);
  const resumePhaseRef = useRef('playing');
  const camModeRef = useRef(cameraMode);
  const qualityRef = useRef(graphicsQuality);
  const carIdxRef = useRef(selectedCarIdx);
  const threeRef = useRef(null);
  const simRef = useRef(null);
  const pitRef = useRef(null);
  const pitMobileInputRef = useRef(null);
  const bannerTimerRef = useRef(null);
  const countdownTimersRef = useRef([]);
  const highScoreRef = useRef(highScore);
  const pressedPhysicalKeysRef = useRef(new Set());
  const particlePoolsRef = useRef({ smoke: [], spark: [], skid: [] });
  const showGarageRef = useRef(showGarage);
  const [showMultiplayerLobby, setShowMultiplayerLobby] = useState(false);
  const [playerName, setPlayerName] = useState(() => `Racer ${Math.floor(100 + Math.random() * 900)}`);
  const [joinCode, setJoinCode] = useState('');
  const [inviteCopyStatus, setInviteCopyStatus] = useState('');
  const [multiplayerSettings, setMultiplayerSettings] = useState(getInitialMultiplayerSettings);
  const [multiplayerSettingsDraft, setMultiplayerSettingsDraft] = useState(multiplayerSettings);
  const [multiplayerSettingsMessage, setMultiplayerSettingsMessage] = useState('');
  const [multiplayerTestStatus, setMultiplayerTestStatus] = useState('idle');
  const multiplayerStartAtRef = useRef(null);
  const inviteRoomHandledRef = useRef(false);
  showGarageRef.current = showGarage;
  raceModeRef.current = raceMode;
  const multiplayer = useRacingMultiplayer(multiplayerSettings);
  const multiplayerRef = useRef(multiplayer);
  multiplayerRef.current = multiplayer;

  useEffect(() => {
    highScoreRef.current = highScore;
  }, [highScore]);

  useEffect(() => {
    try {
      localStorage.setItem(GARAGE_KEY, JSON.stringify(garage));
    } catch (error) {
      console.error('Unable to save racing garage progress.', error);
    }
  }, [garage]);

  const saveMultiplayerSettings = useCallback(() => {
    const serverUrl = normalizeMultiplayerServerUrl(multiplayerSettingsDraft.serverUrl);
    const inviteBaseUrl = normalizeInviteBaseUrl(multiplayerSettingsDraft.inviteBaseUrl);
    if (!inviteBaseUrl || (multiplayerSettingsDraft.enabled && !serverUrl) ||
      (multiplayerSettingsDraft.serverUrl.trim() && !serverUrl)) {
      setMultiplayerSettingsMessage('Enter valid WebSocket and shareable app URLs before saving.');
      return;
    }

    const nextSettings = {
      enabled: multiplayerSettingsDraft.enabled,
      serverUrl,
      inviteBaseUrl,
    };
    try {
      localStorage.setItem(MULTIPLAYER_SETTINGS_KEY, JSON.stringify(nextSettings));
    } catch (error) {
      console.error('Unable to save multiplayer settings.', error);
      setMultiplayerSettingsMessage('Settings could not be saved in this browser.');
      return;
    }

    setMultiplayerSettings(nextSettings);
    setMultiplayerSettingsDraft(nextSettings);
    setMultiplayerSettingsMessage(
      nextSettings.enabled
        ? 'Settings saved. Use Test connection or create an invite room.'
        : 'Multiplayer is disabled. Your current room will be disconnected.'
    );
  }, [multiplayerSettingsDraft]);

  const testMultiplayerServer = useCallback(() => {
    const serverUrl = normalizeMultiplayerServerUrl(multiplayerSettingsDraft.serverUrl);
    if (!serverUrl) {
      setMultiplayerTestStatus('error');
      setMultiplayerSettingsMessage('Enter a valid server address before testing the connection.');
      return;
    }

    setMultiplayerTestStatus('testing');
    setMultiplayerSettingsMessage('');
    multiplayer.testConnection(serverUrl).then(() => {
      setMultiplayerTestStatus('connected');
      setMultiplayerSettingsMessage('Server connection successful.');
    }).catch((error) => {
      setMultiplayerTestStatus('error');
      setMultiplayerSettingsMessage(error.message || 'Could not connect to that server.');
    });
  }, [multiplayer.testConnection, multiplayerSettingsDraft.serverUrl]);

  const createRaceRoom = useCallback(() => {
    raceModeRef.current = 'online';
    setRaceMode('online');
    setShowMultiplayerLobby(true);
    if (!multiplayerSettings.enabled) {
      setMultiplayerSettingsMessage('Enable multiplayer in this panel before creating or joining a room.');
      return;
    }
    multiplayer.clearError();
    multiplayer.createRoom(playerName, playerColorHex, garage.selectedMapId).catch((error) => {
      console.error('Unable to create the racing room.', error);
    });
  }, [garage.selectedMapId, multiplayer.clearError, multiplayer.createRoom, multiplayerSettings.enabled, playerColorHex, playerName]);

  const joinRaceRoom = useCallback((roomId) => {
    const normalizedRoomId = roomId.trim().toUpperCase();
    if (!normalizedRoomId) return;
    raceModeRef.current = 'online';
    setRaceMode('online');
    setJoinCode(normalizedRoomId);
    setShowMultiplayerLobby(true);
    if (!multiplayerSettings.enabled) {
      setMultiplayerSettingsMessage('Enable multiplayer in this panel before creating or joining a room.');
      return;
    }
    multiplayer.clearError();
    multiplayer.joinRoom(normalizedRoomId, playerName, playerColorHex).catch((error) => {
      console.error('Unable to join the racing room.', error);
    });
  }, [multiplayer.clearError, multiplayer.joinRoom, multiplayerSettings.enabled, playerColorHex, playerName]);

  useEffect(() => {
    if (inviteRoomHandledRef.current) return;
    if (!multiplayerSettings.enabled) return;
    const inviteRoomId = new URLSearchParams(window.location.search).get('room');
    if (!inviteRoomId) return;
    const timer = setTimeout(() => {
      if (inviteRoomHandledRef.current) return;
      inviteRoomHandledRef.current = true;
      joinRaceRoom(inviteRoomId);
    }, 0);
    return () => clearTimeout(timer);
  }, [joinRaceRoom, multiplayerSettings.enabled]);

  const copyInviteLink = useCallback(async () => {
    if (!multiplayer.room) return;
    const inviteUrl = makeInviteLink(multiplayer.room.roomId, multiplayerSettings.inviteBaseUrl);
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setInviteCopyStatus('Invite link copied.');
    } catch (error) {
      console.error('Unable to copy the racing invite link.', error);
      setInviteCopyStatus('Copy the link from the field above.');
    }
  }, [multiplayer.room, multiplayerSettings.inviteBaseUrl]);

  const awardRaceCoins = useCallback((score, pickups) => {
    const earnedCoins = Math.floor(score / 10) + pickups;
    setLastRaceCoins(earnedCoins);
    setGarage((current) => ({ ...current, coins: current.coins + earnedCoins }));
  }, []);

  // Real-time keyboard & touch input state
  const inputRef = useRef({
    up: false,
    down: false,
    left: false,
    right: false,
    drift: false,
    nitro: false,
  });

  useEffect(() => {
    phaseRef.current = phase;
    if (phase === 'paused' || phase === 'gameover' || phase === 'menu') {
      audioRef.current.silenceLoops();
      audioRef.current.stopMusic();
    } else if (phase === 'playing' && !musicMuted) {
      audioRef.current.startMusic();
    }
  }, [phase, musicMuted]);

  useEffect(() => {
    camModeRef.current = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    const t = threeRef.current;
    const container = containerRef.current;
    if (!t?.renderer || !container) return;
    const width = Math.max(320, container.clientWidth || 960);
    const height = Math.max(180, container.clientHeight || 540);
    const renderWidth = showGarage ? Math.round(width * 0.43) : width;
    t.camera.aspect = renderWidth / height;
    t.camera.updateProjectionMatrix();
    t.renderer.setSize(renderWidth, height, false);
  }, [showGarage]);

  useEffect(() => {
    qualityRef.current = graphicsQuality;
    const t = threeRef.current;
    if (t?.renderer) {
      const low = graphicsQuality === 'low';
      t.renderScale = 1;
      t.renderer.setPixelRatio(low ? 1 : getHighQualityPixelRatio());
      t.renderer.shadowMap.enabled = !low;
      t.renderer.shadowMap.needsUpdate = !low;
    }
  }, [graphicsQuality]);

  useEffect(() => {
    audioRef.current.fxMuted = fxMuted;
    audioRef.current.musicMuted = musicMuted;
    if (musicMuted) audioRef.current.stopMusic();
    else if (phaseRef.current === 'playing') audioRef.current.startMusic();
  }, [fxMuted, musicMuted]);

  // Cleanup audio on page unmount + tab switch / blur
  useEffect(() => {
    const audio = audioRef.current;
    const onVisChange = () => {
      if (document.hidden) {
        audio.stopMusic();
        audio.silenceLoops();
        if (phaseRef.current === 'playing' || phaseRef.current === 'pitstop') {
          resumePhaseRef.current = phaseRef.current;
          setPhase('paused');
        }
      }
    };
    const onBlur = () => {
      audio.stopMusic();
      audio.silenceLoops();
      pressedPhysicalKeysRef.current.clear();
      inputRef.current = { up: false, down: false, left: false, right: false, drift: false, nitro: false };
    };
    document.addEventListener('visibilitychange', onVisChange);
    window.addEventListener('blur', onBlur);
    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      window.removeEventListener('blur', onBlur);
      audio.destroy();
    };
  }, []);

  const showFloatingEvent = useCallback((label, colorClass = 'text-amber-300') => {
    setEventBanner({ id: Date.now(), label, colorClass });
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = setTimeout(() => setEventBanner(null), 1350);
  }, []);

  // Fullscreen Toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFs = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFs);
    return () => document.removeEventListener('fullscreenchange', handleFs);
  }, []);

  // Rebuild the preview and player car when the selected ride or tune changes.
  useEffect(() => {
    carIdxRef.current = selectedCarIdx;
    const t = threeRef.current;
    if (!t || !t.scene) return;
    if (t.playerCar) {
      t.scene.remove(t.playerCar);
      t.playerCar.traverse((o) => {
        if (o.isMesh) {
          o.geometry?.dispose?.();
          if (Array.isArray(o.material)) o.material.forEach((m) => m?.dispose?.());
          else o.material?.dispose?.();
        }
      });
    }
    const preset = CAR_PRESETS[selectedCarIdx] || CAR_PRESETS[0];
    const car = createSportsCar(preset.color, t.textures, qualityRef.current === 'low', getCarCustomization(garage));
    t.playerCar = car;
    t.scene.add(car);
    if (simRef.current) {
      car.position.set(simRef.current.worldX, simRef.current.worldY, simRef.current.z);
      car.rotation.order = 'YXZ';
    }
  }, [selectedCarIdx, garage.equipped]);

  // ── PIT STOP STATE HELPERS ──────────────────────────────
  const syncPitHud = useCallback((ps) => {
    if (!ps) {
      setPitHud(null);
      return;
    }
    const totalAttempts = ps.correctChars + ps.mistakes;
    const accuracy = totalAttempts > 0 ? Math.round((ps.correctChars / totalAttempts) * 100) : 100;
    const elapsedSec = ps.typingStarted ? Math.max(0.75, ps.activeTypingMs / 1000) : 0;
    const wpm = elapsedSec > 0 ? Math.min(240, Math.round((ps.correctChars / 5) / (elapsedSec / 60))) : 0;
    const totalChars = ps.challenge.totalChars || 1;
    const progressPct = Math.min(100, Math.round((ps.correctChars / totalChars) * 100));

    setPitHud({
      pitNumber: ps.challenge.pitNumber,
      tierName: ps.challenge.tierName,
      badgeClass: ps.challenge.badgeClass,
      difficultyDesc: ps.challenge.difficultyDesc,
      steps: ps.challenge.steps,
      stepIdx: ps.stepIdx,
      typed: ps.typed,
      progressPct,
      mistakes: ps.mistakes,
      wpm,
      accuracy,
      errorRecent: Boolean(ps.lastErrorAt && performance.now() - ps.lastErrorAt < 260),
      settling: ps.settleTimer > 0,
      outcome: ps.outcome,
      summary: ps.summary,
    });
  }, []);

  const resolvePitStop = useCallback(
    (s, ps) => {
      if (!ps || ps.outcome) return;
      ps.outcome = 'success';
      ps.exitTimer = 1.25;

      const totalAttempts = ps.correctChars + ps.mistakes;
      const accuracy = totalAttempts > 0 ? Math.round((ps.correctChars / totalAttempts) * 100) : 100;
      const elapsedSec = Math.max(0.8, ps.activeTypingMs / 1000);
      const wpm = ps.typingStarted ? Math.min(240, Math.round((ps.correctChars / 5) / (elapsedSec / 60))) : 0;

      audioRef.current.playPitSuccess();
      const t = threeRef.current;
      if (t?.emitSparks) t.emitSparks(s, s.worldX, s.worldY + 0.3, s.z, 14);

      let summary;
      if (accuracy >= 95 && wpm >= 35) {
        summary = {
          grade: 'S+',
          label: 'LIGHTNING PIT CREW',
          bonusPts: Math.round(450 * ps.challenge.pitNumber * (accuracy / 100)),
          shieldGain: 1,
          launchSpeed: 76,
          wpm,
          accuracy,
        };
      } else if (accuracy >= 85) {
        summary = {
          grade: 'A',
          label: 'TURBO SERVICE',
          bonusPts: Math.round(320 * ps.challenge.pitNumber * (accuracy / 100)),
          shieldGain: 1,
          launchSpeed: 64,
          wpm,
          accuracy,
        };
      } else {
        summary = {
          grade: 'B',
          label: 'PIT CLEARED',
          bonusPts: Math.round(220 * ps.challenge.pitNumber),
          shieldGain: 1,
          launchSpeed: 54,
          wpm,
          accuracy,
        };
      }

      s.pitSuccessCount = (s.pitSuccessCount || 0) + 1;
      ps.summary = summary;
      syncPitHud(ps);
    },
    [syncPitHud]
  );

  const enterPitStop = useCallback(
    (pit, s) => {
      const t = threeRef.current;
      // Clear any traffic or obstacles immediately around pit bay for clean entry & exit
      if (t?.scene) {
        for (let i = s.traffic.length - 1; i >= 0; i--) {
          if (Math.abs(s.traffic[i].z - pit.z) < 34) {
            t.scene.remove(s.traffic[i].mesh);
            s.traffic.splice(i, 1);
          }
        }
        for (let i = s.obstacles.length - 1; i >= 0; i--) {
          if (Math.abs(s.obstacles[i].z - pit.z) < 34) {
            t.scene.remove(s.obstacles[i].mesh);
            s.obstacles.splice(i, 1);
          }
        }
      }

      inputRef.current = { up: false, down: false, left: false, right: false, drift: false, nitro: false };
      audioRef.current.playPitEnter();

      const challenge = createPitChallenge(pit.pitNumber, s.distance);
      const ps = {
        pit,
        challenge,
        stepIdx: 0,
        typed: 0,
        mistakes: 0,
        correctChars: 0,
        activeTypingMs: 0,
        typingStarted: false,
        settleTimer: 0.34,
        outcome: null,
        exitTimer: 0,
        summary: null,
        lastErrorAt: 0,
        blockedKeys: new Set(pressedPhysicalKeysRef.current),
        hudSyncAccum: 0,
      };
      pitRef.current = ps;

      s.activePit = pit;
      s.pitTargetZ = pit.z - 2.6;
      s.pitTargetLaneX = 4.6;
      s.pitEntryStartZ = s.z;
      s.pitEntryStartLaneX = s.laneX;
      s.drifting = false;
      s.nitroActive = false;

      syncPitHud(ps);
      phaseRef.current = 'pitstop';
      resumePhaseRef.current = 'pitstop';
      setPhase('pitstop');
    },
    [syncPitHud]
  );

  const handlePitCharInput = useCallback(
    (rawChar) => {
      const ps = pitRef.current;
      const s = simRef.current;
      if (!ps || !s || ps.outcome || phaseRef.current !== 'pitstop') return;
      if (!rawChar || rawChar.length !== 1) return;

      if (ps.blockedKeys.has(rawChar.toLowerCase())) return;

      const step = ps.challenge.steps[ps.stepIdx];
      if (!step) return;
      const expectedChar = step.prompt[ps.typed];

      if (rawChar === expectedChar) {
        if (!ps.typingStarted) ps.typingStarted = true;
        ps.typed += 1;
        ps.correctChars += 1;
        audioRef.current.playKeyHit(ps.typed);

        const t = threeRef.current;
        if (ps.typed % 3 === 0 && t?.emitSmoke) {
          t.emitSmoke(s, s.worldX + (Math.random() > 0.5 ? 0.9 : -0.9), s.worldY, s.z + 1.1, 1);
        }

        if (ps.typed >= step.prompt.length) {
          if (ps.stepIdx + 1 < ps.challenge.steps.length) {
            ps.stepIdx += 1;
            ps.typed = 0;
            audioRef.current.playPitStepDone();
            if (t?.emitSparks) t.emitSparks(s, s.worldX + 0.9, s.worldY + 0.3, s.z, 6);
          } else {
            resolvePitStop(s, ps);
          }
        }
        syncPitHud(ps);
      } else if (ps.settleTimer <= 0.08) {
        ps.mistakes += 1;
        ps.lastErrorAt = performance.now();
        audioRef.current.playKeyError();
        syncPitHud(ps);
      }
    },
    [resolvePitStop, syncPitHud]
  );

  // ── RESET / BUILD TRACK ENTITIES ───────────────────────
  const resetRaceWorld = useCallback(({ laneX = 2.05, startZ = 0 } = {}) => {
    const t = threeRef.current;
    const prev = simRef.current;
    if (!t) return;

    if (prev) {
      prev.chunks.forEach((c) => {
        t.scene.remove(c);
        c.userData?.dispose?.();
      });
      prev.pits?.forEach((p) => {
        t.scene.remove(p.mesh);
        p.mesh.userData?.dispose?.();
      });
      prev.traffic.forEach((tr) => t.scene.remove(tr.mesh));
      prev.bots?.forEach((bot) => t.scene.remove(bot.mesh));
      prev.pickups.forEach((pk) => t.scene.remove(pk.mesh));
      prev.obstacles.forEach((ob) => t.scene.remove(ob.mesh));
      prev.ramps.forEach((rm) => t.scene.remove(rm.mesh));
      prev.particles.forEach((pt) => {
        t.scene.remove(pt.mesh);
        pt.mesh.visible = false;
        particlePoolsRef.current[pt.kind]?.push(pt.mesh);
      });
      prev.skids.forEach((sk) => {
        t.scene.remove(sk.mesh);
        sk.mesh.visible = false;
        particlePoolsRef.current.skid.push(sk.mesh);
      });
    }

    pitRef.current = null;
    setPitHud(null);

    const chunks = [];
    for (let i = -2; i < 16; i++) {
      const zStart = -i * CHUNK_LEN;
      const chunk = createRoadChunk(zStart, t.envMats, qualityRef.current === 'low');
      t.scene.add(chunk);
      chunks.push(chunk);
    }

    const startX = getRoadX(startZ);
    const startY = getRoadY(startZ);
    const bots = raceModeRef.current === 'bots'
      ? BOT_RACERS.map((racer) => {
        const mesh = createSportsCar(racer.color, t.textures, true);
        mesh.position.set(startX + racer.laneX, startY, startZ);
        mesh.rotation.order = 'YXZ';
        mesh.rotation.set(getRoadPitch(startZ), getRoadYaw(startZ), 0);
        t.scene.add(mesh);
        return { ...racer, mesh, distance: 0 };
      })
      : [];

    simRef.current = {
      z: startZ,
      laneX,
      worldX: startX + laneX,
      worldY: startY,
      yVel: 0,
      airborne: false,
      airTime: 0,

      speed: 20, // energetic rolling start so controls respond immediately
      steerAngle: 0,
      heading: 0,
      driftSlip: 0,
      drifting: false,
      driftScoreBank: 0,

      nitro: 100,
      nitroRegenTimer: NITRO_REGEN_INTERVAL,
      nitroActive: false,
      armor: MAX_ARMOR,
      invulnTimer: 0,
      shieldMilestoneDist: 1500,

      score: 0,
      multiplier: 1.0,
      distance: 0,
      coins: 0,
      nearMisses: 0,
      maxKmh: 0,

      chunks,
      furthestChunkZ: -16 * CHUNK_LEN,
      nextSpawnZ: -75,
      nextPitZ: -FIRST_PIT_DISTANCE,
      pitCount: 0,
      pitSuccessCount: 0,
      announcedPitNum: 0,
      pits: [],
      activePit: null,

      traffic: [],
      bots,
      pickups: [],
      obstacles: [],
      ramps: [],
      particles: [],
      skids: [],

      camPos: new THREE.Vector3(startX + laneX, startY + 3.2, startZ + 8.5),
      camLook: new THREE.Vector3(startX + laneX, startY + 1.2, startZ - 14),
      shakeTimer: 0,
      hudTick: 0,
      networkTick: 0,
      animT: 0,
    };

    if (t.playerCar) {
      t.playerCar.position.set(startX + laneX, startY, startZ);
      t.playerCar.rotation.order = 'YXZ';
      t.playerCar.rotation.set(getRoadPitch(startZ), getRoadYaw(startZ), 0);
    }

    setHud({
      score: 0,
      kmh: 0,
      gear: 1,
      rpmRatio: 0.2,
      nitro: 100,
      nitroRegenTimer: NITRO_REGEN_INTERVAL,
      nitroActive: false,
      drifting: false,
      distance: 0,
      armor: MAX_ARMOR,
      multiplier: 1.0,
      coins: 0,
      nearMisses: 0,
      maxKmh: 0,
      nextPitDist: FIRST_PIT_DISTANCE,
      pitCount: 0,
      biome: getBiomeLabel('sunset_city'),
    });
    setBotStandings(bots.map(({ id, name, distance }) => ({ id, name, distance })));
    setRaceResult('');
    setIsNewRecord(false);
    setEventBanner(null);
  }, []);

  useEffect(() => {
    setActiveTrack(garage.selectedMapId);
    const t = threeRef.current;
    if (t) {
      applyTrackTheme(t.envMats, t.skyGroup, t.scene);
      resetRaceWorld();
    }
  }, [garage.selectedMapId, resetRaceWorld]);

  const purchaseGarageItem = useCallback((kind, item) => {
    setGarage((current) => {
      if (kind === 'car') {
        if (current.ownedCars.includes(item.id)) {
          return { ...current, selectedCarId: item.id };
        }
        if (current.coins < item.price) return current;
        return {
          ...current,
          coins: current.coins - item.price,
          ownedCars: [...current.ownedCars, item.id],
          selectedCarId: item.id,
        };
      }

      if (kind === 'map') {
        if (current.ownedMaps.includes(item.id)) {
          return { ...current, selectedMapId: item.id };
        }
        if (current.coins < item.price) return current;
        return {
          ...current,
          coins: current.coins - item.price,
          ownedMaps: [...current.ownedMaps, item.id],
          selectedMapId: item.id,
        };
      }

      if (current.ownedCosmetics.includes(item.id)) return current;
      if (current.coins < item.price) return current;
      return {
        ...current,
        coins: current.coins - item.price,
        ownedCosmetics: [...current.ownedCosmetics, item.id],
      };
    });
  }, []);

  const selectGarageItem = useCallback((kind, item) => {
    setGarage((current) => {
      if (kind === 'car' && current.ownedCars.includes(item.id)) {
        return { ...current, selectedCarId: item.id };
      }
      if (kind === 'map' && current.ownedMaps.includes(item.id)) {
        return { ...current, selectedMapId: item.id };
      }
      if (kind === 'cosmetic' && current.ownedCosmetics.includes(item.id)) {
        return { ...current, equipped: { ...current.equipped, [item.category]: item.id } };
      }
      return current;
    });
  }, []);

  // ── START / COUNTDOWN / GAME OVER ──────────────────────
  const finishRace = useCallback(
    (s) => {
      const leadingBot = s.bots?.reduce((leader, bot) => (
        !leader || bot.distance > leader.distance ? bot : leader
      ), null);
      if (raceModeRef.current === 'online' && multiplayerRef.current.room) {
        multiplayerRef.current.sendRaceFinished(Math.floor(s.distance));
      }
      setRaceResult(raceModeRef.current === 'bots'
        ? s.distance >= BOT_RACE_DISTANCE && s.distance >= (leadingBot?.distance ?? 0)
          ? 'YOU WIN!'
          : leadingBot?.distance >= BOT_RACE_DISTANCE
            ? `${leadingBot.name.toUpperCase()} WINS!`
            : 'RACE OVER'
        : '');
      audioRef.current.playCrash();
      audioRef.current.stopMusic();
      audioRef.current.silenceLoops();
      pitRef.current = null;
      setPitHud(null);

      const finalScore = Math.floor(s.score);
      awardRaceCoins(finalScore, s.coins);
      const prevBest = highScoreRef.current;
      const bestNow = Math.max(prevBest, finalScore);
      const brokeRecord = finalScore > prevBest && finalScore > 0;
      setIsNewRecord(brokeRecord);
      setHighScore(bestNow);
      try {
        localStorage.setItem(BEST_SCORE_KEY, String(bestNow));
      } catch {}

      const earnedXp = Math.floor(finalScore / 25);
      if (earnedXp > 0) gameDispatch({ type: 'ADD_XP', payload: earnedXp });

      setHud({
        score: finalScore,
        kmh: Math.round(s.speed * 2.85),
        gear: 1,
        rpmRatio: 0,
        nitro: Math.round(s.nitro),
        nitroRegenIn: Math.ceil(s.nitroRegenTimer ?? NITRO_REGEN_INTERVAL),
        nitroActive: false,
        drifting: false,
        distance: Math.floor(s.distance),
        armor: 0,
        multiplier: Number(s.multiplier.toFixed(1)),
        coins: s.coins,
        nearMisses: s.nearMisses,
        maxKmh: s.maxKmh,
        nextPitDist: Math.max(0, Math.round(s.z - s.nextPitZ)),
        pitCount: s.pitSuccessCount || 0,
        biome: getBiomeLabel(getBiomeAtZ(s.z)),
      });
      phaseRef.current = 'gameover';
      setPhase('gameover');
    },
    [awardRaceCoins, gameDispatch]
  );

  const clearCountdownTimers = useCallback(() => {
    countdownTimersRef.current.forEach((id) => clearTimeout(id));
    countdownTimersRef.current = [];
  }, []);

  const startLocalRace = useCallback(() => {
    clearCountdownTimers();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    pressedPhysicalKeysRef.current.clear();
    setRaceResult('');
    inputRef.current = { up: false, down: false, left: false, right: false, drift: false, nitro: false };
    audioRef.current.init();
    const room = multiplayerRef.current.room;
    const playerIndex = room?.players.findIndex((player) => player.id === room.selfId) ?? -1;
    const isSharedStart = room && room.players.length > 1 && playerIndex >= 0;
    const startSpread = isSharedStart ? Math.min(7, Math.max(1.5, (room.players.length - 1) * 1.5)) : 0;
    const startLaneX = isSharedStart
      ? -startSpread + playerIndex * (2 * startSpread) / (room.players.length - 1)
      : 2.05;
    resetRaceWorld(isSharedStart
      ? { laneX: startLaneX }
      : undefined);
    resumePhaseRef.current = 'playing';
    phaseRef.current = 'playing';
    setPhase('playing');
    setCountdownText('GO!');
    audioRef.current.playCountdown(true);
    if (!musicMuted) audioRef.current.startMusic();
    countdownTimersRef.current.push(setTimeout(() => setCountdownText(''), 650));
  }, [clearCountdownTimers, resetRaceWorld, musicMuted]);

  const startSoloRace = useCallback(() => {
    raceModeRef.current = 'solo';
    setRaceMode('solo');
    if (multiplayerRef.current.room) multiplayerRef.current.leaveRoom();
    setShowMultiplayerLobby(false);
    startLocalRace();
  }, [startLocalRace]);

  const startBotRace = useCallback(() => {
    raceModeRef.current = 'bots';
    setRaceMode('bots');
    if (multiplayerRef.current.room) multiplayerRef.current.leaveRoom();
    setShowMultiplayerLobby(false);
    startLocalRace();
  }, [startLocalRace]);

  const startRace = useCallback(() => {
    const room = multiplayer.room;
    if (!room) {
      startLocalRace();
      return;
    }

    if (room.selfId === room.hostId) {
      multiplayer.startRace(garage.selectedMapId);
    } else {
      multiplayer.setReady(true);
    }
  }, [garage.selectedMapId, multiplayer.room, multiplayer.setReady, multiplayer.startRace, startLocalRace]);

  useEffect(() => {
    const room = multiplayer.room;
    if (!room?.startedAt || !room.trackId || multiplayerStartAtRef.current === room.startedAt) return;

    multiplayerStartAtRef.current = room.startedAt;
    const delay = Math.max(0, room.startedAt - Date.now());
    const startTimer = setTimeout(() => {
      const track = TRACK_PRESETS.find((item) => item.id === room.trackId);
      if (!track) {
        console.error(`The race server selected an unknown track: ${room.trackId}`);
        return;
      }

      setActiveTrack(track.id);
      const t = threeRef.current;
      if (t) applyTrackTheme(t.envMats, t.skyGroup, t.scene);
      setShowMultiplayerLobby(false);
      startLocalRace();
    }, delay);

    return () => clearTimeout(startTimer);
  }, [multiplayer.room?.startedAt, multiplayer.room?.trackId, startLocalRace]);

  // ── KEYBOARD CONTROLS ──────────────────────────────────
  useEffect(() => {
    const mapKey = (e, down) => {
      const inp = inputRef.current;
      const code = e.code;
      const key = (e.key || '').toLowerCase();

      if (code === 'KeyW' || code === 'ArrowUp' || key === 'w' || key === 'arrowup') {
        inp.up = down;
        return true;
      }
      if (code === 'KeyS' || code === 'ArrowDown' || key === 's' || key === 'arrowdown') {
        inp.down = down;
        return true;
      }
      if (code === 'KeyA' || code === 'ArrowLeft' || key === 'a' || key === 'arrowleft') {
        inp.left = down;
        return true;
      }
      if (code === 'KeyD' || code === 'ArrowRight' || key === 'd' || key === 'arrowright') {
        inp.right = down;
        return true;
      }
      if (code === 'Space' || key === ' ') {
        inp.drift = down;
        return true;
      }
      if (code === 'ShiftLeft' || code === 'ShiftRight' || key === 'shift') {
        inp.nitro = down;
        return true;
      }
      return false;
    };

    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = (e.key || '').toLowerCase();
      if (key) pressedPhysicalKeysRef.current.add(key);

      if (phaseRef.current === 'pitstop') {
        if (e.code === 'Escape' || key === 'escape') {
          resumePhaseRef.current = 'pitstop';
          setPhase('paused');
          e.preventDefault();
          return;
        }
        if (document.activeElement === pitMobileInputRef.current) {
          return;
        }
        if (!e.repeat && e.key && e.key.length === 1) {
          if (e.key === ' ' || e.key === '/' || e.key === "'") e.preventDefault();
          handlePitCharInput(e.key);
        } else if (e.key === ' ') {
          e.preventDefault();
        }
        return;
      }

      if (e.code === 'KeyP' || e.code === 'Escape' || key === 'p' || key === 'escape') {
        if (phaseRef.current === 'playing') {
          resumePhaseRef.current = 'playing';
          setPhase('paused');
          return;
        }
        if (phaseRef.current === 'paused') {
          setPhase(resumePhaseRef.current || 'playing');
          return;
        }
      }
      if ((e.code === 'KeyC' || key === 'c') && (phaseRef.current === 'playing' || phaseRef.current === 'paused')) {
        setCameraMode((prev) => CAMERA_MODES[(CAMERA_MODES.indexOf(prev) + 1) % CAMERA_MODES.length]);
        return;
      }
      if ((e.code === 'KeyR' || key === 'r') && (phaseRef.current === 'paused' || phaseRef.current === 'gameover')) {
        startRace();
        return;
      }

      if (phaseRef.current === 'playing' || phaseRef.current === 'countdown') {
        if (mapKey(e, true)) e.preventDefault();
      }
    };

    const onKeyUp = (e) => {
      const key = (e.key || '').toLowerCase();
      if (key) {
        pressedPhysicalKeysRef.current.delete(key);
        pitRef.current?.blockedKeys?.delete(key);
      }
      mapKey(e, false);
    };

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
    };
  }, [startRace, handlePitCharInput]);

  // ── THREE.JS SCENE INITIALIZATION & MAIN 60FPS RACING LOOP ─
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    setLoadingPct(20);

    const getSize = () => ({
      width: Math.max(320, container.clientWidth || 960),
      height: Math.max(180, container.clientHeight || 540),
    });
    const getRenderSize = () => {
      const size = getSize();
      return {
        width: showGarageRef.current ? Math.round(size.width * 0.43) : size.width,
        height: size.height,
      };
    };
    const { width, height } = getSize();
    const low = qualityRef.current === 'low';
    const getRenderPixelRatio = () => qualityRef.current === 'low'
      ? 1
      : getHighQualityPixelRatio();

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !low,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(getRenderPixelRatio());
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = !low;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    setLoadingPct(45);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x1f1438, 0.0038);

    const camera = new THREE.PerspectiveCamera(62, width / height, 0.4, 320);

    // Scenic Sunset + Cyber Lighting
    const hemiLight = new THREE.HemisphereLight(0xffb88c, 0x1e293b, 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffcf96, 2.3);
    sunLight.position.set(16, 24, -18);
    sunLight.castShadow = !low;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 75;
    sunLight.shadow.camera.left = -22;
    sunLight.shadow.camera.right = 22;
    sunLight.shadow.camera.top = 22;
    sunLight.shadow.camera.bottom = -22;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);
    scene.add(sunLight.target);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rimLight.position.set(-16, 10, 14);
    scene.add(rimLight);

    setLoadingPct(65);
    const textures = createRacingTextures(renderer);
    const envMats = createEnvironmentMaterials(textures);
    scene.environment = textures.envMap;
    scene.environmentIntensity = 0.55;
    const skyGroup = createRacingSky();
    const garageShowroom = createGarageShowroom();
    applyTrackTheme(envMats, skyGroup, scene);
    scene.add(skyGroup);
    scene.add(garageShowroom);

    setLoadingPct(85);
    const preset = CAR_PRESETS[carIdxRef.current] || CAR_PRESETS[0];
    const playerCar = createSportsCar(preset.color, textures, low, getCarCustomization(garage));
    scene.add(playerCar);

    // Shared particle & skidmark assets
    const smokeMatPool = new THREE.SpriteMaterial({
      map: textures.glowTex,
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const sparkGeo = new THREE.BoxGeometry(0.14, 0.14, 0.28);
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    const skidGeo = new THREE.PlaneGeometry(0.32, 1.4);
    skidGeo.rotateX(-Math.PI / 2);
    const skidMat = new THREE.MeshBasicMaterial({
      color: 0x05070c,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });

    threeRef.current = {
      scene,
      camera,
      renderer,
      textures,
      envMats,
      skyGroup,
      garageShowroom,
      sunLight,
      playerCar,
      remotePlayers: new Map(),
      renderScale: 1,
    };

    resetRaceWorld();
    setLoadingPct(100);
    const readyTimer = setTimeout(() => setIsReady(true), 220);

    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const { width: nw, height: nh } = getRenderSize();
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
    };
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(container);
    window.addEventListener('resize', handleResize);

    // Spawn helper inside effect
    const spawnWorldTrafficAndObjects = (s, spawnZ) => {
      const distKm = Math.max(0, -spawnZ) / 1000;
      const laneOccupied = new Set();

      // Keep at least one lane clear while traffic density rises with distance.
      const baseCars = 1 + Math.min(2, Math.floor(distKm / 3));
      const extraCarChance = Math.min(0.7, distKm * 0.08);
      const numCars = Math.min(3, baseCars + (Math.random() < extraCarChance ? 1 : 0));
      const availableTrafficLanes = LANE_CENTERS.map((_, index) => index);
      for (let i = 0; i < numCars; i++) {
        const lanePick = Math.floor(Math.random() * availableTrafficLanes.length);
        const [lIdx] = availableTrafficLanes.splice(lanePick, 1);
        laneOccupied.add(lIdx);

        const r = Math.random();
        const variant = r < 0.2 ? 'truck' : r < 0.55 ? 'suv' : 'sedan';
        const cMesh = createTrafficVehicle(variant, Math.floor(Math.random() * 8), textures);
        const cz = spawnZ - i * (9 + Math.random() * 10);
        const lx = LANE_CENTERS[lIdx];
        cMesh.position.set(getRoadX(cz) + lx, getRoadY(cz), cz);
        cMesh.rotation.order = 'YXZ';
        cMesh.rotation.set(getRoadPitch(cz), getRoadYaw(cz), 0);
        scene.add(cMesh);

        // Lanes 0/1 can occasionally be faster express / oncoming in higher sectors!
        const speedBase = variant === 'truck' ? 24 : 30 + Math.random() * 18;
        s.traffic.push({
          mesh: cMesh,
          z: cz,
          laneX: lx,
          speed: speedBase * (0.9 + distKm * 0.12),
          width: cMesh.userData.width,
          length: cMesh.userData.length,
          height: cMesh.userData.height,
          nearMissed: false,
          hit: false,
        });
      }

      // 2. Collectibles: Coins Row in a free lane
      const freeLanes = [0, 1, 2, 3].filter((l) => !laneOccupied.has(l));
      if (freeLanes.length > 0 && Math.random() < 0.85) {
        const pickLane = freeLanes[Math.floor(Math.random() * freeLanes.length)];
        const lx = LANE_CENTERS[pickLane];

        // 3-Coin Arcade Line
        const coinCount = 3;
        for (let c = 0; c < coinCount; c++) {
          const cz = spawnZ - 4 - c * 4.2;
          const coinM = createCoinMesh();
          coinM.position.set(getRoadX(cz) + lx, getRoadY(cz) + 0.75, cz);
          scene.add(coinM);
          s.pickups.push({ mesh: coinM, type: 'coin', z: cz, laneX: lx, collected: false });
        }
      }

      // 3. Occasional Boost Jump Ramp or Construction Obstacles
      if (freeLanes.length > 0 && Math.random() < 0.42) {
        const lIdx = freeLanes[Math.floor(Math.random() * freeLanes.length)];
        const lx = LANE_CENTERS[lIdx];
        const rz = spawnZ - 18;

        if (Math.random() < 0.42) {
          const rampMesh = createRampMesh(textures);
          rampMesh.position.set(getRoadX(rz) + lx, getRoadY(rz), rz);
          rampMesh.rotation.order = 'YXZ';
          rampMesh.rotation.set(getRoadPitch(rz), getRoadYaw(rz), 0);
          scene.add(rampMesh);
          s.ramps.push({
            mesh: rampMesh,
            z: rz,
            laneX: lx,
            width: rampMesh.userData.width,
            length: rampMesh.userData.length,
            height: rampMesh.userData.height,
            launched: false,
          });
        } else {
          const isBarrier = Math.random() < 0.45 + Math.min(0.25, distKm * 0.1);
          const obsMesh = createObstacleMesh(isBarrier ? 'barrier' : 'cone', textures);
          obsMesh.position.set(getRoadX(rz) + lx, getRoadY(rz), rz);
          obsMesh.rotation.order = 'YXZ';
          obsMesh.rotation.set(getRoadPitch(rz), getRoadYaw(rz), 0);
          scene.add(obsMesh);
          s.obstacles.push({
            mesh: obsMesh,
            z: rz,
            laneX: lx,
            width: obsMesh.userData.width,
            height: obsMesh.userData.height,
            isSolid: obsMesh.userData.isSolid,
            hit: false,
            vx: 0,
            vy: 0,
            vz: 0,
          });
        }
      }
    };

    const emitSmoke = (s, x, y, z, count = 2) => {
      if (qualityRef.current === 'low' && s.particles.length > 35) return;
      if (s.particles.length > 110) return;
      for (let i = 0; i < count; i++) {
        const sp = particlePoolsRef.current.smoke.pop() || new THREE.Sprite(smokeMatPool.clone());
        sp.position.set(x + (Math.random() - 0.5) * 0.5, y + 0.25, z + (Math.random() - 0.5) * 0.4);
        sp.scale.set(0.7, 0.7, 1);
        sp.material.opacity = 0.42;
        sp.visible = true;
        scene.add(sp);
        s.particles.push({
          mesh: sp,
          kind: 'smoke',
          vx: (Math.random() - 0.5) * 2.5,
          vy: 1.2 + Math.random() * 1.4,
          vz: (Math.random() - 0.5) * 2.0,
          life: 0.55,
          maxLife: 0.55,
        });
      }
    };

    const emitSparks = (s, x, y, z, count = 10) => {
      const cap = qualityRef.current === 'low' ? 4 : count;
      for (let i = 0; i < cap; i++) {
        const sp = particlePoolsRef.current.spark.pop() || new THREE.Mesh(sparkGeo, sparkMat);
        sp.position.set(x, y + 0.5, z);
        sp.scale.setScalar(1);
        sp.visible = true;
        scene.add(sp);
        s.particles.push({
          mesh: sp,
          kind: 'spark',
          vx: (Math.random() - 0.5) * 16,
          vy: 4 + Math.random() * 9,
          vz: (Math.random() - 0.5) * 16,
          life: 0.48,
          maxLife: 0.48,
        });
      }
    };

    if (threeRef.current) {
      threeRef.current.emitSmoke = emitSmoke;
      threeRef.current.emitSparks = emitSparks;
    }

    const removeRemoteCar = (mesh) => {
      scene.remove(mesh);
      mesh.traverse((object) => {
        object.geometry?.dispose?.();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material?.dispose?.());
      });
    };

    const syncRemoteCars = (dtSec) => {
      const t = threeRef.current;
      const room = multiplayerRef.current.room;
      if (!t?.remotePlayers) return;

      const activeIds = new Set();
      const now = performance.now();
      for (const player of room?.players || []) {
        if (player.id === room.selfId || !player.state) continue;
        activeIds.add(player.id);

        let remote = t.remotePlayers.get(player.id);
        if (!remote) {
          const paint = Number.parseInt(player.color.slice(1), 16);
          const mesh = createSportsCar(Number.isFinite(paint) ? paint : 0x2563eb, textures, true);
          scene.add(mesh);
          remote = {
            mesh,
            target: new THREE.Vector3(),
            state: null,
            yaw: 0,
            updatedAt: now,
            initialized: false,
          };
          t.remotePlayers.set(player.id, remote);
        }

        if (remote.state !== player.state) {
          remote.state = player.state;
          remote.target.set(player.state.x, player.state.y, player.state.z);
          remote.yaw = player.state.yaw;
          remote.updatedAt = now;
        }
        remote.mesh.visible = now - remote.updatedAt < 3000;
        if (remote.initialized) {
          remote.mesh.position.lerp(remote.target, 1 - Math.exp(-12 * dtSec));
        } else {
          remote.mesh.position.copy(remote.target);
          remote.initialized = true;
        }
        remote.mesh.rotation.set(getRoadPitch(remote.target.z), remote.yaw, 0);
        const speed = player.state.kmh / 2.85;
        for (const wheel of remote.mesh.userData.wheels) wheel.rotation.x -= speed * dtSec / 0.36;
      }

      for (const [playerId, remote] of t.remotePlayers) {
        if (activeIds.has(playerId)) continue;
        removeRemoteCar(remote.mesh);
        t.remotePlayers.delete(playerId);
      }
    };

    // ── 60FPS MAIN LOOP ──
    let rafId = null;
    let lastTime = performance.now();
    let lastFrameTime = lastTime;
    let shadowFrame = 0;
    let performanceSampleTime = lastTime;
    let performanceFrameCount = 0;
    let performanceFrameTime = 0;
    let garageSceneVisible = false;
    const cameraTargetPosition = new THREE.Vector3();
    const cameraTargetLook = new THREE.Vector3();

    const loop = (now) => {
      rafId = requestAnimationFrame(loop);
      const currentPhase = phaseRef.current;
      const frameInterval = currentPhase === 'menu' ? 1000 / 24 : currentPhase === 'paused' || currentPhase === 'gameover' ? 100 : 1000 / 60;
      if (now - lastFrameTime < frameInterval) return;

      const elapsedFrameMs = now - lastFrameTime;
      const dtSec = Math.min(Math.max((now - lastTime) / 1000, 0.004), 0.05);
      lastTime = now;
      lastFrameTime = now;
      if (currentPhase === 'playing') {
        performanceFrameTime += elapsedFrameMs;
        performanceFrameCount += 1;
        if (now - performanceSampleTime >= 1200) {
          const averageFrameMs = performanceFrameTime / Math.max(1, performanceFrameCount);
          const t = threeRef.current;
          const currentScale = t?.renderScale ?? 1;
          const nextScale = averageFrameMs > 18.5
            ? Math.max(0.75, currentScale - 0.15)
            : averageFrameMs < 16.5
              ? Math.min(1, currentScale + 0.05)
              : currentScale;
          if (t && nextScale !== currentScale) {
            t.renderScale = nextScale;
            renderer.setPixelRatio(getRenderPixelRatio() * nextScale);
            const renderWidth = showGarageRef.current
              ? Math.round((container.clientWidth || 960) * 0.43)
              : container.clientWidth || 960;
            renderer.setSize(renderWidth, container.clientHeight || 540, false);
          }
          performanceSampleTime = now;
          performanceFrameCount = 0;
          performanceFrameTime = 0;
        }
      } else {
        performanceSampleTime = now;
        performanceFrameCount = 0;
        performanceFrameTime = 0;
      }

      const s = simRef.current;
      const car = threeRef.current?.playerCar;
      const ph = currentPhase;
      if (!s || !car) return;
      if (ph === 'paused' || ph === 'gameover') return;

      s.animT += dtSec;
      syncRemoteCars(dtSec);

      // Update sky & twilight star twinkle
      skyGroup.userData.skyMat.uniforms.uTime.value = s.animT;

      if (ph === 'menu') {
        const inGarage = showGarageRef.current;
        if (inGarage !== garageSceneVisible) {
          garageSceneVisible = inGarage;
          garageShowroom.visible = inGarage;
          s.chunks.forEach((chunk) => { chunk.visible = !inGarage; });
          s.traffic.forEach((entry) => { entry.mesh.visible = !inGarage; });
          s.bots?.forEach((bot) => { bot.mesh.visible = !inGarage; });
          s.pickups.forEach((entry) => { entry.mesh.visible = !inGarage; });
          s.obstacles.forEach((entry) => { entry.mesh.visible = !inGarage; });
          s.ramps.forEach((entry) => { entry.mesh.visible = !inGarage; });
          s.pits.forEach((entry) => { entry.mesh.visible = !inGarage; });
        }

        garageShowroom.position.set(s.worldX, s.worldY, s.z);
        const orbitAngle = s.animT * (inGarage ? 0.12 : 0.36);
        if (inGarage) {
          const radius = 9.2;
          camera.position.set(
            s.worldX + Math.sin(orbitAngle) * radius,
            s.worldY + 3.8,
            s.z + Math.cos(orbitAngle) * radius
          );
          camera.lookAt(s.worldX, s.worldY + 0.82, s.z - 0.2);
        } else {
          const radius = 6.2;
          camera.position.set(s.worldX + Math.sin(orbitAngle) * radius, s.worldY + 2.1, s.z + Math.cos(orbitAngle) * radius);
          camera.lookAt(s.worldX, s.worldY + 0.72, s.z - 0.3);
        }
        skyGroup.position.set(s.worldX, s.worldY, s.z);
        if (renderer.shadowMap.enabled && shadowFrame++ % 3 === 0) {
          renderer.shadowMap.needsUpdate = true;
        }
        renderer.render(scene, camera);

        return;
      }

      if (ph === 'countdown') {
        // Revving anticipation behind starting grid
        const roadY = getRoadY(s.z);
        const roadX = getRoadX(s.z);
        const yaw = getRoadYaw(s.z);
        const pitch = getRoadPitch(s.z);
        car.position.set(roadX + s.laneX, roadY, s.z);
        car.rotation.set(pitch, yaw, 0);
        if (car.userData?.chassis) {
          car.userData.chassis.position.y = Math.sin(s.animT * 38) * 0.012;
        }

        const camDist = 7.4;
        camera.position.set(
          roadX + s.laneX + Math.sin(yaw) * camDist,
          roadY + 2.6,
          s.z + Math.cos(yaw) * camDist
        );
        camera.lookAt(roadX + s.laneX - Math.sin(yaw) * 14, roadY + 1.2, s.z - Math.cos(yaw) * 14);
        skyGroup.position.set(s.worldX, s.worldY, s.z);
        if (renderer.shadowMap.enabled && shadowFrame++ % 3 === 0) {
          renderer.shadowMap.needsUpdate = true;
        }
        renderer.render(scene, camera);
        return;
      }

      if (ph === 'pitstop') {
        const ps = pitRef.current;
        if (ps) {
          // 1. Animate 3D Pit Gantry beacons
          for (const pit of s.pits) {
            if (pit.mesh.userData?.beaconMat) {
              pit.mesh.userData.beaconMat.emissiveIntensity = 1.6 + Math.sin(s.animT * 10) * 1.2;
            }
          }

          // 2. Smooth brake-in pull into Pit Service Bay
          if (ps.settleTimer > 0) {
            ps.settleTimer = Math.max(0, ps.settleTimer - dtSec);
            const u = 1 - ps.settleTimer / 0.34;
            const ease = 1 - Math.pow(1 - u, 3);
            const prevZ = s.z;
            s.z = THREE.MathUtils.lerp(s.pitEntryStartZ, s.pitTargetZ, ease);
            s.laneX = THREE.MathUtils.lerp(s.pitEntryStartLaneX, s.pitTargetLaneX, ease);
            s.speed = THREE.MathUtils.lerp(s.speed, 0, Math.min(1, 14 * dtSec));
            const rollStep = Math.max(0, prevZ - s.z);
            if (car.userData?.wheels) {
              for (const w of car.userData.wheels) w.rotation.x -= rollStep / 0.36;
            }
            if (Math.random() < 0.65) {
              emitSmoke(s, s.worldX - 0.8, s.worldY, s.z + 1.3, 1);
              emitSmoke(s, s.worldX + 0.8, s.worldY, s.z + 1.3, 1);
            }
          } else if (!ps.outcome) {
            // Untimed Pit Service: quietly track active typing pace for WPM stats
            if (ps.typingStarted) {
              ps.activeTypingMs += dtSec * 1000;
            }
            if (Math.random() < 0.08) {
              emitSmoke(s, s.worldX + (Math.random() > 0.5 ? 0.85 : -0.85), s.worldY, s.z + 1.4, 1);
            }
          } else {
            // Brief Pit Launch Countdown / Celebration
            ps.exitTimer -= dtSec;
            if (ps.exitTimer <= 0) {
              const summary = ps.summary;
              pitRef.current = null;
              setPitHud(null);
              inputRef.current = { up: false, down: false, left: false, right: false, drift: false, nitro: false };

              if (summary) {
                s.speed = summary.launchSpeed;
                s.armor = Math.min(MAX_ARMOR, s.armor + summary.shieldGain);
                s.score += summary.bonusPts;
                showFloatingEvent(
                  `🚀 PIT ${summary.grade}! +${summary.bonusPts} PTS${summary.shieldGain ? ' · +1 SHIELD' : ''}`,
                  'text-emerald-300'
                );
              }

              s.invulnTimer = 2.2;
              s.activePit = null;
              resumePhaseRef.current = 'playing';
              phaseRef.current = 'playing';
              setPhase('playing');
            }
          }

          // Throttled pit HUD clock sync
          ps.hudSyncAccum += dtSec;
          if (ps.hudSyncAccum >= 0.065) {
            ps.hudSyncAccum = 0;
            syncPitHud(ps);
          }

          // Car orientation & Pit Idle/Launch visuals
          const roadX = getRoadX(s.z);
          const roadY = getRoadY(s.z);
          const roadYaw = getRoadYaw(s.z);
          const roadPitch = getRoadPitch(s.z);
          s.worldX = roadX + s.laneX;
          s.worldY = roadY;

          car.visible = true;
          car.position.set(s.worldX, s.worldY, s.z);
          car.rotation.order = 'YXZ';
          car.rotation.set(roadPitch, roadYaw, 0);

          const cu = car.userData;
          if (cu) {
            cu.chassis.position.y = Math.sin(s.animT * (ps.outcome === 'success' ? 48 : 26)) * 0.01;
            cu.chassis.rotation.x = THREE.MathUtils.lerp(cu.chassis.rotation.x, ps.outcome === 'success' ? -0.025 : 0, 8 * dtSec);
            cu.chassis.rotation.z = THREE.MathUtils.lerp(cu.chassis.rotation.z, 0, 8 * dtSec);
            for (const fp of cu.frontWheelPivots) fp.rotation.y = THREE.MathUtils.lerp(fp.rotation.y, 0, 10 * dtSec);
            cu.brakeGlowMat.emissiveIntensity = ps.outcome ? 0.8 : 3.2;
            const flameOn = ps.outcome === 'success';
            cu.nitroFlames.visible = flameOn;
            cu.nitroLight.intensity = flameOn ? 4.5 + Math.random() * 2.0 : 0;
          }

          audioRef.current.updateContinuous({
            active: true,
            rpmRatio: ps.outcome === 'success' ? 0.78 : ps.settleTimer > 0 ? 0.35 : 0.19,
            throttle: ps.outcome === 'success',
            driftIntensity: 0,
            nitroActive: ps.outcome === 'success',
          });

          // Animate pit sparks & steam particles
          for (let i = s.particles.length - 1; i >= 0; i--) {
            const p = s.particles[i];
            p.life -= dtSec;
            if (p.life <= 0) {
              scene.remove(p.mesh);
              p.mesh.visible = false;
              particlePoolsRef.current[p.kind]?.push(p.mesh);
              s.particles.splice(i, 1);
              continue;
            }
            p.mesh.position.x += p.vx * dtSec;
            p.mesh.position.y += p.vy * dtSec;
            p.mesh.position.z += p.vz * dtSec;
            const frac = p.life / p.maxLife;
            if (p.kind === 'smoke') {
              p.mesh.scale.setScalar(0.7 + (1 - frac) * 2.2);
              p.mesh.material.opacity = frac * 0.42;
            } else {
              p.vy -= 26 * dtSec;
              p.mesh.scale.setScalar(frac);
            }
          }

          // Dramatic Pit Bay 3/4 Camera Orbit showcasing both Car & 3D Pit Garage Pod
          const bayOrbit = -0.58 + Math.sin(s.animT * 0.45) * 0.16;
          const bayDist = 7.8;
          cameraTargetPosition.set(
            s.worldX + Math.sin(bayOrbit) * bayDist,
            s.worldY + 2.45,
            s.z + Math.cos(bayOrbit) * bayDist
          );
          cameraTargetLook.set(s.worldX + 1.35, s.worldY + 1.05, s.z - 0.8);
          s.camPos.lerp(cameraTargetPosition, Math.min(1, 7 * dtSec));
          s.camLook.lerp(cameraTargetLook, Math.min(1, 8 * dtSec));
          camera.position.copy(s.camPos);
          camera.lookAt(s.camLook);
          camera.fov = THREE.MathUtils.lerp(camera.fov, 54, 5 * dtSec);
          camera.updateProjectionMatrix();

          skyGroup.position.set(s.worldX, s.worldY, s.z);
          sunLight.position.set(s.worldX + 18, s.worldY + 26, s.z - 16);
          sunLight.target.position.set(s.worldX, s.worldY, s.z - 15);
          sunLight.target.updateMatrixWorld();
        }
      }

      if (ph === 'playing') {
        const inp = inputRef.current;
        const distKm = s.distance / 1000;
        const sectorTopBonus = Math.min(18, distKm * 3.5);

        // 1. Nitro Boost & 15-Second Regeneration Cycle
        const canNitro = inp.nitro && s.nitro > 4 && s.speed > 12;
        if (canNitro && !s.nitroActive) {
          audioRef.current.playNitroBurst();
        }
        s.nitroActive = canNitro;
        if (s.nitroActive) {
          s.nitro = Math.max(0, s.nitro - 24 * dtSec);
        }

        if (s.nitro < 100 && !s.nitroActive) {
          s.nitroRegenTimer -= dtSec;
          if (s.nitroRegenTimer <= 0) {
            s.nitro = 100;
            s.nitroRegenTimer = NITRO_REGEN_INTERVAL;
            audioRef.current.playNitroPickup();
            showFloatingEvent('⚡ NITRO REGENERATED! 100%', 'text-cyan-300');
          }
        } else if (s.nitro >= 100) {
          s.nitroRegenTimer = NITRO_REGEN_INTERVAL;
        }

        // 2. Acceleration, Braking & Speed Curve
        const preset = CAR_PRESETS[carIdxRef.current] || CAR_PRESETS[0];
        const carSpeedBonus = preset.topSpeed - BASE_TOP_SPEED;
        const curTopSpeed = (s.nitroActive ? NITRO_TOP_SPEED + carSpeedBonus : preset.topSpeed) + sectorTopBonus;
        if (s.nitroActive) {
          s.speed = THREE.MathUtils.lerp(s.speed, curTopSpeed, 3.2 * dtSec);
        } else if (inp.up) {
          const accelRate = (s.speed < 35 ? 38 : s.speed < 65 ? 25 : 15) * preset.acceleration;
          s.speed = Math.min(curTopSpeed, s.speed + accelRate * dtSec);
        } else if (inp.down) {
          s.speed = Math.max(0, s.speed - 58 * dtSec);
        } else {
          // Natural aerodynamic coasting decay (keeps thrilling cruising flow once moving)
          s.speed = Math.max(0, s.speed - 11 * dtSec);
        }

        // 3. Steering, Drift Power-Slide Physics & Guardrail Boundaries
        const steerInput = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
        const speedTurnFactor = THREE.MathUtils.clamp(s.speed / 18, 0.25, 1.15);
        s.drifting = inp.drift && s.speed > 26 && Math.abs(steerInput) > 0;

        const targetSteer = steerInput * (s.drifting ? 1.0 : 0.72);
        s.steerAngle = THREE.MathUtils.lerp(s.steerAngle, targetSteer, 11 * dtSec);

        const lateralAuthority = (s.drifting ? 19.5 : 14.2) * speedTurnFactor * preset.handling;
        const curvePush = -getRoadDX(s.z) * s.speed * 0.015; // subtle centrifugal corner pull
        s.laneX += (s.steerAngle * lateralAuthority + curvePush) * dtSec;

        // Guardrail Collisions
        const railLimit = ROAD_HALF - 1.25;
        if (Math.abs(s.laneX) > railLimit) {
          const sign = Math.sign(s.laneX);
          s.laneX = sign * railLimit;
          if (s.speed > 25) {
            s.speed *= 0.94;
            audioRef.current.playScrape();
            emitSparks(s, getRoadX(s.z) + sign * (ROAD_HALF - 0.35), s.worldY, s.z, 3);
          }
        }

        // Visual Car Drift Slip & Heading Angle
        const targetSlip = s.drifting ? -steerInput * 0.34 : -steerInput * 0.06;
        s.driftSlip = THREE.MathUtils.lerp(s.driftSlip, targetSlip, 9 * dtSec);
        s.heading = THREE.MathUtils.lerp(s.heading, -steerInput * 0.14, 9 * dtSec);

        // Drift Combo Scoring, Smoke & Asphalt Skidmarks
        if (s.drifting && !s.airborne) {
          s.driftScoreBank += s.speed * 1.4 * dtSec;
          if (Math.random() < 0.7) {
            const roadY = getRoadY(s.z);
            const roadX = getRoadX(s.z);
            const yaw = getRoadYaw(s.z);
            const rx = roadX + s.laneX;
            emitSmoke(s, rx - 0.85, roadY, s.z + 1.4, 1);
            emitSmoke(s, rx + 0.85, roadY, s.z + 1.4, 1);

            if (qualityRef.current !== 'low' && s.skids.length < 90) {
              for (const sideOff of [-0.95, 0.95]) {
                const skid = particlePoolsRef.current.skid.pop() || new THREE.Mesh(skidGeo, skidMat);
                skid.position.set(rx + sideOff, roadY + 0.03, s.z + 1.35);
                skid.rotation.y = yaw + s.driftSlip;
                skid.visible = true;
                scene.add(skid);
                s.skids.push({ mesh: skid, z: s.z });
              }
            }
          }
        } else if (s.driftScoreBank > 35) {
          const bonus = Math.round(s.driftScoreBank * s.multiplier);
          s.score += bonus;
          showFloatingEvent(`💨 DRIFT +${bonus}`, 'text-cyan-300');
          s.driftScoreBank = 0;
        } else {
          s.driftScoreBank = 0;
        }

        // 4. Advance Car Forward Along Highway (-Z)
        const forwardStep = s.speed * dtSec;
        s.z -= forwardStep;
        s.distance += forwardStep;
        if (raceModeRef.current === 'bots') {
          for (const bot of s.bots) {
            const pace = bot.speed * (1 + Math.sin(s.animT * 0.7 + bot.speed) * 0.025);
            bot.distance += pace * dtSec;
            const botZ = s.z - (bot.distance - s.distance);
            bot.mesh.position.set(getRoadX(botZ) + bot.laneX, getRoadY(botZ), botZ);
            bot.mesh.rotation.set(getRoadPitch(botZ), getRoadYaw(botZ), 0);
            if (bot.mesh.userData?.wheels) {
              for (const wheel of bot.mesh.userData.wheels) wheel.rotation.x -= pace * dtSec / 0.36;
            }
          }
          if (s.distance >= BOT_RACE_DISTANCE || s.bots.some((bot) => bot.distance >= BOT_RACE_DISTANCE)) {
            setBotStandings(s.bots.map(({ id, name, distance }) => ({ id, name, distance })));
            finishRace(s);
            return;
          }
        }
        const curKmh = Math.round(s.speed * 2.85);
        if (curKmh > s.maxKmh) s.maxKmh = curKmh;

        // Continuous distance + high-speed score
        s.multiplier = Math.min(4.0, 1.0 + s.speed / 55 + (s.nitroActive ? 0.5 : 0));
        s.score += forwardStep * 1.5 * s.multiplier;

        // Free armor restore milestone every 1500m!
        if (s.distance >= s.shieldMilestoneDist) {
          s.shieldMilestoneDist += 1500;
          if (s.armor < MAX_ARMOR) {
            s.armor++;
            showFloatingEvent('🛡️ SHIELD RESTORED!', 'text-emerald-300');
          } else {
            s.score += 500;
            showFloatingEvent('🏆 SECTOR CLEAR +500', 'text-amber-300');
          }
        }

        const roadX = getRoadX(s.z);
        const roadY = getRoadY(s.z);
        const roadYaw = getRoadYaw(s.z);
        const roadPitch = getRoadPitch(s.z);
        s.worldX = roadX + s.laneX;

        // Vertical Jump / Ramp Physics
        if (s.airborne) {
          s.yVel -= 26 * dtSec;
          s.worldY += s.yVel * dtSec;
          s.airTime += dtSec;

          if (s.worldY <= roadY) {
            s.worldY = roadY;
            s.airborne = false;
            s.yVel = 0;
            if (s.airTime > 0.35) {
              const airBonus = Math.round(s.airTime * 350);
              s.score += airBonus;
              showFloatingEvent(`🚀 BIG AIR +${airBonus}`, 'text-sky-300');
              emitSparks(s, s.worldX, roadY, s.z, 8);
              audioRef.current.playScrape();
            }
            s.airTime = 0;
          }
        } else {
          s.worldY = roadY;
        }

        // Apply Car Transform + Suspension Pitch/Roll
        car.position.set(s.worldX, s.worldY, s.z);
        car.rotation.order = 'YXZ';
        const airPitch = s.airborne ? THREE.MathUtils.clamp(s.yVel * 0.035, -0.25, 0.35) : 0;
        car.rotation.set(roadPitch + airPitch, roadYaw + s.heading + s.driftSlip, 0);

        const cu = car.userData;
        if (cu) {
          // Suspension chassis squat/dive/roll
          const targetPitch = inp.down ? 0.045 : (inp.up || s.nitroActive) && s.speed > 10 ? -0.028 : 0;
          const targetRoll = -s.steerAngle * THREE.MathUtils.clamp(s.speed / 70, 0, 1) * 0.08;
          cu.chassis.rotation.x = THREE.MathUtils.lerp(cu.chassis.rotation.x, targetPitch, 9 * dtSec);
          cu.chassis.rotation.z = THREE.MathUtils.lerp(cu.chassis.rotation.z, targetRoll, 9 * dtSec);

          // Spin & Steer Wheels
          const spinDelta = forwardStep / 0.36;
          for (const w of cu.wheels) w.rotation.x -= spinDelta;
          for (const fp of cu.frontWheelPivots) fp.rotation.y = -s.steerAngle * 0.42;

          // Brake Glow & Nitro Exhaust Flames
          cu.brakeGlowMat.emissiveIntensity = inp.down || s.drifting ? 3.5 : 1.0;
          cu.nitroFlames.visible = s.nitroActive;
          if (s.nitroActive) {
            const flicker = 0.85 + Math.random() * 0.45;
            cu.nitroFlames.scale.set(1, 1, flicker);
            cu.nitroLight.intensity = 4.5 + Math.random() * 2.5;
          } else {
            cu.nitroLight.intensity = 0;
          }

          // Brighter headlights inside cyber tunnel
          const inTunnel = getBiomeAtZ(s.z) === 'tunnel';
          cu.beamMat.opacity = inTunnel ? 0.28 : 0.14;
          if (cu.headlightSpot) cu.headlightSpot.intensity = inTunnel ? 26 : 16;
        }

        // Invulnerability blink timer after crash
        if (s.invulnTimer > 0) {
          s.invulnTimer = Math.max(0, s.invulnTimer - dtSec);
          car.visible = Math.floor(s.invulnTimer * 16) % 2 === 0;
        } else {
          car.visible = true;
        }

        // 5. Stream Endless Road Chunks & Dynamic Spawns
        while (s.furthestChunkZ > s.z - CHUNK_LEN * 15) {
          const nextChunk = createRoadChunk(s.furthestChunkZ, envMats, qualityRef.current === 'low');
          scene.add(nextChunk);
          s.chunks.push(nextChunk);
          s.furthestChunkZ -= CHUNK_LEN;
        }
        while (s.chunks.length > 0 && s.chunks[0].userData.zEnd > s.z + 55) {
          const old = s.chunks.shift();
          scene.remove(old);
          old.userData?.dispose?.();
        }

        while (s.nextSpawnZ > s.z - 250) {
          const nearPitZone =
            Math.abs(s.nextSpawnZ - s.nextPitZ) < 50 ||
            s.pits.some((p) => Math.abs(s.nextSpawnZ - p.z) < 50);
          if (!nearPitZone) {
            spawnWorldTrafficAndObjects(s, s.nextSpawnZ);
          }
          const densityShrink = Math.min(24, distKm * 6);
          s.nextSpawnZ -= Math.max(36, 62 - densityShrink + Math.random() * 18);
        }

        // 5b. Spawn & Update 3D Pit Stop Stations along Highway
        const pitAlreadyQueued = s.pits.some((p) => Math.abs(p.z - s.nextPitZ) < 6);
        if (!pitAlreadyQueued && s.nextPitZ > s.z - 275) {
          const nextNum = s.pitCount + 1;
          const pitMesh = createPitStopMesh(nextNum, textures);
          const pz = s.nextPitZ;
          pitMesh.position.set(getRoadX(pz), getRoadY(pz), pz);
          pitMesh.rotation.order = 'YXZ';
          pitMesh.rotation.set(getRoadPitch(pz), getRoadYaw(pz), 0);
          scene.add(pitMesh);
          s.pits.push({ pitNumber: nextNum, z: pz, mesh: pitMesh, entered: false });
        }

        const distToNextPit = Math.max(0, Math.round(s.z - s.nextPitZ));
        if (distToNextPit <= 140 && distToNextPit > 15 && s.announcedPitNum < s.pitCount + 1) {
          s.announcedPitNum = s.pitCount + 1;
          showFloatingEvent(`🔧 PIT STOP #${s.pitCount + 1} IN ${distToNextPit}M!`, 'text-emerald-300');
        }

        for (let i = s.pits.length - 1; i >= 0; i--) {
          const pit = s.pits[i];
          if (pit.z > s.z + 55) {
            scene.remove(pit.mesh);
            pit.mesh.userData?.dispose?.();
            s.pits.splice(i, 1);
            continue;
          }
          if (pit.mesh.userData?.beaconMat) {
            pit.mesh.userData.beaconMat.emissiveIntensity = 1.4 + Math.sin(s.animT * 9) * 1.1;
          }
          if (!pit.entered && s.z <= pit.z + 4.5) {
            pit.entered = true;
            s.airborne = false;
            s.yVel = 0;
            s.worldY = roadY;
            s.pitCount = pit.pitNumber;
            s.nextPitZ = pit.z - getNextPitStepDistance(s.pitCount);
            enterPitStop(pit, s);
            break;
          }
        }

        // 6. Update Traffic Vehicles & Near-Miss / Crash / Nitro Smash Checks
        for (let i = s.traffic.length - 1; i >= 0; i--) {
          const tr = s.traffic[i];
          if (tr.launched) {
            tr.mesh.position.x += tr.vx * dtSec;
            tr.mesh.position.y += tr.vy * dtSec;
            tr.mesh.position.z += tr.vz * dtSec;
            tr.vy -= 30 * dtSec;
            tr.mesh.rotation.x += tr.rotVx * dtSec;
            tr.mesh.rotation.y += tr.rotVy * dtSec;
            tr.mesh.rotation.z += tr.rotVz * dtSec;
            tr.z = tr.mesh.position.z;
            if (
              tr.mesh.position.z > s.z + 40 ||
              tr.mesh.position.z < s.z - 220 ||
              tr.mesh.position.y < getRoadY(tr.z) - 24
            ) {
              scene.remove(tr.mesh);
              s.traffic.splice(i, 1);
            }
            continue;
          }

          tr.z -= tr.speed * dtSec;
          if (tr.z > s.z + 35) {
            scene.remove(tr.mesh);
            s.traffic.splice(i, 1);
            continue;
          }

          const trx = getRoadX(tr.z) + tr.laneX;
          const tryY = getRoadY(tr.z);
          tr.mesh.position.set(trx, tryY, tr.z);
          tr.mesh.rotation.set(getRoadPitch(tr.z), getRoadYaw(tr.z), 0);
          if (tr.mesh.userData?.wheels) {
            const trSpin = (tr.speed * dtSec) / 0.34;
            for (const tw of tr.mesh.userData.wheels) tw.rotation.x -= trSpin;
          }

          // Collision Check
          const dz = Math.abs(s.z - tr.z);
          const dx = Math.abs(s.laneX - tr.laneX);
          const colZ = tr.length * 0.5 + 2.0;
          const colX = tr.width * 0.5 + 0.9;

          if (!tr.hit && dz < colZ && dx < colX && s.worldY - roadY < tr.height * 0.85) {
            tr.hit = true;
            if (s.nitroActive) {
              // NITRO SMASH! Send traffic car flying without losing a shield or speed
              const sideDir = Math.sign(tr.laneX - s.laneX || (Math.random() > 0.5 ? 1 : -1));
              tr.launched = true;
              tr.vx = sideDir * (14 + Math.random() * 12);
              tr.vy = 20 + Math.random() * 10;
              tr.vz = -Math.max(50, s.speed * 1.45);
              tr.rotVx = (Math.random() > 0.5 ? 1 : -1) * (5 + Math.random() * 5);
              tr.rotVy = (Math.random() - 0.5) * 9;
              tr.rotVz = -sideDir * (6 + Math.random() * 6);

              const smashPts = Math.round(250 * s.multiplier);
              s.score += smashPts;
              s.shakeTimer = 0.25;
              audioRef.current.playNitroSmash();
              emitSparks(s, trx, tryY + 0.6, tr.z, 22);
              emitSmoke(s, trx, tryY + 0.5, tr.z, 4);
              showFloatingEvent(`💥 NITRO SMASH! +${smashPts}`, 'text-cyan-300');
            } else {
              if (s.invulnTimer <= 0) {
                s.armor -= 1;
                s.invulnTimer = 1.6;
                s.speed = Math.max(20, s.speed * 0.45);
                s.shakeTimer = 0.55;
                s.multiplier = 1.0;
                audioRef.current.playCrash();
                emitSparks(s, s.worldX, s.worldY, s.z, 18);
                showFloatingEvent('💥 IMPACT! -1 SHIELD', 'text-rose-400');

                if (s.armor <= 0) {
                  finishRace(s);
                  return;
                }
              }
              // Knock traffic slightly aside
              tr.laneX += Math.sign(tr.laneX - s.laneX || 1) * 1.4;
            }
          } else if (!tr.nearMissed && !tr.hit && s.z < tr.z - 2.2 && dz < 6.0 && dx < colX + 1.8 && curKmh >= 120) {
            tr.nearMissed = true;
            s.nearMisses++;
            s.score += 150;
            audioRef.current.playNearMiss();
            showFloatingEvent('⚡ NEAR MISS +150', 'text-amber-300');
          }
        }

        // 7. Update Collectibles (Coins & Nitro Tanks)
        for (let i = s.pickups.length - 1; i >= 0; i--) {
          const pk = s.pickups[i];
          if (pk.z > s.z + 25) {
            scene.remove(pk.mesh);
            s.pickups.splice(i, 1);
            continue;
          }
          pk.mesh.rotation.y += 3.2 * dtSec;

          // Subtle coin magnetism when close
          const distToCar = Math.hypot(s.laneX - pk.laneX, s.z - pk.z);
          if (distToCar < 4.5 && !pk.collected) {
            pk.laneX = THREE.MathUtils.lerp(pk.laneX, s.laneX, 8 * dtSec);
            pk.mesh.position.x = getRoadX(pk.z) + pk.laneX;
          }

          if (!pk.collected && Math.abs(s.z - pk.z) < 2.6 && Math.abs(s.laneX - pk.laneX) < 1.8) {
            pk.collected = true;
            scene.remove(pk.mesh);
            s.pickups.splice(i, 1);

            s.coins++;
            const pts = Math.round(100 * s.multiplier);
            s.score += pts;
            audioRef.current.playCoin();
            showFloatingEvent(`🪙 +${pts}`, 'text-yellow-300');
          }
        }

        // 8. Update Ramps
        for (let i = s.ramps.length - 1; i >= 0; i--) {
          const rm = s.ramps[i];
          if (rm.z > s.z + 30) {
            scene.remove(rm.mesh);
            s.ramps.splice(i, 1);
            continue;
          }
          if (!rm.launched && Math.abs(s.z - rm.z) < rm.length * 0.45 && Math.abs(s.laneX - rm.laneX) < rm.width * 0.55) {
            if (s.z <= rm.z) {
              rm.launched = true;
              s.airborne = true;
              s.yVel = Math.max(10.5, s.speed * 0.17);
              s.airTime = 0;
              audioRef.current.playRampLaunch();
              emitSparks(s, s.worldX, roadY + 0.5, s.z, 10);
            }
          }
        }

        // 9. Update Obstacles (Cones & Barriers)
        for (let i = s.obstacles.length - 1; i >= 0; i--) {
          const ob = s.obstacles[i];
          if (ob.z > s.z + 30 && !ob.shattered) {
            scene.remove(ob.mesh);
            s.obstacles.splice(i, 1);
            continue;
          }
          if (ob.shattered) {
            ob.shatterLife -= dtSec;
            if (ob.shatterLife <= 0) {
              scene.remove(ob.mesh);
              s.obstacles.splice(i, 1);
              continue;
            }
            for (const part of ob.parts) {
              part.mesh.position.x += part.vx * dtSec;
              part.mesh.position.y += part.vy * dtSec;
              part.mesh.position.z += part.vz * dtSec;
              part.vy -= 28 * dtSec;
              part.mesh.rotation.x += part.rx * dtSec;
              part.mesh.rotation.y += part.ry * dtSec;
              part.mesh.rotation.z += part.rz * dtSec;
              if (ob.shatterLife < 0.35) {
                part.mesh.scale.setScalar(Math.max(0.05, ob.shatterLife / 0.35));
              }
            }
            continue;
          }
          if (ob.hit) {
            ob.mesh.position.x += ob.vx * dtSec;
            ob.mesh.position.y += ob.vy * dtSec;
            ob.mesh.position.z += ob.vz * dtSec;
            ob.vy -= 28 * dtSec;
            ob.mesh.rotation.x += 9 * dtSec;
            ob.mesh.rotation.z += 7 * dtSec;
            continue;
          }

          if (
            Math.abs(s.z - ob.z) < 2.6 &&
            Math.abs(s.laneX - ob.laneX) < ob.width * 0.5 + 0.85 &&
            s.worldY - roadY < ob.height
          ) {
            ob.hit = true;

            if (s.nitroActive) {
              // NITRO DESTROYS BARRIER / OBSTACLE WITHOUT LOSING SHIELD OR SPEED!
              const obX = getRoadX(ob.z) + ob.laneX;
              const obY = getRoadY(ob.z);
              if (ob.isSolid) {
                ob.shattered = true;
                ob.shatterLife = 1.05;
                ob.parts = ob.mesh.children.map((child, idx) => ({
                  mesh: child,
                  vx: (idx % 2 === 0 ? -1 : 1) * (8 + Math.random() * 11) + (Math.random() - 0.5) * 6,
                  vy: 12 + Math.random() * 12,
                  vz: -Math.max(35, s.speed * 0.85) + (Math.random() - 0.5) * 14,
                  rx: (Math.random() - 0.5) * 18,
                  ry: (Math.random() - 0.5) * 18,
                  rz: (Math.random() - 0.5) * 18,
                }));
                const smashPts = Math.round(150 * s.multiplier);
                s.score += smashPts;
                s.shakeTimer = 0.18;
                audioRef.current.playNitroSmash();
                emitSparks(s, obX, obY + 0.6, ob.z, 20);
                emitSmoke(s, obX, obY + 0.5, ob.z, 4);
                showFloatingEvent(`💥 BARRIER DESTROYED! +${smashPts}`, 'text-cyan-300');
              } else {
                ob.vx = (Math.random() - 0.5) * 18;
                ob.vy = 14 + Math.random() * 8;
                ob.vz = -Math.max(40, s.speed * 0.9);
                s.score += 50;
                audioRef.current.playScrape();
                emitSparks(s, obX, obY + 0.4, ob.z, 6);
              }
            } else {
              ob.vx = (Math.random() - 0.5) * 14;
              ob.vy = 11 + Math.random() * 6;
              ob.vz = -s.speed * 0.65;

              if (ob.isSolid && s.invulnTimer <= 0) {
                s.armor -= 1;
                s.invulnTimer = 1.6;
                s.speed *= 0.52;
                s.shakeTimer = 0.5;
                s.multiplier = 1.0;
                audioRef.current.playCrash();
                emitSparks(s, s.worldX, s.worldY, s.z, 16);
                showFloatingEvent('🚧 BARRIER HIT! -1 SHIELD', 'text-rose-400');

                if (s.armor <= 0) {
                  finishRace(s);
                  return;
                }
              } else {
                // Cone knocked flying cleanly
                s.score += 25;
                s.speed *= 0.96;
                audioRef.current.playScrape();
              }
            }
          }
        }

        // 10. Update Particles & Skidmarks
        for (let i = s.particles.length - 1; i >= 0; i--) {
          const p = s.particles[i];
          p.life -= dtSec;
          if (p.life <= 0) {
            scene.remove(p.mesh);
            p.mesh.visible = false;
            particlePoolsRef.current[p.kind]?.push(p.mesh);
            s.particles.splice(i, 1);
            continue;
          }
          p.mesh.position.x += p.vx * dtSec;
          p.mesh.position.y += p.vy * dtSec;
          p.mesh.position.z += p.vz * dtSec;
          const frac = p.life / p.maxLife;
          if (p.kind === 'smoke') {
            p.mesh.scale.setScalar(0.7 + (1 - frac) * 2.2);
            p.mesh.material.opacity = frac * 0.42;
          } else {
            p.vy -= 26 * dtSec;
            p.mesh.scale.setScalar(frac);
          }
        }

        for (let i = s.skids.length - 1; i >= 0; i--) {
          if (s.skids[i].z > s.z + 40) {
            scene.remove(s.skids[i].mesh);
            s.skids[i].mesh.visible = false;
            particlePoolsRef.current.skid.push(s.skids[i].mesh);
            s.skids.splice(i, 1);
          }
        }

        // 11. Continuous Audio Update (RPM & Gears)
        const normalizedSpeed = THREE.MathUtils.clamp(s.speed / NITRO_TOP_SPEED, 0, 1);
        const gear = Math.min(6, Math.max(1, Math.floor(normalizedSpeed * 5.8) + 1));
        const gearLow = (gear - 1) / 6;
        const rpmRatio = THREE.MathUtils.clamp(0.22 + ((normalizedSpeed - gearLow) * 6) * 0.78, 0.18, 1.0);

        audioRef.current.updateContinuous({
          active: true,
          rpmRatio,
          throttle: inp.up || s.nitroActive,
          driftIntensity: s.drifting ? Math.abs(s.steerAngle) : 0,
          nitroActive: s.nitroActive,
        });

        // Keep React HUD work below the render-loop rate.
        s.hudTick += dtSec;
        if (s.hudTick >= 0.1) {
          s.hudTick = 0;
          setHud({
            score: Math.floor(s.score),
            kmh: curKmh,
            gear,
            rpmRatio,
            nitro: Math.round(s.nitro),
            nitroRegenIn: Math.max(0, Math.ceil(s.nitroRegenTimer ?? NITRO_REGEN_INTERVAL)),
            nitroActive: s.nitroActive,
            drifting: s.drifting,
            distance: Math.floor(s.distance),
            armor: s.armor,
            multiplier: Number(s.multiplier.toFixed(1)),
            coins: s.coins,
            nearMisses: s.nearMisses,
            maxKmh: s.maxKmh,
            nextPitDist: Math.max(0, Math.round(s.z - s.nextPitZ)),
            pitCount: s.pitSuccessCount || 0,
            biome: getBiomeLabel(getBiomeAtZ(s.z)),
          });
          if (raceModeRef.current === 'bots') {
            setBotStandings(s.bots.map(({ id, name, distance }) => ({ id, name, distance })));
          }
        }

        if ((ph === 'playing' || ph === 'pitstop') && multiplayerRef.current.room) {
          s.networkTick += dtSec;
          if (s.networkTick >= 0.15) {
            s.networkTick = 0;
            multiplayerRef.current.sendPlayerState({
              x: car.position.x,
              y: car.position.y,
              z: car.position.z,
              yaw: car.rotation.y,
              score: Math.floor(s.score),
              distance: Math.floor(s.distance),
              kmh: curKmh,
            });
          }
        }

        // 13. Smooth Dynamic Chase / Hood / Bumper Camera
        const mode = camModeRef.current;
        const fwdX = -Math.sin(roadYaw);
        const fwdZ = -Math.cos(roadYaw);

        if (mode === 'hood') {
          cameraTargetPosition.set(
            s.worldX - fwdX * 0.25,
            s.worldY + 1.32,
            s.z - fwdZ * 0.25
          );
          cameraTargetLook.set(
            s.worldX + fwdX * 28,
            s.worldY + 0.9,
            s.z + fwdZ * 28
          );
          camera.position.copy(cameraTargetPosition);
          camera.lookAt(cameraTargetLook);
        } else if (mode === 'bumper') {
          cameraTargetPosition.set(
            s.worldX + fwdX * 2.1,
            s.worldY + 0.65,
            s.z + fwdZ * 2.1
          );
          cameraTargetLook.set(
            s.worldX + fwdX * 32,
            s.worldY + 0.75,
            s.z + fwdZ * 32
          );
          camera.position.copy(cameraTargetPosition);
          camera.lookAt(cameraTargetLook);
        } else {
          // Third-person dynamic chase camera with smooth lag & nitro widen
          const camDist = s.nitroActive ? 8.1 : 7.2;
          const camHeight = s.nitroActive ? 2.55 : 2.85;
          cameraTargetPosition.set(
            s.worldX - fwdX * camDist - s.steerAngle * 0.7,
            s.worldY + camHeight,
            s.z - fwdZ * camDist
          );
          cameraTargetLook.set(
            s.worldX + fwdX * 15,
            s.worldY + 1.15,
            s.z + fwdZ * 15
          );
          s.camPos.lerp(cameraTargetPosition, Math.min(1, 10 * dtSec));
          s.camLook.lerp(cameraTargetLook, Math.min(1, 12 * dtSec));
          camera.position.copy(s.camPos);
          camera.lookAt(s.camLook);
        }

        // Camera Screen Shake & High-Speed Dynamic FOV
        if (s.shakeTimer > 0) {
          s.shakeTimer = Math.max(0, s.shakeTimer - dtSec);
          camera.position.x += (Math.random() - 0.5) * s.shakeTimer * 0.9;
          camera.position.y += (Math.random() - 0.5) * s.shakeTimer * 0.7;
        }

        const desiredFov = 58 + normalizedSpeed * 13 + (s.nitroActive ? 8 : 0);
        const nextFov = THREE.MathUtils.lerp(camera.fov, desiredFov, 6 * dtSec);
        if (Math.abs(nextFov - camera.fov) > 0.02) {
          camera.fov = nextFov;
          camera.updateProjectionMatrix();
        }

        // Keep Sky & Sun Shadow Frustum centered on player
        skyGroup.position.set(s.worldX, s.worldY, s.z);
        sunLight.position.set(s.worldX + 18, s.worldY + 26, s.z - 16);
        sunLight.target.position.set(s.worldX, s.worldY, s.z - 15);
        sunLight.target.updateMatrixWorld();
      }

      // Render WebGL Scene
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      clearTimeout(readyTimer);
      clearCountdownTimers();
      if (rafId) cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      window.removeEventListener('resize', handleResize);
      if (simRef.current) {
        simRef.current.chunks.forEach((c) => c.userData?.dispose?.());
        simRef.current.pits?.forEach((p) => p.mesh.userData?.dispose?.());
      }
      envMats.dispose();
      textures.dispose();
      smokeMatPool.dispose();
      particlePoolsRef.current.smoke.forEach((sprite) => sprite.material.dispose());
      particlePoolsRef.current = { smoke: [], spark: [], skid: [] };
      sparkGeo.dispose();
      sparkMat.dispose();
      skidGeo.dispose();
      skidMat.dispose();
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose?.();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m?.dispose?.());
          else obj.material?.dispose?.();
        }
      });
      renderer.dispose();
      threeRef.current = null;
      simRef.current = null;
    };
  }, [clearCountdownTimers, resetRaceWorld, finishRace, showFloatingEvent, enterPitStop, resolvePitStop, syncPitHud]);

  // Helper for Touch Pads
  const bindTouch = (key) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      inputRef.current[key] = true;
    },
    onPointerUp: () => {
      inputRef.current[key] = false;
    },
    onPointerLeave: () => {
      inputRef.current[key] = false;
    },
    onPointerCancel: () => {
      inputRef.current[key] = false;
    },
  });

  const multiplayerPlayers = multiplayer.room?.players ?? [];
  const rankedMultiplayerPlayers = [...multiplayerPlayers].sort(
    (a, b) => (b.state?.score ?? 0) - (a.state?.score ?? 0)
  );
  const onlineRaceStandings = [...multiplayerPlayers]
    .map((player) => ({
      ...player,
      distance: player.id === multiplayer.room?.selfId && phase === 'gameover'
        ? hud.distance
        : player.state?.distance ?? 0,
    }))
    .sort((a, b) => b.distance - a.distance);
  const allOnlinePlayersFinished = onlineRaceStandings.length > 0 &&
    onlineRaceStandings.every((player) => player.state?.finished);
  const botRaceLeaderboard = [
    { id: 'you', name: 'YOU', distance: hud.distance, color: '#fbbf24' },
    ...botStandings.map((bot) => ({ ...bot, color: '#c4b5fd' })),
  ].sort((a, b) => b.distance - a.distance);
  const inviteLink = multiplayer.room
    ? makeInviteLink(multiplayer.room.roomId, multiplayerSettings.inviteBaseUrl)
    : '';
  const localRoomPlayer = multiplayerPlayers.find((player) => player.id === multiplayer.room?.selfId);
  const isMultiplayerHost = multiplayer.room?.hostId === multiplayer.room?.selfId;

  // ═══════════════════════════════════════════════════════
  //  UI RENDERING
  // ═══════════════════════════════════════════════════════
  return (
    <div
      className={`min-h-screen bg-[#070913] text-white flex flex-col items-center justify-center select-none ${
        isFullscreen ? 'p-1 pt-2' : 'pt-18 pb-4 px-2 sm:px-4'
      }`}
    >
      {/* Top Game Control Strip */}
      <div
        className="w-full flex flex-wrap items-center justify-between gap-2 mb-2 px-1"
        style={{ maxWidth: isFullscreen ? '100%' : 'min(1440px, calc(80vh * 16 / 9))' }}
      >
        <button
          onClick={() => {
            audioRef.current.stopAll();
            navigate('/');
          }}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs sm:text-sm font-bold border border-white/10 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="flex items-center gap-2 font-black text-lg sm:text-2xl tracking-tight">
          <span>🏎️</span>
          <span className="bg-gradient-to-r from-amber-300 via-rose-400 to-cyan-400 bg-clip-text text-transparent">
            3D Street Racing
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
            Ultimate Drive
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/25 text-amber-300 text-xs font-black">
            <Trophy className="w-3.5 h-3.5" /> Best: {highScore.toLocaleString()}
          </div>

          <button
            onClick={() => setShowTouchControls((v) => !v)}
            title="Toggle Touch Controls"
            className={`p-2 rounded-xl border transition cursor-pointer ${
              showTouchControls
                ? 'bg-cyan-500/25 border-cyan-400/40 text-cyan-300'
                : 'bg-white/10 border-white/10 text-white/70 hover:text-white'
            }`}
          >
            <Smartphone className="w-4 h-4" />
          </button>

          <button
            onClick={toggleFullscreen}
            title="Toggle Fullscreen"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/10 transition cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="hidden md:inline">{isFullscreen ? 'Exit' : 'Full Screen'}</span>
          </button>
        </div>
      </div>

      {/* Main 3D WebGL Game Viewport */}
      <div
        ref={containerRef}
        className={`relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl shadow-purple-950/40 bg-black flex items-center justify-center ${
          isFullscreen ? 'w-full h-full rounded-none border-0' : 'w-full'
        }`}
        style={{
          maxWidth: isFullscreen ? '100vw' : 'min(1440px, calc(80vh * 16 / 9))',
          maxHeight: isFullscreen ? '100vh' : '80vh',
          aspectRatio: '16/9',
        }}
      >
        {/* Three.js WebGL Viewport */}
        <canvas
          ref={canvasRef}
          className={showGarage ? 'absolute inset-y-0 left-0 h-full w-[43%]' : 'block w-full h-full'}
        />

        {/* ── LOADING SCREEN OVERLAY ───────────────────── */}
        <AnimatePresence>
          {!isReady && (
            <motion.div
              key="loading"
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-[#080b18] flex flex-col items-center justify-center p-6 text-center"
            >
              <div className="text-5xl mb-4 animate-bounce">🏎️</div>
              <h2 className="text-2xl font-black tracking-wide text-white mb-2">
                3D Street Racing – Ultimate Drive
              </h2>
              <p className="text-xs text-slate-400 mb-5">
                Synthesizing PBR reflections, highways & turbo audio...
              </p>
              <div className="w-64 h-2.5 bg-white/10 rounded-full overflow-hidden border border-white/10">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-cyan-400 transition-all duration-200"
                  style={{ width: `${loadingPct}%` }}
                />
              </div>
              <span className="text-xs font-mono text-cyan-300 mt-2">{loadingPct}%</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── LIVE GAMEPLAY HUD ────────────────────────── */}
        {(phase === 'playing' || phase === 'countdown' || phase === 'paused') && (
          <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 sm:p-5">
            {/* Top HUD Row */}
            <div className="flex items-start justify-between gap-3">
              {/* Top Left: Score, Multiplier, Distance, Armor */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 sm:gap-3 bg-slate-950/70 border border-white/15 rounded-2xl px-3.5 py-2 shadow-xl">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Score</div>
                    <div className="text-xl sm:text-2xl font-black text-white leading-none">
                      {hud.score.toLocaleString()}
                    </div>
                  </div>
                  <div className="h-7 w-px bg-white/15" />
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Distance</div>
                    <div className="text-sm sm:text-lg font-extrabold text-cyan-300 leading-none">
                      {hud.distance >= 1000 ? `${(hud.distance / 1000).toFixed(2)} km` : `${hud.distance} m`}
                    </div>
                  </div>
                  <div className="h-7 w-px bg-white/15" />
                  <div className="px-2 py-1 rounded-lg bg-amber-500/20 border border-amber-400/30 text-amber-300 font-black text-xs">
                    x{hud.multiplier.toFixed(1)}
                  </div>
                </div>

                {/* Armor Shields, Coins & Pit Tracker Row */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-slate-950/65 border border-white/10 rounded-xl px-2.5 py-1.5">
                    <Shield className="w-3.5 h-3.5 text-emerald-400" />
                    {Array.from({ length: MAX_ARMOR }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`w-5 h-2.5 rounded-sm transition-all ${
                          idx < hud.armor
                            ? 'bg-gradient-to-r from-emerald-400 to-cyan-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]'
                            : 'bg-white/10'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="bg-slate-950/65 border border-white/10 rounded-xl px-2.5 py-1 text-xs font-bold text-yellow-300">
                    🪙 {hud.coins}
                  </div>

                  <div
                    className={`border rounded-xl px-2.5 py-1 text-xs font-black flex items-center gap-1 transition ${
                      hud.nextPitDist <= 150
                        ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-300 animate-pulse'
                        : 'bg-slate-950/65 border-white/10 text-emerald-300'
                    }`}
                  >
                    <Wrench className="w-3 h-3" />
                    <span>Pit #{hud.pitCount + 1}: {hud.nextPitDist}m</span>
                  </div>

                  {showTouchControls && (
                    <div className="bg-slate-950/65 border border-cyan-400/25 rounded-xl px-2.5 py-1 text-xs font-bold text-cyan-300 flex items-center gap-1">
                      <Zap className="w-3 h-3 fill-current" /> {hud.nitro}%
                    </div>
                  )}
                </div>
              </div>

              {/* Top Center: Current Biome & Event Popups */}
              <div className="hidden sm:flex flex-col items-center gap-2">
                <div className="px-3.5 py-1 rounded-full bg-slate-950/65 border border-white/15 text-xs font-bold text-slate-200 tracking-wide">
                  {hud.biome}
                </div>
                <AnimatePresence>
                  {eventBanner && (
                    <motion.div
                      key={eventBanner.id}
                      initial={{ opacity: 0, y: 8, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12 }}
                      className={`px-4 py-1.5 rounded-xl bg-slate-950/80 border border-white/20 font-black text-sm sm:text-base shadow-xl ${eventBanner.colorClass}`}
                    >
                      {eventBanner.label}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Top Right: Interactive Camera, Audio, Music, Pause */}
              <div className="pointer-events-auto flex items-center gap-1.5">
                <button
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setCameraMode((p) => CAMERA_MODES[(CAMERA_MODES.indexOf(p) + 1) % CAMERA_MODES.length]);
                  }}
                  title="Switch Camera View (C)"
                  className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-950/75 hover:bg-slate-900 text-xs font-bold text-cyan-300 border border-white/15 transition cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span className="hidden md:inline uppercase">{cameraMode}</span>
                </button>

                <button
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setFxMuted((v) => !v);
                  }}
                  title="Mute Sound Effects"
                  className={`p-2 rounded-xl border transition cursor-pointer ${
                    fxMuted ? 'bg-rose-500/20 border-rose-500/40 text-rose-300' : 'bg-slate-950/75 border-white/15 text-white hover:bg-slate-900'
                  }`}
                >
                  {fxMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>

                <button
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setMusicMuted((v) => !v);
                  }}
                  title="Mute Background Music"
                  className={`p-2 rounded-xl border transition cursor-pointer ${
                    musicMuted ? 'bg-rose-500/20 border-rose-500/40 text-rose-300' : 'bg-slate-950/75 border-white/15 text-amber-300 hover:bg-slate-900'
                  }`}
                >
                  <Music className="w-4 h-4" />
                </button>

                <button
                  onClick={(e) => {
                    e.currentTarget.blur();
                    if (phaseRef.current === 'paused') {
                      setPhase(resumePhaseRef.current || 'playing');
                    } else {
                      resumePhaseRef.current = phaseRef.current;
                      setPhase('paused');
                    }
                  }}
                  title="Pause (P / Esc)"
                  className="p-2 rounded-xl bg-slate-950/75 hover:bg-slate-900 border border-white/15 text-white transition cursor-pointer"
                >
                  <Pause className="w-4 h-4" />
                </button>
              </div>
            </div>

            {multiplayer.room && (
              <div className="absolute top-16 right-3 sm:right-5 z-20 w-48 sm:w-56 rounded-2xl bg-slate-950/85 border border-cyan-300/25 p-2.5 shadow-xl pointer-events-auto">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="text-[10px] font-black uppercase tracking-wider text-cyan-200">
                    Room {multiplayer.room.roomId}
                  </div>
                  <button
                    onClick={() => setShowMultiplayerLobby(true)}
                    className="text-[10px] font-bold text-cyan-300 hover:text-white cursor-pointer"
                  >
                    Invite
                  </button>
                </div>
                <div className="space-y-1">
                  {rankedMultiplayerPlayers.map((player, index) => (
                    <div key={player.id} className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="truncate text-slate-200">
                        <span className="text-slate-500 mr-1">{index + 1}.</span>
                        <span style={{ color: player.color }}>{player.name}</span>
                        {player.id === multiplayer.room.hostId ? ' · HOST' : ''}
                      </span>
                      <span className="shrink-0 font-mono text-white">
                        {player.state ? Math.floor(player.state.score).toLocaleString() : '—'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {raceMode === 'bots' && (
              <div className="absolute top-16 right-3 sm:right-5 z-20 w-48 sm:w-56 rounded-2xl bg-slate-950/85 border border-violet-300/25 p-2.5 shadow-xl pointer-events-none">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="text-[10px] font-black uppercase tracking-wider text-violet-200">Bot Race</div>
                  <div className="text-[9px] font-bold text-slate-400">{Math.min(hud.distance, BOT_RACE_DISTANCE)} / {BOT_RACE_DISTANCE} m</div>
                </div>
                <div className="space-y-1">
                  {botRaceLeaderboard.map((racer, index) => (
                    <div key={racer.id} className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="truncate text-slate-200">
                        <span className="text-slate-500 mr-1">{index + 1}.</span>
                        <span style={{ color: racer.color }}>{racer.name}</span>
                      </span>
                      <span className="shrink-0 font-mono text-white">{Math.floor(racer.distance).toLocaleString()} m</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Countdown Banner */}
            <AnimatePresence>
              {countdownText && (
                <motion.div
                  key={countdownText}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1.15, opacity: 1 }}
                  exit={{ scale: 1.8, opacity: 0 }}
                  className="self-center text-6xl sm:text-8xl font-black italic tracking-tighter text-amber-300 drop-shadow-[0_6px_28px_rgba(251,191,36,0.8)]"
                >
                  {countdownText}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom HUD Row: Mobile Touch Pads + Nitro Gauge & Speedometer */}
            <div className="flex items-end justify-between gap-2">
              {/* Left Touch Steering (Mobile/Tablet) */}
              {showTouchControls ? (
                <div className="pointer-events-auto flex items-center gap-2 touch-none">
                  <button
                    {...bindTouch('left')}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-slate-950/75 active:bg-cyan-500/50 border border-white/25 text-xl font-black flex items-center justify-center shadow-lg touch-none"
                  >
                    ◀
                  </button>
                  <button
                    {...bindTouch('right')}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-slate-950/75 active:bg-cyan-500/50 border border-white/25 text-xl font-black flex items-center justify-center shadow-lg touch-none"
                  >
                    ▶
                  </button>
                </div>
              ) : (
                /* Desktop Left: Nitro Bar */
                <div className="bg-slate-950/70 border border-white/15 rounded-2xl px-4 py-2.5 min-w-[200px] sm:min-w-[240px] shadow-xl">
                  <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                    <span className="flex items-center gap-1.5 text-cyan-300">
                      <Zap className="w-3.5 h-3.5 fill-current" /> NITRO (SHIFT){hud.nitro < 100 && !hud.nitroActive ? ` — REGEN IN ${hud.nitroRegenIn}s` : ''}
                    </span>
                    <span className="font-mono text-white">{hud.nitro}%</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-100 ${
                        hud.nitroActive
                          ? 'bg-gradient-to-r from-white via-cyan-300 to-blue-400 shadow-[0_0_12px_#38bdf8]'
                          : 'bg-gradient-to-r from-cyan-500 to-blue-500'
                      }`}
                      style={{ width: `${hud.nitro}%` }}
                    />
                  </div>
                  {hud.nitro < 100 && !hud.nitroActive && (
                    <div className="mt-1 text-[10px] font-black text-cyan-400 tracking-wider uppercase animate-pulse">
                      ⚡ RECHARGING — {hud.nitroRegenIn}s
                    </div>
                  )}
                </div>
              )}

              {/* Right Side: Speedometer Cluster + Touch Pedals */}
              <div className="flex items-end gap-2 sm:gap-3">
                {showTouchControls && (
                  <div className="pointer-events-auto flex items-center gap-1.5 touch-none">
                    <button
                      {...bindTouch('drift')}
                      className="px-3 py-3 rounded-xl bg-amber-500/30 active:bg-amber-500/70 border border-amber-400/50 text-[11px] font-black uppercase touch-none"
                    >
                      Drift
                    </button>
                    <button
                      {...bindTouch('nitro')}
                      className="px-3 py-3 rounded-xl bg-cyan-500/30 active:bg-cyan-500/70 border border-cyan-400/50 text-[11px] font-black uppercase touch-none"
                    >
                      Nitro
                    </button>
                    <button
                      {...bindTouch('down')}
                      className="px-3.5 py-3 rounded-xl bg-rose-500/35 active:bg-rose-500/75 border border-rose-400/50 text-[11px] font-black uppercase touch-none"
                    >
                      Brake
                    </button>
                    <button
                      {...bindTouch('up')}
                      className="px-4 py-3.5 rounded-xl bg-emerald-500/40 active:bg-emerald-500/80 border border-emerald-400/60 text-xs font-black uppercase touch-none"
                    >
                      Gas
                    </button>
                  </div>
                )}

                {/* Digital Speedometer + Gear + RPM */}
                <div className="bg-slate-950/75 border border-white/15 rounded-2xl px-4 py-2.5 flex items-center gap-3 shadow-xl">
                  <div className="text-right">
                    <div className="flex items-baseline justify-end gap-1">
                      <span
                        className={`text-2xl sm:text-4xl font-black italic tracking-tight leading-none ${
                          hud.nitroActive ? 'text-cyan-300' : 'text-white'
                        }`}
                      >
                        {hud.kmh}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">km/h</span>
                    </div>
                    {/* RPM Bar */}
                    <div className="w-24 sm:w-28 h-1.5 rounded-full bg-white/10 mt-1.5 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 transition-all duration-75"
                        style={{ width: `${Math.round(hud.rpmRatio * 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-rose-500/30 to-amber-500/30 border border-amber-400/40 flex flex-col items-center justify-center">
                    <span className="text-[8px] font-bold text-amber-200 uppercase leading-none">Gear</span>
                    <span className="text-base sm:text-lg font-black text-white leading-tight">{hud.gear}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── PIT STOP TYPING CHALLENGE CONSOLE ────────── */}
        <AnimatePresence>
          {phase === 'pitstop' && pitHud && (
            <motion.div
              key={`pit-${pitHud.pitNumber}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="absolute inset-0 z-30 flex items-end sm:items-center justify-center p-2.5 sm:p-6 bg-gradient-to-t from-slate-950/82 via-slate-950/40 to-transparent"
            >
              <div
                onClick={() => pitMobileInputRef.current?.focus()}
                className="w-full max-w-2xl bg-slate-950/88 border-2 border-emerald-400/45 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-[0_0_50px_rgba(16,185,129,0.28)] space-y-3 sm:space-y-4"
              >
                {/* Hidden focusable input so touch devices open soft keyboard cleanly */}
                <input
                  ref={pitMobileInputRef}
                  type="text"
                  value=""
                  onChange={(e) => {
                    const val = e.target.value;
                    e.target.value = '';
                    for (const ch of val) handlePitCharInput(ch);
                  }}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-label="Pit stop code typing input"
                  className="sr-only"
                />

                {/* Top Header */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="px-2.5 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-black flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5" />
                      PIT STOP #{pitHud.pitNumber}
                    </div>
                    <div className={`px-2.5 py-1 rounded-xl border text-[11px] font-black tracking-wide ${pitHud.badgeClass}`}>
                      {pitHud.tierName}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="px-2.5 py-1 rounded-xl bg-white/10 border border-white/15 text-emerald-300 text-[11px] font-black">
                      Step {Math.min(pitHud.steps.length, pitHud.stepIdx + 1)} / {pitHud.steps.length}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        e.currentTarget.blur();
                        resumePhaseRef.current = 'pitstop';
                        setPhase('paused');
                      }}
                      title="Pause (Esc)"
                      className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white transition cursor-pointer"
                    >
                      <Pause className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Pit Crew Completion Bar */}
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-400 transition-all duration-100"
                    style={{ width: `${pitHud.progressPct}%` }}
                  />
                </div>

                {pitHud.outcome && pitHud.summary ? (
                  /* ── PIT RESULT LAUNCH BANNER ── */
                  <motion.div
                    initial={{ scale: 0.92, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="rounded-2xl p-4 border text-center space-y-2 bg-emerald-500/15 border-emerald-400/50"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <CheckCircle2 className="w-6 h-6 text-emerald-300" />
                      <span className="text-xl sm:text-2xl font-black tracking-tight text-white">
                        RANK {pitHud.summary.grade} — {pitHud.summary.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
                      <span className="px-2.5 py-1 rounded-lg bg-black/35 text-cyan-300">
                        ⚡ {pitHud.summary.wpm} WPM
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-black/35 text-emerald-300">
                        🎯 {pitHud.summary.accuracy}% Acc
                      </span>
                      {pitHud.summary.shieldGain > 0 && (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/25 text-emerald-200">
                          +1 🛡️ Shield Repair
                        </span>
                      )}
                      {pitHud.summary.bonusPts > 0 && (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/25 text-amber-200">
                          +{pitHud.summary.bonusPts} 🏆 Bonus
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-black uppercase tracking-widest text-emerald-300 animate-pulse pt-0.5">
                      🚀 Releasing Pit Limiter — Launching back onto highway...
                    </div>
                  </motion.div>
                ) : (
                  /* ── ACTIVE TYPING WORKBENCH ── */
                  <>
                    {/* Pit Crew Step Sequence Pills */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {pitHud.steps.map((st, idx) => {
                        const done = idx < pitHud.stepIdx;
                        const active = idx === pitHud.stepIdx;
                        return (
                          <div
                            key={`${st.label}-${idx}`}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 border transition ${
                              done
                                ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                                : active
                                ? 'bg-cyan-500/25 border-cyan-400/60 text-white shadow-[0_0_12px_rgba(34,211,238,0.25)]'
                                : 'bg-white/5 border-white/10 text-slate-400'
                            }`}
                          >
                            {done ? '✓' : active ? '▶' : `${idx + 1}.`} {st.label}
                          </div>
                        );
                      })}
                      <span className="ml-auto text-[11px] text-slate-400 font-medium hidden sm:inline">
                        {pitHud.difficultyDesc}
                      </span>
                    </div>

                    {/* Active Code Typing Prompt Box */}
                    {pitHud.steps[pitHud.stepIdx] && (
                      <div
                        className={`rounded-2xl border px-4 py-3.5 sm:py-4 transition-colors duration-100 cursor-text ${
                          pitHud.errorRecent
                            ? 'bg-rose-950/75 border-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.35)]'
                            : 'bg-slate-900/95 border-cyan-400/35'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                          <span className="text-cyan-300 flex items-center gap-1.5">
                            <Keyboard className="w-3.5 h-3.5" />
                            {pitHud.settling
                              ? 'Braking into Pit Bay — Get ready to type...'
                              : `Code Task (${pitHud.stepIdx + 1}/${pitHud.steps.length}): ${pitHud.steps[pitHud.stepIdx].label}`}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {showTouchControls ? 'Tap box to type' : 'Type directly'}
                          </span>
                        </div>

                        <div className="font-mono text-base sm:text-2xl font-bold tracking-wide leading-relaxed break-all select-none">
                          {pitHud.steps[pitHud.stepIdx].prompt.split('').map((ch, idx) => {
                            const isTyped = idx < pitHud.typed;
                            const isCursor = idx === pitHud.typed;
                            const displayCh = ch === ' ' ? (isCursor ? '␣' : ' ') : ch;
                            return (
                              <span
                                key={idx}
                                className={
                                  isTyped
                                    ? 'text-emerald-400'
                                    : isCursor
                                    ? pitHud.errorRecent
                                      ? 'px-0.5 rounded bg-rose-500/45 text-rose-100 border-b-2 border-rose-300'
                                      : 'px-0.5 rounded bg-cyan-400/30 text-white border-b-2 border-cyan-300'
                                    : 'text-slate-300'
                                }
                              >
                                {displayCh}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Telemetry Typing Stats Footer */}
                    <div className="flex items-center justify-between text-xs text-slate-300 font-bold pt-0.5">
                      <div className="flex items-center gap-3 sm:gap-4">
                        <span className="text-cyan-300">⚡ {pitHud.wpm} WPM</span>
                        <span className="text-emerald-300">🎯 {pitHud.accuracy}% Acc</span>
                        <span className={pitHud.mistakes > 0 ? 'text-rose-400' : 'text-slate-400'}>
                          Typos: {pitHud.mistakes}
                        </span>
                      </div>
                      <span className="text-[11px] text-emerald-300/90 hidden sm:inline">
                        No timer — type accurately for 🛡️ Shield Repair + ⚡ Nitro + 🚀 Launch!
                      </span>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── START MENU OVERLAY ────────────────────────── */}
        <AnimatePresence>
          {isReady && phase === 'menu' && !showGarage && (
            <motion.div
              key="menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 flex items-center justify-between p-5 sm:p-8 bg-gradient-to-r from-slate-950/88 via-slate-950/55 to-transparent"
            >
              <div className="max-w-md space-y-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/35 text-rose-300 text-[11px] font-black uppercase tracking-wider mb-2">
                    <Sparkles className="w-3.5 h-3.5" /> Ultimate 3D Street Drive
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-none">
                    STREET RACING <span className="text-amber-400">3D</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                    Carve through sunset highways, cyber tunnels, alpine canyons, and neon cityscapes. Pull into roadside <strong className="text-emerald-300">Pit Stops</strong> to clear escalating typing tune-ups for Shield repairs & Turbo launches!
                  </p>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Selected ride · {TRACK_PRESETS.find((track) => track.id === garage.selectedMapId)?.name}</div>
                      <div className="text-sm font-black text-cyan-300 truncate">{selectedCar.name}</div>
                      <div className="text-[10px] text-slate-400">
                        {Math.round(selectedCar.topSpeed * 2.85)} km/h top speed · {Math.round(selectedCar.handling * 100)}% handling
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="text-xs font-black text-yellow-300 flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5" /> {garage.coins.toLocaleString()}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setShowGarage(true)}
                          className="px-2.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-[11px] font-black text-cyan-200 border border-cyan-400/25 cursor-pointer inline-flex items-center gap-1"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" /> Garage & Tracks
                        </button>
                        <button
                          onClick={() => setGraphicsQuality((q) => (q === 'high' ? 'low' : 'high'))}
                          className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-slate-200 border border-white/10 cursor-pointer"
                        >
                          <Sliders className="w-3.5 h-3.5 inline mr-1" />
                          <span className="uppercase text-amber-300">{graphicsQuality}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Controls Compact Reference */}
                <div className="grid grid-cols-3 gap-1.5 text-[11px] text-slate-300">
                  <div className="bg-black/40 border border-white/10 rounded-lg px-2 py-1.5">
                    <span className="font-black text-white">W / ↑</span> Gas
                  </div>
                  <div className="bg-black/40 border border-white/10 rounded-lg px-2 py-1.5">
                    <span className="font-black text-white">S / ↓</span> Brake
                  </div>
                  <div className="bg-black/40 border border-white/10 rounded-lg px-2 py-1.5">
                    <span className="font-black text-white">A / D</span> Steer
                  </div>
                  <div className="bg-black/40 border border-white/10 rounded-lg px-2 py-1.5">
                    <span className="font-black text-amber-300">SPACE</span> Drift
                  </div>
                  <div className="bg-black/40 border border-white/10 rounded-lg px-2 py-1.5">
                    <span className="font-black text-cyan-300">SHIFT</span> Nitro
                  </div>
                  <div className="bg-black/40 border border-white/10 rounded-lg px-2 py-1.5">
                    <span className="font-black text-emerald-300">C / P</span> Cam/Pause
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    onClick={startSoloRace}
                    className="flex flex-col items-center justify-center gap-1 px-2 py-3 rounded-2xl bg-gradient-to-br from-rose-600/90 to-orange-500/90 hover:brightness-110 text-white font-black text-xs sm:text-sm shadow-lg shadow-rose-950/40 transition transform hover:scale-[1.03] active:scale-95 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>SOLO DRIVE</span>
                    <span className="text-[9px] font-semibold text-white/75">Endless highway</span>
                  </button>
                  <button
                    onClick={startBotRace}
                    className="flex flex-col items-center justify-center gap-1 px-2 py-3 rounded-2xl bg-violet-500/20 hover:bg-violet-500/30 text-violet-100 font-black text-xs sm:text-sm border border-violet-300/30 transition cursor-pointer"
                  >
                    <Trophy className="w-4 h-4" />
                    <span>RACE BOTS</span>
                    <span className="text-[9px] font-semibold text-violet-200/75">Beat 3 racers · 1.8 km</span>
                  </button>
                  <button
                    onClick={() => multiplayer.room ? setShowMultiplayerLobby(true) : createRaceRoom()}
                    className="flex flex-col items-center justify-center gap-1 px-2 py-3 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-100 font-black text-xs sm:text-sm border border-cyan-300/25 transition cursor-pointer"
                  >
                    <Users className="w-4 h-4" />
                    <span>RACE ONLINE</span>
                    <span className="text-[9px] font-semibold text-cyan-100/70">
                      {multiplayer.room
                        ? `Room ${multiplayer.room.roomId}`
                        : multiplayerSettings.enabled ? 'Invite or join friends' : 'Configure multiplayer'}
                    </span>
                  </button>
                </div>
                {highScore > 0 && (
                  <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <Trophy className="w-4 h-4" /> Record: {highScore.toLocaleString()}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showGarage && phase === 'menu' && (
            <motion.div
              key="garage-shop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 bg-slate-950/20 p-2 sm:p-4 flex items-center justify-center"
            >
              <div className="w-full max-w-[1440px] h-full max-h-[900px] flex flex-col rounded-3xl border border-white/15 bg-transparent shadow-2xl overflow-hidden">
                <div className="p-3 sm:px-5 sm:py-4 border-b border-white/10 bg-slate-950/85 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                      <Wrench className="w-5 h-5 text-cyan-300" /> Apex Performance Garage
                    </h2>
                    <p className="text-xs text-slate-400 mt-1 hidden sm:block">Your car is on display. Tune owned parts or shop for new upgrades.</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs sm:text-sm font-black text-yellow-300 flex items-center gap-1">
                      <Coins className="w-4 h-4" /> {garage.coins.toLocaleString()}
                    </span>
                    <button
                      onClick={() => setShowGarage(false)}
                      className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-bold text-white cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>

                <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr]">
                  <section className="relative min-h-[150px] lg:min-h-0 overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10 bg-gradient-to-br from-slate-900/30 via-transparent to-cyan-950/20">
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-slate-950/15 pointer-events-none" />
                    <div className="absolute top-3 left-4 sm:top-5 sm:left-5 z-10">
                      <div className="text-[10px] uppercase tracking-[0.2em] text-cyan-200/80 font-black">Showroom · {selectedCar.id.toUpperCase()}</div>
                      <h3 className="text-lg sm:text-2xl font-black text-white drop-shadow-lg">{selectedCar.name}</h3>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-5 z-10 grid grid-cols-3 gap-2">
                      {[
                        ['TOP SPEED', `${Math.round(selectedCar.topSpeed * 2.85)} km/h`, 'text-cyan-200'],
                        ['HANDLING', `${Math.round(selectedCar.handling * 100)}%`, 'text-emerald-200'],
                        ['ACCELERATION', `${Math.round(selectedCar.acceleration * 100)}%`, 'text-amber-200'],
                      ].map(([label, value, color]) => (
                        <div key={label} className="rounded-xl border border-white/10 bg-slate-950/70 px-2 py-2 sm:px-3">
                          <div className="text-[8px] sm:text-[9px] tracking-wider text-slate-400 font-black">{label}</div>
                          <div className={`text-xs sm:text-sm font-black ${color}`}>{value}</div>
                        </div>
                      ))}
                    </div>
                    <div className="absolute top-3 right-3 z-10 rounded-full px-3 py-1 bg-black/55 border border-white/10 text-[10px] text-slate-200">
                      Rotate preview · 360°
                    </div>
                  </section>

                  <section className="min-h-0 flex flex-col bg-slate-950/80">
                    <div className="overflow-x-auto border-b border-white/10">
                      <div className="flex min-w-max gap-1 p-2">
                    {[
                      ['garage', 'My Garage'],
                      ['tune', 'Tune Car'],
                      ['shop', 'Shop'],
                      ['tracks', 'Tracks'],
                    ].map(([id, label]) => (
                      <button
                        key={id}
                        onClick={() => {
                          setGarageMode(id);
                          if (id === 'tune') setTuneTab('paint');
                        }}
                        className={`px-3 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                          garageMode === id ? 'bg-cyan-400/20 text-cyan-200 border border-cyan-300/30' : 'text-slate-400 hover:bg-white/5 border border-transparent'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                    {(garageMode === 'shop' || garageMode === 'tune') && (
                      <div className="overflow-x-auto border-b border-white/10">
                        <div className="flex min-w-max gap-1 p-2">
                          {(garageMode === 'shop'
                            ? [['cars', 'Cars'], ['paint', 'Paint'], ['wheels', 'Wheels'], ['stickers', 'Decals'], ['designs', 'Body kits']]
                            : [['paint', 'Paint'], ['wheels', 'Wheels'], ['stickers', 'Decals'], ['designs', 'Body kits']]
                          ).map(([id, label]) => (
                            <button
                              key={id}
                              onClick={() => garageMode === 'tune' ? setTuneTab(id) : setShopTab(id)}
                              className={`px-3 py-1.5 rounded-lg text-[11px] font-black transition cursor-pointer ${
                                (garageMode === 'tune' ? tuneTab : shopTab) === id ? 'bg-white/10 text-white border border-white/15' : 'text-slate-500 hover:text-slate-200 border border-transparent'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4">
                      {garageMode === 'garage' && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-black text-white">Your cars</h3>
                              <p className="text-[11px] text-slate-400">Choose a ride for your next race.</p>
                            </div>
                            <span className="text-[10px] text-slate-500">{garage.ownedCars.length} owned</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {CAR_PRESETS.filter((item) => garage.ownedCars.includes(item.id)).map((item) => {
                              const selected = garage.selectedCarId === item.id;
                              return (
                                <button
                                  key={item.id}
                                  onClick={() => selectGarageItem('car', item)}
                                  className={`text-left rounded-2xl border p-3 transition cursor-pointer ${
                                    selected ? 'border-cyan-300/50 bg-cyan-300/10' : 'border-white/10 bg-white/5 hover:bg-white/10'
                                  }`}
                                >
                                  <div className="flex items-center gap-3">
                                    <span className="w-9 h-9 rounded-xl border border-white/20" style={{ backgroundColor: item.accent }} />
                                    <div className="min-w-0 flex-1">
                                      <div className="font-black text-white text-sm">{item.name}</div>
                                      <div className="text-[10px] text-slate-400">{Math.round(item.topSpeed * 2.85)} km/h · {Math.round(item.handling * 100)}% grip</div>
                                    </div>
                                    {selected && <CheckCircle2 className="w-4 h-4 text-cyan-300" />}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-black mb-2">Currently installed</div>
                            <div className="flex flex-wrap gap-1.5">
                              {['paint', 'wheels', 'stickers', 'designs'].map((category) => {
                                const item = COSMETIC_ITEMS.find((entry) => entry.id === garage.equipped[category]);
                                return (
                                  <span key={category} className="px-2 py-1 rounded-lg bg-slate-950/70 border border-white/10 text-[10px] text-slate-300">
                                    {item?.name || `Stock ${category === 'stickers' ? 'decals' : category}`}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}

                      {garageMode === 'tune' && (
                        <div className="space-y-3">
                          <div>
                            <h3 className="font-black text-white">Tune your {selectedCar.name}</h3>
                            <p className="text-[11px] text-slate-400">Equip and swap parts you already own. New parts are in the shop.</p>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {COSMETIC_ITEMS.filter((item) => item.category === tuneTab && garage.ownedCosmetics.includes(item.id)).map((item) => {
                              const equipped = garage.equipped[item.category] === item.id;
                              return (
                                <div key={item.id} className={`rounded-2xl border p-3 flex items-center gap-3 ${equipped ? 'border-emerald-300/40 bg-emerald-400/10' : 'border-white/10 bg-white/5'}`}>
                                  <span className="w-9 h-9 rounded-xl border border-white/20 shrink-0" style={{ backgroundColor: item.accent }} />
                                  <div className="flex-1 min-w-0">
                                    <div className="font-black text-white text-xs">{item.name}</div>
                                    <div className="text-[10px] text-slate-400 truncate">{item.description}</div>
                                  </div>
                                  <button
                                    onClick={() => selectGarageItem('cosmetic', item)}
                                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black cursor-pointer ${equipped ? 'bg-emerald-400/15 text-emerald-200' : 'bg-white/10 text-white hover:bg-white/20'}`}
                                  >
                                    {equipped ? 'On car' : 'Equip'}
                                  </button>
                                </div>
                              );
                            })}
                            {COSMETIC_ITEMS.filter((item) => item.category === tuneTab && garage.ownedCosmetics.includes(item.id)).length === 0 && (
                              <div className="sm:col-span-2 rounded-2xl border border-dashed border-white/15 p-5 text-center">
                                <Wrench className="w-6 h-6 mx-auto mb-2 text-slate-500" />
                                <div className="text-sm font-bold text-slate-300">No {tuneTab} installed yet</div>
                                <p className="text-[11px] text-slate-500 mt-1">Visit the shop to get parts, then equip them here.</p>
                                <button onClick={() => setGarageMode('shop')} className="mt-3 px-3 py-2 rounded-lg bg-cyan-500/15 text-cyan-200 text-xs font-black cursor-pointer">
                                  Browse shop
                                </button>
                              </div>
                            )}
                          </div>
                          {garage.equipped[tuneTab] && (
                            <button
                              onClick={() => setGarage((current) => {
                                const equipped = { ...current.equipped };
                                delete equipped[tuneTab];
                                return { ...current, equipped };
                              })}
                              className="text-[11px] text-slate-400 hover:text-white underline underline-offset-2 cursor-pointer"
                            >
                              Remove {COSMETIC_ITEMS.find((item) => item.id === garage.equipped[tuneTab])?.name} and use stock setup
                            </button>
                          )}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {garageMode === 'shop' && shopTab === 'cars' && CAR_PRESETS.map((item) => {
                      const owned = garage.ownedCars.includes(item.id);
                      const selected = garage.selectedCarId === item.id;
                      return (
                        <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-3">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-black text-white">{item.name}</h3>
                              <p className="text-[11px] leading-relaxed text-slate-400 mt-1">{item.description}</p>
                            </div>
                            <span className="w-8 h-8 rounded-xl shrink-0 border border-white/20" style={{ backgroundColor: item.accent }} />
                          </div>
                          <div className="text-[11px] text-slate-300 flex justify-between">
                            <span>Top speed <b className="text-cyan-300">{Math.round(item.topSpeed * 2.85)} km/h</b></span>
                            <span>Handling <b className="text-emerald-300">{Math.round(item.handling * 100)}%</b></span>
                          </div>
                          <button
                            onClick={() => owned ? selectGarageItem('car', item) : purchaseGarageItem('car', item)}
                            disabled={!owned && garage.coins < item.price}
                            className={`w-full rounded-xl py-2 text-xs font-black transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
                              selected ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' : 'bg-white/10 hover:bg-white/20 text-white'
                            }`}
                          >
                            {selected ? 'Driving' : owned ? 'Select car' : `${item.price.toLocaleString()} coins`}
                          </button>
                        </div>
                      );
                    })}

                    {garageMode === 'tracks' && TRACK_PRESETS.map((item) => {
                      const owned = garage.ownedMaps.includes(item.id);
                      const selected = garage.selectedMapId === item.id;
                      return (
                        <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-3">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-300/20 flex items-center justify-center shrink-0">
                              <MapPinned className="w-5 h-5 text-cyan-300" />
                            </div>
                            <div>
                              <h3 className="font-black text-white">{item.name}</h3>
                              <p className="text-[11px] leading-relaxed text-slate-400 mt-1">{item.description}</p>
                            </div>
                          </div>
                          <div className="text-[11px] text-slate-300">Turn intensity <b className="text-amber-300">{Math.round(item.curveScale * 100)}%</b></div>
                          <button
                            onClick={() => owned ? selectGarageItem('map', item) : purchaseGarageItem('map', item)}
                            disabled={!owned && garage.coins < item.price}
                            className={`w-full rounded-xl py-2 text-xs font-black transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
                              selected ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' : 'bg-white/10 hover:bg-white/20 text-white'
                            }`}
                          >
                            {selected ? 'Selected track' : owned ? 'Select track' : `${item.price.toLocaleString()} coins`}
                          </button>
                        </div>
                      );
                    })}

                    {garageMode === 'shop' && COSMETIC_ITEMS.filter((item) => item.category === shopTab).map((item) => {
                      const owned = garage.ownedCosmetics.includes(item.id);
                      const equipped = garage.equipped[item.category] === item.id;
                      return (
                        <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-3">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-black text-white">{item.name}</h3>
                              <p className="text-[11px] leading-relaxed text-slate-400 mt-1">{item.description}</p>
                            </div>
                            <span className="w-8 h-8 rounded-xl shrink-0 border border-white/20" style={{ backgroundColor: item.accent }} />
                          </div>
                          <button
                            onClick={() => owned ? setGarageMode('tune') : purchaseGarageItem('cosmetic', item)}
                            disabled={!owned && garage.coins < item.price}
                            className={`w-full mt-auto rounded-xl py-2 text-xs font-black transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
                              equipped ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' : 'bg-white/10 hover:bg-white/20 text-white'
                            }`}
                          >
                            {equipped ? 'Equipped · Tune to change' : owned ? 'Owned · Tune to equip' : `${item.price.toLocaleString()} coins`}
                          </button>
                        </div>
                      );
                    })}
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showMultiplayerLobby && (
            <motion.div
              key="multiplayer-lobby"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[70] bg-slate-950/85 flex items-center justify-center p-4 pointer-events-auto"
            >
              <motion.div
                initial={{ y: 12, scale: 0.97 }}
                animate={{ y: 0, scale: 1 }}
                exit={{ y: 8, scale: 0.98 }}
                className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl border border-cyan-300/25 bg-slate-900 p-5 shadow-2xl space-y-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="racing-room-title"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 id="racing-room-title" className="text-xl font-black text-white flex items-center gap-2">
                      <Users className="w-5 h-5 text-cyan-300" />
                      Race with friends
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Share a private room and launch the same track together.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowMultiplayerLobby(false)}
                    className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                {multiplayer.error && (
                  <div role="alert" className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                    {multiplayer.error}
                  </div>
                )}

                <section className="rounded-2xl border border-white/10 bg-black/20 p-3 space-y-3" aria-label="Multiplayer settings">
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <span>
                      <span className="block text-xs font-black text-white">Enable multiplayer</span>
                      <span className="block text-[10px] text-slate-400 mt-0.5">Allow online rooms and friend invites.</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={multiplayerSettingsDraft.enabled}
                      onChange={(event) => {
                        setMultiplayerSettingsDraft((current) => ({ ...current, enabled: event.target.checked }));
                        setMultiplayerTestStatus('idle');
                        setMultiplayerSettingsMessage('');
                      }}
                      className="h-5 w-5 accent-cyan-400"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Multiplayer server URL</span>
                    <input
                      aria-label="Multiplayer server URL"
                      value={multiplayerSettingsDraft.serverUrl}
                      onChange={(event) => {
                        setMultiplayerSettingsDraft((current) => ({ ...current, serverUrl: event.target.value }));
                        setMultiplayerTestStatus('idle');
                        setMultiplayerSettingsMessage('');
                      }}
                      placeholder="wss://races.example.com/multiplayer"
                      className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-xs font-mono text-white outline-none focus:border-cyan-300/50"
                    />
                    <span className="block text-[10px] text-slate-500">
                      Use ws:// or wss://. A host address such as 192.168.1.20:3001 also works.
                    </span>
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Shareable app URL</span>
                    <input
                      aria-label="Shareable app URL"
                      value={multiplayerSettingsDraft.inviteBaseUrl}
                      onChange={(event) => {
                        setMultiplayerSettingsDraft((current) => ({ ...current, inviteBaseUrl: event.target.value }));
                        setMultiplayerSettingsMessage('');
                      }}
                      placeholder="https://races.example.com"
                      className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-xs font-mono text-white outline-none focus:border-cyan-300/50"
                    />
                    <span className="block text-[10px] text-slate-500">
                      This is the address friends open from the invite link.
                    </span>
                    {isLocalInviteBaseUrl(multiplayerSettingsDraft.inviteBaseUrl) && (
                      <span className="block text-[10px] text-amber-200">
                        Localhost only works on this computer. Use your host computer's LAN IP or a public domain for invites.
                      </span>
                    )}
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={saveMultiplayerSettings}
                      className="flex-1 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-300/25 px-3 py-2.5 text-xs font-black text-cyan-100 cursor-pointer"
                    >
                      Save settings
                    </button>
                    <button
                      onClick={testMultiplayerServer}
                      disabled={multiplayerTestStatus === 'testing'}
                      className="flex-1 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-50 px-3 py-2.5 text-xs font-black text-white cursor-pointer disabled:cursor-wait"
                    >
                      {multiplayerTestStatus === 'testing' ? 'Testing…' : 'Test connection'}
                    </button>
                  </div>
                  {multiplayerSettingsMessage && (
                    <p
                      role={multiplayerTestStatus === 'error' ? 'alert' : 'status'}
                      className={`text-[10px] ${multiplayerTestStatus === 'error' ? 'text-rose-300' : multiplayerTestStatus === 'connected' ? 'text-emerald-300' : 'text-slate-400'}`}
                    >
                      {multiplayerSettingsMessage}
                    </p>
                  )}
                  {!multiplayerSettingsDraft.enabled && (
                    <p className="text-[10px] text-amber-200/80">Multiplayer is off until you enable it and save settings.</p>
                  )}
                </section>

                {multiplayer.room ? (
                  <>
                    <div className="rounded-2xl border border-white/10 bg-black/20 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Invite code</span>
                        <span className="font-mono text-lg font-black tracking-[0.2em] text-cyan-200">
                          {multiplayer.room.roomId}
                        </span>
                      </div>
                      <input
                        aria-label="Friend invite link"
                        readOnly
                        value={inviteLink}
                        onFocus={(event) => event.currentTarget.select()}
                        className="w-full rounded-lg border border-white/10 bg-slate-950/80 px-2.5 py-2 text-[10px] text-slate-300 outline-none"
                      />
                      <button
                        onClick={copyInviteLink}
                        className="w-full flex items-center justify-center gap-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-300/25 px-3 py-2 text-xs font-black text-cyan-100 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        {inviteCopyStatus === 'Invite link copied.' ? 'Invite link copied' : 'Copy invite link'}
                      </button>
                      {inviteCopyStatus && <p className="text-center text-[10px] text-slate-400">{inviteCopyStatus}</p>}
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Drivers</span>
                        <span className="text-[10px] font-bold text-slate-500">{multiplayerPlayers.length}/8</span>
                      </div>
                      <div className="space-y-2">
                        {multiplayerPlayers.map((player) => (
                          <div key={player.id} className="flex items-center justify-between gap-3 text-xs">
                            <span className="font-bold text-white truncate">
                              <span className="inline-block w-2 h-2 rounded-full mr-2" style={{ backgroundColor: player.color }} />
                              {player.name}
                              {player.id === multiplayer.room.hostId && <span className="ml-1.5 text-[9px] text-amber-300">HOST</span>}
                              {player.id === multiplayer.room.selfId && <span className="ml-1 text-[9px] text-slate-500">YOU</span>}
                            </span>
                            <span className={player.ready ? 'text-emerald-300' : 'text-slate-500'}>
                              {multiplayer.room.startedAt ? 'Racing' : player.ready ? 'Ready' : 'Waiting'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {isMultiplayerHost ? (
                        <button
                          onClick={startRace}
                          className="flex-1 rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 hover:brightness-110 px-3 py-3 text-sm font-black text-white cursor-pointer"
                        >
                          Start shared race
                        </button>
                      ) : (
                        <button
                          onClick={() => multiplayer.setReady(!localRoomPlayer?.ready)}
                          className="flex-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-300/25 px-3 py-3 text-sm font-black text-emerald-100 cursor-pointer"
                        >
                          {localRoomPlayer?.ready ? 'Cancel ready' : 'Ready to race'}
                        </button>
                      )}
                      <button
                        onClick={() => {
                          multiplayer.leaveRoom();
                          setShowMultiplayerLobby(false);
                          const url = new URL(window.location.href);
                          url.searchParams.delete('room');
                          window.history.replaceState(window.history.state, '', url);
                        }}
                        className="rounded-xl bg-white/10 hover:bg-white/15 px-3 py-3 text-xs font-bold text-slate-300 cursor-pointer"
                      >
                        Leave room
                      </button>
                    </div>
                    <p className="text-center text-[10px] leading-relaxed text-slate-500">
                      {isMultiplayerHost
                        ? 'Friends can join with the link or room code. Starting schedules everyone together.'
                        : 'You are in the room. Get ready and wait for the host to start.'}
                    </p>
                  </>
                ) : (
                  <>
                    <label className="block space-y-1.5">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Your driver name</span>
                      <input
                        maxLength={16}
                        value={playerName}
                        onChange={(event) => setPlayerName(event.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-300/50"
                      />
                    </label>

                    <button
                      onClick={createRaceRoom}
                      disabled={!multiplayerSettings.enabled || multiplayer.status === 'connecting'}
                      className="w-full rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:brightness-110 disabled:opacity-50 px-3 py-3 text-sm font-black text-white cursor-pointer disabled:cursor-wait"
                    >
                      {multiplayer.status === 'connecting'
                        ? 'Connecting…'
                        : multiplayerSettings.enabled ? 'Create invite room' : 'Enable multiplayer to continue'}
                    </button>

                    <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-600">
                      <span className="h-px flex-1 bg-white/10" /> OR JOIN A FRIEND <span className="h-px flex-1 bg-white/10" />
                    </div>

                    <div className="flex gap-2">
                      <input
                        aria-label="Race room code"
                        maxLength={6}
                        value={joinCode}
                        onChange={(event) => setJoinCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                        placeholder="6-digit room code"
                        className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 font-mono text-sm uppercase tracking-widest text-white outline-none focus:border-cyan-300/50"
                      />
                      <button
                        onClick={() => joinRaceRoom(joinCode)}
                        disabled={!multiplayerSettings.enabled || multiplayer.status === 'connecting' || joinCode.length !== 6}
                        className="rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-40 px-4 py-2.5 text-xs font-black text-white cursor-pointer disabled:cursor-not-allowed"
                      >
                        Join
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── PAUSE MODAL ──────────────────────────────── */}
        <AnimatePresence>
          {phase === 'paused' && (
            <motion.div
              key="paused"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 bg-slate-950/80 flex items-center justify-center p-6"
            >
              <div className="max-w-xs w-full bg-slate-900/90 border border-white/15 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
                <Gauge className="w-10 h-10 text-cyan-400 mx-auto" />
                <h2 className="text-2xl font-black text-white">Race Paused</h2>
                <div className="flex flex-col gap-2.5">
                  <button
                    onClick={() => setPhase(resumePhaseRef.current || 'playing')}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-black text-sm hover:brightness-110 transition cursor-pointer"
                  >
                    {resumePhaseRef.current === 'pitstop' ? 'Resume Pit Stop' : 'Resume Drive'}
                  </button>
                  <button
                    onClick={startRace}
                    className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition cursor-pointer"
                  >
                    Restart Race (R)
                  </button>
                  <button
                    onClick={() => setPhase('menu')}
                    className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 font-bold text-sm transition cursor-pointer"
                  >
                    Main Garage
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── GAME OVER MODAL ──────────────────────────── */}
        <AnimatePresence>
          {phase === 'gameover' && (
            <motion.div
              key="gameover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 bg-slate-950/85 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="max-h-[90vh] max-w-md w-full overflow-y-auto bg-slate-900/95 border border-rose-500/35 rounded-3xl p-6 text-center space-y-4 shadow-2xl"
              >
                <div className="text-4xl">{raceMode === 'bots' && raceResult === 'YOU WIN!' ? '🏆🏁' : '🏁💥'}</div>
                <h2 className="text-3xl font-black text-white">
                  {raceMode === 'bots' ? raceResult : 'Run Finished!'}
                </h2>
                {raceMode === 'bots' && (
                  <p className="text-xs text-slate-400">
                    {raceResult === 'YOU WIN!'
                      ? `You reached the ${BOT_RACE_DISTANCE.toLocaleString()} m finish first.`
                      : 'The bots reached the finish first. Take another run and catch them!'}
                  </p>
                )}

                {isNewRecord && (
                  <div className="py-1.5 px-3 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-black inline-flex items-center gap-1.5">
                    <Trophy className="w-4 h-4" /> NEW BEST RECORD!
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5 text-left">
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
                    <div className="text-[10px] uppercase text-slate-400 font-bold">Final Score</div>
                    <div className="text-2xl font-black text-white">{hud.score.toLocaleString()}</div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
                    <div className="text-[10px] uppercase text-amber-300 font-bold">Best Score</div>
                    <div className="text-2xl font-black text-amber-300">{highScore.toLocaleString()}</div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-2.5">
                    <div className="text-[10px] uppercase text-slate-400 font-bold">Distance</div>
                    <div className="text-base font-extrabold text-cyan-300">{hud.distance.toLocaleString()} m</div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-2.5">
                    <div className="text-[10px] uppercase text-slate-400 font-bold">Top Speed</div>
                    <div className="text-base font-extrabold text-rose-300">{hud.maxKmh} km/h</div>
                  </div>
                </div>

                {raceMode === 'online' && multiplayer.room && (
                  <section
                    aria-label="Online race leaderboard"
                    className="rounded-2xl border border-cyan-300/20 bg-black/20 p-3 text-left"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <h3 className="text-[10px] font-black uppercase tracking-widest text-cyan-200">
                        Distance leaderboard
                      </h3>
                      <span className="text-[9px] font-bold text-slate-400">
                        {allOnlinePlayersFinished ? 'FINAL RESULTS' : 'WAITING FOR RACERS'}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {onlineRaceStandings.map((player, index) => (
                        <div key={player.id} className="flex items-center justify-between gap-2 text-xs">
                          <span className="min-w-0 truncate font-bold text-white">
                            <span className="mr-2 text-slate-500">{index + 1}.</span>
                            <span style={{ color: player.color }}>{player.name}</span>
                            {player.id === multiplayer.room.selfId && <span className="ml-1.5 text-slate-400">YOU</span>}
                          </span>
                          <span className="shrink-0 text-right">
                            <span className="block font-mono font-bold text-cyan-200">
                              {Math.floor(player.distance).toLocaleString()} m
                            </span>
                            <span className={`text-[9px] font-bold ${player.state?.finished ? 'text-emerald-300' : 'text-slate-500'}`}>
                              {player.state?.finished ? 'FINISHED' : 'RACING'}
                            </span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                <div className="text-xs text-slate-400 flex flex-wrap items-center justify-center gap-4">
                  <span>🪙 Road pickups: <strong className="text-yellow-300">{hud.coins}</strong></span>
                  <span>⚡ Near Misses: <strong className="text-cyan-300">{hud.nearMisses}</strong></span>
                  <span>🔧 Pit Stops: <strong className="text-emerald-300">{hud.pitCount}</strong></span>
                </div>
                <div className="rounded-xl bg-yellow-400/10 border border-yellow-300/20 px-3 py-2 text-xs text-yellow-100">
                  Score exchange: {Math.floor(hud.score / 10).toLocaleString()} coins + {hud.coins} pickups ={' '}
                  <strong className="text-yellow-300">+{lastRaceCoins.toLocaleString()} coins</strong>
                  <span className="block text-yellow-200/70 mt-0.5">Garage balance: {garage.coins.toLocaleString()} coins</span>
                </div>

                <div className="flex gap-3 pt-1">
                  <button
                    onClick={() => setPhase('menu')}
                    className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition cursor-pointer"
                  >
                    Garage Menu
                  </button>
                  <button
                    onClick={startRace}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-black text-xs shadow-lg transition transform hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" /> Drive Again
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="mt-2 text-slate-400 text-xs font-medium text-center">
        W/↑ Gas • S/↓ Brake • A/D Steer • Space Drift • Shift Nitro • C Camera View • P Pause
      </p>
    </div>
  );
}
