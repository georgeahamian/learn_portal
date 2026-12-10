import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RotateCcw, Trophy, Play, Skull, Maximize2, Minimize2, Sparkles } from 'lucide-react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { useGame } from '../context/GameContext';

// ═══════════════════════════════════════════════════════════
//  AUDIO ENGINE (Sound FX & Background Music)
// ═══════════════════════════════════════════════════════════
class GameAudio {
  constructor() {
    this.ctx = null;
    this.fxMuted = false;
    this.musicMuted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    this.timeouts = [];
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {}
  }

  _tone(freq, type, dur, vol = 0.14, freqEnd = null) {
    if (!this.ctx || this.fxMuted) return;
    try {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      if (freqEnd) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), this.ctx.currentTime + dur);
      }
      gain.gain.setValueAtTime(vol, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + dur + 0.05);
    } catch {}
  }

  key() {
    this._tone(620, 'sine', 0.04, 0.09, 780);
    this._tone(920, 'triangle', 0.03, 0.05);
  }

  wrong() {
    this._tone(170, 'sawtooth', 0.18, 0.22, 110);
    this._tone(110, 'square', 0.15, 0.18, 80);
  }

  jump() {
    this._tone(270, 'sine', 0.20, 0.18, 660);
  }

  land() {
    this._tone(140, 'triangle', 0.1, 0.14, 90);
    this._tone(340, 'sine', 0.06, 0.07, 200);
  }

  crack() {
    this._tone(150, 'sawtooth', 0.22, 0.26, 45);
    this._tone(95, 'square', 0.18, 0.22, 35);
  }

  warningTick() {
    this._tone(880, 'triangle', 0.035, 0.08);
  }

  fall() {
    [400, 310, 220, 140].forEach((f, i) => {
      const tid = setTimeout(() => this._tone(f, 'sawtooth', 0.14, 0.12, f * 0.7), i * 65);
      this.timeouts.push(tid);
    });
  }

  combo(n) {
    const f = 360 + Math.min(n, 10) * 70;
    this._tone(f, 'triangle', 0.14, 0.14, f * 1.35);
  }

  startMusic() {
    if (this.musicTimer || this.musicMuted) return;
    const notes = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 392.0, 329.6];
    this.musicTimer = setInterval(() => {
      if (this.musicMuted || !this.ctx) return;
      const note = notes[this.musicStep % notes.length];
      this._tone(note, 'sine', 0.22, 0.025);
      this.musicStep++;
    }, 420);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  stopAll() {
    this.stopMusic();
    if (this.timeouts && this.timeouts.length > 0) {
      this.timeouts.forEach((tid) => clearTimeout(tid));
      this.timeouts = [];
    }
    if (this.ctx && this.ctx.state !== 'closed') {
      try {
        this.ctx.suspend().catch(() => {});
      } catch {}
    }
  }
}

// ═══════════════════════════════════════════════════════════
//  DIFFICULTY TIERS & DRILLS
// ═══════════════════════════════════════════════════════════
const DRILL_TIERS = {
  tier1: [
    'jrh.', 'xxtke', 'wncg;', 'fjd.', 'kla.', 'slk!', 'qwe.', 'zxc;', 'bgt.', 'vfr!',
    'tree.', 'pine;', 'jump!', 'leaf.', 'wood;', 'bird!', 'high.', 'wind;', 'twig!',
    'ep!', 'up.', 'go;', 'ok!', 'fly.', 'run;', 'top!', 'win.', 'log;', 'sky!'
  ],
  tier2: [
    'forest;', 'branch.', 'canopy!', 'return;', 'const_x', 'let.y', 'state;', 'props.',
    'effect!', 'render;', 'async;', 'await.', 'import;', 'export.', 'swift!', 'combo*',
    'vbnm.', 'qazwsx', 'array[0]', 'push()', 'pop();', 'sort()', 'bind()', 'call()'
  ],
  tier3: [
    'function', 'console.log', 'Math.random()', 'onClick={fn}', 'Promise.all', 'setTimeout',
    'return;true', 'for(let_i=0)', 'Object.keys', 'git_push!', 'npm_run;', 'flex-col;',
    'Array(99)', 'height++', 'sum+=val;', 'res.json()', 'e.preventDefault()'
  ],
};

function pickDrill(score) {
  let pool;
  if (score < 40) {
    pool = DRILL_TIERS.tier1;
  } else if (score < 120) {
    pool = Math.random() < 0.25 ? DRILL_TIERS.tier1 : DRILL_TIERS.tier2;
  } else {
    pool = Math.random() < 0.3 ? DRILL_TIERS.tier2 : DRILL_TIERS.tier3;
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

// Dynamic countdown timer (60fps frame units)
function getBranchTimeLimit(word, score) {
  const charSec = Math.max(0.30, 0.50 - (score / 240) * 0.18);
  const bufferSec = Math.max(1.0, 1.8 - (score / 240) * 0.6);
  const totalSec = word.length * charSec + bufferSec;
  return Math.max(130, Math.round(totalSec * 60)); // at least 2.2s to 3.8s
}

// ═══════════════════════════════════════════════════════════
//  WORLD CONSTANTS
// ═══════════════════════════════════════════════════════════
const MAX_LIVES = 10;
const BRANCH_RADIUS = 0.23;
const INITIAL_CAM_Y = 2.6;

// ═══════════════════════════════════════════════════════════
//  3D PROCEDURAL TEXTURES
// ═══════════════════════════════════════════════════════════
function createProceduralTextures() {
  // 1. Pine Log Bark (Diffuse + Bump)
  const barkC = document.createElement('canvas');
  barkC.width = 512;
  barkC.height = 512;
  const bCtx = barkC.getContext('2d');

  const bumpC = document.createElement('canvas');
  bumpC.width = 512;
  bumpC.height = 512;
  const bmpCtx = bumpC.getContext('2d');

  const grad = bCtx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#c0874f');
  grad.addColorStop(0.5, '#a66d37');
  grad.addColorStop(1, '#8c5827');
  bCtx.fillStyle = grad;
  bCtx.fillRect(0, 0, 512, 512);

  bmpCtx.fillStyle = '#808080';
  bmpCtx.fillRect(0, 0, 512, 512);

  // Horizontal rings & longitudinal bark grooves
  for (let i = 0; i < 240; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = 10 + Math.random() * 45;
    const h = 28 + Math.random() * 90;
    const shade = Math.random();
    bCtx.fillStyle = shade > 0.55 ? 'rgba(222, 169, 108, 0.35)' : 'rgba(84, 48, 17, 0.42)';
    bCtx.beginPath();
    bCtx.roundRect ? bCtx.roundRect(x, y, w, h, 6) : bCtx.rect(x, y, w, h);
    bCtx.fill();

    const gVal = Math.floor(85 + shade * 120);
    bmpCtx.fillStyle = `rgb(${gVal},${gVal},${gVal})`;
    bmpCtx.beginPath();
    bmpCtx.roundRect ? bmpCtx.roundRect(x, y, w, h, 6) : bmpCtx.rect(x, y, w, h);
    bmpCtx.fill();
  }

  // Dark bark cracks
  bCtx.strokeStyle = 'rgba(58, 30, 8, 0.6)';
  bmpCtx.strokeStyle = '#1e1e1e';
  for (let i = 0; i < 65; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const len = 30 + Math.random() * 80;
    bCtx.lineWidth = 1.5 + Math.random() * 2;
    bmpCtx.lineWidth = 2.5;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + (Math.random() - 0.5) * 14, y + len);
    bCtx.stroke();
    bmpCtx.beginPath();
    bmpCtx.moveTo(x, y);
    bmpCtx.lineTo(x + (Math.random() - 0.5) * 14, y + len);
    bmpCtx.stroke();
  }

  const barkTex = new THREE.CanvasTexture(barkC);
  barkTex.wrapS = THREE.RepeatWrapping;
  barkTex.wrapT = THREE.RepeatWrapping;
  barkTex.repeat.set(2, 1.5);
  barkTex.colorSpace = THREE.SRGBColorSpace;

  const barkBump = new THREE.CanvasTexture(bumpC);
  barkBump.wrapS = THREE.RepeatWrapping;
  barkBump.wrapT = THREE.RepeatWrapping;
  barkBump.repeat.set(2, 1.5);

  // 2. Cut Wood End-Cap Rings
  const capC = document.createElement('canvas');
  capC.width = 256;
  capC.height = 256;
  const cCtx = capC.getContext('2d');
  cCtx.fillStyle = '#e7c188';
  cCtx.fillRect(0, 0, 256, 256);

  for (let r = 118; r > 6; r -= 9) {
    cCtx.beginPath();
    cCtx.arc(128, 128, r, 0, Math.PI * 2);
    cCtx.strokeStyle = r > 105 ? '#5d3716' : 'rgba(148, 94, 42, 0.55)';
    cCtx.lineWidth = r > 105 ? 10 : 2.5;
    cCtx.stroke();
  }
  cCtx.fillStyle = '#9c622b';
  cCtx.beginPath();
  cCtx.arc(128, 128, 8, 0, Math.PI * 2);
  cCtx.fill();

  const woodCapTex = new THREE.CanvasTexture(capC);
  woodCapTex.colorSpace = THREE.SRGBColorSpace;

  // 3. Giant Redwood Hero Trunk Bark
  const trC = document.createElement('canvas');
  trC.width = 512;
  trC.height = 512;
  const tCtx = trC.getContext('2d');

  const trB = document.createElement('canvas');
  trB.width = 512;
  trB.height = 512;
  const tbCtx = trB.getContext('2d');

  tCtx.fillStyle = '#5a351b';
  tCtx.fillRect(0, 0, 512, 512);
  tbCtx.fillStyle = '#707070';
  tbCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 180; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = 14 + Math.random() * 26;
    const h = 70 + Math.random() * 180;
    const bright = Math.random();
    tCtx.fillStyle = bright > 0.65 ? '#754626' : bright > 0.25 ? '#482913' : '#3a5f27';
    tCtx.fillRect(x, y, w, h);

    const v = Math.floor(55 + bright * 145);
    tbCtx.fillStyle = `rgb(${v},${v},${v})`;
    tbCtx.fillRect(x, y, w, h);
  }

  const trunkTex = new THREE.CanvasTexture(trC);
  trunkTex.wrapS = THREE.RepeatWrapping;
  trunkTex.wrapT = THREE.RepeatWrapping;
  trunkTex.repeat.set(2, 6);
  trunkTex.colorSpace = THREE.SRGBColorSpace;

  const trunkBump = new THREE.CanvasTexture(trB);
  trunkBump.wrapS = THREE.RepeatWrapping;
  trunkBump.wrapT = THREE.RepeatWrapping;
  trunkBump.repeat.set(2, 6);

  return { barkTex, barkBump, woodCapTex, trunkTex, trunkBump };
}

// ═══════════════════════════════════════════════════════════
//  3D ATMOSPHERIC SKY DOME, SUN, VOLUMETRIC GOD-RAYS
// ═══════════════════════════════════════════════════════════
function createSunbeamTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');

  const hGrad = ctx.createLinearGradient(0, 0, 128, 0);
  hGrad.addColorStop(0.0, 'rgba(255, 248, 214, 0.0)');
  hGrad.addColorStop(0.5, 'rgba(255, 248, 214, 1.0)');
  hGrad.addColorStop(1.0, 'rgba(255, 248, 214, 0.0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, 128, 256);

  ctx.globalCompositeOperation = 'destination-in';
  const vGrad = ctx.createLinearGradient(0, 0, 0, 256);
  vGrad.addColorStop(0.0, 'rgba(255,255,255,0.85)');
  vGrad.addColorStop(0.6, 'rgba(255,255,255,0.32)');
  vGrad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 128, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkyEnvironment() {
  const skyGroup = new THREE.Group();

  const skyGeo = new THREE.SphereGeometry(175, 40, 28);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x165ec2) },
      midColor: { value: new THREE.Color(0x47a8f7) },
      bottomColor: { value: new THREE.Color(0xd5f1ff) },
      sunDir: { value: new THREE.Vector3(0.32, 0.25, -0.91).normalize() },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 bottomColor;
      uniform vec3 sunDir;
      uniform float uTime;
      varying vec3 vWorldPos;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec3 dir = normalize(vWorldPos - cameraPosition);
        float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 col = mix(bottomColor, midColor, smoothstep(0.36, 0.57, h));
        col = mix(col, topColor, smoothstep(0.57, 0.88, h));

        // Mie solar scattering & warm sunlit horizon corona
        float sunDot = max(dot(dir, sunDir), 0.0);
        col += vec3(1.0, 0.92, 0.72) * pow(sunDot, 12.0) * 0.38;
        col += vec3(1.0, 0.98, 0.88) * pow(sunDot, 120.0) * 0.75;

        // Subtle animated high-altitude cirrus cloud wisps
        if (dir.y > 0.02) {
          vec2 uv = dir.xz / (dir.y + 0.25) * 1.4 + vec2(uTime * 0.015, uTime * 0.004);
          float wisp = noise2(uv * 2.2) * 0.6 + noise2(uv * 5.0) * 0.4;
          float mask = smoothstep(0.58, 0.86, wisp) * smoothstep(0.02, 0.24, dir.y) * 0.24;
          col = mix(col, vec3(0.96, 0.99, 1.0), mask);
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyGroup.add(skyDome);

  // Radiant Sun Sphere + Layered Corona Halos in Upper Right Sky
  const sunPos = new THREE.Vector3(31, 24, -88);
  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(4.4, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfffce3, fog: false })
  );
  sunMesh.position.copy(sunPos);
  skyGroup.add(sunMesh);

  const halo1 = new THREE.Mesh(
    new THREE.SphereGeometry(8.5, 24, 24),
    new THREE.MeshBasicMaterial({
      color: 0xffeba8,
      transparent: true,
      opacity: 0.32,
      fog: false,
      depthWrite: false,
    })
  );
  halo1.position.copy(sunPos);
  skyGroup.add(halo1);

  const halo2 = new THREE.Mesh(
    new THREE.SphereGeometry(16.0, 24, 24),
    new THREE.MeshBasicMaterial({
      color: 0xffdfa0,
      transparent: true,
      opacity: 0.12,
      fog: false,
      depthWrite: false,
    })
  );
  halo2.position.copy(sunPos);
  skyGroup.add(halo2);

  // Diagonal Volumetric-Style Crepuscular Sunbeams
  const beamTex = createSunbeamTexture();
  const sunbeams = new THREE.Group();
  const beamConfigs = [
    { x: 14, y: 12, z: -26, w: 6.5, h: 48, rotZ: 0.52, baseOp: 0.085, phase: 0.0 },
    { x: 4, y: 14, z: -32, w: 9.0, h: 52, rotZ: 0.56, baseOp: 0.07, phase: 1.7 },
    { x: -7, y: 15, z: -22, w: 5.5, h: 46, rotZ: 0.48, baseOp: 0.06, phase: 3.1 },
    { x: 20, y: 10, z: -18, w: 5.2, h: 42, rotZ: 0.60, baseOp: 0.075, phase: 4.4 },
  ];
  const beamMats = [];
  for (const bc of beamConfigs) {
    const mat = new THREE.MeshBasicMaterial({
      map: beamTex,
      color: 0xfff7d6,
      transparent: true,
      opacity: bc.baseOp,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(bc.w, bc.h), mat);
    plane.position.set(bc.x, bc.y, bc.z);
    plane.rotation.z = bc.rotZ;
    plane.userData = { baseOp: bc.baseOp, phase: bc.phase };
    sunbeams.add(plane);
    beamMats.push(mat);
  }
  skyGroup.add(sunbeams);

  skyGroup.userData = { skyMat, sunbeams, beamTex };
  return skyGroup;
}

// ═══════════════════════════════════════════════════════════
//  SCULPTED 3D ALPINE MOUNTAIN CANYON, LAKE & INSTANCED FOREST
// ═══════════════════════════════════════════════════════════
function getAlpineElevation(x, z) {
  // z runs roughly from -6 (foreground edge) back to -98 (distant alpine peaks)
  const depthNorm = THREE.MathUtils.clamp((-z - 6) / 92, 0, 1);

  // Rolling foothills & ridged mountain octaves
  const valleyClear = Math.exp(-(x * x) / 360); // natural canyon opening in center foreground
  const flankRise = (1 - valleyClear) * 6.5 * (1 - depthNorm * 0.45);

  const ridge1 = 1.0 - Math.abs(Math.sin(x * 0.075 + z * 0.045));
  const ridge2 = 1.0 - Math.abs(Math.sin(x * 0.14 - z * 0.09 + 1.4));
  const undulate = Math.sin(x * 0.11 + 0.5) * Math.cos(z * 0.13);

  const mountainBuild = Math.pow(depthNorm, 1.45) * 34.0;
  const peakShape = (ridge1 * 0.65 + ridge2 * 0.35) * (4.0 + mountainBuild);

  // Foreground canyon river/lake depression near center (z in [-26, -8], |x| < 16)
  const lakeFactor =
    Math.exp(-((x - 1.5) * (x - 1.5)) / 180) *
    Math.exp(-((z + 17) * (z + 17)) / 75);

  return flankRise + peakShape + undulate * (1.2 + depthNorm * 2.5) - lakeFactor * 5.2 - 3.6;
}

function createMountainsAndValley() {
  const group = new THREE.Group();

  // 1. Continuous 3D Sculpted Alpine Terrain Mesh (4,600+ polygons)
  const width = 200;
  const depth = 94;
  const segX = 96;
  const segZ = 48;
  const terrainGeo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);

  const cWaterBed = new THREE.Color(0x1f5f7a);
  const cMeadowLow = new THREE.Color(0x3f8534);
  const cForestMid = new THREE.Color(0x2f6829);
  const cSlateRock = new THREE.Color(0x526f8a);
  const cHighRock = new THREE.Color(0x6b87a1);
  const cSnow = new THREE.Color(0xf4f9ff);
  const tmpCol = new THREE.Color();

  // Center plane Z so world z spans [-6, -100]
  const zOffset = -53;

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i) + zOffset;
    const vy = getAlpineElevation(vx, vz);

    posAttr.setZ(i, vz);
    posAttr.setY(i, vy);

    // Organic height + depth vertex color blending
    const jitter = Math.sin(vx * 0.43 + vz * 0.37) * 0.8;
    const elev = vy + jitter;

    if (elev < -4.0) {
      tmpCol.copy(cWaterBed).lerp(cMeadowLow, THREE.MathUtils.clamp((elev + 6.5) / 2.5, 0, 1));
    } else if (elev < 2.2) {
      tmpCol.copy(cMeadowLow).lerp(cForestMid, THREE.MathUtils.clamp((elev + 4.0) / 6.2, 0, 1));
    } else if (elev < 11.5) {
      tmpCol.copy(cForestMid).lerp(cSlateRock, THREE.MathUtils.clamp((elev - 2.2) / 9.3, 0, 1));
    } else if (elev < 19.5) {
      tmpCol.copy(cSlateRock).lerp(cHighRock, THREE.MathUtils.clamp((elev - 11.5) / 8.0, 0, 1));
    } else {
      tmpCol.copy(cHighRock).lerp(cSnow, THREE.MathUtils.clamp((elev - 19.5) / 6.5, 0, 1));
    }

    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMesh = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.04,
      flatShading: true,
    })
  );
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // 2. Shimmering 3D Alpine Valley Lake nestled in clearing
  const lakeGeo = new THREE.PlaneGeometry(42, 24);
  lakeGeo.rotateX(-Math.PI / 2);
  const lakeMat = new THREE.MeshPhysicalMaterial({
    color: 0x2b8ec4,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.25,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: 0.88,
  });
  const lakeMesh = new THREE.Mesh(lakeGeo, lakeMat);
  lakeMesh.position.set(1.5, -4.1, -17);
  group.add(lakeMesh);

  // 3. Instanced 3D Pine Forest (130+ trees grounded across hillsides in 4 draw calls!)
  const treeTransforms = [];
  for (let i = 0; i < 165; i++) {
    const angleSeed = i * 2.39996; // golden angle spread
    const rx = (Math.sin(angleSeed * 1.7) * 0.55 + (i % 15 - 7) / 7.5) * 44;
    const rz = -9.5 - ((i * 7.13) % 34);
    const ry = getAlpineElevation(rx, rz);

    // Keep trees out of water level and below high rocky treeline
    if (ry > -3.5 && ry < 11.0) {
      const sc = 0.68 + ((i * 19) % 10) * 0.075;
      treeTransforms.push({ x: rx, y: ry - 0.15, z: rz, sc, idx: i });
    }
  }

  const count = treeTransforms.length;
  if (count > 0) {
    const trunkGeo = new THREE.CylinderGeometry(0.14, 0.24, 1.3, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4e2d16, roughness: 0.95 });
    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, count);

    const coneGeos = [
      new THREE.ConeGeometry(1.05, 1.9, 7),
      new THREE.ConeGeometry(0.82, 1.65, 7),
      new THREE.ConeGeometry(0.56, 1.35, 7),
    ];
    const foliageMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.84,
      flatShading: true,
    });
    const tierInsts = coneGeos.map((g) => new THREE.InstancedMesh(g, foliageMat, count));

    const dummy = new THREE.Object3D();
    const shadePalette = [0x265e22, 0x31732b, 0x3d8736, 0x4ca142, 0x225224];
    const tmpTint = new THREE.Color();

    treeTransforms.forEach((tr, idx) => {
      dummy.position.set(tr.x, tr.y + 0.65 * tr.sc, tr.z);
      dummy.scale.setScalar(tr.sc);
      dummy.rotation.set(0, tr.idx * 0.8, 0);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(idx, dummy.matrix);

      tmpTint.setHex(shadePalette[tr.idx % shadePalette.length]);
      tierInsts.forEach((inst, tier) => {
        dummy.position.set(tr.x, tr.y + (1.55 + tier * 1.05) * tr.sc, tr.z);
        dummy.scale.setScalar(tr.sc);
        dummy.rotation.set(0, tr.idx * 0.8 + tier * 0.4, 0);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
        inst.setColorAt(idx, tmpTint);
      });
    });

    trunkInst.instanceMatrix.needsUpdate = true;
    group.add(trunkInst);
    tierInsts.forEach((inst) => {
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      group.add(inst);
    });
  }

  return group;
}

// ═══════════════════════════════════════════════════════════
//  3D VOLUMETRIC CLOUDS & SOARING ALPINE BIRDS
// ═══════════════════════════════════════════════════════════
function createCloudCluster() {
  const cloud = new THREE.Group();
  const matTop = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xeaf6ff,
    emissiveIntensity: 0.35,
    roughness: 0.9,
    metalness: 0.0,
  });
  const matBase = new THREE.MeshStandardMaterial({
    color: 0xdbeeff,
    emissive: 0xbfe0ff,
    emissiveIntensity: 0.2,
    roughness: 0.95,
    metalness: 0.0,
  });

  const puffs = [
    { x: 0, y: 0.2, z: 0, rx: 1.45, ry: 0.95, rz: 1.0, top: true },
    { x: -1.1, y: 0.0, z: 0.15, rx: 1.05, ry: 0.72, rz: 0.85, top: false },
    { x: 1.15, y: 0.05, z: -0.1, rx: 1.15, ry: 0.78, rz: 0.9, top: false },
    { x: -0.55, y: 0.55, z: -0.12, rx: 0.95, ry: 0.78, rz: 0.85, top: true },
    { x: 0.62, y: 0.48, z: 0.2, rx: 0.88, ry: 0.72, rz: 0.8, top: true },
    { x: -1.7, y: -0.12, z: -0.05, rx: 0.72, ry: 0.48, rz: 0.65, top: false },
    { x: 1.85, y: -0.10, z: 0.08, rx: 0.76, ry: 0.50, rz: 0.7, top: false },
  ];

  const puffGeo = new THREE.SphereGeometry(1, 14, 12);
  for (const p of puffs) {
    const m = new THREE.Mesh(puffGeo, p.top ? matTop : matBase);
    m.position.set(p.x, p.y, p.z);
    m.scale.set(p.rx, p.ry, p.rz);
    cloud.add(m);
  }
  return cloud;
}

function createBirdFlock() {
  const flock = new THREE.Group();
  const birdMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.6 });
  const wingGeo = new THREE.BoxGeometry(0.42, 0.03, 0.14);
  wingGeo.translate(0.21, 0, 0); // pivot at shoulder
  const bodyGeo = new THREE.ConeGeometry(0.06, 0.28, 6);
  bodyGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < 6; i++) {
    const bird = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, birdMat);
    bird.add(body);

    const leftWing = new THREE.Mesh(wingGeo, birdMat);
    leftWing.scale.x = -1;
    bird.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, birdMat);
    bird.add(rightWing);

    const angle = (i / 6) * Math.PI * 2;
    bird.position.set(-12 + i * 4.5, 4 + (i % 3) * 1.8, -14 - (i % 3) * 4);
    bird.userData = {
      leftWing,
      rightWing,
      speedX: 0.025 + (i % 3) * 0.008,
      flapSpeed: 0.18 + (i % 2) * 0.05,
      phase: angle,
      baseRelY: 3.5 + (i % 3) * 2.2,
    };
    flock.add(bird);
  }
  return flock;
}

// ═══════════════════════════════════════════════════════════
//  GIANT LEFT REDWOOD TRUNK, VINES, DISTANT TRUNKS & PINE CANOPY
// ═══════════════════════════════════════════════════════════
function createTrunkAndCanopy(textures) {
  const group = new THREE.Group();

  // Configure trunk texture so UV tiles repeat every exact 6.0 world units
  const trunkStep = 6.0;
  const trunkH = 48; // 8x trunkStep -> seamless infinite climb wrapping
  textures.trunkTex.repeat.set(2, trunkH / trunkStep);
  textures.trunkBump.repeat.set(2, trunkH / trunkStep);

  // 1. Hero Left Redwood Trunk cleanly positioned inside viewport edge
  const trunkMat = new THREE.MeshStandardMaterial({
    map: textures.trunkTex,
    bumpMap: textures.trunkBump,
    bumpScale: 0.18,
    roughness: 0.86,
    metalness: 0.03,
  });
  const trunkX = -10.1;
  const trunkZ = -1.2;
  const trunkMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.12, trunkH, 18), trunkMat);
  trunkMesh.position.set(trunkX, 0, trunkZ);
  trunkMesh.receiveShadow = true;
  group.add(trunkMesh);

  // Wrapping 3D bark rings & mossy wooden shelf ledges at exact divisors of trunkStep (1.5 / 3.0)
  const notchMat = new THREE.MeshStandardMaterial({ color: 0x3b200d, roughness: 0.94 });
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x4d993b, roughness: 0.8, flatShading: true });
  const notchGeo = new THREE.TorusGeometry(1.05, 0.055, 6, 18);
  const mossGeo = new THREE.CylinderGeometry(0.32, 0.25, 0.12, 8);

  for (let i = -14; i <= 14; i++) {
    const y = i * 1.5;
    const ring = new THREE.Mesh(notchGeo, notchMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(trunkX, y, trunkZ);
    group.add(ring);

    if (i % 2 === 0) {
      const mossShelf = new THREE.Mesh(mossGeo, mossMat);
      mossShelf.position.set(trunkX + 0.92, y + 0.2, trunkZ + 0.35);
      mossShelf.rotation.z = -0.15;
      group.add(mossShelf);
    }
  }

  // 3D Winding Emerald Ivy Vine Spiraling seamlessly every 6.0 units (2*PI exact repeat)
  const vinePts = [];
  for (let y = -24; y <= 24; y += 0.5) {
    const ang = (y / trunkStep) * Math.PI * 2;
    vinePts.push(new THREE.Vector3(trunkX + Math.cos(ang) * 1.09, y, trunkZ + Math.sin(ang) * 1.09));
  }
  const vineCurve = new THREE.CatmullRomCurve3(vinePts);
  const vineMesh = new THREE.Mesh(
    new THREE.TubeGeometry(vineCurve, 128, 0.058, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.68 })
  );
  group.add(vineMesh);

  // 2. Right Side Giant Framing Pine Trunk + Layered Swaying 3D Boughs (step 3.0 = trunkStep/2)
  const rightTrunkX = 10.5;
  const rightTrunkZ = -1.6;
  const rightTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.90, trunkH, 14), trunkMat);
  rightTrunk.position.set(rightTrunkX, 0, rightTrunkZ);
  group.add(rightTrunk);

  const rightBoughs = new THREE.Group();
  const darkPine = new THREE.MeshStandardMaterial({ color: 0x2c6324, roughness: 0.85, flatShading: true });
  const brightPine = new THREE.MeshStandardMaterial({ color: 0x459138, roughness: 0.82, flatShading: true });
  const coneGeo = new THREE.ConeGeometry(1.15, 3.4, 7);

  for (let k = -4; k <= 4; k++) {
    const by = k * 3.0;
    const sub = new THREE.Group();
    const b1 = new THREE.Mesh(coneGeo, darkPine);
    b1.rotation.z = Math.PI / 2;
    b1.scale.set(0.9, 1 + (Math.abs(k) % 2) * 0.22, 0.72);
    sub.add(b1);

    const b2 = new THREE.Mesh(coneGeo, brightPine);
    b2.rotation.z = Math.PI / 2 + 0.08;
    b2.position.set(-0.25, 0.2, 0.35);
    b2.scale.set(0.68, 0.78, 0.62);
    sub.add(b2);

    sub.position.set(10.0, by, -0.6);
    sub.userData = { baseY: by, phase: k * 1.1 };
    rightBoughs.add(sub);
  }
  group.add(rightBoughs);

  // 3. Distant Background Canopy Pillar Trunks (adds deep woodland 3D depth)
  const bgTrunkMat = new THREE.MeshStandardMaterial({
    color: 0x3b5869,
    roughness: 0.95,
  });
  const bgTrunks = [
    { x: -7.4, z: -7.5, r: 0.52 },
    { x: 7.8, z: -8.5, r: 0.48 },
    { x: -13.5, z: -9.5, r: 0.75 },
    { x: 13.8, z: -10.0, r: 0.7 },
  ];
  for (const bt of bgTrunks) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(bt.r * 0.88, bt.r, trunkH, 10), bgTrunkMat);
    m.position.set(bt.x, 0, bt.z);
    group.add(m);
  }

  return { group, trunkMesh, rightBoughs, trunkStep };
}

// ═══════════════════════════════════════════════════════════
//  HERO 3D BLUE TV-BOT WITH SPROUT POT
// ═══════════════════════════════════════════════════════════
function createRobotMesh() {
  const root = new THREE.Group();

  const blueShellMat = new THREE.MeshPhysicalMaterial({
    color: 0x3894e6,
    roughness: 0.24,
    metalness: 0.14,
    clearcoat: 0.82,
    clearcoatRoughness: 0.15,
  });
  const bodyBlueMat = new THREE.MeshPhysicalMaterial({
    color: 0x2a79c4,
    roughness: 0.28,
    metalness: 0.14,
    clearcoat: 0.7,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x1b4f82,
    roughness: 0.45,
    metalness: 0.2,
  });
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xdff4ff,
    emissiveIntensity: 0.5,
    roughness: 0.12,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x18202c,
    roughness: 0.35,
    metalness: 0.1,
  });

  // ── Torso (origin y=0 at seated bottom) ──
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.38, 0);
  root.add(bodyGroup);

  const torso = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.58, 0.48, 4, 0.12), bodyBlueMat);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Cute glowing chest badge
  const coreLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.4 })
  );
  coreLight.position.set(0, 0.04, 0.23);
  bodyGroup.add(coreLight);

  // ── Head Group + Neck Joint ──
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.17, 0.14, 14),
    bezelMat
  );
  neck.position.set(0, 0.31, 0);
  bodyGroup.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.67, 0);
  bodyGroup.add(headGroup);

  const headCasing = new THREE.Mesh(new RoundedBoxGeometry(1.14, 0.84, 0.76, 5, 0.16), blueShellMat);
  headCasing.castShadow = true;
  headCasing.receiveShadow = true;
  headGroup.add(headCasing);

  // Side Ear / Antenna Nubs
  const earGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.1, 16);
  const leftEar = new THREE.Mesh(earGeo, bezelMat);
  leftEar.rotation.z = Math.PI / 2;
  leftEar.position.set(-0.59, 0, 0);
  headGroup.add(leftEar);

  const rightEar = new THREE.Mesh(earGeo, bezelMat);
  rightEar.rotation.z = Math.PI / 2;
  rightEar.position.set(0.59, 0, 0);
  headGroup.add(rightEar);

  // Recessed Bezel & White Glowing CRT Visor
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(0.94, 0.64, 0.08, 3, 0.08), bezelMat);
  bezel.position.set(0, 0, 0.36);
  headGroup.add(bezel);

  const screen = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.56, 0.06, 3, 0.06), screenMat);
  screen.position.set(0, 0, 0.39);
  headGroup.add(screen);

  // Expressive Eyes with Glossy Catchlights
  const eyeGeo = new THREE.SphereGeometry(1, 14, 12);
  const glintGeo = new THREE.SphereGeometry(0.026, 8, 8);
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const leftEye = new THREE.Group();
  leftEye.position.set(-0.2, 0.05, 0.425);
  const leftEyeBall = new THREE.Mesh(eyeGeo, darkMat);
  leftEyeBall.scale.set(0.072, 0.098, 0.035);
  leftEye.add(leftEyeBall);
  const leftGlint = new THREE.Mesh(glintGeo, glintMat);
  leftGlint.position.set(0.022, 0.032, 0.032);
  leftEye.add(leftGlint);
  headGroup.add(leftEye);

  const rightEye = new THREE.Group();
  rightEye.position.set(0.2, 0.05, 0.425);
  const rightEyeBall = new THREE.Mesh(eyeGeo, darkMat);
  rightEyeBall.scale.set(0.072, 0.098, 0.035);
  rightEye.add(rightEyeBall);
  const rightGlint = new THREE.Mesh(glintGeo, glintMat);
  rightGlint.position.set(0.022, 0.032, 0.032);
  rightEye.add(rightGlint);
  headGroup.add(rightEye);

  // Mouth
  const mouth = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.038, 0.03, 2, 0.015), darkMat);
  mouth.position.set(0, -0.11, 0.425);
  headGroup.add(mouth);

  // ── Head Terracotta Flowerpot & 3D Curved Sprout ──
  const potGroup = new THREE.Group();
  potGroup.position.set(0, 0.42, 0);
  headGroup.add(potGroup);

  const terraMat = new THREE.MeshStandardMaterial({ color: 0xc9734d, roughness: 0.72 });
  const terraRimMat = new THREE.MeshStandardMaterial({ color: 0xd98762, roughness: 0.65 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3b2213, roughness: 0.95 });

  const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.15, 0.24, 20), terraMat);
  potBody.position.y = 0.12;
  potBody.castShadow = true;
  potGroup.add(potBody);

  const potRim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.24, 0.07, 20), terraRimMat);
  potRim.position.y = 0.23;
  potRim.castShadow = true;
  potGroup.add(potRim);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.03, 18), soilMat);
  soil.position.y = 0.255;
  potGroup.add(soil);

  // Sprout Pivot (bounces independently when jumping/landing!)
  const sproutPivot = new THREE.Group();
  sproutPivot.position.set(0, 0.26, 0);
  potGroup.add(sproutPivot);

  const stemCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.04, 0.18, 0.02),
    new THREE.Vector3(-0.07, 0.34, 0)
  );
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.55 });
  const stemMesh = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 10, 0.032, 8, false), stemMat);
  stemMesh.castShadow = true;
  sproutPivot.add(stemMesh);

  const leafGeo = new THREE.SphereGeometry(0.14, 12, 10);
  const leaf1 = new THREE.Mesh(
    leafGeo,
    new THREE.MeshStandardMaterial({ color: 0x4caf50, roughness: 0.45 })
  );
  leaf1.scale.set(1.25, 0.35, 0.65);
  leaf1.position.set(-0.2, 0.36, 0);
  leaf1.rotation.z = 0.45;
  leaf1.castShadow = true;
  sproutPivot.add(leaf1);

  const leaf2 = new THREE.Mesh(
    leafGeo,
    new THREE.MeshStandardMaterial({ color: 0x66bb6a, roughness: 0.42 })
  );
  leaf2.scale.set(1.2, 0.35, 0.62);
  leaf2.position.set(0.06, 0.33, 0.02);
  leaf2.rotation.z = -0.5;
  leaf2.castShadow = true;
  sproutPivot.add(leaf2);

  // ── Articulated Arms ──
  const limbGeo = new THREE.CapsuleGeometry(0.075, 0.24, 6, 10);
  const handGeo = new THREE.SphereGeometry(0.088, 12, 10);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.37, 0.16, 0);
  const lArmMesh = new THREE.Mesh(limbGeo, bodyBlueMat);
  lArmMesh.position.y = -0.14;
  lArmMesh.castShadow = true;
  leftArmPivot.add(lArmMesh);
  const lHand = new THREE.Mesh(handGeo, darkMat);
  lHand.position.y = -0.32;
  leftArmPivot.add(lHand);
  bodyGroup.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.37, 0.16, 0);
  const rArmMesh = new THREE.Mesh(limbGeo, bodyBlueMat);
  rArmMesh.position.y = -0.14;
  rArmMesh.castShadow = true;
  rightArmPivot.add(rArmMesh);
  const rHand = new THREE.Mesh(handGeo, darkMat);
  rHand.position.y = -0.32;
  rightArmPivot.add(rHand);
  bodyGroup.add(rightArmPivot);

  // ── Articulated Legs & Boots ──
  const legGeo = new THREE.CapsuleGeometry(0.082, 0.22, 6, 10);
  const footGeo = new RoundedBoxGeometry(0.18, 0.12, 0.24, 2, 0.04);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.18, -0.22, 0.04);
  const lLeg = new THREE.Mesh(legGeo, bezelMat);
  lLeg.position.y = -0.14;
  lLeg.castShadow = true;
  leftLegPivot.add(lLeg);
  const lFoot = new THREE.Mesh(footGeo, darkMat);
  lFoot.position.set(0, -0.30, 0.05);
  leftLegPivot.add(lFoot);
  bodyGroup.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.18, -0.22, 0.04);
  const rLeg = new THREE.Mesh(legGeo, bezelMat);
  rLeg.position.y = -0.14;
  rLeg.castShadow = true;
  rightLegPivot.add(rLeg);
  const rFoot = new THREE.Mesh(footGeo, darkMat);
  rFoot.position.set(0, -0.30, 0.05);
  rightLegPivot.add(rFoot);
  bodyGroup.add(rightLegPivot);

  root.userData = {
    bodyGroup,
    headGroup,
    leftEye,
    rightEye,
    mouth,
    sproutPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    squashY: 1.0,
    squashVel: 0,
    spinAngle: 0,
  };

  return root;
}

function animateRobotMesh(robot, { t, jumping, jumpP, panicFrac, lookX, targetMouthOpen }) {
  const u = robot.userData;

  // Landing squash & stretch damped spring
  u.squashVel += (1.0 - u.squashY) * 0.22;
  u.squashVel *= 0.78;
  u.squashY += u.squashVel;
  const invXZ = 1 / Math.sqrt(Math.max(0.65, u.squashY));
  robot.scale.set(invXZ, u.squashY, invXZ);

  // Blink every ~3.2 seconds
  const blinkPhase = (t * 0.016) % 3.2;
  const isBlinking = blinkPhase > 3.06;
  const eyeScaleY = isBlinking ? 0.12 : 1.0;
  u.leftEye.scale.y = eyeScaleY;
  u.rightEye.scale.y = eyeScaleY;

  // Head subtly faces next target branch
  const desiredHeadRotY = THREE.MathUtils.clamp(lookX * 0.08, -0.35, 0.35);
  u.headGroup.rotation.y += (desiredHeadRotY - u.headGroup.rotation.y) * 0.12;

  if (jumping) {
    // Dynamic airborne leap pose
    u.bodyGroup.rotation.x = THREE.MathUtils.lerp(0.28, -0.15, jumpP);
    u.leftArmPivot.rotation.z = -2.35;
    u.rightArmPivot.rotation.z = 2.35;
    u.leftArmPivot.rotation.x = -0.35;
    u.rightArmPivot.rotation.x = -0.35;

    u.leftLegPivot.rotation.x = -0.65 + Math.sin(jumpP * Math.PI * 2) * 0.35;
    u.rightLegPivot.rotation.x = 0.35 - Math.sin(jumpP * Math.PI * 2) * 0.35;
    u.sproutPivot.rotation.x = -0.4;
    u.sproutPivot.rotation.z = Math.sin(t * 0.25) * 0.15;

    u.mouth.scale.set(0.85, 1.8, 1);
  } else {
    // Seated comfortably on log, legs angled slightly forward over front of log
    const idleBob = Math.sin(t * 0.075) * 0.03;
    u.bodyGroup.position.y = 0.38 + idleBob;
    u.bodyGroup.rotation.x = panicFrac > 0 ? Math.sin(t * 0.55) * 0.12 * panicFrac : 0.04;

    if (panicFrac > 0.15) {
      // Panicked waving arms as branch shakes!
      u.leftArmPivot.rotation.z = -1.2 + Math.sin(t * 0.65) * 0.7;
      u.rightArmPivot.rotation.z = 1.2 - Math.sin(t * 0.65) * 0.7;
      u.mouth.scale.set(0.7, 2.3, 1);
    } else {
      u.leftArmPivot.rotation.z = -0.25 + Math.sin(t * 0.06) * 0.08;
      u.rightArmPivot.rotation.z = 0.25 - Math.sin(t * 0.06) * 0.08;
      u.leftArmPivot.rotation.x = 0.12;
      u.rightArmPivot.rotation.x = 0.12;
      u.mouth.scale.set(targetMouthOpen ? 1.2 : 1.0, targetMouthOpen ? 1.4 : 1.0, 1);
    }

    // Dangling legs sitting over front of branch
    u.leftLegPivot.rotation.x = -0.78 + Math.sin(t * 0.09) * 0.08;
    u.rightLegPivot.rotation.x = -0.62 - Math.sin(t * 0.09) * 0.08;

    // Wind sway on sprout
    u.sproutPivot.rotation.x = Math.sin(t * 0.07) * 0.08;
    u.sproutPivot.rotation.z = Math.cos(t * 0.06) * 0.1 + panicFrac * Math.sin(t * 0.8) * 0.25;
  }
}

// ═══════════════════════════════════════════════════════════
//  3D PINE LOG BRANCHES WITH PINE NEEDLE CLUSTERS
// ═══════════════════════════════════════════════════════════
function createBranchMesh(widthUnits, textures) {
  const group = new THREE.Group();

  // Per-branch material sharing GPU bark textures so emissive warning glow is isolated per branch
  const barkMat = new THREE.MeshStandardMaterial({
    map: textures.barkTex,
    bumpMap: textures.barkBump,
    bumpScale: 0.08,
    roughness: 0.82,
    metalness: 0.04,
  });
  const capMat = new THREE.MeshStandardMaterial({
    map: textures.woodCapTex,
    roughness: 0.75,
  });

  const logGeo = new THREE.CylinderGeometry(BRANCH_RADIUS * 0.94, BRANCH_RADIUS * 1.04, widthUnits, 20);
  const logMesh = new THREE.Mesh(logGeo, [barkMat, capMat, capMat]);
  logMesh.rotation.z = Math.PI / 2;
  logMesh.castShadow = true;
  logMesh.receiveShadow = true;
  group.add(logMesh);

  // Small natural twig fork sprouting out the right end
  const forkGeo = new THREE.CylinderGeometry(0.035, 0.055, 0.55, 8);
  const twig1 = new THREE.Mesh(forkGeo, barkMat);
  twig1.position.set(widthUnits / 2 + 0.18, 0.04, 0.02);
  twig1.rotation.z = -1.25;
  twig1.castShadow = true;
  group.add(twig1);

  const twig2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.35, 7), barkMat);
  twig2.position.set(widthUnits / 2 + 0.22, 0.18, 0.05);
  twig2.rotation.z = -0.65;
  group.add(twig2);

  // 3 Lush 3D Pine Needle Clusters hanging under log
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x5c391b, roughness: 0.9 });
  const needleDarkMat = new THREE.MeshStandardMaterial({ color: 0x26631f, roughness: 0.75, flatShading: true });
  const needleBrightMat = new THREE.MeshStandardMaterial({ color: 0x3f8f34, roughness: 0.72, flatShading: true });

  const combOffsets = [-widthUnits * 0.3, 0.06 * widthUnits, widthUnits * 0.36];
  const needlePivots = [];
  const spineGeo = new THREE.CylinderGeometry(0.018, 0.026, 0.55, 6);
  const frondGeo = new THREE.ConeGeometry(0.11, 0.42, 5);

  combOffsets.forEach((ox, idx) => {
    const cluster = new THREE.Group();
    cluster.position.set(ox, -BRANCH_RADIUS * 0.75, 0.08);
    cluster.rotation.z = 0.55;

    const spine = new THREE.Mesh(spineGeo, stemMat);
    spine.position.y = -0.25;
    cluster.add(spine);

    for (let j = 0; j < 5; j++) {
      const f = new THREE.Mesh(frondGeo, j % 2 === 0 ? needleDarkMat : needleBrightMat);
      f.scale.set(0.65, 0.8 + (j % 2) * 0.25, 0.45);
      f.position.set((j % 2 === 0 ? -0.07 : 0.07), -0.1 - j * 0.09, (j % 3 - 1) * 0.04);
      f.rotation.z = j % 2 === 0 ? -0.6 : 0.6;
      f.rotation.x = 0.25;
      cluster.add(f);
    }

    cluster.userData = { phase: idx * 1.4 };
    group.add(cluster);
    needlePivots.push(cluster);
  });

  // Glowing Emerald Target Rim Halo (ends + top beacon visible on active next target branch)
  const targetRimMat = new THREE.MeshBasicMaterial({
    color: 0x4ade80,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const capHaloGeo = new THREE.RingGeometry(BRANCH_RADIUS + 0.02, BRANCH_RADIUS + 0.10, 24);
  const capHaloL = new THREE.Mesh(capHaloGeo, targetRimMat);
  capHaloL.rotation.y = Math.PI / 2;
  capHaloL.position.set(-widthUnits / 2 - 0.01, 0, 0);
  group.add(capHaloL);

  const capHaloR = new THREE.Mesh(capHaloGeo, targetRimMat);
  capHaloR.rotation.y = Math.PI / 2;
  capHaloR.position.set(widthUnits / 2 + 0.01, 0, 0);
  group.add(capHaloR);

  // Subtle glowing horizontal beacon bar on top/front edge
  const beaconGeo = new THREE.CapsuleGeometry(0.04, widthUnits * 0.82, 4, 8);
  const beaconMat = new THREE.MeshBasicMaterial({
    color: 0x4ade80,
    transparent: true,
    opacity: 0,
  });
  const beacon = new THREE.Mesh(beaconGeo, beaconMat);
  beacon.rotation.z = Math.PI / 2;
  beacon.position.set(0, BRANCH_RADIUS + 0.015, 0.05);
  group.add(beacon);

  group.userData = {
    barkMat,
    capMat,
    targetRimMat,
    beaconMat,
    needlePivots,
    disposableGeos: [logGeo, forkGeo, twig2.geometry, spineGeo, frondGeo, capHaloGeo, beaconGeo],
    disposableMats: [barkMat, capMat, stemMat, needleDarkMat, needleBrightMat, targetRimMat, beaconMat],
  };

  return group;
}

function disposeBranchMesh(scene, mesh) {
  if (!mesh) return;
  scene.remove(mesh);
  mesh.userData.disposableGeos?.forEach((g) => g?.dispose?.());
  mesh.userData.disposableMats?.forEach((m) => m?.dispose?.());
}

// ═══════════════════════════════════════════════════════════
//  CRISP 2D PROJECTED HUD & TYPOGRAPHY OVERLAY
// ═══════════════════════════════════════════════════════════
function projectToScreen(worldPos, camera, width, height) {
  const v = worldPos.clone().project(camera);
  return {
    x: (v.x * 0.5 + 0.5) * width,
    y: (-v.y * 0.5 + 0.5) * height,
    z: v.z,
  };
}

function drawProjectedWords(ctx, camera, width, height, branches, currentBranchIdx, typedLetters, timerFrac, animT, isJumping) {
  const activeIdx = currentBranchIdx + 1;
  const uiScale = Math.max(0.75, Math.min(1.35, width / 1060));

  for (let i = 0; i < branches.length; i++) {
    const br = branches[i];
    const isTarget = i === activeIdx;
    const isCurrent = i === currentBranchIdx;

    // 1. Countdown Timer Bar directly beneath current branch
    if (isCurrent && !isJumping && timerFrac !== undefined && timerFrac <= 1) {
      const leftEdge = projectToScreen(new THREE.Vector3(br.x - br.w * 0.42, br.y + br.springY - 0.36, br.z), camera, width, height);
      const rightEdge = projectToScreen(new THREE.Vector3(br.x + br.w * 0.42, br.y + br.springY - 0.36, br.z), camera, width, height);

      if (leftEdge.z <= 1 && rightEdge.z <= 1) {
        const barX = leftEdge.x;
        const barY = (leftEdge.y + rightEdge.y) * 0.5;
        const totalW = Math.max(60, rightEdge.x - leftEdge.x);
        const barH = Math.max(5, 6.5 * uiScale);

        ctx.save();
        ctx.fillStyle = 'rgba(10, 20, 35, 0.55)';
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(barX - 2, barY - 2, totalW + 4, barH + 4, 4) : ctx.rect(barX - 2, barY - 2, totalW + 4, barH + 4);
        ctx.fill();

        let barColor = '#4ade80';
        if (timerFrac < 0.3) {
          barColor = Math.floor(Date.now() / 75) % 2 === 0 ? '#ff1744' : '#ffffff';
        } else if (timerFrac < 0.55) {
          barColor = '#fbbf24';
        }

        ctx.fillStyle = barColor;
        ctx.shadowColor = barColor;
        ctx.shadowBlur = timerFrac < 0.35 ? 10 : 4;
        ctx.beginPath();
        const fillW = Math.max(0, totalW * timerFrac);
        ctx.roundRect ? ctx.roundRect(barX, barY, fillW, barH, 3) : ctx.rect(barX, barY, fillW, barH);
        ctx.fill();
        ctx.restore();
      }
    }

    // 2. Word Label above branch
    if (!br.word || i < activeIdx) continue;

    const anchor = projectToScreen(
      new THREE.Vector3(br.x, br.y + br.springY + 0.85, br.z + 0.1),
      camera,
      width,
      height
    );
    if (anchor.z > 1 || anchor.y < -60 || anchor.y > height + 60) continue;

    ctx.save();
    const fontSize = Math.round((isTarget ? 32 : 26) * uiScale);
    ctx.font = `800 ${fontSize}px "Fredoka", "Nunito", "Segoe UI", -apple-system, sans-serif`;
    ctx.textBaseline = 'middle';

    const charWidths = [];
    let totalW = 0;
    for (let c = 0; c < br.word.length; c++) {
      const cw = Math.max(fontSize * 0.58, ctx.measureText(br.word[c]).width + 5 * uiScale);
      charWidths.push(cw);
      totalW += cw;
    }

    const startX = anchor.x - totalW / 2;
    const textY = anchor.y;

    // Subtle dark frosted backdrop pill on active target word for ultra-high readability
    if (isTarget) {
      const padX = 12 * uiScale;
      const padY = 8 * uiScale;
      ctx.fillStyle = 'rgba(12, 34, 62, 0.42)';
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const bx = startX - padX;
      const by = textY - fontSize * 0.65 - padY * 0.35;
      const bw = totalW + padX * 2;
      const bh = fontSize * 1.3 + padY * 0.7;
      ctx.roundRect ? ctx.roundRect(bx, by, bw, bh, 12) : ctx.rect(bx, by, bw, bh);
      ctx.fill();
      ctx.stroke();
    }

    let curX = startX;
    for (let c = 0; c < br.word.length; c++) {
      const ch = br.word[c];
      const cw = charWidths[c];
      const cx = curX + cw / 2;

      const isCurrentChar = isTarget && c === typedLetters.length;
      const isTyped = isTarget && c < typedLetters.length;

      if (isCurrentChar) {
        const pulse = 1 + Math.sin(animT * 0.16) * 0.05;
        const boxW = Math.max(26 * uiScale, cw + 5 * uiScale) * pulse;
        const boxH = fontSize * 1.28 * pulse;
        const boxX = cx - boxW / 2;
        const boxY = textY - boxH / 2;

        ctx.fillStyle = '#16a34a';
        ctx.shadowColor = 'rgba(34, 197, 94, 0.65)';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(boxX, boxY, boxW, boxH, 7) : ctx.rect(boxX, boxY, boxW, boxH);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.strokeStyle = '#dcfce7';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.textAlign = 'center';
      ctx.strokeStyle = '#07111f';
      ctx.lineWidth = Math.max(4, 5.5 * uiScale);
      ctx.lineJoin = 'round';
      ctx.strokeText(ch, cx, textY + 1);

      ctx.fillStyle = isTyped ? '#86efac' : '#ffffff';
      ctx.fillText(ch, cx, textY + 1);

      curX += cw;
    }

    ctx.restore();
  }
}

function drawProjectedFloatingTexts(ctx, camera, width, height, texts) {
  const uiScale = Math.max(0.75, Math.min(1.3, width / 1060));
  for (let i = texts.length - 1; i >= 0; i--) {
    const t = texts[i];
    const p = projectToScreen(new THREE.Vector3(t.x, t.y, t.z), camera, width, height);
    if (p.z > 1) continue;

    const alpha = Math.max(0, Math.min(1, t.life / 16));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${Math.round(20 * uiScale)}px "Fredoka", "Nunito", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#08121f';
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.strokeText(t.text, p.x, p.y);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, p.x, p.y);
    ctx.restore();
  }
}

function drawCartoonHeart(ctx, cx, cy, r, filled) {
  ctx.save();
  ctx.translate(cx + r, cy + r);
  ctx.beginPath();
  ctx.moveTo(0, r * 0.3);
  ctx.bezierCurveTo(-r, -r * 0.7, -r * 1.4, r * 0.4, 0, r * 1.4);
  ctx.bezierCurveTo(r * 1.4, r * 0.4, r, -r * 0.7, 0, r * 0.3);
  ctx.closePath();

  if (filled) {
    ctx.fillStyle = '#e53935';
    ctx.fill();
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#ff9e99';
    ctx.beginPath();
    ctx.ellipse(-r * 0.4, -r * 0.1, r * 0.25, r * 0.15, -0.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(20, 30, 48, 0.45)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawSquareButton(ctx, x, y, size, label, muted) {
  ctx.save();
  ctx.fillStyle = muted ? '#947449' : '#f5a623';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x, y, size, size, 8) : ctx.rect(x, y, size, size);
  ctx.fill();

  ctx.strokeStyle = '#854d0e';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + size - 3);
  ctx.lineTo(x + 2, y + 3);
  ctx.lineTo(x + size - 3, y + 3);
  ctx.stroke();

  ctx.fillStyle = muted ? '#452b0e' : '#5e2c00';
  ctx.font = `900 ${Math.round(size * 0.42)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + size / 2, y + size / 2 + 1);

  if (muted) {
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 6);
    ctx.lineTo(x + size - 6, y + size - 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGameHUD(ctx, width, height, score, lives, combo, altitude, fxMuted, musicMuted, hitRectsRef) {
  const s = Math.max(0.8, Math.min(1.25, width / 1060));

  ctx.save();

  // 1. Score & Altitude Pill
  const badgeX = 16 * s;
  const badgeY = 14 * s;
  const badgeW = 145 * s;
  const badgeH = 38 * s;

  ctx.fillStyle = 'rgba(30, 136, 229, 0.92)';
  ctx.strokeStyle = '#0d47a1';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 12) : ctx.rect(badgeX, badgeY, badgeW, badgeH);
  ctx.fill();
  ctx.stroke();

  ctx.font = `800 ${Math.round(18 * s)}px "Fredoka", "Nunito", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#0a2d57';
  ctx.lineWidth = 3;
  ctx.strokeText('Score', badgeX + 12 * s, badgeY + badgeH / 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Score', badgeX + 12 * s, badgeY + badgeH / 2);

  ctx.textAlign = 'right';
  ctx.strokeText(String(score), badgeX + badgeW - 12 * s, badgeY + badgeH / 2);
  ctx.fillText(String(score), badgeX + badgeW - 12 * s, badgeY + badgeH / 2);

  // Altitude pill right next to Score
  const altX = badgeX + badgeW + 10 * s;
  const altW = 92 * s;
  ctx.fillStyle = 'rgba(15, 45, 78, 0.72)';
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(altX, badgeY, altW, badgeH, 12) : ctx.rect(altX, badgeY, altW, badgeH);
  ctx.fill();
  ctx.stroke();

  ctx.font = `800 ${Math.round(15 * s)}px "Fredoka", "Nunito", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#93c5fd';
  ctx.fillText(`🏔️ ${altitude}m`, altX + altW / 2, badgeY + badgeH / 2 + 1);

  // 2. 10 Cartoon Red Hearts Row Underneath
  const heartStartY = badgeY + badgeH + 8 * s;
  const heartSpacing = 20 * s;
  for (let i = 0; i < MAX_LIVES; i++) {
    const hx = badgeX + 2 * s + i * heartSpacing;
    drawCartoonHeart(ctx, hx, heartStartY, 8 * s, i < lives);
  }

  // 3. Flame Streak Banner
  if (combo >= 2) {
    ctx.save();
    ctx.font = `900 ${Math.round(18 * s)}px "Fredoka", "Nunito", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255, 152, 0, 0.85)';
    ctx.shadowBlur = 12;
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 3.5;
    const text = `🔥 ${combo}x STREAK!`;
    ctx.strokeText(text, badgeX + 2 * s, heartStartY + 30 * s);
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(text, badgeX + 2 * s, heartStartY + 30 * s);
    ctx.restore();
  }

  // 4. Top Right Clickable Audio Buttons
  const btnSize = Math.round(40 * s);
  const btnY = Math.round(14 * s);
  const musicBtnX = width - btnSize - Math.round(14 * s);
  const fxBtnX = musicBtnX - btnSize - Math.round(10 * s);

  drawSquareButton(ctx, fxBtnX, btnY, btnSize, 'FX', fxMuted);
  drawSquareButton(ctx, musicBtnX, btnY, btnSize, '♫', musicMuted);

  hitRectsRef.current = {
    fx: { x: fxBtnX, y: btnY, w: btnSize, h: btnSize },
    music: { x: musicBtnX, y: btnY, w: btnSize, h: btnSize },
  };

  ctx.restore();
}

// ═══════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════════════
export default function KeyJumpGame() {
  const navigate = useNavigate();
  const { dispatch: gameDispatch } = useGame();

  const canvasRef = useRef(null);
  const hudCanvasRef = useRef(null);
  const containerRef = useRef(null);
  const audioRef = useRef(new GameAudio());
  const hitRectsRef = useRef({ fx: null, music: null });

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [phase, setPhase] = useState('menu');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try {
      return parseInt(localStorage.getItem('keyboard_jump_robot_hs') || '0', 10);
    } catch {
      return 0;
    }
  });

  const [fxMuted, setFxMuted] = useState(false);
  const [musicMuted, setMusicMuted] = useState(false);

  // Synced refs for the continuous 60fps Three.js loop (avoids recreating WebGL context on restart)
  const phaseRef = useRef(phase);
  const fxMutedRef = useRef(fxMuted);
  const musicMutedRef = useRef(musicMuted);
  const threeRef = useRef(null);
  const simRef = useRef(null);

  useEffect(() => {
    phaseRef.current = phase;
    if (phase !== 'playing') {
      audioRef.current.stopMusic();
    }
  }, [phase]);

  useEffect(() => {
    fxMutedRef.current = fxMuted;
    musicMutedRef.current = musicMuted;
    audioRef.current.fxMuted = fxMuted;
    audioRef.current.musicMuted = musicMuted;
  }, [fxMuted, musicMuted]);

  // Stop all sound immediately on unmount (switching pages: Ninja, Home, etc.)
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio.stopAll();
    };
  }, []);

  // Stop sound when switching browser tabs, minimizing, or window blur
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        audioRef.current.stopMusic();
      } else if (phaseRef.current === 'playing' && !musicMutedRef.current) {
        audioRef.current.startMusic();
      }
    };

    const handleWindowBlur = () => {
      audioRef.current.stopMusic();
    };

    const handleWindowFocus = () => {
      if (phaseRef.current === 'playing' && !musicMutedRef.current && !document.hidden) {
        audioRef.current.startMusic();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, []);

  // Fullscreen toggle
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
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // ── SPAWN / RESET 3D WORLD BRANCHES ────────────────────
  const resetSimulation = useCallback(() => {
    const t = threeRef.current;
    const prev = simRef.current;

    // Remove previous round's 3D branch meshes and particles cleanly
    if (t && prev) {
      for (const br of prev.branches) {
        disposeBranchMesh(t.scene, br.mesh);
      }
      for (const p of prev.particles) {
        if (p.mesh) t.scene.remove(p.mesh);
      }
    }

    const starterSpecs = [
      { baseX: -1.4, y: 0.0, z: 0.0, w: 3.4, word: '', landed: true, sway: false, swayDist: 0, swaySpeed: 0, swayPhase: 0 },
      { baseX: 2.3, y: 2.3, z: -0.25, w: 3.1, word: 'jrh.', landed: false, sway: true, swayDist: 0.85, swaySpeed: 0.042, swayPhase: 0 },
      { baseX: -2.2, y: 4.7, z: 0.25, w: 3.1, word: 'xxtke', landed: false, sway: true, swayDist: 0.95, swaySpeed: 0.038, swayPhase: 1.5 },
      { baseX: 2.0, y: 7.1, z: -0.2, w: 3.0, word: 'wncg;', landed: false, sway: true, swayDist: 0.9, swaySpeed: 0.045, swayPhase: 3.0 },
      { baseX: -1.8, y: 9.5, z: 0.15, w: 2.9, word: 'ep!', landed: false, sway: true, swayDist: 1.0, swaySpeed: 0.04, swayPhase: 4.5 },
    ];

    const branches = [];
    let highestY = 9.5;
    let branchCounter = 5;

    for (let i = 0; i < starterSpecs.length; i++) {
      const sp = starterSpecs[i];
      const mesh = t ? createBranchMesh(sp.w, t.textures) : null;
      if (mesh && t) {
        mesh.position.set(sp.baseX, sp.y, sp.z);
        t.scene.add(mesh);
      }
      branches.push({
        id: i,
        ...sp,
        x: sp.baseX,
        springY: 0,
        springVel: 0,
        mesh,
      });
    }

    for (let i = 0; i < 7; i++) {
      highestY += 2.35 + Math.random() * 0.4;
      const sideX = (i % 2 === 0 ? -2.3 : 2.3) + (Math.random() - 0.5) * 1.4;
      const clampedX = THREE.MathUtils.clamp(sideX, -4.5, 4.5);
      const z = (Math.random() - 0.5) * 0.9;
      const w = 2.85 + Math.random() * 0.45;
      const shouldSway = Math.random() < 0.65;
      const mesh = t ? createBranchMesh(w, t.textures) : null;
      if (mesh && t) {
        mesh.position.set(clampedX, highestY, z);
        t.scene.add(mesh);
      }
      branches.push({
        id: branchCounter++,
        baseX: clampedX,
        x: clampedX,
        y: highestY,
        z,
        w,
        word: pickDrill(0),
        landed: false,
        sway: shouldSway,
        swayDist: 0.75 + Math.random() * 0.85,
        swaySpeed: 0.032 + Math.random() * 0.028,
        swayPhase: Math.random() * Math.PI * 2,
        springY: 0,
        springVel: 0,
        mesh,
      });
    }

    const firstWord = branches[1].word;
    const initialTime = getBranchTimeLimit(firstWord, 0);

    simRef.current = {
      rx: branches[0].x,
      ry: branches[0].y + BRANCH_RADIUS,
      rz: branches[0].z,
      currentBranchIdx: 0,

      jumping: false,
      jumpStart: null,
      jumpDest: null,
      jumpProgress: 0,
      doFlip: false,

      camY: INITIAL_CAM_Y,
      targetCamY: INITIAL_CAM_Y,
      camX: 0,

      branches,
      highestY,
      branchCounter,
      currentTyped: '',
      score: 0,
      lives: MAX_LIVES,
      combo: 0,

      branchTimer: initialTime,
      branchMaxTime: initialTime,

      shakeTimer: 0,
      particles: [],
      texts: [],
      animT: 0,
    };

    if (t?.robot) {
      t.robot.position.set(branches[0].x, branches[0].y + BRANCH_RADIUS, branches[0].z);
      t.robot.rotation.set(0, 0, 0);
    }
  }, []);

  // Helper: end game cleanly
  const triggerGameOver = useCallback((finalScore) => {
    audioRef.current.fall();
    audioRef.current.stopMusic();
    setScore(finalScore);
    setHighScore((prev) => {
      const next = Math.max(prev, finalScore);
      try {
        localStorage.setItem('keyboard_jump_robot_hs', String(next));
      } catch {}
      return next;
    });
    const xp = Math.floor(finalScore / 5);
    if (xp > 0) gameDispatch({ type: 'ADD_XP', payload: xp });
    setPhase('gameover');
  }, [gameDispatch]);

  // ── START GAME ─────────────────────────────────────────
  const startGame = useCallback(() => {
    audioRef.current.init();
    audioRef.current.startMusic();
    resetSimulation();
    setScore(0);
    setPhase('playing');
  }, [resetSimulation]);

  // ── KEYBOARD HANDLER ───────────────────────────────────
  useEffect(() => {
    if (phase !== 'playing') return;

    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const s = simRef.current;
      const t = threeRef.current;
      if (!s || s.jumping) return;

      const key = e.key;
      if (key.length !== 1) return;
      e.preventDefault();

      const activeBranch = s.branches[s.currentBranchIdx + 1];
      if (!activeBranch) return;

      const targetWord = activeBranch.word;
      const expectedChar = targetWord[s.currentTyped.length];

      const match =
        key === expectedChar ||
        (key.toLowerCase() === expectedChar.toLowerCase() && !/[A-Z]/.test(expectedChar));

      if (match) {
        s.currentTyped += expectedChar;
        audioRef.current.key();

        if (s.currentTyped === targetWord) {
          s.jumping = true;
          s.jumpStart = { x: s.rx, y: s.ry, z: s.rz };
          s.jumpDest = {
            x: activeBranch.x,
            y: activeBranch.y + BRANCH_RADIUS,
            z: activeBranch.z,
          };
          s.jumpProgress = 0;
          s.doFlip = s.combo >= 4;
          audioRef.current.jump();

          // Takeoff dust burst on current branch
          if (t) {
            spawn3DParticles(t.scene, s.particles, s.rx, s.ry, s.rz, 8, [0x4caf50, 0x86efac, 0xd8a56a], 0.08);
          }
        }
      } else {
        // Hardcore Typo: lose 1 heart AND reset word progress!
        audioRef.current.wrong();
        s.lives = Math.max(0, s.lives - 1);
        s.currentTyped = '';
        s.combo = 0;
        s.shakeTimer = 18;

        s.texts.push({
          x: s.rx,
          y: s.ry + 2.0,
          z: s.rz,
          text: '💔 Typo! Reset!',
          color: '#f87171',
          life: 48,
        });

        if (t) {
          spawn3DParticles(t.scene, s.particles, s.rx, s.ry + 1.0, s.rz, 10, [0xef4444, 0xfca5a5], 0.11);
        }

        if (s.lives <= 0) {
          triggerGameOver(s.score);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, triggerGameOver]);

  // ── HUD CLICK HANDLER (FX / MUSIC TOGGLES) ──────────────
  const handleCanvasClick = (e) => {
    const hudCanvas = hudCanvasRef.current;
    if (!hudCanvas) return;
    const rect = hudCanvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;

    const { fx, music } = hitRectsRef.current;
    if (fx && cx >= fx.x && cx <= fx.x + fx.w && cy >= fx.y && cy <= fx.y + fx.h) {
      setFxMuted((prev) => !prev);
      return;
    }
    if (music && cx >= music.x && cx <= music.x + music.w && cy >= music.y && cy <= music.y + music.h) {
      setMusicMuted((prev) => {
        const next = !prev;
        if (next) audioRef.current.stopMusic();
        else if (phaseRef.current === 'playing') audioRef.current.startMusic();
        return next;
      });
    }
  };

  // ── 3D SCENE INITIALIZATION & MAIN 60FPS LOOP ──────────
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const hudCanvas = hudCanvasRef.current;
    if (!container || !canvas || !hudCanvas) return;

    const getSize = () => ({
      width: Math.max(320, container.clientWidth || 960),
      height: Math.max(180, container.clientHeight || 540),
    });

    const { width, height } = getSize();

    // Renderer with ACES Filmic Tone Mapping & Soft Shadows
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    // HUD Canvas setup with HiDPI pixel ratio
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    hudCanvas.width = Math.round(width * dpr);
    hudCanvas.height = Math.round(height * dpr);
    const hudCtx = hudCanvas.getContext('2d');

    // Scene & Crisp Atmospheric Depth Fog
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x9bd6fc, 0.0046);

    // Camera with crisp 3D depth FOV
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 260);
    camera.position.set(0, INITIAL_CAM_Y + 0.3, 16.5);
    camera.lookAt(0, INITIAL_CAM_Y + 1.5, 0);

    // Three-point Scenic Lighting + Sun Shadow Frustum
    const hemiLight = new THREE.HemisphereLight(0xbbe6ff, 0x2c6626, 1.2);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4d6, 2.45);
    sunLight.position.set(12, 18, 12);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 42;
    sunLight.shadow.camera.left = -12;
    sunLight.shadow.camera.right = 12;
    sunLight.shadow.camera.top = 12;
    sunLight.shadow.camera.bottom = -12;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);
    scene.add(sunLight.target);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.95);
    rimLight.position.set(-14, 5, -10);
    scene.add(rimLight);

    // Textures & Scenery
    const textures = createProceduralTextures();
    const skyGroup = createSkyEnvironment();
    scene.add(skyGroup);

    const valleyGroup = createMountainsAndValley();
    scene.add(valleyGroup);

    const { group: frameGroup, trunkMesh, rightBoughs, trunkStep } = createTrunkAndCanopy(textures);
    scene.add(frameGroup);

    const birdFlock = createBirdFlock();
    scene.add(birdFlock);

    // Volumetric Multi-Depth 3D Clouds
    const clouds = [];
    for (let i = 0; i < 18; i++) {
      const c = createCloudCluster();
      const x = -26 + (i % 6) * 10.5 + (Math.random() - 0.5) * 4;
      const y = -1 + i * 3.2 + Math.random() * 2;
      const z = -10 - (i % 5) * 7.5;
      const scale = 0.85 + (i % 4) * 0.55;
      c.position.set(x, y, z);
      c.scale.setScalar(scale);
      c.userData = { speed: 0.005 + Math.random() * 0.009, baseRelY: y, phase: Math.random() * Math.PI * 2 };
      scene.add(c);
      clouds.push(c);
    }

    // Floating Atmospheric Wind Motes / Sunlit Leaves
    const moteGeo = new THREE.SphereGeometry(0.055, 6, 6);
    const moteMat = new THREE.MeshBasicMaterial({ color: 0xe6f9ff, transparent: true, opacity: 0.7 });
    const motes = [];
    for (let i = 0; i < 28; i++) {
      const m = new THREE.Mesh(moteGeo, moteMat);
      m.position.set((Math.random() - 0.5) * 20, Math.random() * 14, (Math.random() - 0.5) * 5);
      m.userData = { speedX: 0.015 + Math.random() * 0.02, phase: Math.random() * Math.PI * 2, relY: Math.random() * 14 - 4 };
      scene.add(m);
      motes.push(m);
    }

    // Hero 3D Robot
    const robot = createRobotMesh();
    scene.add(robot);

    threeRef.current = {
      scene,
      camera,
      renderer,
      textures,
      sunLight,
      skyGroup,
      valleyGroup,
      frameGroup,
      trunkMesh,
      rightBoughs,
      birdFlock,
      clouds,
      motes,
      robot,
    };

    // Build initial starter branches & simulation state
    resetSimulation();

    // Responsive Resize Observer (handles window resizes AND fullscreen toggle cleanly)
    const handleResize = () => {
      if (!container || !renderer || !camera || !hudCanvas) return;
      const { width: nw, height: nh } = getSize();
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);

      const curDpr = Math.min(window.devicePixelRatio || 1, 2);
      hudCanvas.width = Math.round(nw * curDpr);
      hudCanvas.height = Math.round(nh * curDpr);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    // ── MAIN ANIMATION LOOP (dt-normalized to 60fps) ──
    let rafId = null;
    let lastTime = performance.now();

    const loop = (now) => {
      rafId = requestAnimationFrame(loop);

      const rawDt = (now - lastTime) / 16.6667;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0.25), 2.5);

      const s = simRef.current;
      const isPlaying = phaseRef.current === 'playing';

      // Drifting 3D clouds & wind even in menu
      for (const c of clouds) {
        c.position.x += c.userData.speed * dt;
        if (c.position.x > 30) c.position.x = -30;
      }

      if (s) {
        s.animT += dt;

        // 1. Update Swaying & Springing Branches
        for (let i = 0; i < s.branches.length; i++) {
          const br = s.branches[i];
          if (br.sway) {
            br.x = br.baseX + Math.sin(s.animT * br.swaySpeed + br.swayPhase) * br.swayDist;
          }

          // Landing spring physics
          br.springVel += (0 - br.springY) * 0.25 * dt;
          br.springVel *= Math.pow(0.76, dt);
          br.springY += br.springVel * dt;

          if (br.mesh) {
            br.mesh.position.set(br.x, br.y + br.springY, br.z);
            br.mesh.rotation.z = br.sway ? Math.cos(s.animT * br.swaySpeed + br.swayPhase) * 0.035 : 0;

            // Wind sway on hanging pine needle clusters
            for (const np of br.mesh.userData.needlePivots) {
              np.rotation.z = 0.55 + Math.sin(s.animT * 0.08 + np.userData.phase) * 0.08;
            }

            // Target highlight beacon & low-timer danger pulse
            const isTarget = i === s.currentBranchIdx + 1;
            const isCurrent = i === s.currentBranchIdx;

            if (isTarget) {
              const glow = 0.45 + Math.sin(s.animT * 0.14) * 0.25;
              br.mesh.userData.beaconMat.opacity = glow;
              br.mesh.userData.targetRimMat.opacity = glow * 0.9;
            } else {
              br.mesh.userData.beaconMat.opacity = 0;
              br.mesh.userData.targetRimMat.opacity = 0;
            }

            if (isPlaying && isCurrent && !s.jumping) {
              const frac = s.branchTimer / s.branchMaxTime;
              if (frac < 0.35) {
                const pulse = 0.5 + 0.5 * Math.sin(s.animT * 0.55);
                br.mesh.userData.barkMat.emissive.setHex(0xdc2626);
                br.mesh.userData.barkMat.emissiveIntensity = 0.35 * pulse;
              } else {
                br.mesh.userData.barkMat.emissive.setHex(0x000000);
                br.mesh.userData.barkMat.emissiveIntensity = 0;
              }
            } else {
              br.mesh.userData.barkMat.emissive.setHex(0x000000);
              br.mesh.userData.barkMat.emissiveIntensity = 0;
            }
          }
        }

        const curBranch = s.branches[s.currentBranchIdx];
        const nextBranch = s.branches[s.currentBranchIdx + 1];

        // 2. Active Gameplay Physics & Timers
        if (isPlaying) {
          if (!s.jumping) {
            const prevTimer = s.branchTimer;
            s.branchTimer -= dt;

            const warnThreshold = Math.min(65, Math.round(s.branchMaxTime * 0.32));
            if (s.branchTimer < warnThreshold && s.branchTimer > 0) {
              if (Math.floor(prevTimer / 16) !== Math.floor(s.branchTimer / 16)) {
                audioRef.current.warningTick();
                if (curBranch) {
                  spawn3DParticles(
                    scene,
                    s.particles,
                    curBranch.x + (Math.random() - 0.5) * curBranch.w * 0.7,
                    curBranch.y - 0.1,
                    curBranch.z,
                    2,
                    [0x78350f, 0x3f8f34],
                    0.06
                  );
                }
              }
            }

            // Branch timer expired!
            if (s.branchTimer <= 0) {
              audioRef.current.crack();
              s.lives = Math.max(0, s.lives - 1);
              s.combo = 0;
              s.shakeTimer = 20;

              if (curBranch) {
                curBranch.springVel = -0.18;
                spawn3DParticles(
                  scene,
                  s.particles,
                  curBranch.x,
                  curBranch.y,
                  curBranch.z,
                  14,
                  [0x613b14, 0xd8a56a, 0x3f8f34],
                  0.11
                );
              }

              s.texts.push({
                x: s.rx,
                y: s.ry + 2.0,
                z: s.rz,
                text: '⏱ Branch Snapped! -1 ❤️',
                color: '#ff4d6d',
                life: 48,
              });

              if (s.lives <= 0) {
                triggerGameOver(s.score);
              } else {
                // Generous recovery window after snap so repeat snaps are slow & fair
                const targetWord = nextBranch ? nextBranch.word : 'tree';
                const recoveryTime = Math.max(220, Math.round(getBranchTimeLimit(targetWord, s.score) * 1.35));
                s.branchMaxTime = recoveryTime;
                s.branchTimer = recoveryTime;
              }
            }
          }

          // Jump Arc Physics
          if (s.jumping && s.jumpStart && s.jumpDest) {
            s.jumpProgress = Math.min(1, s.jumpProgress + 0.052 * dt);
            const p = s.jumpProgress;

            const startX = s.jumpStart.x;
            const startY = s.jumpStart.y;
            const startZ = s.jumpStart.z;

            const destX = nextBranch ? nextBranch.x : s.jumpDest.x;
            const destY = nextBranch ? nextBranch.y + BRANCH_RADIUS : s.jumpDest.y;
            const destZ = nextBranch ? nextBranch.z : s.jumpDest.z;

            const arcHeight = Math.max(1.8, Math.abs(destY - startY) * 0.72 + 1.0);
            s.rx = startX + (destX - startX) * p;
            s.ry = startY + (destY - startY) * p + Math.sin(p * Math.PI) * arcHeight;
            s.rz = startZ + (destZ - startZ) * p;

            // Mid-air cyan wind trail particles
            if (Math.random() < 0.55) {
              spawn3DParticles(scene, s.particles, s.rx, s.ry + 0.3, s.rz, 1, [0x7dd3fc, 0xffffff], 0.04);
            }

            // Celebratory 360 flip on high streak
            robot.rotation.x = s.doFlip ? p * Math.PI * 2 : 0;

            if (p >= 1) {
              s.jumping = false;
              robot.rotation.x = 0;
              s.rx = destX;
              s.ry = destY;
              s.rz = destZ;

              s.currentBranchIdx++;
              const landedBranch = s.branches[s.currentBranchIdx];
              landedBranch.landed = true;
              landedBranch.springVel = -0.14;
              s.currentTyped = '';

              // Squash & stretch on landing
              robot.userData.squashY = 0.74;
              audioRef.current.land();

              s.combo++;
              if (s.combo % 5 === 0 && s.lives < MAX_LIVES) {
                s.lives = Math.min(MAX_LIVES, s.lives + 1);
                s.texts.push({
                  x: s.rx,
                  y: s.ry + 2.1,
                  z: s.rz,
                  text: '❤️ +1 Life Restored!',
                  color: '#4ade80',
                  life: 48,
                });
              }

              const wordLen = landedBranch.word.length;
              const pointsEarned = wordLen * 8 + s.combo * 5;
              s.score += pointsEarned;
              setScore(s.score);

              if (s.combo >= 2) {
                audioRef.current.combo(s.combo);
              }

              // Reset branch timer for the new target
              const newTarget = s.branches[s.currentBranchIdx + 1];
              if (newTarget) {
                const nextLimit = getBranchTimeLimit(newTarget.word, s.score);
                s.branchTimer = nextLimit;
                s.branchMaxTime = nextLimit;
              }

              // 3D Landing celebration sparks
              spawn3DParticles(scene, s.particles, s.rx, s.ry, s.rz, 10, [0x4ade80, 0xfbbf24, 0xd8a56a], 0.09);

              // Procedurally generate new 3D branches upward
              while (s.branches.length < s.currentBranchIdx + 8) {
                s.highestY += 2.35 + Math.random() * 0.45;
                const sideBase = s.branchCounter % 2 === 0 ? -2.4 : 2.4;
                const bx = THREE.MathUtils.clamp(sideBase + (Math.random() - 0.5) * 1.6, -4.6, 4.6);
                const bz = (Math.random() - 0.5) * 0.9;
                const bw = Math.max(2.4, 3.1 - (s.score / 300) * 0.55);
                const shouldSway = Math.random() < 0.7;

                const bMesh = createBranchMesh(bw, textures);
                bMesh.position.set(bx, s.highestY, bz);
                scene.add(bMesh);

                s.branches.push({
                  id: s.branchCounter++,
                  baseX: bx,
                  x: bx,
                  y: s.highestY,
                  z: bz,
                  w: bw,
                  word: pickDrill(s.score),
                  landed: false,
                  sway: shouldSway,
                  swayDist: 0.75 + Math.random() * 0.9,
                  swaySpeed: 0.032 + Math.random() * 0.03,
                  swayPhase: Math.random() * Math.PI * 2,
                  springY: 0,
                  springVel: 0,
                  mesh: bMesh,
                });
              }

              // Dispose off-screen old branches below camera to keep memory constant
              while (s.branches.length > 0 && s.currentBranchIdx > 4) {
                const old = s.branches[0];
                if (old.y < s.camY - 12) {
                  disposeBranchMesh(scene, old.mesh);
                  s.branches.shift();
                  s.currentBranchIdx--;
                } else {
                  break;
                }
              }
            }
          } else if (curBranch) {
            let shakeX = 0;
            const shakeThreshold = Math.min(65, Math.round(s.branchMaxTime * 0.32));
            if (s.branchTimer < shakeThreshold) {
              shakeX = Math.sin(s.animT * 0.95) * (1 - s.branchTimer / shakeThreshold) * 0.12;
            }
            s.rx = curBranch.x + shakeX;
            s.ry = curBranch.y + curBranch.springY + BRANCH_RADIUS;
            s.rz = curBranch.z;
          }
        } else if (curBranch) {
          // Idle hover on starting branch during menu/gameover
          s.rx = curBranch.x;
          s.ry = curBranch.y + curBranch.springY + BRANCH_RADIUS;
          s.rz = curBranch.z;
        }

        // 3. Smooth Camera Tracking + 3D Parallax Sway + Shake
        s.targetCamY = s.ry + 2.6;
        s.camY += (s.targetCamY - s.camY) * 0.08 * dt;
        s.camX += (s.rx * 0.28 - s.camX) * 0.06 * dt;

        let shakeOffX = 0;
        let shakeOffY = 0;
        if (s.shakeTimer > 0) {
          s.shakeTimer = Math.max(0, s.shakeTimer - dt);
          shakeOffX = (Math.random() - 0.5) * (s.shakeTimer / 18) * 0.35;
          shakeOffY = (Math.random() - 0.5) * (s.shakeTimer / 18) * 0.35;
        }

        camera.position.set(s.camX + shakeOffX, s.camY + 0.3 + shakeOffY, 16.5);
        camera.lookAt(s.camX * 0.45, s.camY + 1.5, 0);

        // Animate Sky Dome Wisps & Shimmering Crepuscular Sunbeams
        skyGroup.position.y = s.camY;
        if (skyGroup.userData.skyMat) {
          skyGroup.userData.skyMat.uniforms.uTime.value = s.animT * 0.016;
        }
        if (skyGroup.userData.sunbeams) {
          for (const beam of skyGroup.userData.sunbeams.children) {
            beam.material.opacity = beam.userData.baseOp * (0.75 + 0.35 * Math.sin(s.animT * 0.03 + beam.userData.phase));
          }
        }

        sunLight.position.set(12, s.camY + 16, 12);
        sunLight.target.position.set(0, s.camY, 0);
        sunLight.target.updateMatrixWorld();

        // Smooth 3D Alpine Valley Parallax (gradually descends into panorama as you climb high)
        valleyGroup.position.y = s.camY - Math.min(24.0, Math.max(0, s.camY - INITIAL_CAM_Y) * 0.22);

        // Infinite Canopy & Trunk Wrap Seamlessly on Exact trunkStep (6.0)
        frameGroup.position.y = Math.floor(s.camY / trunkStep) * trunkStep;

        // Right pine boughs sway gently in the alpine wind
        for (const rb of rightBoughs.children) {
          rb.position.y = rb.userData.baseY + Math.sin(s.animT * 0.04 + rb.userData.phase) * 0.08;
          rb.rotation.x = Math.cos(s.animT * 0.035 + rb.userData.phase) * 0.06;
        }

        // Soaring 3D Alpine Bird Flock across the canyon
        for (const b of birdFlock.children) {
          b.position.x += b.userData.speedX * dt;
          if (b.position.x > 20) b.position.x = -20;
          b.position.y = s.camY + b.userData.baseRelY + Math.sin(s.animT * 0.03 + b.userData.phase) * 0.85;
          const flap = Math.sin(s.animT * b.userData.flapSpeed + b.userData.phase) * 0.55;
          b.userData.leftWing.rotation.z = -flap;
          b.userData.rightWing.rotation.z = flap;
          b.rotation.y = Math.PI * 0.45;
        }

        // Recycle drifting 3D clouds vertically with layered parallax
        for (const c of clouds) {
          const spanY = 48;
          const relY = ((c.userData.baseRelY - s.camY * 0.28) % spanY + spanY) % spanY - spanY * 0.35;
          c.position.y = s.camY + relY + Math.sin(s.animT * 0.02 + c.userData.phase) * 0.15;
        }

        // Drifting air motes
        for (const m of motes) {
          m.position.x += m.userData.speedX * dt;
          if (m.position.x > 11) m.position.x = -11;
          m.position.y = s.camY + m.userData.relY + Math.sin(s.animT * 0.04 + m.userData.phase) * 0.5;
        }

        // 4. Position & Animate Robot
        robot.position.set(s.rx, s.ry, s.rz);
        const timerFrac = isPlaying && !s.jumping ? s.branchTimer / s.branchMaxTime : 1;
        const panicFrac = isPlaying && timerFrac < 0.35 ? 1 - timerFrac / 0.35 : 0;
        const lookX = nextBranch ? nextBranch.x - s.rx : 0;

        animateRobotMesh(robot, {
          t: s.animT,
          jumping: s.jumping,
          jumpP: s.jumpProgress,
          panicFrac,
          lookX,
          targetMouthOpen: s.combo >= 3,
        });

        // 5. Update 3D Particles
        for (let i = s.particles.length - 1; i >= 0; i--) {
          const p = s.particles[i];
          p.mesh.position.x += p.vx * dt;
          p.mesh.position.y += p.vy * dt;
          p.mesh.position.z += p.vz * dt;
          p.vy -= 0.006 * dt;
          p.mesh.rotation.x += 0.1 * dt;
          p.mesh.rotation.z += 0.12 * dt;
          p.life -= dt;
          const sc = Math.max(0.01, p.life / p.maxLife);
          p.mesh.scale.setScalar(sc);
          if (p.life <= 0) {
            scene.remove(p.mesh);
            s.particles.splice(i, 1);
          }
        }

        // 6. Update Floating Texts
        for (let i = s.texts.length - 1; i >= 0; i--) {
          const ft = s.texts[i];
          ft.y += 0.035 * dt;
          ft.life -= dt;
          if (ft.life <= 0) s.texts.splice(i, 1);
        }
      }

      // Render WebGL 3D Scene
      renderer.render(scene, camera);

      // Render Crisp Projected 2D HUD Overlay
      const cssW = container.clientWidth || 960;
      const cssH = container.clientHeight || 540;
      const curDpr = Math.min(window.devicePixelRatio || 1, 2);
      hudCtx.setTransform(curDpr, 0, 0, curDpr, 0, 0);
      hudCtx.clearRect(0, 0, cssW, cssH);

      if (s && isPlaying) {
        const timerFrac = !s.jumping ? s.branchTimer / s.branchMaxTime : undefined;
        drawProjectedWords(
          hudCtx,
          camera,
          cssW,
          cssH,
          s.branches,
          s.currentBranchIdx,
          s.currentTyped,
          timerFrac,
          s.animT,
          s.jumping
        );
        drawProjectedFloatingTexts(hudCtx, camera, cssW, cssH, s.texts);
        const altitude = Math.max(0, Math.round(s.ry * 2.2));
        drawGameHUD(
          hudCtx,
          cssW,
          cssH,
          s.score,
          s.lives,
          s.combo,
          altitude,
          fxMutedRef.current,
          musicMutedRef.current,
          hitRectsRef
        );
      }
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      Object.values(textures).forEach((tex) => tex?.dispose?.());
      skyGroup.userData?.beamTex?.dispose?.();
      scene.traverse((obj) => {
        if (obj.isMesh) {
          if (obj.geometry && obj.geometry !== sharedParticleGeo) {
            obj.geometry.dispose?.();
          }
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m?.dispose?.());
          else obj.material?.dispose?.();
        }
      });
      particleMatCache.clear();
      renderer.dispose();
      threeRef.current = null;
      simRef.current = null;
    };
  }, [resetSimulation, triggerGameOver]);

  // ═══════════════════════════════════════════════════════
  //  UI RENDERING
  // ═══════════════════════════════════════════════════════
  return (
    <div className={`min-h-screen bg-[#2678bf] flex flex-col items-center justify-center select-none ${isFullscreen ? 'p-1 pt-2' : 'pt-18 pb-3 px-2 sm:px-4'}`}>
      {/* Top Navbar */}
      <div
        className="w-full flex items-center justify-between mb-2 px-1 transition-all"
        style={{ maxWidth: isFullscreen ? '100%' : 'min(1420px, calc(79vh * 16 / 9))' }}
      >
        <button
          onClick={() => {
            audioRef.current.stopAll();
            navigate('/');
          }}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/30 hover:bg-white/50 text-blue-950 text-sm font-bold shadow-sm transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to VibeCode
        </button>

        <div className="flex items-center gap-2 font-black text-2xl text-white drop-shadow">
          <span>🤖</span>
          <span>Keyboard Jump</span>
          <span className="text-xs bg-gradient-to-r from-cyan-500 to-emerald-500 text-white font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-md flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> 3D Edition
          </span>
          <span className="text-xs bg-red-700 text-white font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-md border border-red-500 flex items-center gap-1">
            <Skull className="w-3 h-3" /> Insane
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-amber-300 font-extrabold text-sm drop-shadow">
            <Trophy className="w-4 h-4" /> Best: {highScore}
          </div>
          <button
            onClick={toggleFullscreen}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/30 hover:bg-white/50 text-blue-950 text-sm font-bold shadow-sm transition cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="hidden sm:inline font-bold">{isFullscreen ? 'Exit' : 'Full Screen'}</span>
          </button>
        </div>
      </div>

      {/* Main 3D WebGL Viewport Container */}
      <div
        ref={containerRef}
        className={`relative rounded-2xl overflow-hidden border-4 border-white/40 shadow-2xl bg-[#3a9fe2] flex items-center justify-center transition-all ${
          isFullscreen ? 'w-full h-full rounded-none border-0' : 'w-full'
        }`}
        style={{
          maxWidth: isFullscreen ? '100vw' : 'min(1420px, calc(79vh * 16 / 9))',
          maxHeight: isFullscreen ? '100vh' : '79vh',
          aspectRatio: '16/9',
        }}
      >
        {/* 3D WebGL Canvas */}
        <canvas
          ref={canvasRef}
          className="block w-full h-full"
        />

        {/* 2D HUD & Projected Typography Canvas */}
        <canvas
          ref={hudCanvasRef}
          onClick={handleCanvasClick}
          className="absolute inset-0 w-full h-full cursor-pointer"
        />

        {/* Start Game Menu Overlay */}
        <AnimatePresence>
          {phase === 'menu' && (
            <motion.div
              key="menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center backdrop-blur-[2px]"
              style={{
                background:
                  'radial-gradient(circle at center, rgba(16, 65, 118, 0.72), rgba(10, 32, 60, 0.86))',
              }}
            >
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="max-w-lg"
              >
                <div className="text-6xl mb-2 drop-shadow-md">🤖🌱</div>
                <h1 className="text-5xl font-black text-white drop-shadow-lg tracking-tight">
                  Keyboard Jump 3D
                </h1>
                <p className="text-sky-100 text-sm mt-3 leading-relaxed">
                  <span className="text-amber-300 font-black tracking-wider uppercase">⚡ Next-Gen 3D Arcade Climb:</span>
                  <br />
                  You have <span className="text-amber-300 font-bold">10 Lives</span>! Type accurately to leap across sunlit 3D pine branches into the clouds.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="my-5 bg-slate-950/55 backdrop-blur-md rounded-2xl p-4 border border-white/15 text-white text-xs max-w-sm w-full space-y-2 text-left shadow-xl"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base">❤️</span>
                  <span><strong>10 Lives:</strong> Recover +1 heart every 5-streak combo!</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-base">🪵</span>
                  <span><strong>Snap Timer:</strong> Type cleanly before the branch cracks</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-base">🔄</span>
                  <span><strong>Typo Reset:</strong> A wrong key resets the word to 0!</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-base">🌬️</span>
                  <span><strong>Dynamic 3D Sway:</strong> Branches sway across depth & wind!</span>
                </div>
              </motion.div>

              <motion.button
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3 }}
                onClick={startGame}
                className="flex items-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 hover:from-emerald-400 hover:to-sky-400 text-white font-black text-xl shadow-xl shadow-sky-950/50 transition transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Play className="w-6 h-6 fill-current" /> START 3D CLIMB
              </motion.button>

              {highScore > 0 && (
                <div className="mt-4 text-xs font-bold text-amber-300 flex items-center gap-1.5 drop-shadow">
                  <Trophy className="w-4 h-4" /> Personal Best: {highScore} pts
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Game Over Modal */}
        <AnimatePresence>
          {phase === 'gameover' && (
            <motion.div
              key="gameover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center backdrop-blur-sm"
              style={{ background: 'rgba(13, 38, 66, 0.85)' }}
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', damping: 20 }}
                className="max-w-sm w-full bg-slate-900/75 backdrop-blur-md border border-red-400/30 rounded-3xl p-6 shadow-2xl space-y-4"
              >
                <div className="text-5xl">🤖💥</div>
                <h2 className="text-3xl font-black text-white">Game Over!</h2>
                <p className="text-red-200 text-xs font-semibold">
                  The mountain winds and branch timers took all your hearts!
                </p>

                <div className="grid grid-cols-2 gap-3 py-2">
                  <div className="bg-white/10 rounded-2xl p-3 border border-white/10">
                    <p className="text-[10px] text-blue-200 uppercase font-semibold">Final Score</p>
                    <p className="text-3xl font-black text-white mt-0.5">{score}</p>
                  </div>
                  <div className="bg-white/10 rounded-2xl p-3 border border-white/10">
                    <p className="text-[10px] text-amber-300 uppercase font-semibold">High Score</p>
                    <p className="text-3xl font-black text-amber-300 mt-0.5">{highScore}</p>
                  </div>
                </div>

                {score >= highScore && score > 0 && (
                  <div className="bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-bold py-2 rounded-xl flex items-center justify-center gap-1.5">
                    <Trophy className="w-4 h-4" /> NEW 3D HIGH SCORE!
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setPhase('menu')}
                    className="flex-1 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs transition cursor-pointer"
                  >
                    Main Menu
                  </button>
                  <button
                    onClick={startGame}
                    className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-red-500 to-amber-500 hover:from-red-400 hover:to-amber-400 text-white font-black text-xs shadow-lg transition transform hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" /> Try Again
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="mt-2 text-white/85 text-xs font-medium text-center">
        10 Lives • Real-time 3D Alpine Canopy • Typos reset word • +1 ❤️ every 5x streak • Click FX / ♫ to toggle audio
      </p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
//  3D PARTICLE SPAWNER HELPER
// ═══════════════════════════════════════════════════════════
const sharedParticleGeo = new THREE.DodecahedronGeometry(0.085, 0);
const particleMatCache = new Map();

function getParticleMaterial(colorHex) {
  let mat = particleMatCache.get(colorHex);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.7 });
    particleMatCache.set(colorHex, mat);
  }
  return mat;
}

function spawn3DParticles(scene, particlesArr, x, y, z, count, colors, speedScale) {
  for (let i = 0; i < count; i++) {
    const col = colors[i % colors.length];
    const mesh = new THREE.Mesh(sharedParticleGeo, getParticleMaterial(col));
    mesh.position.set(x + (Math.random() - 0.5) * 0.4, y + (Math.random() - 0.5) * 0.2, z + (Math.random() - 0.5) * 0.3);
    scene.add(mesh);

    const angle = Math.random() * Math.PI * 2;
    const spd = (0.3 + Math.random() * 0.7) * speedScale;
    particlesArr.push({
      mesh,
      vx: Math.cos(angle) * spd,
      vy: (0.4 + Math.random() * 0.8) * speedScale,
      vz: Math.sin(angle) * spd * 0.7,
      life: 28 + Math.random() * 14,
      maxLife: 42,
    });
  }
}
