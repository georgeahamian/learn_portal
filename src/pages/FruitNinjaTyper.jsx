import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { 
  Swords, Trophy, RotateCcw, Volume2, VolumeX, ArrowLeft, 
  Flame, Sparkles, Clock, ShieldAlert, Heart, Zap, Play, Award
} from 'lucide-react';
import { useGame } from '../context/GameContext';

// ─────────────────────────────────────────────────────────────
//  PROCEDURAL AUDIO SYNTHESIZER (Web Audio API)
// ─────────────────────────────────────────────────────────────
class NinjaAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playKeyClick() {
    if (this.muted || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(450 + Math.random() * 80, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.04);
    } catch {}
  }

  playSlice() {
    if (this.muted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1200, t);
      osc.frequency.exponentialRampToValueAtTime(80, t + 0.16);
      gain.gain.setValueAtTime(0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(t + 0.16);

      // Wet squish impact
      const bufSize = this.ctx.sampleRate * 0.12;
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.25));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.2, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      noise.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);
      noise.start();
    } catch {}
  }

  playCombo(count) {
    if (this.muted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const baseFreq = 440;
      const notes = [1, 1.25, 1.5, 1.75, 2.0, 2.25];
      const pitch = baseFreq * (notes[Math.min(count, notes.length - 1)]);

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch, t);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.5, t + 0.28);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(t + 0.28);
    } catch {}
  }

  playFreeze() {
    if (this.muted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.5);
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(t + 0.5);
    } catch {}
  }

  playBomb() {
    if (this.muted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const bufSize = this.ctx.sampleRate * 0.6;
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.3));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.5, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      noise.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start();
    } catch {}
  }

  playMiss() {
    if (this.muted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, t);
      osc.frequency.exponentialRampToValueAtTime(60, t + 0.22);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(t + 0.22);
    } catch {}
  }
}

// ─────────────────────────────────────────────────────────────
//  WORD CATEGORIES
// ─────────────────────────────────────────────────────────────
const WORD_SETS = {
  javascript: [
    'const', 'let', 'function', 'return', 'async', 'await', 'import', 'export',
    'promise', 'boolean', 'string', 'number', 'array', 'object', 'switch',
    'filter', 'reduce', 'typeof', 'forEach', 'splice', 'length', 'class',
    'extends', 'static', 'yield', 'finally', 'catch', 'throw'
  ],
  webdev: [
    'react', 'state', 'props', 'effect', 'context', 'reducer', 'render',
    'component', 'router', 'tailwind', 'flexbox', 'layout', 'canvas',
    'bundle', 'deploy', 'storage', 'cookie', 'session', 'payload', 'handler',
    'listener', 'virtual', 'module', 'portal', 'shadow', 'worker', 'header'
  ],
  fruits: [
    'apple', 'orange', 'banana', 'coconut', 'melon', 'berry',
    'mango', 'peach', 'cherry', 'grape', 'lemon', 'lime', 'papaya',
    'kiwi', 'plum', 'guava', 'fig', 'pear', 'apricot', 'citrus'
  ]
};

// ─────────────────────────────────────────────────────────────
//  SUPPLEMENTAL PROCEDURAL TEXTURES (High Definition)
// ─────────────────────────────────────────────────────────────

function createOrangeSkinTexture() {
  const sCanvas = document.createElement('canvas');
  sCanvas.width = 1024; sCanvas.height = 1024;
  const sCtx = sCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = 1024; bCanvas.height = 1024;
  const bCtx = bCanvas.getContext('2d');

  // Rich gradient citrus orange
  const oGrad = sCtx.createRadialGradient(512, 512, 20, 512, 512, 700);
  oGrad.addColorStop(0, '#ea580c');
  oGrad.addColorStop(0.65, '#f97316');
  oGrad.addColorStop(1, '#c2410c');
  sCtx.fillStyle = oGrad;
  sCtx.fillRect(0, 0, 1024, 1024);

  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, 1024, 1024);

  // Micro-pores and oil glands
  sCtx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  bCtx.fillStyle = '#ffffff';
  for (let i = 0; i < 4000; i++) {
    const rx = Math.random() * 1024;
    const ry = Math.random() * 1024;
    sCtx.fillRect(rx, ry, 2.2, 2.2);
    bCtx.fillRect(rx, ry, 2.2, 2.2);
  }
  sCtx.fillStyle = 'rgba(154, 52, 18, 0.28)';
  bCtx.fillStyle = '#333333';
  for (let i = 0; i < 3500; i++) {
    const rx = Math.random() * 1024;
    const ry = Math.random() * 1024;
    sCtx.fillRect(rx, ry, 1.8, 1.8);
    bCtx.fillRect(rx, ry, 1.8, 1.8);
  }

  const tex = new THREE.CanvasTexture(sCanvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);

  const bump = new THREE.CanvasTexture(bCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.ClampToEdgeWrapping;
  bump.repeat.set(2, 1);

  return { tex, bump };
}

function createAppleInteriorTexture() {
  const iCanvas = document.createElement('canvas');
  iCanvas.width = 1024; iCanvas.height = 1024;
  const iCtx = iCanvas.getContext('2d');
  const cx = 512, cy = 512, r = 496;

  // Outer red skin edge
  iCtx.fillStyle = '#b91c1c';
  iCtx.beginPath(); iCtx.arc(cx, cy, r, 0, Math.PI * 2); iCtx.fill();

  // Crisp pale cream flesh
  iCtx.fillStyle = '#fefce8';
  iCtx.beginPath(); iCtx.arc(cx, cy, r - 16, 0, Math.PI * 2); iCtx.fill();

  // Sub-skin faint greenish halo
  const haloGrad = iCtx.createRadialGradient(cx, cy, r - 70, cx, cy, r - 16);
  haloGrad.addColorStop(0, 'rgba(254, 252, 232, 0)');
  haloGrad.addColorStop(1, 'rgba(217, 249, 157, 0.45)');
  iCtx.fillStyle = haloGrad;
  iCtx.beginPath(); iCtx.arc(cx, cy, r - 16, 0, Math.PI * 2); iCtx.fill();

  // Juicy flesh glistening striations
  iCtx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  for (let i = 0; i < 1800; i++) {
    const dist = Math.random() * (r - 90);
    const ang = Math.random() * Math.PI * 2;
    const px = cx + Math.cos(ang) * dist;
    const py = cy + Math.sin(ang) * dist;
    iCtx.fillRect(px, py, 2, 2);
  }

  // 5-Pointed Star Core Cavity
  iCtx.fillStyle = '#ca8a04';
  iCtx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const px = cx + Math.cos(a) * 88;
    const py = cy + Math.sin(a) * 88;
    iCtx.ellipse(px, py, 26, 48, a, 0, Math.PI * 2);
  }
  iCtx.fill();

  // Brown carpel membrane walls & almond seeds
  iCtx.fillStyle = '#291307';
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.35;
    const sx = cx + Math.cos(a) * 56;
    const sy = cy + Math.sin(a) * 56;

    iCtx.beginPath();
    iCtx.ellipse(sx, sy, 8, 17, a + Math.PI / 2, 0, Math.PI * 2);
    iCtx.fill();

    // Hilum white specular glint
    iCtx.fillStyle = '#ffffff';
    iCtx.beginPath();
    iCtx.arc(sx - 2, sy - 4, 2.2, 0, Math.PI * 2);
    iCtx.fill();
    iCtx.fillStyle = '#291307';
  }

  const tex = new THREE.CanvasTexture(iCanvas);
  tex.center.set(0.5, 0.5);
  tex.repeat.set(1.05, 1.05);
  return tex;
}

function createCoconutTextures() {
  const sCanvas = document.createElement('canvas');
  sCanvas.width = 512; sCanvas.height = 512;
  const sCtx = sCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = 512; bCanvas.height = 512;
  const bCtx = bCanvas.getContext('2d');

  sCtx.fillStyle = '#3b1d0c';
  sCtx.fillRect(0, 0, 512, 512);

  bCtx.fillStyle = '#666666';
  bCtx.fillRect(0, 0, 512, 512);

  // Directional hairy fibers
  sCtx.fillStyle = 'rgba(120, 53, 15, 0.5)';
  bCtx.fillStyle = '#ffffff';
  for (let i = 0; i < 2000; i++) {
    const rx = Math.random() * 512;
    const ry = Math.random() * 512;
    const len = 12 + Math.random() * 28;
    sCtx.fillRect(rx, ry, 1.4, len);
    bCtx.fillRect(rx, ry, 1.4, len);
  }

  const skinTex = new THREE.CanvasTexture(sCanvas);
  const skinBump = new THREE.CanvasTexture(bCanvas);

  // Interior Slice
  const iCanvas = document.createElement('canvas');
  iCanvas.width = 512; iCanvas.height = 512;
  const iCtx = iCanvas.getContext('2d');
  const cx = 256, cy = 256, r = 248;

  // Dark brown hard shell
  iCtx.fillStyle = '#220f05';
  iCtx.beginPath(); iCtx.arc(cx, cy, r, 0, Math.PI * 2); iCtx.fill();

  // Solid pure white coconut meat rim
  iCtx.fillStyle = '#ffffff';
  iCtx.beginPath(); iCtx.arc(cx, cy, r - 14, 0, Math.PI * 2); iCtx.fill();

  // Dark hollow center
  iCtx.fillStyle = '#140803';
  iCtx.beginPath(); iCtx.arc(cx, cy, r - 78, 0, Math.PI * 2); iCtx.fill();

  const interiorTex = new THREE.CanvasTexture(iCanvas);
  interiorTex.center.set(0.5, 0.5);
  interiorTex.repeat.set(1.05, 1.05);

  return { skinTex, skinBump, interiorTex };
}

// ─────────────────────────────────────────────────────────────
//  AUTHENTIC FRUIT NINJA DOJO WALL & JUICE SPLATTER TEXTURES
// ─────────────────────────────────────────────────────────────

function createDojoWallTextures() {
  const width = 2048;
  const height = 1024;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = width;
  bCanvas.height = height;
  const bCtx = bCanvas.getContext('2d');

  // Base background fill (deep obsidian mahogany)
  ctx.fillStyle = '#1c0a04';
  ctx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, width, height);

  // 8 Weathered Horizontal Redwood / Mahogany Planks
  const plankCount = 8;
  const plankH = height / plankCount; // 128px

  // Subtle tonal variation for each plank
  const plankTones = [
    { r: 68, g: 30, b: 15 },
    { r: 76, g: 34, b: 17 },
    { r: 62, g: 26, b: 13 },
    { r: 72, g: 32, b: 16 },
    { r: 80, g: 36, b: 18 },
    { r: 65, g: 28, b: 14 },
    { r: 74, g: 33, b: 16 },
    { r: 60, g: 25, b: 12 },
  ];

  for (let p = 0; p < plankCount; p++) {
    const yTop = p * plankH;
    const tone = plankTones[p];

    // Plank base gradient
    const pGrad = ctx.createLinearGradient(0, yTop, 0, yTop + plankH);
    pGrad.addColorStop(0, `rgb(${tone.r + 6}, ${tone.g + 4}, ${tone.b + 2})`);
    pGrad.addColorStop(0.5, `rgb(${tone.r}, ${tone.g}, ${tone.b})`);
    pGrad.addColorStop(1, `rgb(${tone.r - 8}, ${tone.g - 5}, ${tone.b - 3})`);
    ctx.fillStyle = pGrad;
    ctx.fillRect(0, yTop, width, plankH);

    // Multi-layered fine wood grain fibers
    for (let l = 0; l < 24; l++) {
      const lineY = yTop + (l / 24) * plankH;
      const isDark = l % 2 === 0;

      ctx.fillStyle = isDark ? 'rgba(15, 6, 2, 0.28)' : 'rgba(255, 230, 200, 0.045)';
      bCtx.fillStyle = isDark ? '#606060' : '#a0a0a0';

      ctx.beginPath();
      bCtx.beginPath();
      ctx.moveTo(0, lineY);
      bCtx.moveTo(0, lineY);

      for (let x = 0; x <= width; x += 32) {
        // Natural waving grain frequency
        const wave = Math.sin(x * 0.008 + p * 1.5) * 4.5 + Math.sin(x * 0.02 + l) * 2;
        ctx.lineTo(x, lineY + wave);
        bCtx.lineTo(x, lineY + wave);
      }
      ctx.lineTo(width, lineY + 1.8);
      ctx.lineTo(0, lineY + 1.8);
      bCtx.lineTo(width, lineY + 1.8);
      bCtx.lineTo(0, lineY + 1.8);
      ctx.fill();
      bCtx.fill();
    }

    // Occasional natural wood knots
    if (p === 2 || p === 5) {
      const knotX = p === 2 ? 420 : 1600;
      const knotY = yTop + plankH * 0.48;

      ctx.fillStyle = '#220b04';
      ctx.beginPath();
      ctx.ellipse(knotX, knotY, 26, 14, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Concentric knot rings
      ctx.strokeStyle = 'rgba(255, 210, 170, 0.08)';
      ctx.lineWidth = 1.8;
      for (let kr = 18; kr < 48; kr += 8) {
        ctx.beginPath();
        ctx.ellipse(knotX, knotY, kr * 1.5, kr, 0.1, 0, Math.PI * 2);
        ctx.stroke();
      }

      bCtx.fillStyle = '#303030';
      bCtx.beginPath();
      bCtx.ellipse(knotX, knotY, 26, 14, 0.1, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Historical katana cut marks / scratches in the wood
    if (p === 1 || p === 4 || p === 6) {
      const slashX = p === 1 ? 1350 : (p === 4 ? 680 : 1100);
      const slashY = yTop + 20;

      ctx.strokeStyle = 'rgba(10, 4, 1, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(slashX, slashY);
      ctx.lineTo(slashX + 160, slashY + plankH * 0.7);
      ctx.stroke();

      // Slash highlight edge
      ctx.strokeStyle = 'rgba(255, 240, 210, 0.12)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(slashX, slashY - 1);
      ctx.lineTo(slashX + 160, slashY + plankH * 0.7 - 1);
      ctx.stroke();
    }

    // 3D Plank Seam Groove (Deep dark shadow gap)
    ctx.fillStyle = '#080301';
    ctx.fillRect(0, yTop + plankH - 5, width, 5);
    bCtx.fillStyle = '#000000';
    bCtx.fillRect(0, yTop + plankH - 5, width, 5);

    // 3D Top Bevel Highlight (Catches light along plank edge)
    ctx.fillStyle = 'rgba(255, 235, 210, 0.18)';
    ctx.fillRect(0, yTop, width, 2);
    bCtx.fillStyle = '#ffffff';
    bCtx.fillRect(0, yTop, width, 2);
  }

  // ─────────────────────────────────────────────────────────
  //  CENTRAL CARVED DOJO EMBLEM (Iconic Fruit Ninja Crest)
  // ─────────────────────────────────────────────────────────
  const cx = width / 2;
  const cy = height / 2;

  // Carved wooden roundel backdrop (subtle darkening behind crest)
  const roundelGrad = ctx.createRadialGradient(cx, cy, 60, cx, cy, 340);
  roundelGrad.addColorStop(0, 'rgba(35, 14, 6, 0.5)');
  roundelGrad.addColorStop(0.85, 'rgba(25, 10, 4, 0.35)');
  roundelGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = roundelGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 340, 0, Math.PI * 2);
  ctx.fill();

  // Outer carved decorative ring
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.18)'; // antique gold
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, 310, 0, Math.PI * 2);
  ctx.stroke();

  // Inner carved ring
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.14)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 280, 0, Math.PI * 2);
  ctx.stroke();

  // Decorative ring notches
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.16)';
  ctx.lineWidth = 4;
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 12) {
    const x1 = cx + Math.cos(a) * 280;
    const y1 = cy + Math.sin(a) * 280;
    const x2 = cx + Math.cos(a) * 310;
    const y2 = cy + Math.sin(a) * 310;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Crossed Ninja Katana Swords embossed in wood
  ctx.save();
  ctx.translate(cx, cy);

  // Sword 1 (NW to SE)
  ctx.save();
  ctx.rotate(-Math.PI / 4);
  ctx.fillStyle = 'rgba(226, 232, 240, 0.14)';
  ctx.fillRect(-6, -260, 12, 380);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.fillRect(-6, -260, 2, 380);
  ctx.fillStyle = 'rgba(217, 119, 6, 0.25)';
  ctx.fillRect(-22, 120, 44, 10);
  ctx.fillStyle = 'rgba(15, 6, 2, 0.4)';
  ctx.fillRect(-7, 130, 14, 90);
  ctx.restore();

  // Sword 2 (NE to SW)
  ctx.save();
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = 'rgba(226, 232, 240, 0.14)';
  ctx.fillRect(-6, -260, 12, 380);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.fillRect(4, -260, 2, 380);
  ctx.fillStyle = 'rgba(217, 119, 6, 0.25)';
  ctx.fillRect(-22, 120, 44, 10);
  ctx.fillStyle = 'rgba(15, 6, 2, 0.4)';
  ctx.fillRect(-7, 130, 14, 90);
  ctx.restore();

  // Center Kanji / Dojo Symbol "忍" (Ninja / Endurance)
  ctx.font = 'bold 160px "Noto Serif JP", "Yu Mincho", "Songti SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Carved drop shadow
  ctx.fillStyle = 'rgba(10, 4, 1, 0.45)';
  ctx.fillText('忍', 3, 5);

  // Gold embossed kanji face
  ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
  ctx.fillText('忍', 0, 0);

  ctx.restore();

  // ─────────────────────────────────────────────────────────
  //  CINEMATIC RADIAL VIGNETTE & WARM LANTERN SPOTLIGHT
  // ─────────────────────────────────────────────────────────
  const spotGrad = ctx.createRadialGradient(cx, cy * 0.9, 120, cx, cy * 0.9, 900);
  spotGrad.addColorStop(0, 'rgba(245, 158, 11, 0.2)');
  spotGrad.addColorStop(0.5, 'rgba(180, 83, 9, 0.08)');
  spotGrad.addColorStop(0.85, 'rgba(0, 0, 0, 0.35)');
  spotGrad.addColorStop(1, 'rgba(0, 0, 0, 0.78)');
  ctx.fillStyle = spotGrad;
  ctx.fillRect(0, 0, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  const bump = new THREE.CanvasTexture(bCanvas);

  return { tex, bump };
}

function createJuiceSplatterTexture(color) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const cx = 128, cy = 110;

  ctx.fillStyle = color;

  // Central irregular splatter blob
  ctx.beginPath();
  const points = 16;
  for (let i = 0; i <= points; i++) {
    const a = (i / points) * Math.PI * 2;
    const r = 38 + Math.sin(a * 4) * 12 + Math.cos(a * 7) * 8 + (Math.random() * 8);
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Satellite droplets
  for (let d = 0; d < 12; d++) {
    const da = Math.random() * Math.PI * 2;
    const dr = 55 + Math.random() * 55;
    const dx = cx + Math.cos(da) * dr;
    const dy = cy + Math.sin(da) * dr;
    const dsize = 2 + Math.random() * 5.5;

    ctx.beginPath();
    ctx.arc(dx, dy, dsize, 0, Math.PI * 2);
    ctx.fill();
  }

  // Vertical drip running down the plank
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy + 30);
  ctx.bezierCurveTo(cx - 3, cy + 70, cx - 1, cy + 105, cx, cy + 125);
  ctx.arc(cx, cy + 125, 4.5, 0, Math.PI);
  ctx.bezierCurveTo(cx + 1, cy + 105, cx + 3, cy + 70, cx + 5, cy + 30);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

// ─────────────────────────────────────────────────────────────
//  3D FRUIT BUILDER (Photographic Textures & Organic Sculpting)
// ─────────────────────────────────────────────────────────────
function build3DFruit(type, textures) {
  const group = new THREE.Group();
  const uncut = new THREE.Group();
  const halves = new THREE.Group();
  halves.visible = false;
  group.add(uncut);
  group.add(halves);

  let juiceColor = '#e11d48';

  if (type === 'watermelon') {
    juiceColor = '#e11d48';
    const r = 1.35;

    // Authentic Photographic Watermelon Skin & Interior
    const skinMat = new THREE.MeshPhysicalMaterial({
      map: textures.watermelon.skinTex,
      roughness: 0.32,
      metalness: 0.02,
      clearcoat: 0.55,
      clearcoatRoughness: 0.15
    });

    const intMat = new THREE.MeshPhysicalMaterial({
      map: textures.watermelon.interiorTex,
      roughness: 0.18,
      metalness: 0.01,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      side: THREE.DoubleSide
    });

    const uncutGeo = new THREE.SphereGeometry(r, 40, 28);
    uncutGeo.scale(1.18, 1.0, 1.0);
    const uncutMesh = new THREE.Mesh(uncutGeo, skinMat);
    uncut.add(uncutMesh);

    // Half A (Upper)
    const halfA = new THREE.Group();
    const domeAGeo = new THREE.SphereGeometry(r, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2);
    domeAGeo.scale(1.18, 1.0, 1.0);
    const domeA = new THREE.Mesh(domeAGeo, skinMat);
    const capAGeo = new THREE.CircleGeometry(r * 1.18, 40);
    capAGeo.scale(1.0, 1.0 / 1.18, 1.0);
    const capA = new THREE.Mesh(capAGeo, intMat);
    capA.rotation.x = Math.PI / 2;
    halfA.add(domeA);
    halfA.add(capA);

    // Half B (Lower)
    const halfB = new THREE.Group();
    const domeBGeo = new THREE.SphereGeometry(r, 40, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    domeBGeo.scale(1.18, 1.0, 1.0);
    const domeB = new THREE.Mesh(domeBGeo, skinMat);
    const capB = new THREE.Mesh(capAGeo, intMat);
    capB.rotation.x = -Math.PI / 2;
    halfB.add(domeB);
    halfB.add(capB);

    halves.add(halfA);
    halves.add(halfB);
    group.userData = { halfA, halfB };

  } else if (type === 'orange') {
    juiceColor = '#f97316';
    const r = 1.15;

    const skinMat = new THREE.MeshPhysicalMaterial({
      map: textures.orange.skinTex.tex,
      bumpMap: textures.orange.skinTex.bump,
      bumpScale: 0.07,
      roughness: 0.35,
      metalness: 0.02,
      clearcoat: 0.5,
      clearcoatRoughness: 0.18
    });

    // Photographic Juicy Sliced Orange Interior
    const intMat = new THREE.MeshPhysicalMaterial({
      map: textures.orange.interiorTex,
      roughness: 0.16,
      metalness: 0.01,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      side: THREE.DoubleSide
    });

    const uncutGeo = new THREE.SphereGeometry(r, 36, 24);
    uncutGeo.scale(1.04, 0.96, 1.04);
    const uncutMesh = new THREE.Mesh(uncutGeo, skinMat);

    // Green calyx button
    const calyx = new THREE.Mesh(
      new THREE.CircleGeometry(0.16, 5),
      new THREE.MeshStandardMaterial({ color: 0x166534, side: THREE.DoubleSide })
    );
    calyx.position.y = r * 0.96;
    calyx.rotation.x = -Math.PI / 2;
    uncut.add(uncutMesh);
    uncut.add(calyx);

    const halfA = new THREE.Group();
    const domeA = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), skinMat);
    domeA.scale.set(1.04, 0.96, 1.04);
    const capA = new THREE.Mesh(new THREE.CircleGeometry(r * 1.04, 36), intMat);
    capA.rotation.x = Math.PI / 2;
    halfA.add(domeA);
    halfA.add(capA);

    const halfB = new THREE.Group();
    const domeB = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), skinMat);
    domeB.scale.set(1.04, 0.96, 1.04);
    const capB = new THREE.Mesh(new THREE.CircleGeometry(r * 1.04, 36), intMat);
    capB.rotation.x = -Math.PI / 2;
    halfB.add(domeB);
    halfB.add(capB);

    halves.add(halfA);
    halves.add(halfB);
    group.userData = { halfA, halfB };

  } else if (type === 'apple') {
    juiceColor = '#fef08a';
    const r = 1.15;

    // Photographic Honeycrisp Apple Skin
    const skinMat = new THREE.MeshPhysicalMaterial({
      map: textures.apple.skinTex,
      roughness: 0.2,
      metalness: 0.02,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08
    });

    const intMat = new THREE.MeshPhysicalMaterial({
      map: textures.apple.interiorTex,
      roughness: 0.22,
      metalness: 0.01,
      clearcoat: 0.95,
      clearcoatRoughness: 0.06,
      side: THREE.DoubleSide
    });

    // Sculpted Apple Geometry (Top stem cavity, bottom calyx cavity, conical taper, 5 vertical lobes)
    const deformApple = (geo, isUpper = null) => {
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i);
        let y = pos.getY(i);
        let z = pos.getZ(i);
        const theta = Math.atan2(z, x);

        if ((isUpper === null || isUpper) && y > 0.5) {
          const d = (y - 0.5) / 0.65;
          y -= Math.pow(d, 2) * 0.25;
        }
        if ((isUpper === null || !isUpper) && y < -0.5) {
          const d = (-0.5 - y) / 0.65;
          y += Math.pow(d, 2) * 0.22;
        }
        const taper = 1.0 + (y / r) * 0.12;
        x *= taper; z *= taper;
        const lobe = 1.0 + Math.cos(theta * 5) * 0.025;
        x *= lobe; z *= lobe;

        pos.setXYZ(i, x, y, z);
      }
      geo.computeVertexNormals();
      return geo;
    };

    const uncutGeo = deformApple(new THREE.SphereGeometry(r, 40, 26));
    const uncutMesh = new THREE.Mesh(uncutGeo, skinMat);

    // Stem & Leaf
    const stemGeo = new THREE.CylinderGeometry(0.04, 0.05, 0.45, 8);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 });
    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.position.set(0, r * 0.85, 0);
    stem.rotation.z = 0.25;

    const leafGeo = new THREE.PlaneGeometry(0.35, 0.6, 4, 4);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, side: THREE.DoubleSide, roughness: 0.4 });
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(0.18, r * 0.95, 0);
    leaf.rotation.set(0.4, 0.3, -0.6);

    uncut.add(uncutMesh);
    uncut.add(stem);
    uncut.add(leaf);

    const halfAGeo = deformApple(new THREE.SphereGeometry(r, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2), true);
    const halfA = new THREE.Group();
    halfA.add(new THREE.Mesh(halfAGeo, skinMat));
    const capA = new THREE.Mesh(new THREE.CircleGeometry(r * 1.02, 40), intMat);
    capA.rotation.x = Math.PI / 2;
    halfA.add(domeA => halfA.add(domeA));
    halfA.add(capA);

    const halfBGeo = deformApple(new THREE.SphereGeometry(r, 40, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), false);
    const halfB = new THREE.Group();
    halfB.add(new THREE.Mesh(halfBGeo, skinMat));
    const capB = new THREE.Mesh(new THREE.CircleGeometry(r * 1.02, 40), intMat);
    capB.rotation.x = -Math.PI / 2;
    halfB.add(capB);

    halves.add(halfA);
    halves.add(halfB);
    group.userData = { halfA, halfB };

  } else if (type === 'coconut') {
    juiceColor = '#ffffff';
    const r = 1.22;
    const skinMat = new THREE.MeshPhysicalMaterial({
      map: textures.coconut.skinTex,
      bumpMap: textures.coconut.skinBump,
      bumpScale: 0.14,
      roughness: 0.88,
      metalness: 0.02,
      clearcoat: 0.02
    });
    const intMat = new THREE.MeshPhysicalMaterial({
      map: textures.coconut.interiorTex,
      roughness: 0.35,
      metalness: 0.01,
      clearcoat: 0.7,
      clearcoatRoughness: 0.15,
      side: THREE.DoubleSide
    });

    const uncutMesh = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 24), skinMat);
    uncut.add(uncutMesh);

    const halfA = new THREE.Group();
    halfA.add(new THREE.Mesh(new THREE.SphereGeometry(r, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), skinMat));
    const capA = new THREE.Mesh(new THREE.CircleGeometry(r, 36), intMat);
    capA.rotation.x = Math.PI / 2;
    halfA.add(capA);

    const halfB = new THREE.Group();
    halfB.add(new THREE.Mesh(new THREE.SphereGeometry(r, 36, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), skinMat));
    const capB = new THREE.Mesh(new THREE.CircleGeometry(r, 36), intMat);
    capB.rotation.x = -Math.PI / 2;
    halfB.add(capB);

    halves.add(halfA);
    halves.add(halfB);
    group.userData = { halfA, halfB };

  } else if (type === 'bomb') {
    juiceColor = '#ef4444';
    const r = 1.25;
    const bombMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.95,
      roughness: 0.18
    });
    const bombMesh = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 24), bombMat);

    // Machined silver collar neck
    const neckGeo = new THREE.CylinderGeometry(0.28, 0.36, 0.3, 16);
    const neckMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.95, roughness: 0.15 });
    const neck = new THREE.Mesh(neckGeo, neckMat);
    neck.position.y = r + 0.12;

    // Curved twisted rope fuse
    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(0, r + 0.25, 0),
      new THREE.Vector3(0.2, r + 0.65, 0.1),
      new THREE.Vector3(0.5, r + 0.55, -0.1),
      new THREE.Vector3(0.65, r + 0.8, 0)
    );
    const fuseGeo = new THREE.TubeGeometry(curve, 16, 0.05, 8, false);
    const fuseMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.95 });
    const fuse = new THREE.Mesh(fuseGeo, fuseMat);

    // Spark flame emitter light
    const sparkLight = new THREE.PointLight(0xff3300, 3.2, 6);
    sparkLight.position.set(0.65, r + 0.8, 0);

    uncut.add(bombMesh);
    uncut.add(neck);
    uncut.add(fuse);
    uncut.add(sparkLight);

    const halfA = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), bombMat);
    const halfB = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bombMat);
    halves.add(halfA);
    halves.add(halfB);
    group.userData = { halfA, halfB, sparkLight };

  } else if (type === 'freeze') {
    juiceColor = '#38bdf8';
    const r = 1.25;
    const iceMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      metalness: 0.1,
      roughness: 0.08,
      transmission: 0.6,
      transparent: true,
      opacity: 0.88,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05
    });
    const gemGeo = new THREE.IcosahedronGeometry(r, 1);
    const gemMesh = new THREE.Mesh(gemGeo, iceMat);

    const iceLight = new THREE.PointLight(0x38bdf8, 3.5, 7);
    uncut.add(gemMesh);
    uncut.add(iceLight);

    const halfA = new THREE.Mesh(gemGeo.clone(), iceMat);
    halfA.scale.set(0.7, 0.7, 0.7);
    const halfB = new THREE.Mesh(gemGeo.clone(), iceMat);
    halfB.scale.set(0.7, 0.7, 0.7);
    halves.add(halfA);
    halves.add(halfB);
    group.userData = { halfA, halfB, iceLight };

  } else if (type === 'frenzy') {
    juiceColor = '#fbbf24';
    const r = 1.25;
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      metalness: 0.7,
      roughness: 0.18,
      emissive: 0xd97706,
      emissiveIntensity: 0.45,
      clearcoat: 0.8
    });
    const gemGeo = new THREE.DodecahedronGeometry(r, 1);
    const gemMesh = new THREE.Mesh(gemGeo, goldMat);

    const goldLight = new THREE.PointLight(0xfbbf24, 4.0, 7);
    uncut.add(gemMesh);
    uncut.add(goldLight);

    const halfA = new THREE.Mesh(gemGeo.clone(), goldMat);
    halfA.scale.set(0.75, 0.75, 0.75);
    const halfB = new THREE.Mesh(gemGeo.clone(), goldMat);
    halfB.scale.set(0.75, 0.75, 0.75);
    halves.add(halfA);
    halves.add(halfB);
    group.userData = { halfA, halfB, goldLight };
  }

  group.userData.uncut = uncut;
  group.userData.halves = halves;
  group.userData.juiceColor = juiceColor;

  return group;
}

// ─────────────────────────────────────────────────────────────
//  MAIN COMPONENT
// ─────────────────────────────────────────────────────────────
export default function FruitNinjaTyper() {
  const navigate = useNavigate();
  const { dispatch: gameDispatch } = useGame();

  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const hudCanvasRef = useRef(null);
  const hudSizeRef = useRef({ width: 960, height: 600 });

  // Game UI States
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameMode, setGameMode] = useState('arcade'); // 'arcade' | 'classic' | 'zen' | 'practice'
  const [category, setCategory] = useState('javascript'); // 'javascript' | 'webdev' | 'fruits'

  // Practice Arena — tracks struggled words across rounds
  const [practiceWords, setPracticeWords] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ninja_practice_words') || '[]'); } catch { return []; }
  });
  const [roundCount, setRoundCount] = useState(() => {
    try { return parseInt(localStorage.getItem('ninja_round_count') || '0', 10); } catch { return 0; }
  });
  const roundMissedRef = useRef([]); // words missed in the current round

  // Gameplay Metrics
  const [score, setScore] = useState(0);
  const [strikes, setStrikes] = useState(0);
  const [comboCount, setComboCount] = useState(0);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [timeLeft, setTimeLeft] = useState(60);
  const [highScore, setHighScore] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  // Audio Synthesizer
  const audioRef = useRef(new NinjaAudio());
  const audio = audioRef.current;

  // 3D Engine References
  const threeRef = useRef({
    scene: null,
    camera: null,
    renderer: null,
    textures: null,
    dojoWall: null,
    animFrame: null
  });

  // Active Simulation State
  const sim = useRef({
    fruits: [],          // active fruit objects
    particles: [],       // 3D juice droplets
    wallSplatters: [],   // decals on back wall
    bladeTrails: [],     // 2D slash trails
    floatingTexts: [],   // floating score / combo text
    activeTarget: null,  // currently locked fruit
    totalTyped: 0,
    correctTyped: 0,
    freezeTimer: 0,
    frenzyTimer: 0,
    spawnInterval: 290,  // frames between spawns (~5s relaxed pacing)
    frameCounter: 0,
    startTime: 0,
    lastWpmUpdate: 0
  });

  // Load High Score on Mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('ninja_typer_highscore_3d');
      if (saved) setHighScore(parseInt(saved, 10));
    } catch {}
  }, []);

  // End Game Callback
  const endGame = useCallback(() => {
    setIsPlaying(false);
    setIsGameOver(true);

    // Merge this round's missed words into the persistent practice list
    const newMissed = roundMissedRef.current;
    if (newMissed.length > 0) {
      setPracticeWords(prev => {
        const merged = Array.from(new Set([...prev, ...newMissed]));
        try { localStorage.setItem('ninja_practice_words', JSON.stringify(merged)); } catch {}
        return merged;
      });
    }
    // Increment round counter (don't count practice rounds)
    setRoundCount(prev => {
      if (gameMode !== 'practice') {
        const next = prev + 1;
        try { localStorage.setItem('ninja_round_count', String(next)); } catch {}
        return next;
      }
      return prev;
    });
    roundMissedRef.current = [];

    setScore(finalScore => {
      if (finalScore > highScore) {
        setHighScore(finalScore);
        try {
          localStorage.setItem('ninja_typer_highscore_3d', finalScore.toString());
        } catch {}
      }
      const earnedXP = Math.floor(finalScore / 10);
      if (earnedXP > 0) {
        gameDispatch({ type: 'ADD_XP', payload: earnedXP });
      }
      return finalScore;
    });
  }, [highScore, gameDispatch, gameMode]);

  // Spawn a 3D Fruit
  const spawnFruit = useCallback(() => {
    const s = threeRef.current.scene;
    const textures = threeRef.current.textures;
    if (!s || !textures) return;

    const isPractice = gameMode === 'practice';
    const wordPool = isPractice
      ? (practiceWords.length > 0 ? practiceWords : WORD_SETS[category] || WORD_SETS.javascript)
      : (WORD_SETS[category] || WORD_SETS.javascript);
    const randomWord = wordPool[Math.floor(Math.random() * wordPool.length)];

    const fruitTypes = ['watermelon', 'orange', 'apple', 'coconut'];
    const chosenType = fruitTypes[Math.floor(Math.random() * fruitTypes.length)];

    // No bombs/freeze/frenzy in Practice Arena — just fruits
    const isClassicOrArcade = !isPractice && gameMode !== 'zen';
    const isBomb = isClassicOrArcade && Math.random() < 0.07;
    const isFreeze = !isPractice && !isBomb && Math.random() < 0.08;
    const isFrenzy = !isPractice && !isBomb && !isFreeze && Math.random() < 0.06;

    const actualType = isBomb ? 'bomb' : (isFreeze ? 'freeze' : (isFrenzy ? 'frenzy' : chosenType));
    const fruit3D = build3DFruit(actualType, textures);

    // Launch Physics (Relaxed, ultra-floaty for easy typing)
    const startX = (Math.random() - 0.5) * 11;
    const startY = -8.5;
    const startZ = (Math.random() - 0.5) * 2;

    fruit3D.position.set(startX, startY, startZ);
    s.add(fruit3D);

    const speedY = 0.180 + Math.random() * 0.018; // Reaches right near top of game screen (doesn't fly off-screen)
    const vx = (0 - startX) * 0.0035 + (Math.random() - 0.5) * 0.03;
    const vy = speedY;
    const vz = (Math.random() - 0.5) * 0.01;
    const gravity = 0.0014; // Slower fall (~5s total airtime)

    const rotSpeed = {
      x: (Math.random() - 0.5) * 0.02,
      y: (Math.random() - 0.5) * 0.03,
      z: (Math.random() - 0.5) * 0.02
    };

    sim.current.fruits.push({
      id: Math.random().toString(36).substr(2, 8),
      type: actualType,
      word: isBomb ? 'BOMB' : randomWord,
      typed: '',
      mesh: fruit3D,
      vx,
      vy,
      vz,
      gravity,
      rotSpeed,
      isBomb,
      isFreeze,
      isFrenzy,
      sliced: false,
      halvesVelocities: null,
      missed: false
    });
  }, [category, gameMode, practiceWords]);

  // Start / Reset Game
  const startGame = useCallback((mode = gameMode) => {
    audio.init();
    setIsPlaying(true);
    setIsGameOver(false);
    setScore(0);
    setStrikes(0);
    setComboCount(0);
    setWpm(0);
    setAccuracy(100);

    // Reset this round's missed word tracker
    roundMissedRef.current = [];

    const initialTime = mode === 'arcade' ? 60 : (mode === 'zen' ? 90 : (mode === 'practice' ? 0 : 0));
    setTimeLeft(initialTime);

    // Clear previous fruit meshes from 3D scene
    const s = threeRef.current.scene;
    if (s) {
      sim.current.fruits.forEach(f => {
        if (f.mesh && f.mesh.parent) s.remove(f.mesh);
      });
      sim.current.particles.forEach(p => {
        if (p.mesh && p.mesh.parent) s.remove(p.mesh);
      });
      sim.current.wallSplatters.forEach(w => {
        if (w.mesh && w.mesh.parent) s.remove(w.mesh);
      });
    }

    // Practice mode: extra slow spawning, one fruit at a time
    const spawnRate = mode === 'practice' ? 400 : (mode === 'zen' ? 330 : 290);

    sim.current = {
      fruits: [],
      particles: [],
      wallSplatters: [],
      bladeTrails: [],
      floatingTexts: [],
      activeTarget: null,
      totalTyped: 0,
      correctTyped: 0,
      freezeTimer: 0,
      frenzyTimer: 0,
      spawnInterval: spawnRate,
      frameCounter: 0,
      startTime: performance.now(),
      lastWpmUpdate: 0
    };
  }, [gameMode, audio]);

  // Slice Fruit Trigger
  const triggerSlice = useCallback((fruit) => {
    const s = sim.current;
    fruit.sliced = true;
    audio.playSlice();

    // Switch 3D representation to sliced halves
    const uncut = fruit.mesh.userData.uncut;
    const halves = fruit.mesh.userData.halves;
    const halfA = fruit.mesh.userData.halfA;
    const halfB = fruit.mesh.userData.halfB;

    if (uncut) uncut.visible = false;
    if (halves) halves.visible = true;

    // Give 3D halves outward impulse & tumble momentum
    fruit.halvesVelocities = {
      a: {
        vx: fruit.vx - 0.06,
        vy: fruit.vy + 0.03,
        vz: fruit.vz + (Math.random() - 0.5) * 0.04,
        rx: (Math.random() - 0.5) * 0.08,
        ry: (Math.random() - 0.5) * 0.08,
        rz: -0.06
      },
      b: {
        vx: fruit.vx + 0.06,
        vy: fruit.vy + 0.02,
        vz: fruit.vz + (Math.random() - 0.5) * 0.04,
        rx: (Math.random() - 0.5) * 0.08,
        ry: (Math.random() - 0.5) * 0.08,
        rz: 0.06
      }
    };

    // Special items
    if (fruit.isBomb) {
      audio.playBomb();
      setScore(prev => Math.max(0, prev - 50));
      s.floatingTexts.push({
        x: fruit.mesh.position.x,
        y: fruit.mesh.position.y,
        text: '💣 BOMB! -50',
        color: '#ef4444',
        scale: 1.4,
        alpha: 1,
        vy: 0.03
      });
      endGame();
      return;
    }

    if (fruit.isFreeze) {
      audio.playFreeze();
      s.freezeTimer = 240; // 4s freeze
      s.floatingTexts.push({
        x: fruit.mesh.position.x,
        y: fruit.mesh.position.y,
        text: '❄️ FREEZE SLOW-MO!',
        color: '#38bdf8',
        scale: 1.3,
        alpha: 1,
        vy: 0.03
      });
    }

    if (fruit.isFrenzy) {
      s.frenzyTimer = 300; // 5s frenzy
      s.floatingTexts.push({
        x: fruit.mesh.position.x,
        y: fruit.mesh.position.y,
        text: '⚡ FRENZY STORM!',
        color: '#fbbf24',
        scale: 1.3,
        alpha: 1,
        vy: 0.03
      });
    }

    // Combo Tracking
    const now = performance.now();
    let comboMultiplier = 1;
    if (now - (s.lastSliceTime || 0) < 1800) {
      s.comboStreak = (s.comboStreak || 0) + 1;
      comboMultiplier = Math.min(5, 1 + Math.floor(s.comboStreak / 2));
      audio.playCombo(s.comboStreak);
    } else {
      s.comboStreak = 1;
    }
    s.lastSliceTime = now;
    setComboCount(s.comboStreak);

    const basePoints = fruit.word.length * 10;
    const earned = basePoints * comboMultiplier;
    setScore(prev => prev + earned);

    s.floatingTexts.push({
      x: fruit.mesh.position.x,
      y: fruit.mesh.position.y,
      text: comboMultiplier > 1 ? `+${earned} (${comboMultiplier}x)` : `+${earned}`,
      color: comboMultiplier > 1 ? '#fbbf24' : '#4ade80',
      scale: comboMultiplier > 1 ? 1.4 : 1.1,
      alpha: 1,
      vy: 0.03
    });

    // 3D Juice Particle Burst
    const scene = threeRef.current.scene;
    if (scene) {
      const pCount = 28;
      const juiceColor = fruit.mesh.userData.juiceColor || '#e11d48';
      const pGeo = new THREE.SphereGeometry(0.12, 8, 8);
      const pMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(juiceColor),
        roughness: 0.15,
        clearcoat: 0.8
      });

      for (let i = 0; i < pCount; i++) {
        const pMesh = new THREE.Mesh(pGeo, pMat);
        pMesh.position.copy(fruit.mesh.position);
        scene.add(pMesh);

        const angle = Math.random() * Math.PI * 2;
        const speed = 0.06 + Math.random() * 0.14;
        s.particles.push({
          mesh: pMesh,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          vz: (Math.random() - 0.5) * 0.14,
          life: 1.0,
          decay: 0.025 + Math.random() * 0.02
        });
      }

      // Organic Wet Juice Splatter onto 3D Dojo Wood Wall
      const textures = threeRef.current.textures;
      if (textures) {
        if (!textures.splatterCache) textures.splatterCache = {};
        if (!textures.splatterCache[juiceColor]) {
          textures.splatterCache[juiceColor] = createJuiceSplatterTexture(juiceColor);
        }
        const splatTex = textures.splatterCache[juiceColor];

        const splatSize = 2.4 + Math.random() * 0.8;
        const wallDecalGeo = new THREE.PlaneGeometry(splatSize, splatSize);
        const wallDecalMat = new THREE.MeshPhysicalMaterial({
          map: splatTex,
          transparent: true,
          opacity: 0.88,
          roughness: 0.1,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          depthWrite: false
        });
        const wallDecal = new THREE.Mesh(wallDecalGeo, wallDecalMat);
        wallDecal.position.set(fruit.mesh.position.x, fruit.mesh.position.y, -4.95);
        wallDecal.rotation.z = Math.random() * Math.PI * 2;
        scene.add(wallDecal);

        s.wallSplatters.push({
          mesh: wallDecal,
          alpha: 0.88
        });
      }

      // Katana Blade Slash Trail on Wall
      const camera = threeRef.current.camera;
      const hudCanvas = hudCanvasRef.current;
      if (camera && hudCanvas) {
        const pos = fruit.mesh.position.clone();
        pos.project(camera);
        const sx = ((pos.x + 1) / 2) * hudSizeRef.current.width;
        const sy = ((-pos.y + 1) / 2) * hudSizeRef.current.height;
        s.bladeTrails.push({
          x1: sx - 120,
          y1: sy - 55,
          x2: sx + 120,
          y2: sy + 55,
          alpha: 1.0,
          color: fruit.mesh.userData.juiceColor || '#38bdf8'
        });
      }
    }
  }, [audio, gameMode, endGame]);

  // Handle Keyboard Typing
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isPlaying || isGameOver) return;
      if (e.key === 'Escape') {
        endGame();
        return;
      }
      if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;

      const char = e.key.toLowerCase();
      const s = sim.current;
      s.totalTyped++;

      // If already targeting a fruit
      if (s.activeTarget && !s.activeTarget.sliced) {
        const target = s.activeTarget;
        const nextChar = target.word[target.typed.length].toLowerCase();

        if (char === nextChar) {
          s.correctTyped++;
          target.typed += e.key;
          audio.playKeyClick();

          if (target.typed.length === target.word.length) {
            triggerSlice(target);
            s.activeTarget = null;
          }
        } else {
          audio.playMiss();
          s.comboStreak = 0;
          setComboCount(0);
        }
      } else {
        // Find best fruit matching first character
        const available = s.fruits.filter(f => !f.sliced && f.typed.length === 0);
        const match = available.find(f => f.word[0].toLowerCase() === char);

        if (match) {
          s.correctTyped++;
          s.activeTarget = match;
          match.typed = e.key;
          audio.playKeyClick();

          if (match.typed.length === match.word.length) {
            triggerSlice(match);
            s.activeTarget = null;
          }
        } else {
          audio.playMiss();
          s.comboStreak = 0;
          setComboCount(0);
        }
      }

      // Live Accuracy
      if (s.totalTyped > 0) {
        setAccuracy(Math.round((s.correctTyped / s.totalTyped) * 100));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isGameOver, audio, triggerSlice, endGame]);

  // Countdown Timer for Arcade / Zen
  useEffect(() => {
    if (!isPlaying || isGameOver || gameMode === 'classic') return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying, isGameOver, gameMode, endGame]);

  // ─────────────────────────────────────────────────────────────
  //  THREE.JS SCENE SETUP & ANIMATION LOOP
  // ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const hudCanvas = hudCanvasRef.current;
    if (!container || !canvas || !hudCanvas) return;

    const width = container.clientWidth || 960;
    const height = Math.min(600, Math.round(width * 0.625));

    // Three.js Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x180d07);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 18);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);

    const hudPixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    let hudWidth = width;
    let hudHeight = height;
    const hudCtx = hudCanvas.getContext('2d');
    const resizeHud = (nextWidth, nextHeight) => {
      hudWidth = nextWidth;
      hudHeight = nextHeight;
      hudSizeRef.current = { width: nextWidth, height: nextHeight };
      hudCanvas.width = Math.round(nextWidth * hudPixelRatio);
      hudCanvas.height = Math.round(nextHeight * hudPixelRatio);
      hudCtx.setTransform(hudPixelRatio, 0, 0, hudPixelRatio, 0, 0);
    };
    resizeHud(width, height);

    // Studio Lighting for Photorealism
    const ambLight = new THREE.AmbientLight(0xffedd5, 0.9);
    scene.add(ambLight);

    const sunLight = new THREE.DirectionalLight(0xfff7ed, 2.8);
    sunLight.position.set(8, 15, 10);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xbfdbfe, 1.2);
    rimLight.position.set(-10, -5, 6);
    scene.add(rimLight);

    const bounceLight = new THREE.DirectionalLight(0x78350f, 0.5);
    bounceLight.position.set(0, -12, 3);
    scene.add(bounceLight);

    // Texture Loader for Photographic Textures
    const textureLoader = new THREE.TextureLoader();

    // Photographic Textures (1024x1024)
    const photoWatermelonSkin = textureLoader.load('/textures/watermelon_skin.jpg');
    photoWatermelonSkin.wrapS = THREE.RepeatWrapping;
    photoWatermelonSkin.wrapT = THREE.ClampToEdgeWrapping;
    photoWatermelonSkin.repeat.set(2, 1);

    const photoWatermelonInterior = textureLoader.load('/textures/watermelon_interior.jpg');
    photoWatermelonInterior.center.set(0.5, 0.5);
    photoWatermelonInterior.repeat.set(1.06, 1.06);

    const photoOrangeInterior = textureLoader.load('/textures/orange_interior.jpg');
    photoOrangeInterior.center.set(0.5, 0.5);
    photoOrangeInterior.repeat.set(1.06, 1.06);

    const photoAppleSkin = textureLoader.load('/textures/apple_skin.jpg');
    photoAppleSkin.wrapS = THREE.RepeatWrapping;
    photoAppleSkin.wrapT = THREE.ClampToEdgeWrapping;
    photoAppleSkin.repeat.set(1.5, 1);

    // High-Definition Textures Map
    const textures = {
      watermelon: {
        skinTex: photoWatermelonSkin,
        interiorTex: photoWatermelonInterior
      },
      orange: {
        skinTex: createOrangeSkinTexture(),
        interiorTex: photoOrangeInterior
      },
      apple: {
        skinTex: photoAppleSkin,
        interiorTex: createAppleInteriorTexture()
      },
      coconut: createCoconutTextures(),
      dojoWall: createDojoWallTextures()
    };

    // Warm Central Dojo Lantern Spotlight (Iconic Fruit Ninja amber center lighting)
    const lanternLight = new THREE.PointLight(0xf59e0b, 2.4, 40, 1.2);
    lanternLight.position.set(0, 1.5, 4);
    scene.add(lanternLight);

    // 3D Dojo Wood Wall Plane with Specular Clearcoat & 3D Plank Bump Mapping
    const wallGeo = new THREE.PlaneGeometry(36, 22);
    const wallMat = new THREE.MeshPhysicalMaterial({
      map: textures.dojoWall.tex,
      bumpMap: textures.dojoWall.bump,
      bumpScale: 0.08,
      roughness: 0.52,
      metalness: 0.04,
      clearcoat: 0.38,
      clearcoatRoughness: 0.2
    });
    const dojoWall = new THREE.Mesh(wallGeo, wallMat);
    dojoWall.position.set(0, 0, -5);
    scene.add(dojoWall);

    threeRef.current = { scene, camera, renderer, textures, dojoWall };

    // Resize Handler
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const nw = container.clientWidth || 960;
      const nh = Math.min(600, Math.round(nw * 0.625));
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      resizeHud(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    // Main 60 FPS Render & Simulation Loop
    const loop = () => {
      if (isPlaying && !isGameOver) {
        threeRef.current.animFrame = requestAnimationFrame(loop);
      }
      const s = sim.current;

      // Update Freeze / Frenzy Timers
      if (s.freezeTimer > 0) s.freezeTimer--;
      if (s.frenzyTimer > 0) s.frenzyTimer--;
      const timeScale = s.freezeTimer > 0 ? 0.35 : 1.0;

      // Pacing & Fruit Spawning
      if (isPlaying && !isGameOver) {
        s.frameCounter++;
        const curInterval = s.spawnInterval;
        if (s.frameCounter >= curInterval) {
          s.frameCounter = 0;
          spawnFruit();
          // Launch 1 or 2 at a time (occasional 20% chance of a staggered 2nd fruit)
          if (Math.random() < 0.20) {
            setTimeout(() => {
              if (isPlaying && !isGameOver) spawnFruit();
            }, 350);
          }
        }

        // Live WPM calculation
        const now = performance.now();
        if (now - s.lastWpmUpdate >= 1000) {
          s.lastWpmUpdate = now;
          const elapsedMins = (now - s.startTime) / 60000;
          if (elapsedMins > 0.05) {
            const words = s.correctTyped / 5;
            setWpm(Math.round(words / elapsedMins));
          }
        }
      }

      // Update Active Fruits
      for (let i = s.fruits.length - 1; i >= 0; i--) {
        const f = s.fruits[i];

        if (!f.sliced) {
          // Normal Flying 3D Fruit
          f.mesh.position.x += f.vx * timeScale;
          f.mesh.position.y += f.vy * timeScale;
          f.mesh.position.z += f.vz * timeScale;
          f.vy -= f.gravity * timeScale;

          // Smooth 3D Tumble
          f.mesh.rotation.x += f.rotSpeed.x * timeScale;
          f.mesh.rotation.y += f.rotSpeed.y * timeScale;
          f.mesh.rotation.z += f.rotSpeed.z * timeScale;

          // Check if fruit fell off bottom
          if (f.mesh.position.y < -9.5 && !f.missed) {
            f.missed = true;
            // Record the missed word for the practice arena (non-bomb, non-special fruits)
            if (!f.isBomb && !f.isFreeze && !f.isFrenzy && f.word && f.word !== 'BOMB') {
              roundMissedRef.current.push(f.word);
            }
            if (!f.isBomb && isPlaying && gameMode !== 'practice') {
              // In practice mode: no lives penalty, just re-queue the word
              audio.playMiss();
              setStrikes(prev => {
                const next = prev + 1;
                if (next >= 3) endGame();
                return next;
              });
            }
            if (s.activeTarget === f) s.activeTarget = null;
            scene.remove(f.mesh);
            s.fruits.splice(i, 1);
            continue;
          }
        } else {
          // Sliced Fruit Halves Flying Apart in 3D
          const halves = f.halvesVelocities;
          const halfA = f.mesh.userData.halfA;
          const halfB = f.mesh.userData.halfB;

          if (halves && halfA && halfB) {
            halfA.position.x += halves.a.vx * timeScale;
            halfA.position.y += halves.a.vy * timeScale;
            halfA.position.z += halves.a.vz * timeScale;
            halves.a.vy -= 0.0035 * timeScale;
            halfA.rotation.x += halves.a.rx * timeScale;
            halfA.rotation.y += halves.a.ry * timeScale;
            halfA.rotation.z += halves.a.rz * timeScale;

            halfB.position.x += halves.b.vx * timeScale;
            halfB.position.y += halves.b.vy * timeScale;
            halfB.position.z += halves.b.vz * timeScale;
            halves.b.vy -= 0.0035 * timeScale;
            halfB.rotation.x += halves.b.rx * timeScale;
            halfB.rotation.y += halves.b.ry * timeScale;
            halfB.rotation.z += halves.b.rz * timeScale;
          }

          f.mesh.position.y -= 0.002 * timeScale;

          // Remove halves when off screen
          if (f.mesh.position.y < -12) {
            scene.remove(f.mesh);
            s.fruits.splice(i, 1);
            continue;
          }
        }
      }

      // Update 3D Juice Particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.mesh.position.x += p.vx * timeScale;
        p.mesh.position.y += p.vy * timeScale;
        p.mesh.position.z += p.vz * timeScale;
        p.vy -= 0.0035 * timeScale;
        p.life -= p.decay * timeScale;

        const sc = Math.max(0.01, p.life);
        p.mesh.scale.set(sc, sc, sc);

        if (p.life <= 0) {
          scene.remove(p.mesh);
          s.particles.splice(i, 1);
        }
      }

      // Update Wall Splatters (accumulate & slowly dry on the wood planks)
      for (let i = s.wallSplatters.length - 1; i >= 0; i--) {
        const splat = s.wallSplatters[i];
        splat.alpha -= 0.0003;
        if (splat.mesh.material) {
          splat.mesh.material.opacity = splat.alpha;
        }
        if (splat.alpha <= 0) {
          scene.remove(splat.mesh);
          s.wallSplatters.splice(i, 1);
        }
      }

      // Render 3D Scene
      renderer.render(scene, camera);

      // ─────────────────────────────────────────────────────────
      //  2D HUD OVERLAY (Pixel-Perfect High-Contrast Typography & Katana Slashes)
      // ─────────────────────────────────────────────────────────
      hudCtx.clearRect(0, 0, hudWidth, hudHeight);

      // Freeze / Frenzy Screen Tint
      if (s.freezeTimer > 0) {
        hudCtx.fillStyle = 'rgba(56, 189, 248, 0.08)';
        hudCtx.fillRect(0, 0, hudWidth, hudHeight);
      } else if (s.frenzyTimer > 0) {
        hudCtx.fillStyle = 'rgba(251, 191, 36, 0.06)';
        hudCtx.fillRect(0, 0, hudWidth, hudHeight);
      }

      // Render Katana Blade Slash Trails
      for (let i = s.bladeTrails.length - 1; i >= 0; i--) {
        const bt = s.bladeTrails[i];
        bt.alpha -= 0.055;

        hudCtx.save();
        hudCtx.globalAlpha = Math.max(0, bt.alpha);

        // Blade outer colored bloom
        hudCtx.strokeStyle = bt.color;
        hudCtx.lineWidth = 10;
        hudCtx.shadowColor = bt.color;
        hudCtx.shadowBlur = 10;
        hudCtx.beginPath();
        hudCtx.moveTo(bt.x1, bt.y1);
        hudCtx.lineTo(bt.x2, bt.y2);
        hudCtx.stroke();

        // Gleaming white-hot blade core
        hudCtx.strokeStyle = '#ffffff';
        hudCtx.lineWidth = 3.5;
        hudCtx.shadowColor = '#ffffff';
        hudCtx.shadowBlur = 5;
        hudCtx.beginPath();
        hudCtx.moveTo(bt.x1, bt.y1);
        hudCtx.lineTo(bt.x2, bt.y2);
        hudCtx.stroke();

        hudCtx.restore();

        if (bt.alpha <= 0) s.bladeTrails.splice(i, 1);
      }

      // Render Floating Word Badges Projected from 3D Position
      for (let i = 0; i < s.fruits.length; i++) {
        const f = s.fruits[i];
        if (f.sliced) continue;

        // Project 3D position above fruit to 2D screen coordinates
        const pos = f.mesh.position.clone();
        pos.y += 1.6;
        pos.project(camera);

        const screenX = ((pos.x + 1) / 2) * hudWidth;
        const screenY = ((-pos.y + 1) / 2) * hudHeight;

        const isTargeted = s.activeTarget === f;

        hudCtx.save();
        hudCtx.font = 'bold 15px "JetBrains Mono", Menlo, Consolas, monospace';
        const textWidth = hudCtx.measureText(f.word).width;
        const padX = 12;
        const padY = 7;
        const boxW = textWidth + padX * 2;
        const boxH = 28;
        const boxX = screenX - boxW / 2;
        const boxY = screenY - boxH / 2;

        // Glassmorphic background pill
        hudCtx.fillStyle = isTargeted ? 'rgba(15, 23, 42, 0.94)' : 'rgba(15, 23, 42, 0.78)';
        hudCtx.strokeStyle = isTargeted ? '#38bdf8' : (f.isBomb ? '#ef4444' : 'rgba(255, 255, 255, 0.22)');
        hudCtx.lineWidth = isTargeted ? 2.5 : 1;

        hudCtx.beginPath();
        if (hudCtx.roundRect) {
          hudCtx.roundRect(boxX, boxY, boxW, boxH, 8);
        } else {
          hudCtx.rect(boxX, boxY, boxW, boxH);
        }
        hudCtx.fill();
        hudCtx.stroke();

        // Render Letters with Color Feedback
        let curX = boxX + padX;
        hudCtx.textBaseline = 'middle';
        const textMidY = screenY;

        for (let chIdx = 0; chIdx < f.word.length; chIdx++) {
          const char = f.word[chIdx];
          const isTyped = chIdx < f.typed.length;
          const isNext = chIdx === f.typed.length && isTargeted;

          hudCtx.fillStyle = isTyped 
            ? '#4ade80' 
            : (isNext ? '#38bdf8' : (f.isBomb ? '#fca5a5' : '#f8fafc'));

          if (isNext) {
            // Pulse underline cursor
            hudCtx.fillRect(curX, textMidY + 9, hudCtx.measureText(char).width, 2.5);
          }

          hudCtx.fillText(char, curX, textMidY);
          curX += hudCtx.measureText(char).width;
        }

        // Active Target Reticle indicator
        if (isTargeted) {
          hudCtx.strokeStyle = '#38bdf8';
          hudCtx.lineWidth = 1.5;
          hudCtx.beginPath();
          hudCtx.arc(screenX, screenY - 22, 5, 0, Math.PI * 2);
          hudCtx.stroke();
        }

        hudCtx.restore();
      }

      // Render Floating Score / Combo Texts
      for (let i = s.floatingTexts.length - 1; i >= 0; i--) {
        const ft = s.floatingTexts[i];
        ft.y += ft.vy;
        ft.alpha -= 0.016;

        const pos = new THREE.Vector3(ft.x, ft.y, 0);
        pos.project(camera);
        const sx = ((pos.x + 1) / 2) * hudWidth;
        const sy = ((-pos.y + 1) / 2) * hudHeight;

        hudCtx.save();
        hudCtx.globalAlpha = Math.max(0, ft.alpha);
        hudCtx.font = `black ${Math.round(18 * ft.scale)}px sans-serif`;
        hudCtx.fillStyle = ft.color;
        hudCtx.textAlign = 'center';
        hudCtx.shadowColor = ft.color;
        hudCtx.shadowBlur = 6;
        hudCtx.fillText(ft.text, sx, sy);
        hudCtx.restore();

        if (ft.alpha <= 0) s.floatingTexts.splice(i, 1);
      }
    };

    loop();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (threeRef.current.animFrame) {
        cancelAnimationFrame(threeRef.current.animFrame);
      }
      renderer.dispose();
      if (audio.ctx && audio.ctx.state !== 'closed') {
        try {
          audio.ctx.suspend().catch(() => {});
        } catch {}
      }
    };
  }, [isPlaying, isGameOver, gameMode, spawnFruit, audio, endGame]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-rose-500 selection:text-white">
      {/* HEADER NAV */}
      <header className="border-b border-white/10 bg-slate-900/60 backdrop-blur-sm px-6 py-4 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 text-white shadow-lg shadow-rose-500/20">
                <Swords className="w-5 h-5" />
              </span>
              <div>
                <h1 className="text-lg font-black tracking-wide bg-gradient-to-r from-white via-slate-200 to-rose-300 bg-clip-text text-transparent">
                  Fruit Ninja 3D
                </h1>
                <p className="text-xs text-slate-400">High-Precision JavaScript Typer</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                audio.muted = !audio.muted;
                setIsMuted(audio.muted);
              }}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm font-bold">
              <Trophy className="w-4 h-4" />
              <span>Best: {highScore}</span>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN GAME CONTAINER */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 flex flex-col items-center justify-center">
        {/* STATS BAR */}
        <div className="w-full max-w-[960px] grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
          <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-3 flex items-center gap-3">
            <Award className="w-5 h-5 text-amber-400" />
            <div>
              <p className="text-[11px] text-slate-400 uppercase font-semibold">Score</p>
              <p className="text-xl font-black text-white">{score}</p>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-3 flex items-center gap-3">
            <Flame className="w-5 h-5 text-rose-400" />
            <div>
              <p className="text-[11px] text-slate-400 uppercase font-semibold">Combo</p>
              <p className="text-xl font-black text-rose-400">{comboCount}x</p>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-3 flex items-center gap-3">
            <>
              <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
              <div>
                <p className="text-[11px] text-slate-400 uppercase font-semibold">Lives</p>
                <div className="flex gap-1.5 text-lg items-center h-6 min-w-[72px]">
                  {[1, 2, 3].map(st => {
                    const isAlive = st > strikes;
                    return (
                      <span
                        key={st}
                        className={`transition-all duration-300 inline-block transform ${
                          isAlive ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
                        }`}
                        style={{
                          filter: 'drop-shadow(0 0 6px rgba(244, 63, 94, 0.75))'
                        }}
                      >
                        ❤️
                      </span>
                    );
                  })}
                </div>
              </div>
            </>
          </div>

          <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-3 flex items-center gap-3">
            <Zap className="w-5 h-5 text-emerald-400" />
            <div>
              <p className="text-[11px] text-slate-400 uppercase font-semibold">Speed</p>
              <p className="text-xl font-black text-emerald-400">{wpm} WPM</p>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-3 flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <div>
              <p className="text-[11px] text-slate-400 uppercase font-semibold">Accuracy</p>
              <p className="text-xl font-black text-purple-400">{accuracy}%</p>
            </div>
          </div>
        </div>

        {/* 3D WEBGL DOJO CANVAS + 2D OVERLAY */}
        <div 
          ref={containerRef}
          className="relative w-full max-w-[960px] aspect-[16/10] rounded-3xl overflow-hidden border-2 border-white/10 shadow-2xl shadow-rose-950/20 bg-black"
        >
          {/* WebGL 3D Canvas */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full block cursor-crosshair"
          />

          {/* 2D HUD Typography & Particle Overlay */}
          <canvas
            ref={hudCanvasRef}
            className="absolute inset-0 w-full h-full block pointer-events-none"
          />

          {/* START / MODE SELECT OVERLAY */}
          {!isPlaying && !isGameOver && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 z-20">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="max-w-md w-full bg-slate-900/90 border border-white/10 rounded-3xl p-6 text-center space-y-6 shadow-2xl"
              >
                <div className="inline-flex p-4 rounded-3xl bg-gradient-to-br from-rose-500 to-amber-500 text-white shadow-xl shadow-rose-500/30">
                  <Swords className="w-10 h-10" />
                </div>

                <div>
                  <h2 className="text-2xl font-black text-white">Select Dojo Mode</h2>
                  <p className="text-xs text-slate-400 mt-1">Type words on flying 3D fruits to slice them with your katana!</p>
                </div>

                {/* MODE SELECTION */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'arcade', label: 'Arcade', icon: Clock, desc: '60s Frenzy' },
                    { id: 'classic', label: 'Classic', icon: ShieldAlert, desc: '3 Strikes' },
                    { id: 'zen', label: 'Zen', icon: Heart, desc: '90s Flow' }
                  ].map(m => (
                    <button
                      key={m.id}
                      onClick={() => setGameMode(m.id)}
                      className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                        gameMode === m.id
                          ? 'bg-rose-500/20 border-rose-500 text-white shadow-lg shadow-rose-500/10'
                          : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <m.icon className={`w-4 h-4 mb-1.5 ${gameMode === m.id ? 'text-rose-400' : 'text-slate-500'}`} />
                      <div className="font-bold text-xs">{m.label}</div>
                      <div className="text-[10px] text-slate-500">{m.desc}</div>
                    </button>
                  ))}
                </div>

                {/* CATEGORY SELECTION */}
                <div className="space-y-1.5 text-left">
                  <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Word Bank</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'javascript', label: 'JavaScript' },
                      { id: 'webdev', label: 'Web / React' },
                      { id: 'fruits', label: 'Fruits' }
                    ].map(cat => (
                      <button
                        key={cat.id}
                        onClick={() => setCategory(cat.id)}
                        className={`py-2 px-3 rounded-xl border text-center text-xs font-bold transition cursor-pointer ${
                          category === cat.id
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                            : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => startGame()}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-black tracking-wider text-sm shadow-xl shadow-rose-500/30 transition transform hover:scale-[1.02] cursor-pointer flex items-center justify-center gap-2"
                >
                  <Play className="w-5 h-5 fill-current" />
                  ENTER 3D DOJO
                </button>
              </motion.div>
            </div>
          )}

          {/* GAME OVER MODAL */}
          {isGameOver && (
            <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 z-20">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="max-w-md w-full bg-slate-900 border border-white/10 rounded-3xl p-6 text-center space-y-6 shadow-2xl"
              >
                <div className="inline-flex p-4 rounded-3xl bg-rose-500/20 border border-rose-500/30 text-rose-400 shadow-xl">
                  <Swords className="w-10 h-10" />
                </div>

                <div>
                  <h2 className="text-2xl font-black text-white">
                    {gameMode === 'practice' ? '🎯 Practice Complete!' : 'Dojo Session Complete!'}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    {gameMode === 'practice'
                      ? `You drilled ${practiceWords.length} tricky word${practiceWords.length !== 1 ? 's' : ''}!`
                      : 'Excellent katana precision!'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                    <p className="text-[10px] text-slate-400 uppercase">Final Score</p>
                    <p className="text-2xl font-black text-white">{score}</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                    <p className="text-[10px] text-slate-400 uppercase">Typing Speed</p>
                    <p className="text-2xl font-black text-emerald-400">{wpm} WPM</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                    <p className="text-[10px] text-slate-400 uppercase">Accuracy</p>
                    <p className="text-2xl font-black text-purple-400">{accuracy}%</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                    <p className="text-[10px] text-slate-400 uppercase">Max Combo</p>
                    <p className="text-2xl font-black text-rose-400">{comboCount}x</p>
                  </div>
                </div>

                {score >= highScore && score > 0 && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold flex items-center justify-center gap-2">
                    <Trophy className="w-4 h-4" />
                    <span>NEW PERSONAL BEST RECORD!</span>
                  </div>
                )}

                {/* Practice Arena unlock — shown after 3+ rounds with missed words */}
                {gameMode !== 'practice' && roundCount >= 2 && practiceWords.length >= 3 && (
                  <div className="rounded-2xl bg-indigo-500/10 border border-indigo-400/30 p-4 space-y-3">
                    <div className="flex items-center justify-center gap-2 text-indigo-300 font-bold text-sm">
                      <span>🎯</span>
                      <span>Practice Arena Unlocked!</span>
                    </div>
                    <p className="text-xs text-slate-400">
                      You struggled with <span className="text-indigo-300 font-bold">{practiceWords.length} words</span> across your last {roundCount} rounds.
                      Drill them here — no bombs, no lives penalty, one fruit at a time.
                    </p>
                    <div className="flex flex-wrap gap-1 justify-center">
                      {practiceWords.slice(0, 8).map(w => (
                        <span key={w} className="px-2 py-0.5 rounded-lg bg-indigo-500/20 border border-indigo-400/20 text-indigo-300 font-mono text-[11px]">{w}</span>
                      ))}
                      {practiceWords.length > 8 && (
                        <span className="px-2 py-0.5 rounded-lg bg-white/5 text-slate-400 font-mono text-[11px]">+{practiceWords.length - 8} more</span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setGameMode('practice');
                          startGame('practice');
                        }}
                        className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs shadow-lg shadow-indigo-500/30 transition transform hover:scale-[1.02] cursor-pointer flex items-center justify-center gap-2"
                      >
                        <Sparkles className="w-4 h-4" />
                        Enter Practice Arena
                      </button>
                      <button
                        onClick={() => {
                          setPracticeWords([]);
                          setRoundCount(0);
                          try {
                            localStorage.removeItem('ninja_practice_words');
                            localStorage.removeItem('ninja_round_count');
                          } catch {}
                        }}
                        className="px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-xs transition cursor-pointer"
                        title="Clear practice words"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                )}

                {/* After practice, let them clear the list */}
                {gameMode === 'practice' && (
                  <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/30 p-3 text-xs text-emerald-300 flex items-center gap-2">
                    <span>✅</span>
                    <span>Keep practicing until these words feel automatic!</span>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setIsGameOver(false);
                      setIsPlaying(false);
                    }}
                    className="flex-1 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white font-bold text-xs transition cursor-pointer"
                  >
                    Change Mode
                  </button>
                  <button
                    onClick={() => startGame()}
                    className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-bold text-xs shadow-lg shadow-rose-500/30 transition transform hover:scale-[1.02] cursor-pointer flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Play Again
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </div>

        {/* INSTRUCTIONS & TIPS */}
        <div className="w-full max-w-[960px] mt-4 flex flex-wrap items-center justify-between text-xs text-slate-400 px-2 gap-2">
          <div className="flex items-center gap-4">
            <span>💡 <strong>Tip:</strong> Fruits fall slowly — keep eyes on the floating word banner.</span>
            <span>⚡ Type the highlighted cyan letter to slash!</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-[10px]">Esc</span>
            <span>to end game</span>
          </div>
        </div>
      </main>
    </div>
  );
}
