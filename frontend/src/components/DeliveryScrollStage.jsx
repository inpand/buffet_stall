import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowDown, PackageCheck } from "lucide-react";

const ROUTE_WAYPOINTS = [
  { name: "Coimbatore Hub", sub: "NH 544 • 0 km", hwy: "NH 544", km: 0 },
  { name: "Salem Junction", sub: "NH 544 → NH 79 • 160 km", hwy: "NH 79", km: 160 },
  { name: "Ulundurpet", sub: "NH 79 → NH 32 • 310 km", hwy: "NH 32", km: 310 },
  { name: "Chennai Mahal", sub: "Destination • 512 km", hwy: "NH 32", km: 512 },
];

const GMAPS_CBE_CHENNAI_URL =
  "https://www.google.com/maps/dir/Neelikonampalayam,+Coimbatore,+Tamil+Nadu+641014/Chennai,+Tamil+Nadu/";

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function createBeveledBox(w, h, d, radius = 0.07, segments = 3) {
  const shape = new THREE.Shape();
  const hw = w / 2 - radius;
  const hh = h / 2 - radius;
  shape.moveTo(-hw, -h / 2);
  shape.lineTo(hw, -h / 2);
  shape.absarc(hw, -hh, radius, -Math.PI / 2, 0, false);
  shape.lineTo(w / 2, hh);
  shape.absarc(hw, hh, radius, 0, Math.PI / 2, false);
  shape.lineTo(-hw, h / 2);
  shape.absarc(-hw, hh, radius, Math.PI / 2, Math.PI, false);
  shape.lineTo(-w / 2, -hh);
  shape.absarc(-hw, -hh, radius, Math.PI, Math.PI * 1.5, false);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d - radius * 2,
    bevelEnabled: true,
    bevelSegments: segments,
    steps: 1,
    bevelSize: radius,
    bevelThickness: radius,
  });
  geo.center();
  return geo;
}

function makeCorrugatedTex(baseHex, stripeHex, brandText) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 1024, 512);

  for (let x = 20; x < 1004; x += 26) {
    const g = ctx.createLinearGradient(x, 0, x + 26, 0);
    g.addColorStop(0, "rgba(0,0,0,0.20)");
    g.addColorStop(0.35, "rgba(255,255,255,0.14)");
    g.addColorStop(0.7, "rgba(0,0,0,0.06)");
    g.addColorStop(1, "rgba(0,0,0,0.18)");
    ctx.fillStyle = g;
    ctx.fillRect(x, 20, 26, 472);
  }

  ctx.fillStyle = "rgba(0, 0, 0, 0.20)";
  ctx.fillRect(0, 0, 1024, 20);
  ctx.fillRect(0, 492, 1024, 20);

  if (brandText) {
    ctx.fillStyle = stripeHex || "#8B1A2B";
    ctx.fillRect(64, 178, 896, 156);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 58px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(brandText, 512, 248);

    ctx.fillStyle = "#F5B800";
    ctx.font = "700 22px sans-serif";
    ctx.fillText("304 SS BUFFET STALLS  •  DEDICATED SOUTH INDIA FLEET", 512, 298);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createCorrugatedContainer(w, h, d, colorHex, darkMetalMat) {
  const group = new THREE.Group();
  const tex = makeCorrugatedTex(colorHex, null, null);
  const bodyMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.36,
    metalness: 0.26,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const postGeo = new THREE.BoxGeometry(0.13, h + 0.03, 0.13);
  [
    [-w / 2 + 0.06, d / 2 - 0.06],
    [-w / 2 + 0.06, -d / 2 + 0.06],
    [w / 2 - 0.06, d / 2 - 0.06],
    [w / 2 - 0.06, -d / 2 + 0.06],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(postGeo, darkMetalMat);
    post.position.set(px, 0, pz);
    group.add(post);
  });

  return { group, tex };
}

function createWheel(radius, width, tireMat, rimMat, darkMat) {
  const wg = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 32), tireMat);
  tire.rotation.x = Math.PI / 2;
  tire.castShadow = true;

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.02, 20),
    rimMat
  );
  rim.rotation.x = Math.PI / 2;

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, width + 0.05, 14),
    darkMat
  );
  hub.rotation.x = Math.PI / 2;

  for (let i = 0; i < 6; i++) {
    const angle = i * Math.PI / 3;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(radius * .065, radius * .065, width + .04, 6), darkMat);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(Math.cos(angle) * radius * .4, Math.sin(angle) * radius * .4, 0);
    wg.add(bolt);
  }
  wg.add(tire, rim, hub);
  return wg;
}

export default function DeliveryScrollStage({ progress }) {
  const mountRef = useRef(null);
  const [uiProgress, setUiProgress] = useState(0);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;
    const camera = new THREE.PerspectiveCamera(
      width < 560 ? 48 : 34,
      width / height,
      0.1,
      200
    );

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!context) {
      const fallback = requestAnimationFrame(() => setUiProgress(null));
      return () => cancelAnimationFrame(fallback);
    }
    const renderer = new THREE.WebGLRenderer({
      canvas, context,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    // Crisp Studio Lighting
    scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 0.72));
    const sun = new THREE.DirectionalLight(0xfff8ee, 1.9);
    sun.position.set(10, 18, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0003;
    sun.shadow.normalBias = 0.02;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 60;
    sun.shadow.camera.left = -20;
    sun.shadow.camera.right = 20;
    sun.shadow.camera.top = 16;
    sun.shadow.camera.bottom = -16;
    scene.add(sun);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.65);
    fillLight.position.set(-12, 8, -10);
    scene.add(fillLight);

    // Materials
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x181c24,
      roughness: 0.4,
      metalness: 0.68,
    });
    const cabBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x222834,
      metalness: 0.55,
      roughness: 0.24,
      clearcoat: 0.82,
    });
    const silverMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbe2ea,
      metalness: 0.9,
      roughness: 0.16,
      clearcoat: 0.5,
    });
    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x111318,
      roughness: 0.85,
      metalness: 0.08,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x091322,
      metalness: 0.92,
      roughness: 0.05,
      clearcoat: 1,
    });
    const cyanLoaderMat = new THREE.MeshPhysicalMaterial({
      color: 0x00a8e8,
      metalness: 0.36,
      roughness: 0.25,
      clearcoat: 0.72,
    });
    const yellowMat = new THREE.MeshStandardMaterial({
      color: 0xf5b800,
      roughness: 0.32,
      metalness: 0.35,
    });
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xffeaa7 });

    const disposableTex = [];

    // Ground Shadow Catcher (keeps CSS split-horizon razor sharp behind the truck)
    const shadowFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 80),
      new THREE.ShadowMaterial({ opacity: 0.32 })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    // =========================================================================
    // ACT 1 (0.00 -> 0.38): Side-Profile 18-Wheeler Semi-Truck on Split Horizon
    // =========================================================================
    const semiGroup = new THREE.Group();
    scene.add(semiGroup);

    const trailerTex = makeCorrugatedTex("#E9ECEF", "#8B1A2B", "VIJAY LOGISTICS");
    disposableTex.push(trailerTex);

    const trailerMat = new THREE.MeshStandardMaterial({
      map: trailerTex,
      roughness: 0.36,
      metalness: 0.22,
    });
    const trailerTopMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.4,
      metalness: 0.2,
    });

    const trailerBox = new THREE.Mesh(new THREE.BoxGeometry(7.8, 2.25, 1.85), [
      trailerTopMat,
      trailerTopMat,
      trailerTopMat,
      darkMetalMat,
      trailerMat,
      trailerMat,
    ]);
    trailerBox.position.set(-1.7, 2.02, 0);
    trailerBox.castShadow = true;
    trailerBox.receiveShadow = true;
    semiGroup.add(trailerBox);

    const trailerFrame = new THREE.Mesh(
      createBeveledBox(7.6, 0.18, 1.55, 0.03, 2),
      darkMetalMat
    );
    trailerFrame.position.set(-1.7, 0.84, 0);
    semiGroup.add(trailerFrame);

    const tractorChassis = new THREE.Mesh(
      createBeveledBox(3.8, 0.22, 1.45, 0.03, 2),
      darkMetalMat
    );
    tractorChassis.position.set(3.55, 0.72, 0);
    tractorChassis.castShadow = true;
    semiGroup.add(tractorChassis);

    const sleeperCab = new THREE.Mesh(
      createBeveledBox(1.75, 2.05, 1.78, 0.1, 3),
      cabBodyMat
    );
    sleeperCab.position.set(3.15, 1.85, 0);
    sleeperCab.castShadow = true;
    semiGroup.add(sleeperCab);

    const roofFairing = new THREE.Mesh(
      createBeveledBox(1.4, 0.36, 1.72, 0.08, 3),
      cabBodyMat
    );
    roofFairing.position.set(3.02, 2.98, 0);
    roofFairing.rotation.z = -0.18;
    semiGroup.add(roofFairing);

    const hood = new THREE.Mesh(
      createBeveledBox(1.32, 1.08, 1.66, 0.09, 3),
      cabBodyMat
    );
    hood.position.set(4.55, 1.38, 0);
    hood.rotation.z = -0.06;
    hood.castShadow = true;
    semiGroup.add(hood);

    const windshield = new THREE.Mesh(
      createBeveledBox(0.12, 0.68, 1.6, 0.02, 2),
      glassMat
    );
    windshield.position.set(4.06, 2.25, 0);
    windshield.rotation.z = 0.24;
    semiGroup.add(windshield);

    const sideWindow = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.56, 1.8), glassMat);
    sideWindow.position.set(3.45, 2.26, 0);
    semiGroup.add(sideWindow);

    const grille = new THREE.Mesh(
      createBeveledBox(0.1, 0.72, 1.25, 0.02, 2),
      silverMat
    );
    grille.position.set(5.21, 1.32, 0);
    semiGroup.add(grille);

    const frontBumper = new THREE.Mesh(
      createBeveledBox(0.22, 0.28, 1.76, 0.04, 2),
      silverMat
    );
    frontBumper.position.set(5.22, 0.76, 0);
    semiGroup.add(frontBumper);

    [-0.86, 0.86].forEach((sideZ) => {
      const stack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 2.35, 12),
        silverMat
      );
      stack.position.set(2.38, 2.2, sideZ * 0.92);
      semiGroup.add(stack);

      const tank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 1.15, 16),
        silverMat
      );
      tank.rotation.z = Math.PI / 2;
      tank.position.set(3.35, 0.68, sideZ * 0.98);
      semiGroup.add(tank);

      const mirror = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.36, 0.08),
        darkMetalMat
      );
      mirror.position.set(3.96, 2.15, sideZ * 1.06);
      semiGroup.add(mirror);

      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.28), ledMat);
      hl.position.set(5.22, 1.02, sideZ * 0.66);
      semiGroup.add(hl);
    });

    const semiWheels = [];
    [-4.85, -3.95, -3.05, 2.25, 3.15, 4.72].forEach((wx) => {
      [-0.82, 0.82].forEach((wz) => {
        const w = createWheel(0.45, 0.28, tireMat, silverMat, darkMetalMat);
        w.position.set(wx, 0.45, wz);
        semiGroup.add(w);
        semiWheels.push(w);
      });
    });

    // =========================================================================
    // ACT 2 (0.38 -> 0.62): Aerial Top-Down Cargo Ship & Container Grid
    // =========================================================================
    const aerialGroup = new THREE.Group();
    aerialGroup.visible = false;
    scene.add(aerialGroup);

    const hullMat = new THREE.MeshStandardMaterial({
      color: 0x162238,
      roughness: 0.55,
      metalness: 0.4,
    });
    const deckMat = new THREE.MeshStandardMaterial({
      color: 0x263248,
      roughness: 0.7,
      metalness: 0.2,
    });

    const shipHull = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.6, 15.5), hullMat);
    shipHull.position.set(0, 0.3, 0);
    shipHull.castShadow = true;
    shipHull.receiveShadow = true;
    aerialGroup.add(shipHull);

    const bowCone = new THREE.Mesh(new THREE.ConeGeometry(2.35, 3.2, 4), hullMat);
    bowCone.rotation.y = Math.PI / 4;
    bowCone.rotation.x = -Math.PI / 2;
    bowCone.scale.set(1, 1, 0.26);
    bowCone.position.set(0, 0.3, -9.2);
    aerialGroup.add(bowCone);

    const deckPlate = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 13.4), deckMat);
    deckPlate.position.set(0, 0.64, 0.4);
    aerialGroup.add(deckPlate);

    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.4, 1.6),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35 })
    );
    bridge.position.set(0, 1.35, 6.2);
    bridge.castShadow = true;
    aerialGroup.add(bridge);

    const palette = ["#C8102E", "#0F294A", "#EAECEF", "#15803D", "#F5B800"];
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 3; col++) {
        const cColor = palette[(row * 3 + col) % palette.length];
        const { group: cMesh, tex } = createCorrugatedContainer(
          1.15,
          0.9,
          2.1,
          cColor,
          darkMetalMat
        );
        disposableTex.push(tex);
        cMesh.position.set((col - 1) * 1.32, 1.12, -4.6 + row * 2.35);
        aerialGroup.add(cMesh);
      }
    }

    const wakeMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.32,
    });
    const wakeStreaks = [];
    for (let i = 0; i < 12; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const streak = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.02, 3.2 + (i % 3) * 1.4),
        wakeMat
      );
      streak.position.set(side * (2.6 + (i % 3) * 0.45), 0.04, -5 + i * 1.4);
      aerialGroup.add(streak);
      wakeStreaks.push(streak);
    }

    // =========================================================================
    // ACT 2B (0.56 -> 0.66): Sleek White Jet Airplane Flyover (diagonal pass)
    // =========================================================================
    const planeGroup = new THREE.Group();
    planeGroup.visible = false;
    scene.add(planeGroup);

    const planeMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      metalness: 0.25,
      roughness: 0.22,
      clearcoat: 0.8,
    });
    const fuselage = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.24, 3.8, 16),
      planeMat
    );
    fuselage.rotation.x = Math.PI / 2;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.9, 16), planeMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.z = 2.35;
    const mainWing = new THREE.Mesh(createBeveledBox(5.2, 0.06, 0.95, 0.02, 2), planeMat);
    mainWing.position.set(0, 0, 0.2);
    const tailWing = new THREE.Mesh(createBeveledBox(1.8, 0.05, 0.55, 0.02, 2), planeMat);
    tailWing.position.set(0, 0.08, -1.65);
    const tailFin = new THREE.Mesh(createBeveledBox(0.08, 0.85, 0.65, 0.02, 2), planeMat);
    tailFin.position.set(0, 0.48, -1.65);
    planeGroup.add(fuselage, nose, mainWing, tailWing, tailFin);

    // =========================================================================
    // ACT 3 (0.66 -> 1.00): Cyan Reach Stacker Loading Stacked Containers
    // =========================================================================
    const outcomeGroup = new THREE.Group();
    outcomeGroup.visible = false;
    scene.add(outcomeGroup);

    const stackGroup = new THREE.Group();
    stackGroup.position.set(2.55, 0, 0);
    outcomeGroup.add(stackGroup);

    const { group: navyContainer, tex: navyTex } = createCorrugatedContainer(
      3.45,
      1.65,
      1.65,
      "#0F294A",
      darkMetalMat
    );
    disposableTex.push(navyTex);
    navyContainer.position.set(-0.2, 0.83, 0);
    stackGroup.add(navyContainer);

    const { group: redContainer, tex: redTex } = createCorrugatedContainer(
      3.45,
      1.65,
      1.65,
      "#C8102E",
      darkMetalMat
    );
    disposableTex.push(redTex);
    redContainer.position.set(3.42, 0.83, 0);
    stackGroup.add(redContainer);

    const { group: whiteContainer, tex: whiteTex } = createCorrugatedContainer(
      3.45,
      1.65,
      1.65,
      "#EAECEF",
      darkMetalMat
    );
    disposableTex.push(whiteTex);
    stackGroup.add(whiteContainer);

    const stackerGroup = new THREE.Group();
    stackerGroup.position.set(-3.2, 0, 0);
    outcomeGroup.add(stackerGroup);

    const stackerChassis = new THREE.Mesh(
      createBeveledBox(3.8, 0.72, 1.8, 0.08, 3),
      cyanLoaderMat
    );
    stackerChassis.position.set(0, 0.88, 0);
    stackerChassis.castShadow = true;
    stackerGroup.add(stackerChassis);

    const counterweight = new THREE.Mesh(
      createBeveledBox(1.1, 1.15, 1.82, 0.08, 3),
      darkMetalMat
    );
    counterweight.position.set(-1.55, 1.25, 0);
    counterweight.castShadow = true;
    stackerGroup.add(counterweight);

    const engineHood = new THREE.Mesh(
      createBeveledBox(1.8, 0.65, 1.65, 0.06, 2),
      cyanLoaderMat
    );
    engineHood.position.set(-0.55, 1.45, 0);
    stackerGroup.add(engineHood);

    const opCabFrame = new THREE.Mesh(
      createBeveledBox(1.12, 1.08, 1.32, 0.06, 2),
      darkMetalMat
    );
    opCabFrame.position.set(0.62, 1.88, 0);
    opCabFrame.castShadow = true;
    stackerGroup.add(opCabFrame);

    const opCabGlass = new THREE.Mesh(
      createBeveledBox(1.16, 0.84, 1.18, 0.04, 2),
      glassMat
    );
    opCabGlass.position.set(0.65, 1.92, 0);
    stackerGroup.add(opCabGlass);

    const stackerWheels = [];
    [-0.92, 0.92].forEach((wz) => {
      const frontW = createWheel(0.66, 0.42, tireMat, darkMetalMat, darkMetalMat);
      frontW.position.set(1.32, 0.66, wz);
      const rearW = createWheel(0.52, 0.36, tireMat, darkMetalMat, darkMetalMat);
      rearW.position.set(-1.35, 0.52, wz);
      stackerGroup.add(frontW, rearW);
      stackerWheels.push(frontW, rearW);
    });

    const boomPivot = new THREE.Group();
    boomPivot.position.set(-1.25, 1.72, 0);
    stackerGroup.add(boomPivot);

    const outerBoom = new THREE.Mesh(
      createBeveledBox(3.8, 0.44, 0.52, 0.04, 2),
      darkMetalMat
    );
    outerBoom.position.set(1.9, 0, 0);
    outerBoom.castShadow = true;
    boomPivot.add(outerBoom);

    const innerBoomGroup = new THREE.Group();
    boomPivot.add(innerBoomGroup);

    const innerBoom = new THREE.Mesh(
      createBeveledBox(3.2, 0.32, 0.38, 0.03, 2),
      new THREE.MeshStandardMaterial({ color: 0x2d333f, roughness: 0.4, metalness: 0.6 })
    );
    innerBoom.position.set(1.6, 0, 0);
    innerBoom.castShadow = true;
    innerBoomGroup.add(innerBoom);

    const spreaderGroup = new THREE.Group();
    spreaderGroup.position.set(3.2, 0, 0);
    innerBoomGroup.add(spreaderGroup);

    const spreaderBar = new THREE.Mesh(
      createBeveledBox(3.55, 0.24, 1.72, 0.04, 2),
      yellowMat
    );
    spreaderBar.position.set(0, -0.22, 0);
    spreaderBar.castShadow = true;
    spreaderGroup.add(spreaderBar);

    const spreaderHead = new THREE.Mesh(
      createBeveledBox(0.95, 0.34, 0.85, 0.04, 2),
      darkMetalMat
    );
    spreaderHead.position.set(0, 0.02, 0);
    spreaderGroup.add(spreaderHead);

    [-1.68, 1.68].forEach((sx) => {
      [-0.78, 0.78].forEach((sz) => {
        const lock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 0.18), darkMetalMat);
        lock.position.set(sx, -0.34, sz);
        spreaderGroup.add(lock);
      });
    });

    // =========================================================================
    // Smooth Scroll Choreography Loop
    // =========================================================================
    // Keep the pickup head directly above the load, including on reverse scroll.
    const render = () => {
      const p = clamp01(progress.get());
      setUiProgress(p * 100);
      const road = p < .38;
      const sea = !road && p < .65;
      semiGroup.visible = road;
      aerialGroup.visible = sea;
      planeGroup.visible = sea && p >= .48;
      outcomeGroup.visible = !road && !sea;
      shadowFloor.visible = !sea;
      const fit = (span) => span / (2 * camera.aspect * Math.tan(camera.fov * Math.PI / 360));
      const fitHeight = (span) => span / (2 * Math.tan(camera.fov * Math.PI / 360));
      if (road) {
        const t = p / .38;
        const x = lerp(-1.25, 1.25, t);
        semiGroup.position.x = x;
        semiWheels.forEach(w => { w.rotation.z = -t * 32 / .45; });
        camera.position.set(lerp(4, -2, t), 2.8, Math.max(14, fit(16) + 1));
        camera.lookAt(x * .65, 1.7, 0);
      } else if (sea) {
        const t = (p - .38) / .27;
        const landscape = camera.aspect > 1;
        aerialGroup.rotation.y = landscape ? Math.PI / 2 : 0;
        aerialGroup.position.z = lerp(4, -5, t);
        wakeStreaks.forEach((streak, i) => {
          streak.position.z = (i * 1.4 + t * 22) % 16 - 8;
        });
        const fly = smoothstep(.48, .65, p);
        planeGroup.position.set(lerp(-12, 12, fly), 6.2, lerp(10, -10, fly));
        planeGroup.rotation.y = Math.PI * .72;
        const shipDistance = landscape
          ? Math.max(17, fit(18))
          : Math.max(17, fit(10), fitHeight(20));
        camera.position.set(lerp(-2, 2, t), shipDistance, 3);
        camera.lookAt(0, .5, 0);
      } else {
        const travel = smoothstep(.65, .81, p);
        const lower = smoothstep(.79, .9, p);
        const release = smoothstep(.9, .98, p);
        stackerGroup.position.x = -3.8 + 1.45 * travel - .55 * release;
        stackerWheels.forEach(w => { w.rotation.z = -(stackerGroup.position.x + 3.8) / w.children[0].geometry.parameters.radiusTop; });
        const x = 2.35 - 2.65 * (1 - travel);
        const y = 2.48 + 1.55 * (1 - lower);
        whiteContainer.position.set(x - stackGroup.position.x, y, 0);
        const dx = x - stackerGroup.position.x - boomPivot.position.x - release;
        const dy = y + .825 + .34 - boomPivot.position.y + release;
        boomPivot.rotation.z = Math.atan2(dy, dx);
        innerBoomGroup.position.x = Math.hypot(dx, dy) - spreaderGroup.position.x;
        spreaderGroup.rotation.z = -boomPivot.rotation.z;
        camera.position.set(lerp(-3, 2, travel), 4.1, Math.max(19, fit(16) + 2));
        camera.lookAt(.65, 3.15, 0);
      }
      renderer.render(scene, camera);
    };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = container;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    const unsubscribe = progress.on("change", render);
    resize();
    return () => {
      unsubscribe();
      observer.disconnect();
      scene.traverse(object => {
        object.geometry?.dispose();
        if (object.material) [object.material].flat().forEach(m => m.dispose());
      });
      sun.shadow.dispose();
      envTarget.dispose();
      pmrem.dispose();
      disposableTex.forEach(t => t.dispose());
      renderer.dispose();
      canvas.remove();
    };
  }, [progress]);

  if (uiProgress === null) return <h1 className="font-editorial px-8 pt-32 pb-10 text-5xl">Buffet stall delivery</h1>;
  const p = uiProgress;
  const act = p < 38 ? 0 : p < 65 ? 1 : 2;
  const km = Math.round(512 * smoothstep(40, 62, p));
  const hub = ROUTE_WAYPOINTS.filter(point => point.km <= km).at(-1);
  const curtain = 1 - smoothstep(1, 6, Math.min(Math.abs(p - 38), Math.abs(p - 65)));
  const titles = ["From Coimbatore", "On the move", "At your venue"];
  return (
    <div className="h-[500svh]">
      <div className="sticky top-0 h-svh overflow-hidden" style={{
        color: act === 1 ? "white" : "#18181b",
        background: [
          "linear-gradient(#faf8ef,#eae5d8 59%,#111c30 59%,#060d1a)",
          "radial-gradient(ellipse at center,#14687a,#09283f 58%,#051122)",
          "linear-gradient(#fffdf5,#eee8db 76%,#e2dbce 76%,#faf7ef)"
        ][act]
      }}>
        {act === 0 && <div className="absolute top-[64%] h-1 w-full opacity-50" style={{
          background: "repeating-linear-gradient(90deg,#fff 0 6vw,transparent 6vw 11vw)",
          backgroundPositionX: -p * 3 + "vw"
        }}/>}
        <div ref={mountRef} aria-hidden="true" className="absolute inset-0" />
        {act === 1 && <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(#051122_0%,#051122cc_21%,transparent_38%,transparent_70%,#051122_100%)]" />}
        <header className="absolute inset-x-[6%] top-[max(5rem,14svh)]">
          <p className="text-[10px] font-bold uppercase tracking-[.23em]" style={{color:act === 1 ? "#ffcf54" : "#981b32"}}>
            0{act+1} / 03 &nbsp; Vijay Buffet Stalls
          </p>
          <h1 key={act} className="font-editorial text-[min(10vw,8svh)] font-bold tracking-tight leading-tight">{titles[act]}</h1>
        </header>
        <div className="absolute inset-x-[6%] bottom-[5svh]" style={{color: act === 2 ? "#18181b" : "white"}}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5 text-sm font-semibold">
            {act === 0 && <span>Foam wrapped · Crate protected</span>}
            {act === 1 && <a className="inline-flex items-center gap-2 bg-[#06172b]/90 rounded-full px-4 py-2" href={GMAPS_CBE_CHENNAI_URL} target="_blank" rel="noreferrer">
              {hub.name} · {km} / 512 km <ArrowUpRight size={16}/>
            </a>}
            {act === 2 && <div className="flex gap-4 items-center text-xs">
              <Link to="/contact" className="flex items-center gap-2 rounded-full bg-[#a71630] px-4 py-3 text-white"><PackageCheck size={16}/>Book delivery</Link>
              <Link to="/customizer">3D Customizer</Link>
            </div>}
            <a href="#coverage" className="inline-flex items-center gap-2 text-xs">Delivery areas <ArrowDown size={14}/></a>
          </div>
          <div className="h-[2px] bg-current/20"><div className="h-full origin-left" style={{transform:"scaleX("+p/100+")",background:act===2?"#a71630":"#ffc645"}}/></div>
        </div>
        {curtain > 0 && <div aria-hidden="true" className="absolute inset-0 pointer-events-none flex">
          {[-1,1].map(side => <div key={side} className="relative w-1/2 overflow-hidden bg-[#81192c] text-[#fff6e4]" style={{transform:"translateX("+side*(1-curtain)*100+"%)"}}>
            <div className="absolute top-1/2 -translate-y-1/2 w-[200%] text-center font-editorial italic text-[9vw]" style={{left:side===1?"-100%":0}}>
              {p < 52 ? "Packed with care" : "Ready for service"}
            </div>
          </div>)}
        </div>}
      </div>
    </div>
  );
}
