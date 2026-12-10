import * as THREE from 'three';

// ═══════════════════════════════════════════════════════════
//  PROCEDURAL PBR TEXTURES & ENVIRONMENT REFLECTION MAP
// ═══════════════════════════════════════════════════════════

export function createRacingTextures(renderer) {
  const disposable = [];

  // 1. Fine-grain asphalt road texture + bump map
  const roadC = document.createElement('canvas');
  roadC.width = 512;
  roadC.height = 512;
  const rCtx = roadC.getContext('2d');

  const roadBmpC = document.createElement('canvas');
  roadBmpC.width = 512;
  roadBmpC.height = 512;
  const bCtx = roadBmpC.getContext('2d');

  // Asphalt base
  rCtx.fillStyle = '#303234';
  rCtx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);

  // Darker tire-wear tracks in each of the 4 lanes
  const laneCenters = [104, 204, 308, 408];
  for (const lx of laneCenters) {
    const g = rCtx.createLinearGradient(lx - 26, 0, lx + 26, 0);
    g.addColorStop(0, 'rgba(10, 12, 18, 0)');
    g.addColorStop(0.25, 'rgba(10, 12, 18, 0.2)');
    g.addColorStop(0.5, 'rgba(15, 18, 26, 0.1)');
    g.addColorStop(0.75, 'rgba(10, 12, 18, 0.2)');
    g.addColorStop(1, 'rgba(10, 12, 18, 0)');
    rCtx.fillStyle = g;
    rCtx.fillRect(lx - 26, 0, 52, 512);
  }

  // Asphalt mineral speckle
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 38 + Math.floor(Math.random() * 28);
    rCtx.fillStyle = `rgb(${v},${v + 1},${v + 2})`;
    rCtx.fillRect(x, y, 1, 1);

    const bv = 116 + Math.floor(Math.random() * 26);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 1, 1);
  }

  // Textured paved shoulders, subtle rumble strips, and solid edge lines
  rCtx.fillStyle = '#292c2e';
  rCtx.fillRect(0, 0, 40, 512);
  rCtx.fillRect(472, 0, 40, 512);
  rCtx.fillStyle = '#46494a';
  for (let y = 0; y < 512; y += 16) {
    rCtx.fillRect(10, y, 3, 8);
    rCtx.fillRect(499, y, 3, 8);
  }
  rCtx.fillStyle = '#d1d0c8';
  rCtx.fillRect(42, 0, 3, 512);
  rCtx.fillRect(467, 0, 3, 512);

  // Worn double-yellow center line and broken white lane markings
  rCtx.fillStyle = '#d2b96e';
  rCtx.fillRect(250, 0, 4, 512);
  rCtx.fillRect(258, 0, 4, 512);

  // Dashed lane lines separating lanes 1|2 and 3|4
  rCtx.fillStyle = '#d8d8d3';
  for (let y = 16; y < 512; y += 128) {
    rCtx.fillRect(150, y, 6, 72);
    rCtx.fillRect(356, y, 6, 72);
  }

  const roadTex = new THREE.CanvasTexture(roadC);
  roadTex.wrapS = THREE.ClampToEdgeWrapping;
  roadTex.wrapT = THREE.RepeatWrapping;
  roadTex.colorSpace = THREE.SRGBColorSpace;
  disposable.push(roadTex);

  const roadBump = new THREE.CanvasTexture(roadBmpC);
  roadBump.wrapS = THREE.ClampToEdgeWrapping;
  roadBump.wrapT = THREE.RepeatWrapping;
  disposable.push(roadBump);

  // 2. Concrete high-rise facade with framed, selectively lit windows
  const bldC = document.createElement('canvas');
  bldC.width = 512;
  bldC.height = 512;
  const bldCtx = bldC.getContext('2d');

  bldCtx.fillStyle = '#252b30';
  bldCtx.fillRect(0, 0, 256, 512);
  bldCtx.fillRect(256, 0, 256, 512);

  const winPalette = ['#d6bb8a', '#b9c5cc', '#c4b38e', '#d2d2c8'];
  for (let row = 12; row < 500; row += 48) {
    bldCtx.fillStyle = '#343a3e';
    bldCtx.fillRect(0, row, 512, 3);
    for (let col = 12; col < 500; col += 52) {
      bldCtx.fillStyle = '#3a4043';
      bldCtx.fillRect(col - 4, row - 4, 39, 38);
      bldCtx.fillStyle = '#141a1e';
      bldCtx.fillRect(col, row, 31, 30);
      bldCtx.fillStyle = Math.random() < 0.38
        ? winPalette[Math.floor(Math.random() * winPalette.length)]
        : '#202a30';
      bldCtx.fillRect(col + 3, row + 3, 25, 24);
      bldCtx.fillStyle = '#11171b';
      bldCtx.fillRect(col + 14, row + 3, 2, 24);
      bldCtx.fillRect(col + 3, row + 14, 25, 2);
    }
  }
  const buildingTex = new THREE.CanvasTexture(bldC);
  buildingTex.wrapS = THREE.RepeatWrapping;
  buildingTex.wrapT = THREE.RepeatWrapping;
  buildingTex.colorSpace = THREE.SRGBColorSpace;
  disposable.push(buildingTex);

  // 3. Tunnel Concrete + Glowing Overhead Neon Strips Texture
  const tunC = document.createElement('canvas');
  tunC.width = 512;
  tunC.height = 512;
  const tCtx = tunC.getContext('2d');
  tCtx.fillStyle = '#1b202b';
  tCtx.fillRect(0, 0, 512, 512);

  // Concrete ribbed arch panels
  for (let y = 0; y < 512; y += 64) {
    tCtx.fillStyle = '#242b38';
    tCtx.fillRect(0, y, 512, 4);
  }
  // Warning yellow/orange lower tunnel stripes on edges
  tCtx.fillStyle = '#f59e0b';
  tCtx.fillRect(14, 0, 12, 512);
  tCtx.fillRect(486, 0, 12, 512);

  // Bright cyan-white ceiling light strips along the top center arch
  tCtx.fillStyle = '#e0f2fe';
  for (let y = 20; y < 512; y += 128) {
    tCtx.fillRect(236, y, 40, 74);
  }

  const tunnelTex = new THREE.CanvasTexture(tunC);
  tunnelTex.wrapS = THREE.RepeatWrapping;
  tunnelTex.wrapT = THREE.RepeatWrapping;
  tunnelTex.colorSpace = THREE.SRGBColorSpace;
  disposable.push(tunnelTex);

  // 4. Ramp Boost Chevron Texture
  const rmpC = document.createElement('canvas');
  rmpC.width = 256;
  rmpC.height = 256;
  const rmCtx = rmpC.getContext('2d');
  rmCtx.fillStyle = '#0f172a';
  rmCtx.fillRect(0, 0, 256, 256);

  rmCtx.strokeStyle = '#22d3ee';
  rmCtx.lineWidth = 18;
  rmCtx.lineCap = 'round';
  rmCtx.lineJoin = 'round';
  for (let y = 40; y <= 230; y += 70) {
    rmCtx.beginPath();
    rmCtx.moveTo(40, y + 36);
    rmCtx.lineTo(128, y);
    rmCtx.lineTo(216, y + 36);
    rmCtx.stroke();
  }
  rmCtx.fillStyle = '#fbbf24';
  rmCtx.fillRect(0, 0, 16, 256);
  rmCtx.fillRect(240, 0, 16, 256);

  const rampTex = new THREE.CanvasTexture(rmpC);
  rampTex.colorSpace = THREE.SRGBColorSpace;
  disposable.push(rampTex);

  // 5. Hazard Barrier Stripes Texture
  const barC = document.createElement('canvas');
  barC.width = 256;
  barC.height = 128;
  const brCtx = barC.getContext('2d');
  brCtx.fillStyle = '#f8fafc';
  brCtx.fillRect(0, 0, 256, 128);
  brCtx.fillStyle = '#ef4444';
  for (let x = -128; x < 384; x += 64) {
    brCtx.beginPath();
    brCtx.moveTo(x, 0);
    brCtx.lineTo(x + 32, 0);
    brCtx.lineTo(x + 96, 128);
    brCtx.lineTo(x + 64, 128);
    brCtx.closePath();
    brCtx.fill();
  }
  const barrierTex = new THREE.CanvasTexture(barC);
  barrierTex.colorSpace = THREE.SRGBColorSpace;
  disposable.push(barrierTex);

  // 6. Soft Radial Glow Texture for Tire Smoke & Headlight Bloom
  const glowC = document.createElement('canvas');
  glowC.width = 128;
  glowC.height = 128;
  const gCtx = glowC.getContext('2d');
  const rad = gCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
  rad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  rad.addColorStop(0.35, 'rgba(255, 255, 255, 0.55)');
  rad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  gCtx.fillStyle = rad;
  gCtx.fillRect(0, 0, 128, 128);
  const glowTex = new THREE.CanvasTexture(glowC);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  disposable.push(glowTex);

  // 6b. Pit Stop Overhead Checkered Banner Texture
  const pitBanC = document.createElement('canvas');
  pitBanC.width = 512;
  pitBanC.height = 128;
  const pbCtx = pitBanC.getContext('2d');
  pbCtx.fillStyle = '#06131f';
  pbCtx.fillRect(0, 0, 512, 128);

  // Checkered border bars on left & right
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      pbCtx.fillStyle = (row + col) % 2 === 0 ? '#f8fafc' : '#0f172a';
      pbCtx.fillRect(col * 18, row * 32, 18, 32);
      pbCtx.fillRect(512 - 72 + col * 18, row * 32, 18, 32);
    }
  }
  // Neon trim top & bottom
  pbCtx.fillStyle = '#10b981';
  pbCtx.fillRect(72, 0, 368, 10);
  pbCtx.fillStyle = '#22d3ee';
  pbCtx.fillRect(72, 118, 368, 10);
  // Crisp signage
  pbCtx.fillStyle = '#34d399';
  pbCtx.font = '900 44px system-ui, sans-serif';
  pbCtx.textAlign = 'center';
  pbCtx.textBaseline = 'middle';
  pbCtx.fillText('PIT STOP', 256, 54);
  pbCtx.fillStyle = '#e0f2fe';
  pbCtx.font = '700 18px system-ui, sans-serif';
  pbCtx.fillText('REPAIR • TUNE • LAUNCH CHALLENGE', 256, 94);

  const pitBannerTex = new THREE.CanvasTexture(pitBanC);
  pitBannerTex.colorSpace = THREE.SRGBColorSpace;
  disposable.push(pitBannerTex);

  // 6c. Pit Service Bay Floor Pad Texture
  const pitPadC = document.createElement('canvas');
  pitPadC.width = 256;
  pitPadC.height = 512;
  const ppCtx = pitPadC.getContext('2d');
  ppCtx.fillStyle = '#0a1622';
  ppCtx.fillRect(0, 0, 256, 512);
  ppCtx.strokeStyle = '#10b981';
  ppCtx.lineWidth = 10;
  ppCtx.strokeRect(8, 8, 240, 496);
  // Glowing Pit chevrons pointing into bay (-Z = top)
  ppCtx.strokeStyle = '#22d3ee';
  ppCtx.lineWidth = 14;
  ppCtx.lineCap = 'round';
  ppCtx.lineJoin = 'round';
  for (let y = 110; y <= 430; y += 110) {
    ppCtx.beginPath();
    ppCtx.moveTo(52, y + 36);
    ppCtx.lineTo(128, y - 10);
    ppCtx.lineTo(204, y + 36);
    ppCtx.stroke();
  }
  ppCtx.fillStyle = '#facc15';
  ppCtx.fillRect(24, 34, 208, 18);

  const pitPadTex = new THREE.CanvasTexture(pitPadC);
  pitPadTex.colorSpace = THREE.SRGBColorSpace;
  disposable.push(pitPadTex);

  // 7. Procedural PMREM Sunset / Neon Environment Reflection Map for Realistic Car Paint Clearcoat!
  const envC = document.createElement('canvas');
  envC.width = 512;
  envC.height = 256;
  const eCtx = envC.getContext('2d');
  const skyGrad = eCtx.createLinearGradient(0, 0, 0, 256);
  skyGrad.addColorStop(0.0, '#17202c');
  skyGrad.addColorStop(0.28, '#465566');
  skyGrad.addColorStop(0.46, '#e8a77c');
  skyGrad.addColorStop(0.51, '#f1c99d');
  skyGrad.addColorStop(0.56, '#51575a');
  skyGrad.addColorStop(0.72, '#20272d');
  skyGrad.addColorStop(1.0, '#101418');
  eCtx.fillStyle = skyGrad;
  eCtx.fillRect(0, 0, 512, 256);

  const sunGlow = eCtx.createRadialGradient(256, 124, 3, 256, 124, 76);
  sunGlow.addColorStop(0, 'rgba(255, 221, 175, 0.8)');
  sunGlow.addColorStop(1, 'rgba(238, 151, 105, 0)');
  eCtx.fillStyle = sunGlow;
  eCtx.fillRect(176, 44, 160, 160);

  // Distant city silhouette and sparse warm windows for believable paint reflections.
  let skylineX = 0;
  while (skylineX < 512) {
    const width = 14 + Math.random() * 32;
    const height = 14 + Math.random() * 40;
    const top = 143 - height;
    eCtx.fillStyle = `rgba(${24 + Math.floor(Math.random() * 12)}, ${31 + Math.floor(Math.random() * 12)}, 40, 0.86)`;
    eCtx.fillRect(skylineX, top, width, height + 24);
    for (let wy = top + 5; wy < 143; wy += 8) {
      for (let wx = skylineX + 4; wx < skylineX + width - 3; wx += 7) {
        if (Math.random() < 0.24) {
          eCtx.fillStyle = 'rgba(244, 196, 137, 0.42)';
          eCtx.fillRect(wx, wy, 2, 3);
        }
      }
    }
    skylineX += width + 2;
  }

  const rawEnvTex = new THREE.CanvasTexture(envC);
  rawEnvTex.mapping = THREE.EquirectangularReflectionMapping;
  rawEnvTex.colorSpace = THREE.SRGBColorSpace;

  let envMap = rawEnvTex;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const pmremTarget = pmrem.fromEquirectangular(rawEnvTex);
    envMap = pmremTarget.texture;
    disposable.push(pmremTarget);
    pmrem.dispose();
    rawEnvTex.dispose();
  } catch {
    disposable.push(rawEnvTex);
  }

  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  for (const texture of [roadTex, roadBump, buildingTex, tunnelTex, rampTex, barrierTex, pitBannerTex, pitPadTex]) {
    texture.anisotropy = maxAnisotropy;
  }

  return {
    roadTex,
    roadBump,
    buildingTex,
    tunnelTex,
    rampTex,
    barrierTex,
    glowTex,
    pitBannerTex,
    pitPadTex,
    envMap,
    dispose: () => {
      disposable.forEach((d) => d?.dispose?.());
    },
  };
}
