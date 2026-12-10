import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// ═══════════════════════════════════════════════════════════
//  REALISTIC 3D SPORTS CAR (Player Hero Vehicle)
//  Nose points along -Z, rear along +Z, wheels touch y=0
// ═══════════════════════════════════════════════════════════
export function createSportsCar(paintHex = 0xe11d48, textures = null, lowPerf = false, customization = {}) {
  const root = new THREE.Group();
  const chassis = new THREE.Group(); // suspension pitch/roll pivot
  root.add(chassis);
  paintHex = customization.paintHex ?? paintHex;

  const envMap = textures?.envMap || null;

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: paintHex,
    metalness: 0.38,
    roughness: 0.24,
    clearcoat: 0.82,
    clearcoatRoughness: 0.12,
    envMap,
    envMapIntensity: 1.45,
  });

  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x11151d,
    roughness: 0.42,
    metalness: 0.35,
    envMap,
    envMapIntensity: 0.8,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x142234,
    metalness: 0.2,
    roughness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    side: THREE.DoubleSide,
    envMap,
    envMapIntensity: 1.8,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.95,
    roughness: 0.12,
    envMap,
    envMapIntensity: 1.3,
  });

  const brakeGlowMat = new THREE.MeshStandardMaterial({
    color: 0xff1122,
    emissive: 0xff0022,
    emissiveIntensity: 1.1,
    roughness: 0.2,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f7ff,
    emissiveIntensity: 2.2,
    roughness: 0.1,
  });

  // ── 1. Tapered Body Shell, Hood & Aero Undertray ──
  const bodySections = [
    { z: -2.22, width: 0.72, bottom: 0.32, shoulder: 0.47, top: 0.53 },
    { z: -1.92, width: 0.90, bottom: 0.29, shoulder: 0.59, top: 0.69 },
    { z: -1.35, width: 1.00, bottom: 0.27, shoulder: 0.64, top: 0.72 },
    { z: -0.72, width: 1.00, bottom: 0.27, shoulder: 0.65, top: 0.72 },
    { z: 0.55, width: 1.00, bottom: 0.27, shoulder: 0.65, top: 0.69 },
    { z: 1.45, width: 0.97, bottom: 0.28, shoulder: 0.63, top: 0.68 },
    { z: 1.95, width: 0.84, bottom: 0.30, shoulder: 0.56, top: 0.62 },
    { z: 2.22, width: 0.68, bottom: 0.34, shoulder: 0.48, top: 0.53 },
  ];
  const bodyRing = (section) => [
    [-section.width * 0.82, section.bottom],
    [section.width * 0.82, section.bottom],
    [section.width, section.bottom + 0.08],
    [section.width, section.shoulder],
    [section.width * 0.88, section.top],
    [section.width * 0.62, section.top + 0.035],
    [0, section.top + 0.045],
    [-section.width * 0.62, section.top + 0.035],
    [-section.width * 0.88, section.top],
    [-section.width, section.shoulder],
    [-section.width, section.bottom + 0.08],
  ];
  const bodyPositions = [];
  const bodyIndices = [];
  const ringSize = bodyRing(bodySections[0]).length;
  for (const section of bodySections) {
    for (const [x, y] of bodyRing(section)) bodyPositions.push(x, y, section.z);
  }
  for (let section = 0; section < bodySections.length - 1; section++) {
    for (let point = 0; point < ringSize; point++) {
      const a = section * ringSize + point;
      const b = section * ringSize + (point + 1) % ringSize;
      const c = (section + 1) * ringSize + point;
      const d = (section + 1) * ringSize + (point + 1) % ringSize;
      bodyIndices.push(a, b, d, a, d, c);
    }
  }
  const frontCenter = bodyPositions.length / 3;
  bodyPositions.push(0, 0.52, bodySections[0].z);
  const rearCenter = bodyPositions.length / 3;
  bodyPositions.push(0, 0.52, bodySections[bodySections.length - 1].z);
  for (let point = 0; point < ringSize; point++) {
    const next = (point + 1) % ringSize;
    bodyIndices.push(frontCenter, next, point);
    const rearOffset = (bodySections.length - 1) * ringSize;
    bodyIndices.push(rearCenter, rearOffset + point, rearOffset + next);
  }
  const bodyGeometry = new THREE.BufferGeometry();
  bodyGeometry.setAttribute('position', new THREE.Float32BufferAttribute(bodyPositions, 3));
  bodyGeometry.setIndex(bodyIndices);
  bodyGeometry.computeVertexNormals();

  const lowerBody = new THREE.Mesh(bodyGeometry, paintMat);
  lowerBody.castShadow = !lowPerf;
  lowerBody.receiveShadow = !lowPerf;
  chassis.add(lowerBody);

  // Sloped Hood Deck
  const hood = new THREE.Mesh(
    new RoundedBoxGeometry(1.76, 0.22, 1.7, 3, 0.08),
    paintMat
  );
  hood.position.set(0, 0.72, -1.25);
  hood.rotation.x = 0.085;
  hood.castShadow = !lowPerf;
  chassis.add(hood);

  // Carbon Center Racing Hood Intake Vent
  const vent = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.08, 0.65, 2, 0.03),
    carbonMat
  );
  vent.position.set(0, 0.80, -1.28);
  vent.rotation.x = 0.085;
  chassis.add(vent);

  const hoodCreaseGeo = new RoundedBoxGeometry(0.025, 0.012, 1.05, 2, 0.006);
  for (const x of [-0.62, 0.62]) {
    const crease = new THREE.Mesh(hoodCreaseGeo, paintMat);
    crease.position.set(x, 0.84, -1.28);
    crease.rotation.x = 0.085;
    chassis.add(crease);
  }

  // Front Aggressive Aero Splitter & Grille
  const splitter = new THREE.Mesh(
    new RoundedBoxGeometry(2.08, 0.10, 0.65, 2, 0.04),
    carbonMat
  );
  splitter.position.set(0, 0.24, -2.02);
  chassis.add(splitter);

  const grille = new THREE.Mesh(
    new RoundedBoxGeometry(1.32, 0.22, 0.14, 2, 0.03),
    carbonMat
  );
  grille.position.set(0, 0.40, -2.20);
  chassis.add(grille);

  const grilleSlatGeo = new RoundedBoxGeometry(1.08, 0.018, 0.015, 1, 0.006);
  for (let slat = 0; slat < 5; slat++) {
    const grilleSlat = new THREE.Mesh(grilleSlatGeo, chromeMat);
    grilleSlat.position.set(0, 0.32 + slat * 0.038, -2.29);
    chassis.add(grilleSlat);
  }

  // Sculpted wheel-arch lips follow the tire radius instead of covering it with boxy fenders.
  const wheelCenters = [
    { z: -1.42, x: -0.96 },
    { z: -1.42, x: 0.96 },
    { z: 1.38, x: -0.98 },
    { z: 1.38, x: 0.98 },
  ];
  for (const wheel of wheelCenters) {
    const archPoints = [];
    for (let step = 0; step <= 24; step++) {
      const angle = (step / 24) * Math.PI;
      archPoints.push(new THREE.Vector3(
        Math.sign(wheel.x) * 1.015,
        0.36 + 0.43 * Math.sin(angle),
        wheel.z - 0.43 * Math.cos(angle)
      ));
    }
    const arch = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPoints), 24, 0.035, 8, false),
      paintMat
    );
    arch.castShadow = !lowPerf;
    chassis.add(arch);
  }

  // Recessed side gills and a fine door shut-line break up the body panels.
  const sideVentGeo = new RoundedBoxGeometry(0.025, 0.15, 0.28, 2, 0.015);
  const doorSeamGeo = new RoundedBoxGeometry(0.012, 0.012, 1.08, 1, 0.004);
  for (const side of [-1, 1]) {
    const vent = new THREE.Mesh(sideVentGeo, carbonMat);
    vent.position.set(side * 1.005, 0.56, -0.88);
    chassis.add(vent);

    const doorSeam = new THREE.Mesh(doorSeamGeo, carbonMat);
    doorSeam.position.set(side * 1.002, 0.54, 0.42);
    chassis.add(doorSeam);
  }

  // ── 2. Framed Glass Cabin with a Visible Interior ──
  const addGlassPane = (vertices) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices.flat(), 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.computeVertexNormals();
    const pane = new THREE.Mesh(geometry, glassMat);
    pane.renderOrder = 1;
    chassis.add(pane);
  };

  addGlassPane([
    [-0.62, 0.78, -0.79],
    [0.62, 0.78, -0.79],
    [0.56, 1.12, -0.18],
    [-0.56, 1.12, -0.18],
  ]);
  addGlassPane([
    [-0.56, 1.12, 0.92],
    [0.56, 1.12, 0.92],
    [0.62, 0.78, 1.20],
    [-0.62, 0.78, 1.20],
  ]);

  const cabinPillarGeo = new RoundedBoxGeometry(0.06, 1, 0.08, 2, 0.02);
  const cabinUp = new THREE.Vector3(0, 1, 0);
  const addCabinPillar = (start, end) => {
    const from = new THREE.Vector3(...start);
    const to = new THREE.Vector3(...end);
    const direction = to.clone().sub(from);
    const pillar = new THREE.Mesh(cabinPillarGeo, carbonMat);
    pillar.position.copy(from).add(to).multiplyScalar(0.5);
    pillar.scale.y = direction.length();
    pillar.quaternion.setFromUnitVectors(cabinUp, direction.normalize());
    chassis.add(pillar);
  };

  for (const side of [-1, 1]) {
    addGlassPane([
      [side * 0.68, 0.79, -0.77],
      [side * 0.68, 0.79, 0.22],
      [side * 0.59, 1.11, 0.22],
      [side * 0.56, 1.11, -0.18],
    ]);
    addGlassPane([
      [side * 0.68, 0.79, 0.36],
      [side * 0.68, 0.79, 1.17],
      [side * 0.56, 1.11, 0.92],
      [side * 0.59, 1.11, 0.36],
    ]);

    addCabinPillar([side * 0.68, 0.78, -0.79], [side * 0.56, 1.13, -0.18]);
    addCabinPillar([side * 0.68, 0.78, 0.28], [side * 0.59, 1.13, 0.28]);
    addCabinPillar([side * 0.68, 0.78, 1.20], [side * 0.56, 1.13, 0.92]);
  }

  // Sleek Painted Roof Cap
  const roof = new THREE.Mesh(
    new RoundedBoxGeometry(1.36, 0.10, 1.26, 3, 0.05),
    paintMat
  );
  roof.position.set(0, 1.19, 0.32);
  chassis.add(roof);

  const interiorMat = new THREE.MeshStandardMaterial({ color: 0x111722, roughness: 0.78 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x252b35, roughness: 0.82 });
  const dashboard = new THREE.Mesh(
    new RoundedBoxGeometry(1.25, 0.12, 0.28, 3, 0.04),
    carbonMat
  );
  dashboard.position.set(0, 0.83, -0.49);
  chassis.add(dashboard);

  const seatBaseGeo = new RoundedBoxGeometry(0.42, 0.12, 0.48, 3, 0.045);
  const seatBackGeo = new RoundedBoxGeometry(0.40, 0.42, 0.13, 3, 0.05);
  const headrestGeo = new RoundedBoxGeometry(0.28, 0.16, 0.12, 3, 0.04);
  for (const x of [-0.39, 0.39]) {
    const seatBase = new THREE.Mesh(seatBaseGeo, seatMat);
    seatBase.position.set(x, 0.82, 0.39);
    chassis.add(seatBase);

    const seatBack = new THREE.Mesh(seatBackGeo, seatMat);
    seatBack.position.set(x, 0.98, 0.58);
    seatBack.rotation.x = -0.12;
    chassis.add(seatBack);

    const headrest = new THREE.Mesh(headrestGeo, seatMat);
    headrest.position.set(x, 1.17, 0.62);
    chassis.add(headrest);
  }

  const steeringWheel = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.018, 8, 18),
    interiorMat
  );
  steeringWheel.position.set(-0.40, 0.94, -0.44);
  chassis.add(steeringWheel);

  // Side Mirrors
  const mirrorGeo = new RoundedBoxGeometry(0.24, 0.10, 0.14, 2, 0.03);
  const lMirror = new THREE.Mesh(mirrorGeo, paintMat);
  lMirror.position.set(-1.08, 0.82, -0.58);
  chassis.add(lMirror);
  const rMirror = new THREE.Mesh(mirrorGeo, paintMat);
  rMirror.position.set(1.08, 0.82, -0.58);
  chassis.add(rMirror);

  const doorHandleGeo = new RoundedBoxGeometry(0.035, 0.035, 0.16, 2, 0.01);
  for (const x of [-1.025, 1.025]) {
    const doorHandle = new THREE.Mesh(doorHandleGeo, chromeMat);
    doorHandle.position.set(x, 0.63, 0.60);
    chassis.add(doorHandle);
  }

  // ── 3. GT Carbon Rear Spoiler Wing + Rear Diffuser + Quad Exhausts ──
  const strutGeo = new THREE.BoxGeometry(0.065, 0.27, 0.20);
  const lStrut = new THREE.Mesh(strutGeo, carbonMat);
  lStrut.position.set(-0.52, 0.80, 1.96);
  lStrut.rotation.x = 0.22;
  chassis.add(lStrut);

  const rStrut = new THREE.Mesh(strutGeo, carbonMat);
  rStrut.position.set(0.52, 0.80, 1.96);
  rStrut.rotation.x = 0.22;
  chassis.add(rStrut);

  const wing = new THREE.Mesh(
    new RoundedBoxGeometry(1.78, 0.06, 0.32, 2, 0.02),
    carbonMat
  );
  wing.position.set(0, 0.95, 2.04);
  wing.rotation.x = 0.1;
  wing.castShadow = !lowPerf;
  chassis.add(wing);

  // Wing Endplates
  const endPlateGeo = new THREE.BoxGeometry(0.04, 0.16, 0.34);
  const lEnd = new THREE.Mesh(endPlateGeo, paintMat);
  lEnd.position.set(-0.89, 0.94, 2.04);
  chassis.add(lEnd);
  const rEnd = new THREE.Mesh(endPlateGeo, paintMat);
  rEnd.position.set(0.89, 0.94, 2.04);
  chassis.add(rEnd);

  // Rear Diffuser
  const diffuser = new THREE.Mesh(
    new RoundedBoxGeometry(1.68, 0.22, 0.22, 2, 0.04),
    carbonMat
  );
  diffuser.position.set(0, 0.31, 2.18);
  chassis.add(diffuser);

  const diffuserFinGeo = new RoundedBoxGeometry(0.035, 0.16, 0.36, 1, 0.01);
  for (const x of [-0.58, -0.20, 0.20, 0.58]) {
    const fin = new THREE.Mesh(diffuserFinGeo, carbonMat);
    fin.position.set(x, 0.24, 2.18);
    chassis.add(fin);
  }

  // Quad Titanium Exhaust Pipes
  const exhaustGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.18, 12);
  exhaustGeo.rotateX(Math.PI / 2);
  const exhaustOffsets = [-0.58, -0.40, 0.40, 0.58];
  for (const ex of exhaustOffsets) {
    const pipe = new THREE.Mesh(exhaustGeo, chromeMat);
    pipe.position.set(ex, 0.31, 2.24);
    chassis.add(pipe);
  }

  // ── 4. Twin Rear Lamp Clusters & Projector Headlights ──
  const tailHousingGeo = new RoundedBoxGeometry(0.54, 0.16, 0.08, 3, 0.035);
  const tailLensGeo = new RoundedBoxGeometry(0.46, 0.095, 0.035, 3, 0.025);
  for (const side of [-1, 1]) {
    const housing = new THREE.Mesh(tailHousingGeo, carbonMat);
    housing.position.set(side * 0.63, 0.65, 2.22);
    chassis.add(housing);

    const lens = new THREE.Mesh(tailLensGeo, brakeGlowMat);
    lens.position.set(side * 0.63, 0.65, 2.27);
    chassis.add(lens);
  }

  // Headlight LEDs
  const headGeo = new RoundedBoxGeometry(0.42, 0.12, 0.10, 2, 0.04);
  const lHead = new THREE.Mesh(headGeo, headlightMat);
  lHead.position.set(-0.72, 0.55, -2.20);
  lHead.rotation.y = 0.25;
  chassis.add(lHead);
  const rHead = new THREE.Mesh(headGeo, headlightMat);
  rHead.position.set(0.72, 0.55, -2.20);
  rHead.rotation.y = -0.25;
  chassis.add(rHead);

  // Volumetric Headlight Cones projecting forward on asphalt
  let headlightSpot = null;
  const beamMat = new THREE.MeshBasicMaterial({
    map: textures?.glowTex || null,
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.15,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const coneBeamGeo = new THREE.ConeGeometry(2.2, 12, 16, 1, true);
  coneBeamGeo.translate(0, -6, 0);
  coneBeamGeo.rotateX(Math.PI / 2);

  const lBeam = new THREE.Mesh(coneBeamGeo, beamMat);
  lBeam.position.set(-0.72, 0.52, -2.25);
  lBeam.scale.set(0.9, 0.25, 1.0);
  chassis.add(lBeam);

  const rBeam = new THREE.Mesh(coneBeamGeo, beamMat);
  rBeam.position.set(0.72, 0.52, -2.25);
  rBeam.scale.set(0.9, 0.25, 1.0);
  chassis.add(rBeam);

  if (!lowPerf) {
    headlightSpot = new THREE.SpotLight(0xf0f9ff, 18, 52, Math.PI / 5, 0.55, 1.2);
    headlightSpot.position.set(0, 0.72, -2.1);
    headlightSpot.target.position.set(0, 0, -24);
    chassis.add(headlightSpot);
    chassis.add(headlightSpot.target);
  }

  // Twin Nitro Afterburner Flames & Dynamic PointLight
  const nitroFlames = new THREE.Group();
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const innerFlameMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const flameOuterGeo = new THREE.ConeGeometry(0.16, 1.4, 12);
  flameOuterGeo.rotateX(Math.PI / 2);
  flameOuterGeo.translate(0, 0, 0.7);

  const flameInnerGeo = new THREE.ConeGeometry(0.08, 0.9, 10);
  flameInnerGeo.rotateX(Math.PI / 2);
  flameInnerGeo.translate(0, 0, 0.45);

  const flamePositions = [-0.49, 0.49];
  for (const fx of flamePositions) {
    const outer = new THREE.Mesh(flameOuterGeo, flameMat);
    outer.position.set(fx, 0.31, 2.30);
    nitroFlames.add(outer);

    const inner = new THREE.Mesh(flameInnerGeo, innerFlameMat);
    inner.position.set(fx, 0.31, 2.30);
    nitroFlames.add(inner);
  }
  const nitroLight = new THREE.PointLight(0x38bdf8, 0, 14);
  nitroLight.position.set(0, 0.5, 2.9);
  nitroFlames.add(nitroLight);
  nitroFlames.visible = false;
  chassis.add(nitroFlames);

  // Subtle Neon Underglow Strip under chassis
  const underglowMat = new THREE.MeshBasicMaterial({
    map: textures?.glowTex || null,
    color: paintHex,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const underglow = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 5.4), underglowMat);
  underglow.rotation.x = -Math.PI / 2;
  underglow.position.set(0, 0.03, 0);
  root.add(underglow);

  // ── 5. Spinning Performance Wheels, Alloy Rims, Brake Rotors & Calipers ──
  const wheelRadius = 0.36;
  const wheelWidth = 0.30;
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.88, metalness: 0.05 });
  const tireDetailMat = new THREE.MeshStandardMaterial({ color: 0x20242c, roughness: 0.9 });
  const rimMat = new THREE.MeshStandardMaterial({ color: customization.rimHex ?? 0xdbeafe, metalness: 0.92, roughness: 0.16, envMap });
  const caliperMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.4 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x89919c, metalness: 0.82, roughness: 0.42 });

  const tireGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, wheelWidth, 24);
  tireGeo.rotateZ(Math.PI / 2);

  const rimDrumGeo = new THREE.TorusGeometry(0.22, 0.025, 8, 28);
  rimDrumGeo.rotateY(Math.PI / 2);

  const rotorGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.025, 24);
  rotorGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.075, 0.075, wheelWidth + 0.025, 16);
  hubGeo.rotateZ(Math.PI / 2);
  const sidewallRingGeo = new THREE.TorusGeometry(0.285, 0.009, 5, 24);
  sidewallRingGeo.rotateY(Math.PI / 2);
  const spokeGeo = new RoundedBoxGeometry(wheelWidth + 0.025, 0.23, 0.055, 2, 0.015);
  const caliperGeo = new THREE.BoxGeometry(0.14, 0.18, 0.18);

  const wheels = [];
  const frontWheelPivots = [];

  const wheelCoords = [
    { x: -0.96, z: -1.42, front: true },
    { x: 0.96, z: -1.42, front: true },
    { x: -0.98, z: 1.38, front: false },
    { x: 0.98, z: 1.38, front: false },
  ];

  for (const wc of wheelCoords) {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(wc.x, wheelRadius, wc.z);

    // Non-rotating brake caliper
    const caliper = new THREE.Mesh(caliperGeo, caliperMat);
    caliper.position.set(wc.x < 0 ? 0.05 : -0.05, 0.06, -0.10);
    steerPivot.add(caliper);

    const spinGroup = new THREE.Group();
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = !lowPerf;
    spinGroup.add(tire);

    const rim = new THREE.Mesh(rimDrumGeo, rimMat);
    spinGroup.add(rim);

    const rotor = new THREE.Mesh(rotorGeo, rotorMat);
    spinGroup.add(rotor);

    const spokeCount = customization.wheelSpokes ?? (lowPerf ? 8 : 10);
    const spokes = new THREE.InstancedMesh(
      spokeGeo,
      customization.rimHex ? rimMat : chromeMat,
      spokeCount
    );
    const spokeTransform = new THREE.Object3D();
    for (let sp = 0; sp < spokeCount; sp++) {
      const angle = (sp / spokeCount) * Math.PI * 2;
      spokeTransform.position.set(0, Math.cos(angle) * 0.115, Math.sin(angle) * 0.115);
      spokeTransform.rotation.set(angle, 0, 0);
      spokeTransform.updateMatrix();
      spokes.setMatrixAt(sp, spokeTransform.matrix);
    }
    spokes.instanceMatrix.needsUpdate = true;
    spokes.castShadow = !lowPerf;
    spinGroup.add(spokes);

    const hub = new THREE.Mesh(hubGeo, rimMat);
    spinGroup.add(hub);

    for (const side of [-1, 1]) {
      const sidewallRing = new THREE.Mesh(sidewallRingGeo, tireDetailMat);
      sidewallRing.position.x = side * (wheelWidth / 2 + 0.005);
      spinGroup.add(sidewallRing);
    }

    steerPivot.add(spinGroup);
    root.add(steerPivot);

    wheels.push(spinGroup);
    if (wc.front) frontWheelPivots.push(steerPivot);
  }

  if (customization.decal) {
    const decalMat = new THREE.MeshBasicMaterial({
      color: customization.decalHex ?? 0xf8fafc,
      side: THREE.DoubleSide,
    });
    if (customization.decal === 'stripes') {
      for (const x of [-0.38, 0.38]) {
        const stripe = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.025, 1.25, 2, 0.02), decalMat);
        stripe.position.set(x, 0.84, -1.26);
        stripe.rotation.x = 0.085;
        chassis.add(stripe);
      }
    } else {
      const bolt = new THREE.Shape();
      bolt.moveTo(-0.15, 0.5);
      bolt.lineTo(0.14, 0.08);
      bolt.lineTo(0.02, 0.08);
      bolt.lineTo(0.16, -0.5);
      bolt.lineTo(-0.14, -0.04);
      bolt.lineTo(-0.01, -0.04);
      bolt.closePath();
      const decal = new THREE.Mesh(new THREE.ShapeGeometry(bolt), decalMat);
      decal.rotation.x = -Math.PI / 2;
      decal.position.set(0, 0.85, -1.25);
      decal.scale.setScalar(customization.decal === 'flames' ? 1.3 : 1);
      chassis.add(decal);
      if (customization.decal === 'flames') {
        const secondDecal = decal.clone();
        secondDecal.position.x = 0.42;
        decal.position.x = -0.42;
        chassis.add(secondDecal);
      }
    }
  }

  if (customization.bodyScale) root.scale.set(...customization.bodyScale);

  root.userData = {
    chassis,
    wheels,
    frontWheelPivots,
    brakeGlowMat,
    nitroFlames,
    nitroLight,
    beamMat,
    headlightSpot,
  };

  return root;
}

// ═══════════════════════════════════════════════════════════
//  TRAFFIC VEHICLES (Sedans, SUVs, Coupes, Box Trucks)
// ═══════════════════════════════════════════════════════════
const TRAFFIC_COLORS = [0x3b82f6, 0x10b981, 0xf59e0b, 0x64748b, 0xe2e8f0, 0x8b5cf6, 0xf43f5e, 0x06b6d4];

export function createTrafficVehicle(variant = 'sedan', colorIdx = 0, textures = null) {
  const group = new THREE.Group();
  const color = TRAFFIC_COLORS[colorIdx % TRAFFIC_COLORS.length];
  const envMap = textures?.envMap || null;

  const paintMat = new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.45,
    roughness: 0.25,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    envMap,
    envMapIntensity: 1.1,
  });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.12, metalness: 0.5, envMap });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x151821, roughness: 0.88 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.2 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.2 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 1.5 });

  let length = 4.2;
  let width = 1.9;
  let height = 1.45;

  if (variant === 'truck') {
    length = 6.2;
    width = 2.25;
    height = 2.65;

    // Cab (front -Z)
    const cab = new THREE.Mesh(new RoundedBoxGeometry(2.15, 1.65, 1.65, 2, 0.1), paintMat);
    cab.position.set(0, 1.15, -2.05);
    group.add(cab);

    const windshield = new THREE.Mesh(new RoundedBoxGeometry(1.9, 0.72, 0.12, 2, 0.04), glassMat);
    windshield.position.set(0, 1.52, -2.85);
    group.add(windshield);

    // Cargo Box (+Z rear)
    const cargoMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 });
    const cargo = new THREE.Mesh(new RoundedBoxGeometry(2.26, 2.15, 4.15, 2, 0.06), cargoMat);
    cargo.position.set(0, 1.48, 0.92);
    cargo.castShadow = true;
    group.add(cargo);

    // Rear taillights
    const tlGeo = new THREE.BoxGeometry(0.32, 0.16, 0.08);
    const tlL = new THREE.Mesh(tlGeo, tailMat);
    tlL.position.set(-0.82, 0.65, 3.0);
    group.add(tlL);
    const tlR = new THREE.Mesh(tlGeo, tailMat);
    tlR.position.set(0.82, 0.65, 3.0);
    group.add(tlR);
  } else if (variant === 'suv') {
    length = 4.6;
    width = 2.02;
    height = 1.78;

    const body = new THREE.Mesh(new RoundedBoxGeometry(2.0, 0.72, 4.5, 3, 0.12), paintMat);
    body.position.set(0, 0.68, 0);
    body.castShadow = true;
    group.add(body);

    const roof = new THREE.Mesh(new RoundedBoxGeometry(1.68, 0.62, 2.55, 3, 0.12), glassMat);
    roof.position.set(0, 1.28, 0.35);
    group.add(roof);

    const roofTop = new THREE.Mesh(new RoundedBoxGeometry(1.58, 0.1, 2.25, 2, 0.04), paintMat);
    roofTop.position.set(0, 1.59, 0.42);
    group.add(roofTop);

    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.1, 0.08), tailMat);
    tailBar.position.set(0, 0.78, 2.24);
    group.add(tailBar);
  } else {
    // Sleek Sedan / Coupe
    const body = new THREE.Mesh(new RoundedBoxGeometry(1.88, 0.54, 4.2, 3, 0.12), paintMat);
    body.position.set(0, 0.56, 0);
    body.castShadow = true;
    group.add(body);

    const cabin = new THREE.Mesh(new RoundedBoxGeometry(1.48, 0.48, 2.05, 3, 0.14), glassMat);
    cabin.position.set(0, 1.0, 0.18);
    group.add(cabin);

    const roofCap = new THREE.Mesh(new RoundedBoxGeometry(1.38, 0.08, 1.3, 2, 0.04), paintMat);
    roofCap.position.set(0, 1.23, 0.24);
    group.add(roofCap);

    const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.08), tailMat);
    tlL.position.set(-0.62, 0.64, 2.09);
    group.add(tlL);
    const tlR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.08), tailMat);
    tlR.position.set(0.62, 0.64, 2.09);
    group.add(tlR);
  }

  // Headlights
  const hlGeo = new THREE.BoxGeometry(0.38, 0.12, 0.08);
  const hlL = new THREE.Mesh(hlGeo, headMat);
  hlL.position.set(-width * 0.34, 0.6, -length / 2);
  group.add(hlL);
  const hlR = new THREE.Mesh(hlGeo, headMat);
  hlR.position.set(width * 0.34, 0.6, -length / 2);
  group.add(hlR);

  // Wheels
  const r = variant === 'truck' ? 0.44 : 0.34;
  const wGeo = new THREE.CylinderGeometry(r, r, 0.26, 16);
  wGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.28, 12);
  rimGeo.rotateZ(Math.PI / 2);

  const wz = length * 0.32;
  const wx = width * 0.48;
  const wheelMeshes = [];
  for (const [px, pz] of [[-wx, -wz], [wx, -wz], [-wx, wz], [wx, wz]]) {
    const wg = new THREE.Group();
    wg.position.set(px, r, pz);
    wg.add(new THREE.Mesh(wGeo, tireMat));
    wg.add(new THREE.Mesh(rimGeo, rimMat));
    group.add(wg);
    wheelMeshes.push(wg);
  }

  group.userData = { wheels: wheelMeshes, length, width, height };
  return group;
}

// ═══════════════════════════════════════════════════════════
//  RAMPS, COLLECTIBLES (COINS & NITRO) & OBSTACLES
// ═══════════════════════════════════════════════════════════
export function createRampMesh(textures) {
  const group = new THREE.Group();
  const rampW = 3.2;
  const rampH = 1.45;
  const rampL = 7.5;

  const geo = new THREE.BoxGeometry(rampW, 0.18, rampL);
  const slopeAngle = Math.atan2(rampH, rampL);

  const deckMat = new THREE.MeshStandardMaterial({
    map: textures?.rampTex || null,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.45,
    roughness: 0.3,
    metalness: 0.4,
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.4, metalness: 0.6 });

  const deck = new THREE.Mesh(geo, deckMat);
  deck.position.set(0, rampH * 0.5, 0);
  deck.rotation.x = slopeAngle; // rises from +Z (y=0) to -Z (y=rampH)
  group.add(deck);

  // Support pillars at far -Z end
  const pillarGeo = new THREE.BoxGeometry(0.24, rampH, 0.24);
  const pL = new THREE.Mesh(pillarGeo, frameMat);
  pL.position.set(-rampW * 0.44, rampH * 0.5, -rampL * 0.45);
  group.add(pL);
  const pR = new THREE.Mesh(pillarGeo, frameMat);
  pR.position.set(rampW * 0.44, rampH * 0.5, -rampL * 0.45);
  group.add(pR);

  group.userData = { width: rampW, length: rampL, height: rampH };
  return group;
}

export function createCoinMesh() {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.55,
    metalness: 0.9,
    roughness: 0.16,
  });
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 18), goldMat);
  coin.rotation.x = Math.PI / 2;
  group.add(coin);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.045, 8, 18),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 0.9 })
  );
  group.add(innerRing);

  return group;
}

export function createNitroPickupMesh() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 1.05, 16),
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0284c7,
      emissiveIntensity: 0.9,
      metalness: 0.7,
      roughness: 0.2,
    })
  );
  group.add(body);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.24, 0.26, 12),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.9, roughness: 0.15 })
  );
  cap.position.y = 0.62;
  group.add(cap);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.04, 8, 20),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 })
  );
  halo.rotation.x = Math.PI / 2;
  group.add(halo);

  return group;
}

export function createObstacleMesh(type = 'cone', textures = null) {
  const group = new THREE.Group();

  if (type === 'barrier') {
    const barMat = new THREE.MeshStandardMaterial({
      map: textures?.barrierTex || null,
      roughness: 0.55,
      metalness: 0.15,
    });
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 0.28), barMat);
    board.position.y = 0.62;
    board.castShadow = true;
    group.add(board);

    const legGeo = new THREE.BoxGeometry(0.18, 0.75, 0.65);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    const legL = new THREE.Mesh(legGeo, legMat);
    legL.position.set(-1.05, 0.37, 0);
    group.add(legL);
    const legR = new THREE.Mesh(legGeo, legMat);
    legR.position.set(1.05, 0.37, 0);
    group.add(legR);

    // Warning beacon on top
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xff5500, emissiveIntensity: 1.6 })
    );
    beacon.position.set(0, 1.08, 0);
    group.add(beacon);

    group.userData = { width: 2.6, height: 1.0, isSolid: true };
  } else {
    // Glowing Reflective Traffic Cone
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.08, 0.75),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
    );
    base.position.y = 0.04;
    group.add(base);

    const coneMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.3,
      roughness: 0.45,
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.85, 14), coneMat);
    cone.position.y = 0.48;
    cone.castShadow = true;
    group.add(cone);

    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.21, 0.18, 14),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 0.5 })
    );
    stripe.position.y = 0.52;
    group.add(stripe);

    group.userData = { width: 0.7, height: 0.85, isSolid: false };
  }

  return group;
}

// ═══════════════════════════════════════════════════════════
//  3D PIT STOP STATION, OVERHEAD GANTRY & SERVICE BAY
// ═══════════════════════════════════════════════════════════
export function createPitStopMesh(pitNumber = 1, textures = null) {
  const group = new THREE.Group();
  const geos = [];
  const mats = [];
  const track = (g) => { geos.push(g); return g; };
  const trackMat = (m) => { mats.push(m); return m; };

  const trussMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.3 }));
  const bannerMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures?.pitBannerTex || null,
    emissive: 0x10b981,
    emissiveMap: textures?.pitBannerTex || null,
    emissiveIntensity: 0.85,
    roughness: 0.25,
  }));
  const neonGreenMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x10b981 }));
  const neonCyanMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
  const beaconMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 2.2,
  }));

  // 1. Overhead Highway Pit Gantry spanning full road
  const legGeo = track(new THREE.BoxGeometry(0.65, 7.6, 0.65));
  const leftLeg = new THREE.Mesh(legGeo, trussMat);
  leftLeg.position.set(-9.8, 3.8, 0);
  const rightLeg = new THREE.Mesh(legGeo, trussMat);
  rightLeg.position.set(10.6, 3.8, 0);
  group.add(leftLeg, rightLeg);

  const beamGeo = track(new THREE.BoxGeometry(21.4, 0.7, 0.7));
  const beam = new THREE.Mesh(beamGeo, trussMat);
  beam.position.set(0.4, 7.35, 0);
  group.add(beam);

  const signGeo = track(new THREE.BoxGeometry(10.8, 2.35, 0.55));
  const sign = new THREE.Mesh(signGeo, bannerMat);
  sign.position.set(0.4, 6.7, 0.15);
  group.add(sign);

  // Strobe Beacons atop the Gantry
  const beaconGeo = track(new THREE.SphereGeometry(0.32, 12, 12));
  const bL = new THREE.Mesh(beaconGeo, beaconMat);
  bL.position.set(-4.6, 8.05, 0);
  const bR = new THREE.Mesh(beaconGeo, beaconMat);
  bR.position.set(5.4, 8.05, 0);
  group.add(bL, bR);

  // 2. Glowing Pit Service Bay Carpet on Right Lanes (x = 4.6)
  const padMat = trackMat(new THREE.MeshStandardMaterial({
    map: textures?.pitPadTex || null,
    emissive: 0x10b981,
    emissiveMap: textures?.pitPadTex || null,
    emissiveIntensity: 0.7,
    roughness: 0.4,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  }));
  const padGeo = track(new THREE.PlaneGeometry(5.6, 16.5));
  padGeo.rotateX(-Math.PI / 2);
  const pad = new THREE.Mesh(padGeo, padMat);
  pad.position.set(4.6, 0.04, -2.5);
  group.add(pad);

  // Side light rails flanking the Pit Box
  const railGeo = track(new THREE.BoxGeometry(0.18, 0.18, 16.5));
  const r1 = new THREE.Mesh(railGeo, neonGreenMat);
  r1.position.set(1.75, 0.12, -2.5);
  const r2 = new THREE.Mesh(railGeo, neonCyanMat);
  r2.position.set(7.45, 0.12, -2.5);
  group.add(r1, r2);

  // 3. Roadside 3D Pit Garage Pod & Nitrous Rig (x = +11.6)
  const podWallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.6 }));
  const podBase = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 3.6, 11.5)), podWallMat);
  podBase.position.set(11.6, 1.8, -2.5);
  group.add(podBase);

  const canopy = new THREE.Mesh(track(new THREE.BoxGeometry(8.8, 0.35, 11.8)), trussMat);
  canopy.position.set(8.6, 4.1, -2.5);
  group.add(canopy);

  // Glowing Emerald Under-Canopy Light Strip
  const lightStrip = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.14, 10.6)), neonGreenMat);
  lightStrip.position.set(6.5, 3.88, -2.5);
  group.add(lightStrip);

  // Twin Towering Nitrous / Fuel Tanks beside the Garage
  const tankMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0284c7,
    emissiveIntensity: 0.65,
    metalness: 0.75,
    roughness: 0.2,
  }));
  const tankGeo = track(new THREE.CylinderGeometry(0.55, 0.55, 3.2, 14));
  for (const tz of [-5.8, -4.4]) {
    const tank = new THREE.Mesh(tankGeo, tankMat);
    tank.position.set(9.2, 1.6, tz);
    group.add(tank);
  }

  // Stacked Racing Tires by the Pit Box
  const spareTireGeo = track(new THREE.CylinderGeometry(0.46, 0.46, 0.32, 14));
  const spareTireMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 }));
  for (let i = 0; i < 4; i++) {
    const st = new THREE.Mesh(spareTireGeo, spareTireMat);
    st.position.set(9.1, 0.18 + i * 0.33, 0.8);
    group.add(st);
  }

  // Volumetric Emerald Pit Bay Downlight Cones (zero shader-recompile cost!)
  const beamMat = trackMat(new THREE.MeshBasicMaterial({
    map: textures?.glowTex || null,
    color: 0x34d399,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  }));
  const coneGeo = track(new THREE.ConeGeometry(3.2, 4.2, 16, 1, true));
  for (const bz of [-5.2, -2.5, 0.2]) {
    const cone = new THREE.Mesh(coneGeo, beamMat);
    cone.position.set(5.4, 2.0, bz);
    group.add(cone);
  }

  group.userData = {
    pitNumber,
    beaconMat,
    neonGreenMat,
    neonCyanMat,
    beamMat,
    dispose: () => {
      geos.forEach((g) => g?.dispose?.());
      mats.forEach((m) => m?.dispose?.());
    },
  };

  return group;
}
