import * as THREE from 'three';

// ═══════════════════════════════════════════════════════════
//  HIGHWAY SPLINE, ELEVATION, BIOMES & PROCEDURAL CHUNKS
//  Forward direction is -Z
// ═══════════════════════════════════════════════════════════
export const ROAD_WIDTH = 17.6; // 4 wide highway lanes (-6.2, -2.1, +2.1, +6.2)
export const ROAD_HALF = ROAD_WIDTH / 2;
export const LANE_CENTERS = [-6.1, -2.05, 2.05, 6.1];
export const CHUNK_LEN = 26;

export const TRACK_PRESETS = [
  { id: 'sunset', name: 'Sunset Coastway', description: 'A rolling coastal highway with broad, beginner-friendly bends.', price: 0, curveScale: 1, curveFrequency: 1, elevationScale: 1, biomes: ['sunset_city', 'tunnel', 'mountain_pass', 'neon_metropolis'], sky: [0x0b1026, 0x5b21b6, 0xf97316], ground: 0x101726, accent: 0xfde68a },
  { id: 'alpine', name: 'Alpine Switchbacks', description: 'Tight mountain turns, steep climbs, and cold high-altitude scenery.', price: 10000, curveScale: 1.65, curveFrequency: 1.2, elevationScale: 1.8, biomes: ['mountain_pass', 'mountain_pass', 'tunnel', 'mountain_pass'], sky: [0x082f49, 0x0369a1, 0xbae6fd], ground: 0x172b32, accent: 0x7dd3fc },
  { id: 'neon', name: 'Neon Skyline', description: 'Fast city curves under a bright, electric night sky.', price: 15000, curveScale: 1.1, curveFrequency: 1.15, elevationScale: 0.6, biomes: ['neon_metropolis', 'tunnel', 'neon_metropolis', 'neon_metropolis'], sky: [0x09090b, 0x581c87, 0x22d3ee], ground: 0x111126, accent: 0x22d3ee },
  { id: 'canyon', name: 'Redrock Canyon', description: 'Sweeping desert turns with dramatic elevation changes.', price: 22000, curveScale: 1.35, curveFrequency: 0.82, elevationScale: 1.7, biomes: ['mountain_pass', 'sunset_city', 'mountain_pass', 'sunset_city'], sky: [0x431407, 0xc2410c, 0xfbbf24], ground: 0x3b241b, accent: 0xfb923c },
  { id: 'coastal', name: 'Pacific Cliffs', description: 'A scenic cliffside route with long, flowing corners.', price: 30000, curveScale: 1.25, curveFrequency: 0.72, elevationScale: 1.1, biomes: ['sunset_city', 'sunset_city', 'tunnel', 'sunset_city'], sky: [0x082f49, 0x0e7490, 0x67e8f9], ground: 0x12313a, accent: 0x67e8f9 },
  { id: 'forest', name: 'Emerald Forest GP', description: 'A technical woodland circuit with quick linked turns.', price: 40000, curveScale: 1.8, curveFrequency: 1.35, elevationScale: 0.9, biomes: ['mountain_pass', 'mountain_pass', 'tunnel', 'mountain_pass'], sky: [0x052e16, 0x166534, 0x86efac], ground: 0x10251b, accent: 0x4ade80 },
  { id: 'frozen', name: 'Frostline Pass', description: 'A high-speed icy pass with sharp bends and rolling hills.', price: 52000, curveScale: 1.9, curveFrequency: 0.95, elevationScale: 2, biomes: ['mountain_pass', 'tunnel', 'mountain_pass', 'mountain_pass'], sky: [0x172554, 0x1d4ed8, 0xbfdbfe], ground: 0x152436, accent: 0xbfdbfe },
  { id: 'volcano', name: 'Volcanic Ring', description: 'A demanding route through rugged terrain and tight corners.', price: 66000, curveScale: 2.15, curveFrequency: 1.25, elevationScale: 1.5, biomes: ['mountain_pass', 'tunnel', 'sunset_city', 'mountain_pass'], sky: [0x1c1917, 0x7f1d1d, 0xfb923c], ground: 0x2a1c1c, accent: 0xfb7185 },
  { id: 'tokyo', name: 'Tokyo Night Sprint', description: 'A quick, technical urban sprint packed with neon turns.', price: 82000, curveScale: 2, curveFrequency: 1.55, elevationScale: 0.7, biomes: ['neon_metropolis', 'neon_metropolis', 'tunnel', 'neon_metropolis'], sky: [0x18181b, 0x7e22ce, 0xf472b6], ground: 0x1c1630, accent: 0xf0abfc },
  { id: 'grand-prix', name: 'Grand Prix Circuit', description: 'The toughest circuit: fast elevation shifts and relentless corners.', price: 100000, curveScale: 2.5, curveFrequency: 1.4, elevationScale: 2.2, biomes: ['neon_metropolis', 'mountain_pass', 'tunnel', 'sunset_city'], sky: [0x111827, 0x1e3a8a, 0xf43f5e], ground: 0x20202a, accent: 0xf43f5e },
];

let activeTrackId = 'sunset';

export function setActiveTrack(trackId) {
  activeTrackId = TRACK_PRESETS.some((track) => track.id === trackId) ? trackId : 'sunset';
}

function getActiveTrack() {
  return TRACK_PRESETS.find((track) => track.id === activeTrackId) || TRACK_PRESETS[0];
}

// Sweeping track curves and rolling elevation waves vary by unlocked circuit.
export function getRoadX(z) {
  const { curveScale, curveFrequency } = getActiveTrack();
  return Math.sin(z * 0.0042 * curveFrequency) * 26 * curveScale +
    Math.sin(z * 0.0115 * curveFrequency) * 9 * curveScale;
}

export function getRoadY(z) {
  const { elevationScale } = getActiveTrack();
  return (Math.sin(z * 0.0068) * 4.8 + Math.cos(z * 0.0029) * 2.6) * elevationScale;
}

export function getRoadDX(z) {
  const { curveScale, curveFrequency } = getActiveTrack();
  return Math.cos(z * 0.0042 * curveFrequency) * 26 * 0.0042 * curveFrequency * curveScale +
    Math.cos(z * 0.0115 * curveFrequency) * 9 * 0.0115 * curveFrequency * curveScale;
}

export function getRoadDY(z) {
  const { elevationScale } = getActiveTrack();
  return (Math.cos(z * 0.0068) * 4.8 * 0.0068 - Math.sin(z * 0.0029) * 2.6 * 0.0029) * elevationScale;
}

export function getRoadYaw(z) {
  return Math.atan2(getRoadDX(z), 1);
}

export function getRoadPitch(z) {
  return Math.atan2(-getRoadDY(z), 1);
}

// Cycling Scenery Biomes every ~550m (-z distance)
export function getBiomeAtZ(z) {
  const dist = Math.max(0, -z);
  const cycle = Math.floor(dist / 420) % 4;
  return getActiveTrack().biomes[cycle];
}

export function getBiomeLabel(biome) {
  switch (biome) {
    case 'sunset_city': return '🌅 Sunset Coastway';
    case 'tunnel': return '🚇 Cyber Tunnel';
    case 'mountain_pass': return '⛰️ Alpine Skyway';
    case 'neon_metropolis': return '🌃 Neon Skyline';
    default: return '🏎️ Street Circuit';
  }
}

// ═══════════════════════════════════════════════════════════
//  SUNSET-TO-NEON ATMOSPHERIC SKY DOME + GLOWING SUN
// ═══════════════════════════════════════════════════════════
export function createRacingSky() {
  const skyGroup = new THREE.Group();

  const skyGeo = new THREE.SphereGeometry(260, 40, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x0b1026) },
      midColor: { value: new THREE.Color(0x5b21b6) },
      horizonColor: { value: new THREE.Color(0xf97316) },
      sunDir: { value: new THREE.Vector3(0.18, 0.16, -0.97).normalize() },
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
      uniform vec3 horizonColor;
      uniform vec3 sunDir;
      uniform float uTime;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        vec3 dir = normalize(vWorldPos - cameraPosition);
        float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

        vec3 col = mix(horizonColor, midColor, smoothstep(0.46, 0.65, h));
        col = mix(col, topColor, smoothstep(0.65, 0.92, h));

        // Sunset glow aura
        float sunDot = max(dot(dir, sunDir), 0.0);
        col += vec3(1.0, 0.58, 0.25) * pow(sunDot, 10.0) * 0.45;
        col += vec3(1.0, 0.94, 0.72) * pow(sunDot, 140.0) * 0.9;

        // Keep any dusk stars confined to the high sky.
        if (dir.y > 0.76) {
          vec2 starUV = floor(dir.xz / (dir.y + 0.1) * 95.0);
          float starVal = hash(starUV);
          if (starVal > 0.997) {
            float twinkle = 0.65 + 0.35 * sin(uTime * 2.5 + starVal * 60.0);
            col += vec3(0.9, 0.95, 1.0) * smoothstep(0.76, 0.9, dir.y) * twinkle * 0.3;
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const dome = new THREE.Mesh(skyGeo, skyMat);
  skyGroup.add(dome);

  // Retro Sunset Sun Disc with horizontal atmospheric scan bands
  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(6, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0xffd5a5, fog: false })
  );
  sunDisc.position.set(36, 30, -210);
  skyGroup.add(sunDisc);

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(18, 24, 18),
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.12,
      fog: false,
      depthWrite: false,
    })
  );
  halo.position.copy(sunDisc.position);
  skyGroup.add(halo);

  skyGroup.userData = { skyMat, sunDisc, halo };
  return skyGroup;
}

export function applyTrackTheme(envMats, skyGroup, scene = null) {
  const track = getActiveTrack();
  if (envMats) {
    envMats.groundMat.color.setHex(track.ground);
    envMats.lampGlowMat.emissive.setHex(track.accent);
    envMats.tunnelMat.emissive.setHex(track.accent);
    envMats.neonAccentMat.color.setHex(track.accent);
  }
  if (skyGroup?.userData?.skyMat) {
    const { uniforms } = skyGroup.userData.skyMat;
    uniforms.topColor.value.setHex(track.sky[0]);
    uniforms.midColor.value.setHex(track.sky[1]);
    uniforms.horizonColor.value.setHex(track.sky[2]);
    skyGroup.userData.sunDisc.material.color.setHex(track.sky[2]);
    skyGroup.userData.halo.material.color.setHex(track.accent);
  }
  if (scene?.fog) {
    scene.fog.color.setHex(track.sky[1]);
    scene.fog.density = track.id === 'alpine' || track.id === 'frozen' ? 0.0045 : 0.0038;
  }
}

export function createGarageShowroom() {
  const garage = new THREE.Group();
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.58, roughness: 0.34 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x182338, metalness: 0.3, roughness: 0.6 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x070b14, metalness: 0.5, roughness: 0.4 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.86, roughness: 0.22 });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x67e8f9,
    emissive: 0x0891b2,
    emissiveIntensity: 2,
    metalness: 0.2,
    roughness: 0.24,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xb45309,
    emissiveIntensity: 1.4,
    metalness: 0.2,
    roughness: 0.3,
  });

  const addBox = (geometry, material, position, scale = null) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    if (scale) mesh.scale.set(...scale);
    garage.add(mesh);
    return mesh;
  };

  addBox(new THREE.BoxGeometry(28, 0.28, 26), floorMat, [0, -0.22, 0]);
  addBox(new THREE.BoxGeometry(28, 9, 0.7), wallMat, [0, 4.25, -12.8]);
  addBox(new THREE.BoxGeometry(0.7, 9, 24), wallMat, [-13.6, 4.25, 0]);
  addBox(new THREE.BoxGeometry(0.7, 9, 24), wallMat, [13.6, 4.25, 0]);
  addBox(new THREE.BoxGeometry(28, 0.4, 25), darkMat, [0, 8.6, 0]);
  addBox(new THREE.BoxGeometry(10.5, 0.08, 7.5), darkMat, [0, 0.02, 0]);

  for (const x of [-10.2, 10.2]) {
    addBox(new THREE.BoxGeometry(0.22, 8.4, 0.3), steelMat, [x, 4.2, -12.2]);
    addBox(new THREE.BoxGeometry(0.22, 8.4, 0.3), steelMat, [x, 4.2, 9.6]);
    addBox(new THREE.BoxGeometry(0.09, 0.1, 22), cyanMat, [x - Math.sign(x) * 0.2, 7.6, -1.3]);
  }

  for (const z of [-8.7, 7.2]) {
    addBox(new THREE.BoxGeometry(22, 0.06, 0.16), amberMat, [0, -0.055, z]);
  }
  for (const x of [-11, -9, 9, 11]) {
    addBox(new THREE.BoxGeometry(0.06, 0.035, 20), steelMat, [x, -0.055, -0.7]);
  }

  addBox(new THREE.BoxGeometry(5.5, 3.2, 0.35), darkMat, [-8.8, 1.7, -11.9]);
  addBox(new THREE.BoxGeometry(0.12, 0.1, 20), cyanMat, [0, 8.2, -2]);
  addBox(new THREE.BoxGeometry(0.12, 0.1, 20), cyanMat, [0, 8.2, 4.2]);

  for (const side of [-1, 1]) {
    const cabinetX = side * 11.4;
    addBox(new THREE.BoxGeometry(2.5, 1.45, 1.25), darkMat, [cabinetX, 0.72, 4.8]);
    addBox(new THREE.BoxGeometry(2.32, 0.06, 0.08), steelMat, [cabinetX, 1.0, 4.12]);
    for (let tire = 0; tire < 3; tire++) {
      const wheel = new THREE.Mesh(
        new THREE.TorusGeometry(0.52, 0.18, 10, 20),
        darkMat
      );
      wheel.position.set(side * 11.5, 0.66 + (tire % 2) * 0.06, -3.2 + tire * 1.18);
      wheel.rotation.y = Math.PI / 2;
      garage.add(wheel);
    }
  }

  garage.visible = false;
  return garage;
}

// ═══════════════════════════════════════════════════════════
//  SHARED ENVIRONMENT MATERIALS
// ═══════════════════════════════════════════════════════════
export function createEnvironmentMaterials(textures) {
  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.roadTex,
    bumpMap: textures.roadBump,
    bumpScale: 0.014,
    roughness: 0.78,
    metalness: 0.025,
    envMap: textures.envMap,
    envMapIntensity: 0.12,
  });

  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x101726,
    roughness: 0.94,
    metalness: 0.05,
  });

  const railMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.85,
    roughness: 0.25,
    envMap: textures.envMap,
    side: THREE.DoubleSide,
  });

  const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.45 });

  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfde68a,
    emissiveIntensity: 2.0,
  });

  const buildingMat = new THREE.MeshStandardMaterial({
    map: textures.buildingTex,
    emissiveMap: textures.buildingTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.32,
    roughness: 0.4,
    metalness: 0.35,
  });

  const mountainMat = new THREE.MeshStandardMaterial({
    color: 0x26324d,
    roughness: 0.9,
    flatShading: true,
  });

  const pineMat = new THREE.MeshStandardMaterial({
    color: 0x14452f,
    roughness: 0.85,
    flatShading: true,
  });

  const tunnelMat = new THREE.MeshStandardMaterial({
    map: textures.tunnelTex,
    emissiveMap: textures.tunnelTex,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.22,
    roughness: 0.65,
    side: THREE.BackSide,
  });

  const neonAccentMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });

  return {
    roadMat,
    groundMat,
    railMat,
    postMat,
    lampGlowMat,
    buildingMat,
    mountainMat,
    pineMat,
    tunnelMat,
    neonAccentMat,
    dispose: () => {
      roadMat.dispose();
      groundMat.dispose();
      railMat.dispose();
      postMat.dispose();
      lampGlowMat.dispose();
      buildingMat.dispose();
      mountainMat.dispose();
      pineMat.dispose();
      tunnelMat.dispose();
      neonAccentMat.dispose();
    },
  };
}

// ═══════════════════════════════════════════════════════════
//  SEAMLESS CURVED ROAD + BIOME SCENERY CHUNK GENERATOR
// ═══════════════════════════════════════════════════════════
function buildRibbonSegment(zStart, zEnd, steps, halfWidth, yOffset, mat, uvScaleY = 1) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const z = THREE.MathUtils.lerp(zStart, zEnd, t);
    const cx = getRoadX(z);
    const cy = getRoadY(z) + yOffset;
    const dx = getRoadDX(z);

    // Perpendicular unit vector pointing +X relative to curve tangent
    const invLen = 1 / Math.hypot(1, dx);
    const rx = invLen;
    const rz = -dx * invLen;

    positions.push(cx - rx * halfWidth, cy, z - rz * halfWidth);
    positions.push(cx + rx * halfWidth, cy, z + rz * halfWidth);

    const vCoord = t * uvScaleY;
    uvs.push(0, vCoord);
    uvs.push(1, vCoord);
  }

  for (let i = 0; i < steps; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    // Counter-clockwise from above (+Y normal)
    indices.push(a, b, c, b, d, c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return { mesh, geo };
}

function buildGuardrailRibbon(zStart, zEnd, steps, offsetSide, mat) {
  const positions = [];
  const indices = [];
  const railBottomY = 0.25;
  const railTopY = 0.72;

  for (let i = 0; i <= steps; i++) {
    const z = THREE.MathUtils.lerp(zStart, zEnd, i / steps);
    const cx = getRoadX(z);
    const cy = getRoadY(z);
    const dx = getRoadDX(z);
    const invLen = 1 / Math.hypot(1, dx);
    const rx = invLen;
    const rz = -dx * invLen;

    const px = cx + rx * offsetSide;
    const pz = z + rz * offsetSide;
    positions.push(px, cy + railBottomY, pz);
    positions.push(px, cy + railTopY, pz);
  }

  for (let i = 0; i < steps; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    if (offsetSide < 0) {
      indices.push(a, c, b, b, c, d);
    } else {
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, mat);
  return { mesh, geo };
}

export function createRoadChunk(zStart, envMats, lowPerf = false) {
  const zEnd = zStart - CHUNK_LEN;
  const group = new THREE.Group();
  const geosToDispose = [];

  const biome = getBiomeAtZ(zStart - CHUNK_LEN * 0.5);

  // 1. Seamless Asphalt Ribbon + Wide Terrain Skirt underneath
  const { mesh: roadMesh, geo: roadGeo } = buildRibbonSegment(zStart, zEnd, 5, ROAD_HALF, 0.0, envMats.roadMat, 2.0);
  group.add(roadMesh);
  geosToDispose.push(roadGeo);

  const { mesh: groundMesh, geo: groundGeo } = buildRibbonSegment(zStart, zEnd, 4, 82, -0.35, envMats.groundMat, 1.0);
  group.add(groundMesh);
  geosToDispose.push(groundGeo);

  // 2. Left & Right Guardrails
  const { mesh: railL, geo: railLGeo } = buildGuardrailRibbon(zStart, zEnd, 4, -(ROAD_HALF + 0.2), envMats.railMat);
  const { mesh: railR, geo: railRGeo } = buildGuardrailRibbon(zStart, zEnd, 4, ROAD_HALF + 0.2, envMats.railMat);
  group.add(railL, railR);
  geosToDispose.push(railLGeo, railRGeo);

  // Shared post / lamp geometry created per chunk for clean disposal
  const midZ = zStart - CHUNK_LEN * 0.5;
  const midX = getRoadX(midZ);
  const midY = getRoadY(midZ);
  const midYaw = getRoadYaw(midZ);

  // Guardrail posts + Highway Streetlights
  const postGeo = new THREE.BoxGeometry(0.18, 0.78, 0.18);
  const poleGeo = new THREE.CylinderGeometry(0.1, 0.14, 7.2, 6);
  const armGeo = new THREE.BoxGeometry(2.4, 0.12, 0.12);
  const bulbGeo = new THREE.BoxGeometry(0.75, 0.12, 0.28);
  geosToDispose.push(postGeo, poleGeo, armGeo, bulbGeo);

  for (const side of [-1, 1]) {
    const p = new THREE.Mesh(postGeo, envMats.postMat);
    p.position.set(midX + side * (ROAD_HALF + 0.28), midY + 0.38, midZ);
    group.add(p);

    if (biome !== 'tunnel') {
      const pole = new THREE.Mesh(poleGeo, envMats.postMat);
      pole.position.set(midX + side * (ROAD_HALF + 1.0), midY + 3.6, midZ);
      group.add(pole);

      const arm = new THREE.Mesh(armGeo, envMats.postMat);
      arm.position.set(midX + side * (ROAD_HALF - 0.1), midY + 7.1, midZ);
      group.add(arm);

      const bulb = new THREE.Mesh(bulbGeo, envMats.lampGlowMat);
      bulb.position.set(midX + side * (ROAD_HALF - 0.9), midY + 7.0, midZ);
      group.add(bulb);
    }
  }

  // 3. Biome-Specific Roadside Architecture & Landmarks
  if (biome === 'tunnel') {
    // Full Enclosed Illuminated Curved 3D Concrete Tunnel Shell
    const tunnelRadius = ROAD_HALF + 2.4;
    const tunnelGeo = new THREE.CylinderGeometry(
      tunnelRadius,
      tunnelRadius,
      CHUNK_LEN + 1.4,
      18,
      1,
      true,
      -Math.PI * 0.05,
      Math.PI * 1.1
    );
    tunnelGeo.rotateZ(Math.PI / 2);
    tunnelGeo.rotateY(Math.PI / 2);
    geosToDispose.push(tunnelGeo);

    const tunnelMesh = new THREE.Mesh(tunnelGeo, envMats.tunnelMat);
    tunnelMesh.position.set(midX, midY + 0.2, midZ);
    tunnelMesh.rotation.y = midYaw;
    group.add(tunnelMesh);

    // Side neon strip lights inside tunnel
    const neonStripGeo = new THREE.BoxGeometry(0.14, 0.14, CHUNK_LEN * 0.72);
    geosToDispose.push(neonStripGeo);
    for (const side of [-1, 1]) {
      const strip = new THREE.Mesh(neonStripGeo, envMats.neonAccentMat);
      strip.position.set(midX + side * (ROAD_HALF + 1.4), midY + 2.2, midZ);
      strip.rotation.y = midYaw;
      group.add(strip);
    }
  } else if (biome === 'sunset_city' || biome === 'neon_metropolis') {
    // Flanking Skyscrapers & Modern City Towers
    const bCount = lowPerf ? 2 : 4;
    const towerGeo = new THREE.BoxGeometry(1, 1, 1);
    geosToDispose.push(towerGeo);

    for (let i = 0; i < bCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const distOut = ROAD_HALF + 9.5 + ((Math.abs(Math.sin(zStart * 0.17 + i * 2.1))) * 16);
      const bz = zStart - (i + 0.5) * (CHUNK_LEN / bCount);
      const bx = getRoadX(bz) + side * distOut;
      const by = getRoadY(bz);

      const bw = 7 + (Math.abs(Math.cos(bz * 0.31 + i)) * 6);
      const bd = 8 + (Math.abs(Math.sin(bz * 0.19)) * 6);
      const bh = biome === 'neon_metropolis'
        ? 24 + Math.abs(Math.sin(bz * 0.13 + i * 1.7)) * 34
        : 14 + Math.abs(Math.cos(bz * 0.21 + i)) * 22;

      const bldg = new THREE.Mesh(towerGeo, envMats.buildingMat);
      bldg.scale.set(bw, bh, bd);
      bldg.position.set(bx, by + bh * 0.5 - 0.5, bz);
      group.add(bldg);

      // Rooftop neon spire/ring on select skyscrapers
      if (biome === 'neon_metropolis' && i < 2) {
        const capGeo = new THREE.BoxGeometry(bw + 0.4, 0.35, bd + 0.4);
        geosToDispose.push(capGeo);
        const cap = new THREE.Mesh(capGeo, envMats.neonAccentMat);
        cap.position.set(bx, by + bh - 0.5, bz);
        group.add(cap);
      }
    }
  } else if (biome === 'mountain_pass') {
    // Dramatic Sculpted 3D Cliff Peaks & Alpine Pine Trees
    const peakGeo = new THREE.ConeGeometry(1, 1, 5);
    const treeGeo = new THREE.ConeGeometry(1.6, 5.2, 7);
    geosToDispose.push(peakGeo, treeGeo);

    for (const side of [-1, 1]) {
      const mtn = new THREE.Mesh(peakGeo, envMats.mountainMat);
      const mh = 18 + Math.abs(Math.sin(zStart * 0.13 + side)) * 18;
      const mw = 14 + Math.abs(Math.cos(zStart * 0.21)) * 8;
      mtn.scale.set(mw, mh, mw * 1.3);
      mtn.position.set(midX + side * (ROAD_HALF + 16), midY + mh * 0.4 - 1.0, midZ);
      mtn.rotation.y = zStart * 0.05;
      group.add(mtn);

      // Pine clusters near road edge
      for (let t = 0; t < (lowPerf ? 1 : 2); t++) {
        const tz = zStart - (t + 0.4) * (CHUNK_LEN * 0.5);
        const tx = getRoadX(tz) + side * (ROAD_HALF + 4.5 + t * 2.5);
        const ty = getRoadY(tz);
        const pine = new THREE.Mesh(treeGeo, envMats.pineMat);
        pine.position.set(tx, ty + 2.4, tz);
        group.add(pine);
      }
    }
  }

  // Occasional Overhead Highway Arch Gantry every 4 chunks
  const chunkIdx = Math.round(Math.abs(zStart) / CHUNK_LEN);
  if (chunkIdx > 0 && chunkIdx % 5 === 0 && biome !== 'tunnel') {
    const pillarG = new THREE.BoxGeometry(0.45, 7.6, 0.45);
    const barG = new THREE.BoxGeometry(ROAD_WIDTH + 3.2, 0.9, 0.4);
    const signG = new THREE.BoxGeometry(7.2, 1.3, 0.46);
    geosToDispose.push(pillarG, barG, signG);

    const p1 = new THREE.Mesh(pillarG, envMats.postMat);
    p1.position.set(midX - (ROAD_HALF + 1.2), midY + 3.8, midZ);
    const p2 = new THREE.Mesh(pillarG, envMats.postMat);
    p2.position.set(midX + (ROAD_HALF + 1.2), midY + 3.8, midZ);
    const bar = new THREE.Mesh(barG, envMats.postMat);
    bar.position.set(midX, midY + 7.4, midZ);
    bar.rotation.y = midYaw;

    const signMat = new THREE.MeshStandardMaterial({
      color: 0x065f46,
      emissive: 0x10b981,
      emissiveIntensity: 0.35,
    });
    const sign = new THREE.Mesh(signG, signMat);
    sign.position.set(midX, midY + 7.4, midZ);
    sign.rotation.y = midYaw;

    group.add(p1, p2, bar, sign);
    group.userData.extraMats = [signMat];
  }

  group.userData = {
    ...(group.userData || {}),
    zStart,
    zEnd,
    biome,
    dispose: () => {
      geosToDispose.forEach((g) => g?.dispose?.());
      group.userData?.extraMats?.forEach((m) => m?.dispose?.());
    },
  };

  return group;
}
