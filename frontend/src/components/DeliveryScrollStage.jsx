import { createHandover } from "./deliveryHandover";
import { buildWorkshop } from "./deliveryWorkshop";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ArrowDown, MapPin, ShieldCheck, PackageCheck } from "lucide-react";
import { frameDelivery } from "./deliveryCamera";
import PackingDetails from "./PackingDetails";
import "../styles/delivery.css";

const DISPATCH = [
  [PackageCheck, "One shipment", "Your counter, jali panels and lighting travel together to the venue."],
  [ShieldCheck, "A level load", "The lifting head releases only once the crate sits flat on the truck bed."],
];

const CHAPTERS = [
  ["Workshop", "Ready for", "loading.", "We wrap each counter and protect its corners before lifting."],
  ["Dispatch", "On the", "road.", "Loose fittings stay separate from the polished steel to prevent scuffs."],
  ["Highway", "Care at", "every turn.", ""],
  ["Arrival", "At your", "venue.", "The truck stops in the forecourt. Scroll to open the rear doors."],
];

// Shared dimensions for both crates, the four twist locks and the trailer seat.
const LOAD = { length: 7.8, height: 2.25, depth: 1.85 };
const DECK = { x: -1.7, top: .93, lane: 7.3 };
const HALF = LOAD.height / 2;

// Interpolate scroll positions and scene times with a continuous velocity.
const beats = [
  [0,0], [.32,.39], [.45,.44], [.545,.505], [.64,.578],
  [.688,.633], [.763,.689], [.90,.826], [.953,.914], [.98,.97], [1,1],
];
function slope(i) {
  const a = beats[i], b = beats[i+1];
  return (b[1]-a[1]) / (b[0]-a[0]);
}
const rates = beats.map((_,i) => {
  if (!i) return slope(0);
  if (i === beats.length-1) return slope(i-1);
  return 2 / (1/slope(i-1) + 1/slope(i));
});
const arrivalStart = .76;
function unloadTime(progress) {
  return clamp01((progress-arrivalStart)/(1-arrivalStart));
}

function sceneTime(progress) {
  progress = Math.min(1, progress/arrivalStart);
  const i = Math.max(0, beats.findIndex(([x]) => x >= progress) - 1);
  const [x0,y0] = beats[i], [x1,y1] = beats[i+1];
  const dx = x1-x0, t = (progress-x0)/dx;
  return lerp(y0,y1,t*t*(3-2*t)) + dx*t*(1-t)*((1-t)*rates[i] - t*rates[i+1]);
}

function journeyAt(p) {
  const arrival = smoothstep(.84, .97, p);
  return {
    overhead: smoothstep(.57, .694, p) * (1 - arrival),
    arrival,
    route: smoothstep(.39, .985, p),
    chapter: p < .386 ? 0 : p < .633 ? 1 : p < .895 ? 2 : 3,
  };
}

// The flat ends join the yard and venue with zero slope and curvature.
function bend(x) {
  const angle = clamp01((x - 19) / 85) * Math.PI * 2;
  return 3.15 * Math.sin(angle) ** 3;
}

function headingAt(x) {
  return Math.atan2(bend(x + .05) - bend(x - .05), .1);
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * t * (t * (6 * t - 15) + 10);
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
    ctx.font = "800 55px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(brandText, 512, 248, 840);

    ctx.fillStyle = "#F5B800";
    ctx.font = "700 22px sans-serif";
    ctx.fillText("C O I M B A T O R E    /    T A M I L   N A D U", 512, 298);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function batchFittings(parent) {
  const sets = new Map();
  for (const child of parent.children) {
    if (!child.isMesh || child.isInstancedMesh || Array.isArray(child.material) ||
        !child.geometry.index || child.castShadow || child.receiveShadow) continue;
    if (!sets.has(child.material)) sets.set(child.material, []);
    sets.get(child.material).push(child);
  }
  for (const [material, parts] of sets) {
    if (parts.length < 3) continue;
    const shapes = parts.map(part => {
      part.updateMatrix();
      return part.geometry.applyMatrix4(part.matrix);
    });
    const merged = mergeGeometries(shapes);
    parent.add(new THREE.Mesh(merged, material));
    parent.remove(...parts);
    shapes.forEach(shape => shape.dispose());
  }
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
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
    scene.environmentIntensity = .68;
    roomEnv.dispose();

    // Crisp Studio Lighting
    scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 0.72));
    const sun = new THREE.DirectionalLight(0xfff1da, 2.15);
    sun.position.set(10, 18, 14);
    sun.castShadow = true;
    const shadowSize = width < 760 ? 1024 : 1536;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    sun.shadow.bias = -0.0003;
    sun.shadow.normalBias = 0.02;
    sun.shadow.radius = 3;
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
      color: 0x781528,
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
    const loaderMat = new THREE.MeshPhysicalMaterial({
      color: 0xb01b35,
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
    shadowFloor.position.y = -.025;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    // =========================================================================
    // Side-Profile 18-Wheeler Semi-Truck on Split Horizon
    // =========================================================================
    const semiGroup = new THREE.Group();
    scene.add(semiGroup);

    const trailerTex = makeCorrugatedTex("#E9ECEF", "#8B1A2B", "VIJAY BUFFET STALLS");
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

    const trailerBox = new THREE.Mesh(new THREE.BoxGeometry(LOAD.length, LOAD.height, LOAD.depth), [
      trailerTopMat,
      new THREE.MeshBasicMaterial({visible:false}),
      trailerTopMat,
      darkMetalMat,
      trailerMat,
      trailerMat,
    ]);
    trailerBox.position.set(DECK.x, DECK.top + HALF, 0);
    trailerBox.castShadow = true;
    trailerBox.receiveShadow = true;
    semiGroup.add(trailerBox);

    const trailerFrame = new THREE.Mesh(
      new THREE.BoxGeometry(LOAD.length, .03, LOAD.depth),
      darkMetalMat
    );
    trailerFrame.position.set(DECK.x, DECK.top - .015, 0);
    semiGroup.add(trailerFrame);
    box(semiGroup, darkMetalMat, LOAD.length, .21, 1.24, DECK.x, .795, 0);

    const tractorChassis = new THREE.Mesh(
      createBeveledBox(3.8, 0.22, 1.24, 0.03, 2),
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

    // A tinted windscreen catches a moving reflection as the camera passes the cab.
    const sky = document.createElement("canvas");
    sky.width = 512;
    sky.height = 256;
    const ctx = sky.getContext("2d");
    const glassGradient = ctx.createLinearGradient(0, 0, 24, 256);
    glassGradient.addColorStop(0, "#557084");
    glassGradient.addColorStop(.56, "#243644");
    glassGradient.addColorStop(.63, "#142331");
    glassGradient.addColorStop(1, "#0c141d");
    ctx.fillStyle = glassGradient;
    ctx.fillRect(0,0,512,256);
    ctx.fillStyle = "rgba(206,231,243,.12)";
    ctx.transform(1,0,-.52,1,0,0);
    for (const x of [98, 247, 502]) {
      ctx.fillRect(x,0,40,256);
      ctx.fillRect(x+49,0,7,256);
    }
    const reflection = new THREE.CanvasTexture(sky);
    reflection.colorSpace = THREE.SRGBColorSpace;
    reflection.wrapS = THREE.RepeatWrapping;
    disposableTex.push(reflection);
    const windscreenMat = new THREE.MeshPhysicalMaterial({
      map: reflection, metalness: .24, roughness: .23, clearcoat: 1, clearcoatRoughness: .13,
    });
    const windshield = new THREE.Mesh(
      createBeveledBox(0.12, 0.68, 1.6, 0.02, 2),
      glassMat
    );
    windshield.position.set(4.12, 2.28, 0);
    windshield.rotation.z = 0.12;
    semiGroup.add(windshield);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.54,.61), windscreenMat);
    pane.rotation.y = Math.PI / 2;
    pane.position.x = .083;
    windshield.add(pane);
    for (const side of [-1,1]) {
      const wiper = new THREE.Mesh(new THREE.BoxGeometry(.018,.021,.62), darkMetalMat);
      wiper.position.set(.098,-.226,.382*side);
      wiper.rotation.x = -.085;
      windshield.add(wiper);
    }

    const sideWindow = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.56, 1.8), windscreenMat);
    sideWindow.position.set(3.45, 2.26, 0);
    semiGroup.add(sideWindow);

    const grille = new THREE.Mesh(
      createBeveledBox(0.1, 0.72, 1.25, 0.02, 2),
      silverMat
    );
    grille.position.set(5.32, 1.38, 0);
    semiGroup.add(grille);

    const frontBumper = new THREE.Mesh(
      createBeveledBox(0.22, 0.28, 1.76, 0.04, 2),
      silverMat
    );
    frontBumper.position.set(5.34, 0.76, 0);
    semiGroup.add(frontBumper);

    [-0.86, 0.86].forEach((sideZ) => {
      const stack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 2.35, 12),
        silverMat
      );
      stack.position.set(2.38, 2.2, sideZ * 0.92);
      semiGroup.add(stack);

      const tank = new THREE.Mesh(
        new THREE.CylinderGeometry(.19, .19, .55, 16),
        silverMat
      );
      tank.rotation.z = Math.PI / 2;
      tank.position.set(3.93, 0.68, sideZ * 0.98);
      semiGroup.add(tank);

      const mirror = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.36, 0.08),
        darkMetalMat
      );
      mirror.position.set(3.96, 2.15, sideZ * 1.06);
      semiGroup.add(mirror);

      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.28), ledMat);
      hl.position.set(5.39, 1.13, sideZ * 0.81);
      semiGroup.add(hl);
    });

    // Soft contact darkening directly below the tyres and chassis.
    const contact = document.createElement("canvas");
    contact.width = contact.height = 128;
    const brush = contact.getContext("2d");
    const falloff = brush.createRadialGradient(64,64,1,64,64,64);
    falloff.addColorStop(0,"rgba(25,18,15,.76)");
    falloff.addColorStop(.54,"rgba(25,18,15,.41)");
    falloff.addColorStop(1,"rgba(25,18,15,0)");
    brush.fillStyle=falloff;
    brush.fillRect(0,0,128,128);
    const contactMap = new THREE.CanvasTexture(contact);
    disposableTex.push(contactMap);
    const contactMat = new THREE.MeshBasicMaterial({map:contactMap, transparent:true, depthWrite:false});
    function contactPatch(x,z,w,d) {
      const patch = new THREE.Mesh(new THREE.PlaneGeometry(w,d),contactMat);
      patch.rotation.x = -Math.PI/2;
      patch.position.set(x,.009,z);
      patch.renderOrder = 3;
      semiGroup.add(patch);
    }
    contactPatch(0,0,13.4,2.8);
    const semiWheels = [];
    [-4.95, -3.98, -3.01, 2.16, 3.13, 4.74].forEach((wx) => {
      [-0.82, 0.82].forEach((wz) => {
        const w = createWheel(0.45, 0.28, tireMat, silverMat, darkMetalMat);
        w.position.set(wx, 0.45, wz);
        semiGroup.add(w);
        contactPatch(wx,wz,1.05,.52);
        semiWheels.push(w);
      });
    });

    // =========================================================================
    // Model small fittings in the same coordinate system as the cab.
    function box(parent, material, w, h, d, x, y, z) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    }
    const paint = color => new THREE.MeshStandardMaterial({ color, roughness: .78 });
    const ivory = paint(0xfff4d9);
    const brass = paint(0xb48745);
    const red = paint(0x99172e);
    // Roof seams and corner strips remain visible in the overhead shot.
    const roofTrim = paint(0xb5bdc3);
    for (let rib = -14; rib <= 14; rib++) {
      box(trailerBox, roofTrim, .035, .015, LOAD.depth - .18, rib * .26, HALF, 0);
    }
    const lockX = LOAD.length / 2 - .085;
    const lockZ = LOAD.depth / 2 - .085;
    for (const side of [-1, 1]) {
      // Recessed end doors, locking rods and corner rails travel with the load.
      const end = side * (LOAD.length / 2 + .008);
      if (side > 0) for (const z of [-.67,-.21,.21,.67]) {
        box(trailerBox, silverMat, .045, LOAD.height - .18, .04, end, 0, z);
        box(trailerBox, darkMetalMat, .06, .055, .16, end, -.48, z);
      }
      for (const y of [-HALF + .045, HALF - .045]) {
        box(trailerBox, silverMat, LOAD.length, .09, .025, 0, y, side * LOAD.depth / 2);
      }
      for (const x of [-lockX, lockX]) {
        box(trailerBox, darkMetalMat, .16, LOAD.height, .16, x, 0, side * lockZ);
        box(trailerBox, brass, .17, .105, .17, x, HALF - .053, side * lockZ);
      }
      box(semiGroup, brass, 1.68, .06, .02, 3.16, 1.77, side * .9);
      box(semiGroup, silverMat, .23, .045, .04, 3.18, 1.9, side * .9);
      box(semiGroup, silverMat, .64, .06, .23, 3.92, .445, side * .86);
      box(semiGroup, darkMetalMat, .07, .4, .31, -5.5, .57, side * .82);
      for (let i = 0; i < 12; i++) {
        box(semiGroup, i % 2 ? red : ivory, .52, .072, .03, -5.27 + i * .65, .83, side * .92);
      }
    }
    for (let i = 0; i < 6; i++) box(semiGroup, darkMetalMat, .035, .066, 1.02, 5.38, 1.12 + i * .105, 0);
    box(semiGroup, yellowMat, .025, .15, .52, 5.465, .76, 0);
    box(semiGroup, darkMetalMat, .04, .68, .045, 4.185, 2.28, 0).rotation.z = .12;
    for (const side of [-1,1]) {
      box(semiGroup, darkMetalMat, .09, .27, .31, 5.32, 1.13, .7 * side);
      box(semiGroup, silverMat, .055, .095, .28, 3.91, 2.16, side * .98);
      box(semiGroup, darkMetalMat, .12, .34, .14, 3.94, 2.19, side * 1.1);
      box(semiGroup, ledMat, .05, .06, .1, 3.995, 2.73, side * .59);
    }

    // Trim, running lights and wheel wells are attached to the moving cab.
    const markerLight = new THREE.MeshBasicMaterial({color:0xffb13d});
    for (const side of [-1,1]) {
      box(semiGroup, silverMat, .11, .038, .76, 4.03, 2.67, .4 * side);
      box(semiGroup, brass, .04, .044, .74, 5.315, 1.77, .39 * side);
      box(semiGroup, markerLight, .046, .048, .235, 5.41, 1.265, .7 * side);
      box(semiGroup, darkMetalMat, .036, .23, .26, 5.444, .76, .65 * side);
      box(semiGroup, ledMat, .028, .06, .17, 5.47, .765, .65 * side);
      box(semiGroup, silverMat, .62, .045, .16, 3.94, .31, .86 * side);
      for (const x of [-5.4,-2.48,.12,1.93]) {
        box(semiGroup, markerLight, .085, .067, .035, x, .855, .945 * side);
      }
      const arch = new THREE.Mesh(new THREE.TorusGeometry(.505,.042,8,36,Math.PI), cabBodyMat);
      arch.position.set(4.74,.45,.955 * side);
      semiGroup.add(arch);
      const mudguard = box(semiGroup, tireMat, .085, .45, .31, 4.19,.4,.81*side);
      mudguard.rotation.z = -.12;
    }
    box(semiGroup, darkMetalMat, .1, .24, 1.25, 5.25, .535, 0);
    box(semiGroup, silverMat, .08, .03, 1.12, 5.309, .53, 0);
    for (let i=-2;i<=2;i++) {
      box(semiGroup, markerLight,.055,.045,.095,3.705,3.025,i*.31);
    }
    // The road stays in world space throughout the orbit.
    scene.fog = new THREE.Fog(0xf9f6ed, 125, 165);
    const road = new THREE.Group();
    scene.add(road);
    // Tile fine asphalt aggregate in road coordinates so it moves with the markings.
    const asphalt = paint(0x252831);
    const grit = new Uint8Array(256*256*4);
    let seed = 1627;
    for (let i=0; i<grit.length; i+=4) {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      const z = (i/4 % 256)/255;
      const wear = Math.exp(-((Math.abs(z-.5)-.16)**2)/.0018);
      const value = 153 + (seed >>> 26) + 28*wear;
      grit[i]=grit[i+1]=grit[i+2]=value;
      grit[i+3]=255;
    }
    const aggregate = new THREE.DataTexture(grit,256,256);
    aggregate.wrapS = THREE.RepeatWrapping;
    aggregate.generateMipmaps = true;
    aggregate.minFilter = THREE.LinearMipmapLinearFilter;
    aggregate.magFilter = THREE.LinearFilter;
    aggregate.anisotropy = 4;
    aggregate.needsUpdate = true;
    asphalt.map = aggregate;
    disposableTex.push(aggregate);
    // Generate the asphalt and edge paint from one centerline.
    function strip(material, offset, width, y) {
      const vertices = [];
      const triangles = [];
      const uv = [];
      for (let i = 0; i <= 400; i++) {
        const x = i * .5 - 40;
        const angle = headingAt(x);
        for (const edge of [offset - width / 2, offset + width / 2]) {
          uv.push(x / width, .5 + (edge-offset)/width);
          vertices.push(x - edge * Math.sin(angle), y, bend(x) + edge * Math.cos(angle));
        }
        const j = i * 2;
        if (i) triangles.push(j-2,j-1,j, j,j-1,j+1);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
      geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      geometry.setIndex(triangles);
      geometry.computeVertexNormals();
      const ribbon = new THREE.Mesh(geometry, material);
      ribbon.receiveShadow = material === asphalt;
      road.add(ribbon);
    }
    strip(asphalt, 0, 5.1, -.005);
    for (const side of [-1, 1]) {
      strip(ivory, side * 2.28, .045, .005);
      strip(brass, side * 2.45, .06, .005);
    }
    function markerRow(material, w, h, d, y, offset) {
      const row = new THREE.InstancedMesh(new THREE.BoxGeometry(w,h,d), material, 132);
      const transform = new THREE.Matrix4();
      for (let i = 0; i < row.count; i++) {
        const x = Math.floor(i/2) * 3 - 39;
        const angle = headingAt(x);
        const edge = i % 2 ? offset : -offset;
        transform.makeRotationY(-angle);
        transform.setPosition(x - edge * Math.sin(angle), y, bend(x) + edge * Math.cos(angle));
        row.setMatrixAt(i, transform);
      }
      road.add(row);
    }
    markerRow(ivory, 1.1, .012, .045, .008, 1.72);
    markerRow(ivory, .13, .34, .13, .17, 2.72);
    markerRow(red, .14, .1, .14, .26, 2.72);

    // Fade only the road, never the vehicle materials shared by the posts.
    const laneMaterials = new Map();
    road.traverse(mesh => {
      if (!mesh.isMesh) return;
      if (!laneMaterials.has(mesh.material)) {
        const copy = mesh.material.clone();
        copy.transparent = true;
        laneMaterials.set(mesh.material, copy);
      }
      mesh.material = laneMaterials.get(mesh.material);
    });
    asphalt.dispose();

    // The hall comes into view on the final bend.
    const hall = new THREE.Group();
    scene.add(hall);
    const stone = paint(0xba906b);
    const door = paint(0x381520);
    const foliage = paint(0x143c30);
    const bronze = new THREE.MeshStandardMaterial({color:0xab682a, metalness:.64, roughness:.34});
    const limestone = paint(0xead5b6);
    // Backlit glazing with a warm pool of light under each arch.
    const windowCanvas = document.createElement("canvas");
    windowCanvas.width = 256;
    windowCanvas.height = 384;
    const glassCtx = windowCanvas.getContext("2d");
    const glow = glassCtx.createRadialGradient(128, 60, 5, 128, 60, 330);
    glow.addColorStop(0, "#ffe6a4");
    glow.addColorStop(.36, "#cc8049");
    glow.addColorStop(1, "#38202c");
    glassCtx.fillStyle = glow;
    glassCtx.fillRect(0, 0, 256, 384);
    for (let i = 0; i < 32; i++) {
      glassCtx.fillStyle = i % 2 ? "#41142722" : "#fff3c91a";
      glassCtx.fillRect(i * 8, 0, 8, 384);
    }
    const windowTex = new THREE.CanvasTexture(windowCanvas);
    windowTex.colorSpace = THREE.SRGBColorSpace;
    disposableTex.push(windowTex);
    const litGlass = new THREE.MeshBasicMaterial({map:windowTex, toneMapped:false});
    const facade = box(hall, stone, 18, 5.65, 2.55, 0, 2.825, -1);
    facade.receiveShadow = true;
    box(hall, bronze, 18.6, .22, 3.2, 0, 5.55, -.86).castShadow = true;
    box(hall, door, 18.35, .32, .22, 0, 5.34, .51);
    box(hall, limestone, 18.9, .09, 3.55, 0, .045, .92).receiveShadow = true;
    for (let j = -30; j <= 30; j++) {
      box(hall, brass, .095, .24, .13, j * .295, 5.34, .65);
    }
    box(hall, ivory, 18.4, .17, 1.02, 0, 5.31, .03);
    box(hall, brass, 18.3, .055, .91, 0, 5.12, .02);
    box(hall, stone, 18.7, .16, 2.4, 0, .08, .72);
    for (let i=-2; i<=3; i++) {
      const x = i * 3.5 - 1.75;
      box(hall, ivory, .26, 4.78, .45, x, 2.65, .4);
      box(hall, brass, .44, .16, .56, x, 4.95, .4);
      box(hall, stone, .54, .46, .59, x, .36, .43);
      box(hall, brass, .16, .57, .26, x, 3.12, .74);
      box(hall, ledMat, .172, .45, .275, x, 3.12, .74);
    }
    box(hall, ivory, 18.5, .32, .85, 0, 5.75, 0);
    box(hall, brass, 18.6, .08, .9, 0, 5.9, 0);
    for (let i = -2; i <= 2; i++) {
      const x = i * 3.5;
      box(hall, door, 2.5, 3.15, .1, x, 1.575, .31);
      for (const side of [-1, 1]) {
        const center = x + side * .605;
        box(hall, litGlass, 1.09, 2.45, .04, center, 1.83, .39);
        box(hall, bronze, .04, 2.45, .06, center, 1.83, .43);
        box(hall, brass, .045, .55, .1, x + side * .135, 1.58, .47);
        for (const y of [.59, 1.19, 2.4, 3.05]) {
          box(hall, bronze, 1.14, .045, .06, center, y, .44);
        }
      }
      const trim = new THREE.Mesh(new THREE.TorusGeometry(1.45,.045,8,48,Math.PI), bronze);
      trim.position.set(x, 3.15, .42);
      hall.add(trim);
      const fan = new THREE.Mesh(new THREE.CircleGeometry(1.25, 40, 0, Math.PI), door);
      fan.position.set(x, 3.15, .37);
      hall.add(fan);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.31, .085, 8, 40, Math.PI), ivory);
      arch.position.set(x, 3.15, .41);
      hall.add(arch);
      for (const side of [-1, 1]) {
        box(hall, ivory, .17, 3.15, .24, x + side * 1.31, 1.575, .41);
        box(hall, brass, .04, 3.12, .08, x + side * .55, 1.56, .39);
      }
      for (let j = 1; j < 8; j++) {
        const spoke = box(hall, brass, 1.24, .035, .04, x, 3.15, .4);
        spoke.rotation.z = j * Math.PI / 8;
        spoke.translateX(.62);
      }
      box(hall, brass, 2.5, .06, .08, x, 3.15, .39);
    }
    // Projecting entrance canopy, soffit lights and tapered planters.
    box(hall, bronze, 4.45, .2, 2.38, 0, 4.86, 1.41).castShadow = true;
    box(hall, door, 4.36, .36, .18, 0, 4.65, 2.48);
    box(hall, ledMat, 4.4, .035, .2, 0, 4.47, 2.49);
    for (const side of [-1,1]) {
      box(hall, limestone,.28,4.4,.28,side*1.92,2.3,2.29).castShadow = true;
      for (const y of [.42,4.32]) box(hall,bronze,.44,.33,.44,side*1.92,y,2.29);
    }
    for (const x of [-8.5, -5.25, 5.25, 8.5]) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(.48,.32,.72,24), bronze);
      pot.position.set(x,.52,1.34);
      pot.castShadow = true;
      hall.add(pot);
      for (let tier = 0; tier < 3; tier++) {
        const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(.62 - tier * .12, 1), foliage);
        crown.scale.y = 1.14;
        crown.position.set(x,1.36 + tier * .65,1.34);
        crown.rotation.y = tier * .8;
        crown.castShadow = true;
        hall.add(crown);
      }
    }

    // Raised central pavilion and matching corner towers above the entrance.
    for (const x of [-7, 0, 7]) {
      const center = x === 0;
      const radius = center ? 2.2 : 1.24;
      const roofY = center ? 7.52 : 6.92;
      const width = radius*2.18;
      box(hall,stone,width,roofY-5.86,2.35,x,(5.86+roofY)/2,-.38);
      box(hall,door,width-.18,roofY-6.1,.14,x,(6+roofY)/2,.83);
      for(let j=-3;j<=3;j++) {
        box(hall,limestone,.085,roofY-6,.18,x+j*width/7,(6+roofY)/2,.97);
      }
      for(const y of [6, roofY]) {
        box(hall,limestone,width+.38,.16,2.85,x,y,-.3);
        box(hall,bronze,width+.46,.08,2.94,x,y+.1,-.3);
      }
      const dome = new THREE.Mesh(new THREE.SphereGeometry(radius,40,20,0,Math.PI*2,0,Math.PI/2),limestone);
      dome.position.set(x,roofY+.14,-.32);
      dome.scale.y = .8;
      hall.add(dome);
      for(let k=0;k<12;k++) {
        const band = new THREE.Mesh(new THREE.TorusGeometry(radius+.014,.029,6,36,Math.PI),brass);
        band.position.copy(dome.position);
        band.scale.y = .8;
        band.rotation.y = k*Math.PI/12;
        hall.add(band);
      }
      const peak = new THREE.Mesh(new THREE.ConeGeometry(.18,.8,20),bronze);
      peak.position.set(x,roofY+radius*.8+.49,-.32);
      hall.add(peak);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(.17,16,10),brass);
      finial.position.set(x,roofY+radius*.8+.22,-.32);
      hall.add(finial);
    }
    for(let j=0;j<3;j++) {
      box(hall,limestone,6.4-j*.5,.07,1.95-j*.4,0,.035+j*.07,2.47-j*.2);
    }
    for(const side of [-1,1]) {
      for(let i=0;i<4;i++) {
        const x = side*(3.65+i*.97);
        box(hall,bronze,.15,.76,.15,x,.38,3);
        box(hall,ledMat,.2,.32,.2,x,.9,3);
        box(hall,brass,.29,.07,.29,x,1.08,3);
      }
    }

    // Reach stacker and factory
    // =========================================================================
    const outcomeGroup = new THREE.Group();
    outcomeGroup.visible = false;
    scene.add(outcomeGroup);

    const factory = new THREE.Group();
    outcomeGroup.add(factory);
    const dockHeight = 1.05;
    buildWorkshop(factory, box, disposableTex, dockHeight);
    batchFittings(factory);

    const stackerGroup = new THREE.Group();
    stackerGroup.position.set(-6.55, 0, DECK.lane / 2);
    outcomeGroup.add(stackerGroup);

    const stackerChassis = new THREE.Mesh(
      createBeveledBox(3.8, 0.72, 1.8, 0.08, 3),
      loaderMat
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
      loaderMat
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
    for (const side of [-1, 1]) {
      box(stackerGroup, glassMat, .91, .74, .04, .62, 1.94, .67 * side);
      box(stackerGroup, silverMat, .052, .77, .05, .51, 1.94, .69 * side);
      box(stackerGroup, silverMat, .62, .06, .26, 0, .55, .99 * side);
      for (let i = 0; i < 5; i++) {
        box(stackerGroup, darkMetalMat, .055, .36, .03, -1.25 + i * .13, 1.46, .83 * side);
      }
    }
    box(stackerGroup, yellowMat, .22, .13, .22, .38, 2.49, .42);


    const loaderWheels = [];
    [-0.92, 0.92].forEach((wz) => {
      const frontW = createWheel(0.66, 0.42, tireMat, silverMat, darkMetalMat);
      frontW.position.set(1.32, 0.66, wz);
      const rearW = createWheel(0.52, 0.36, tireMat, silverMat, darkMetalMat);
      rearW.position.set(-1.35, 0.52, wz);
      stackerGroup.add(frontW, rearW);
      loaderWheels.push([frontW,.66], [rearW,.52]);

    });

    const turret = new THREE.Group();
    turret.position.set(-1.25, 2.72, 0);
    box(stackerGroup, darkMetalMat, .68, 1.21, .7, -1.25, 2.18, 0);
    stackerGroup.add(turret);
    const boomPivot = new THREE.Group();
    turret.add(boomPivot);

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
    outcomeGroup.add(spreaderGroup);

    // The lifting head swivels independently so its rails stay parallel to the load.
    for (const z of [-lockZ, lockZ]) {
      box(spreaderGroup, yellowMat, LOAD.length, .16, .16, 0, -.12, z);
      for (const x of [-lockX, lockX]) {
        box(spreaderGroup, darkMetalMat, .17, .12, .17, x, -.26, z);
      }
    }
    for (const x of [-lockX, 0, lockX]) {
      box(spreaderGroup, yellowMat, .22, .2, LOAD.depth, x, -.09, 0);
    }
    box(spreaderGroup, yellowMat, LOAD.length, .23, .25, 0, 0, 0);
    box(spreaderGroup, darkMetalMat, .56, .38, .54, -3.49, .07, 0);

    const handover = createHandover({
      truck:semiGroup, container:trailerBox, load:LOAD, deck:DECK, box,
      batch:batchFittings, ease:smoothstep, metal:silverMat, dark:darkMetalMat,
      white:trailerTopMat, gold:brass, red, light:ledMat,
    });
    [hall, semiGroup, trailerBox, stackerGroup, spreaderGroup, ...semiWheels].forEach(batchFittings);
    semiGroup.children.filter(child => child.material === contactMat).forEach(child => { child.renderOrder = 3; });
    // Isolate yard materials so the background can dissolve without dimming the cab.
    const yardMaterials = new Map();
    outcomeGroup.traverse(mesh => {
      if (!mesh.isMesh) return;
      if (!yardMaterials.has(mesh.material)) {
        const copy = mesh.material.clone();
        copy.transparent = true;
        yardMaterials.set(mesh.material, copy);
      }
      mesh.material = yardMaterials.get(mesh.material);
    });
    // The loading yard and destination share one travel offset with the wheels.
    const render = (progress) => {
      setUiProgress(Math.round(progress * 10000) / 10000);
      const p = sceneTime(progress);
      const unloading = unloadTime(progress);
      const departure = 18 * smoothstep(.90,.986,unloading);
      handover(unloading,departure);
      const { overhead, route } = journeyAt(p);
      const approach = smoothstep(0,.087,p);
      const engage = smoothstep(.081,.107,p);
      const lift = smoothstep(.11,.166,p);
      const transfer = smoothstep(.166,.218,p);
      const lower = smoothstep(.287,.338,p);
      const unlock = smoothstep(.34,.36,p);
      const returnArm = smoothstep(.36,.39,p);
      const swing = smoothstep(.214,.285,p);
      const depart = smoothstep(.39,.505,p);
      const travel = route * 118 + 9 * smoothstep(.87,.985,p);
      const bay = -9.8;
      const arrival = smoothstep(.176, .265, p);
      const truckX = bay - DECK.x + depart * 2.8 - 26 * (1 - arrival);
      const pathZ = bend(travel);
      outcomeGroup.position.x = -travel;
      const yardOpacity = 1 - smoothstep(.39,.405,p);
      outcomeGroup.visible = yardOpacity > 0;
      yardMaterials.forEach(material => { material.opacity = yardOpacity; });
      semiGroup.position.set(truckX + departure, 0, DECK.lane + pathZ);
      semiGroup.rotation.y = -headingAt(travel);
      const steering = headingAt(travel + 4.74) - headingAt(travel);
      semiWheels.forEach(w => {
        if (w.position.x > 4) w.rotation.y = -steering;
        w.rotation.z = -(truckX + travel + departure) / .45;
      });

      // Back clear of the stack, steer forward through an arc, then reach across
      // the waiting trailer. The chassis and spreader have independent yaw.
      const entry = -Math.max(31, camera.aspect * 16) * (1 - approach);
      const turn = 1.32 * (swing - returnArm * .38);
      const turnRadius = 2.84;
      const back = (bay - 1.55) * transfer;
      const chassisX = entry - 6.55 + back + turnRadius * Math.sin(turn);
      const chassisZ = turnRadius * (1 - Math.cos(turn));
      stackerGroup.position.set(chassisX, 0, chassisZ);
      stackerGroup.rotation.y = -turn;
      loaderWheels.forEach(([wheel, radius]) => {
        const arc = (turnRadius - wheel.position.z) * turn;
        wheel.rotation.z = -(entry + back + arc) / radius;
      });

      const loadX = bay * transfer + 1.6 * Math.sin(Math.PI * swing);
      const yaw = -.71 * Math.sin(Math.PI * swing);
      const bottom = lerp(lerp(dockHeight, 3.95, lift), DECK.top, lower);
      const z = DECK.lane * swing;
      trailerBox.position.set(p < .338 ? loadX - truckX : DECK.x, bottom + HALF, z - DECK.lane);
      trailerBox.rotation.y = yaw;
      const headX = entry + loadX - 1.4 * returnArm;
      const headZ = z - 3.3 * returnArm;
      const headY = bottom + LOAD.height + .32 + .68 * (1 - engage) + unlock * .94;
      spreaderGroup.position.set(headX, headY, headZ);
      spreaderGroup.rotation.y = yaw;
      const dx = headX - 3.49 * Math.cos(yaw) - chassisX - turret.position.x * Math.cos(turn);
      const dz = headZ + 3.49 * Math.sin(yaw) - chassisZ - turret.position.x * Math.sin(turn);
      const dy = headY + .07 - turret.position.y;
      turret.rotation.y = turn - Math.atan2(dz, dx);
      boomPivot.rotation.z = Math.atan2(dy, Math.hypot(dx, dz));
      const reach = Math.hypot(dx, dy, dz);
      innerBoomGroup.position.x = reach - 3.2;

      road.position.set(truckX - travel, 0, DECK.lane);
      const laneAlpha = smoothstep(.44,.477,p) * (1 - smoothstep(.925,.964,p));
      road.visible = laneAlpha > 0;
      laneMaterials.forEach(material => { material.opacity = laneAlpha; });
      shadowFloor.material.opacity = .29 * (1 - laneAlpha);

      hall.visible = travel > 70;
      hall.position.set(truckX + 119 - travel, 0, DECK.lane - 10.8);

      frameDelivery(camera, p + unloading * .32, {
        truckX, lane: DECK.lane, follow: smoothstep(.39,.414,p),
        offset: pathZ, roadHeading: headingAt(travel), overhead,
      });
      // Fade the road into the backdrop behind the cab in the low tracking shot.
      const haze = smoothstep(.458,.518,p) * (1 - smoothstep(.58,.625,p))
        + smoothstep(.663,.69,p) * (1 - smoothstep(.698,.738,p));
      scene.fog.near = lerp(125, 19, haze);
      scene.fog.far = lerp(165, 41, haze);
      reflection.offset.x = .44 * Math.atan2(camera.position.x - truckX, Math.max(1, camera.position.z - DECK.lane - pathZ))
        + .22 * semiGroup.rotation.y;
      renderer.render(scene, camera);
    };

    // Frame-rate independent damping for wheel ticks, keyboard jumps and reverse scrolling.
    let current = clamp01(progress.get());
    let targetProgress = current;
    let velocity = 0;
    let frame = 0;
    let previous = 0;
    const tick = now => {
      const dt = Math.min(64, Math.max(1, now - previous));
      previous = now;
      // Exact critically damped response. Preserve velocity across small wheel events.
      const omega = 1 / 67;
      const delta = current - targetProgress;
      const slope = velocity + omega * delta;
      const decay = Math.exp(-omega * dt);
      current = clamp01(targetProgress + (delta + slope * dt) * decay);
      velocity = (velocity - omega * slope * dt) * decay;
      if (Math.abs(current - targetProgress) < .00008) {
        current = targetProgress;
        velocity = 0;
      }
      render(current);
      frame = current === targetProgress ? 0 : requestAnimationFrame(tick);
    };
    const onProgress = value => {
      targetProgress = clamp01(value);
      if (velocity * (targetProgress - current) < 0) velocity = 0;
      if (!frame) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = container;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      render(current);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    const unsubscribe = progress.on("change", onProgress);
    resize();
    return () => {
      unsubscribe();
      cancelAnimationFrame(frame);
      observer.disconnect();
      scene.traverse(object => {
        if (object.isInstancedMesh) object.dispose();
        object.geometry?.dispose();
        if (object.material) [object.material].flat().forEach(m => m.dispose());
      });
      yardMaterials.forEach((_, original) => original.dispose());
      sun.shadow.dispose();
      envTarget.dispose();
      pmrem.dispose();
      disposableTex.forEach(t => t.dispose());
      renderer.dispose();
      canvas.remove();
    };
  }, [progress]);

  if (uiProgress === null) return <h1 className="font-editorial px-8 pt-32 pb-10 text-5xl">Buffet stall delivery by road</h1>;
  const unloading = unloadTime(uiProgress);
  const p = sceneTime(uiProgress);
  const { chapter } = journeyAt(p);
  const [label, title, accent, caption] = unloading > .71
    ? ["Arrival", "At the", "mandapam.", unloading > .956 ? "Your buffet stall is in place at the entrance." : "The counter rolls into place at the entrance."]
    : unloading > .12
    ? ["Arrival", "Unloading", "your stall.", "The rear doors open and the lift lowers your counter to the ground."]
    : p < .166 ? ["Workshop", "At our", "factory.", "Your buffet stall starts its journey at our Coimbatore workshop."] : CHAPTERS[chapter];

  const panel = smoothstep(.398,.41,p) * (1 - smoothstep(.431,.44,p));
  const packing = clamp01((p - .674) / .132);
  const notesFade = chapter === 1
    ? smoothstep(.489,.516,p) * (1 - smoothstep(.56,.584,p))
    : smoothstep(.651,.685,p) * (1 - smoothstep(.797,.824,p));
  const textFade = Math.min(...[.386,.633,.895].map(at => smoothstep(0,.029,Math.abs(p-at))));
  const detail = [
    1 - smoothstep(.322,.38,p),
    smoothstep(.488,.517,p) * (1 - smoothstep(.56,.584,p)),
    notesFade,
    smoothstep(.952,.985,p),
  ][chapter];
  const heading = chapter === 3 ? smoothstep(.946,.982,unloading) :
    chapter === 1 ? textFade * (1 - smoothstep(.567,.60,p)) : textFade;

  return (
    <section className="h-[1080svh]" aria-label="Road delivery from workshop to venue">
      <div className="delivery-scene sticky top-0 h-svh overflow-hidden" data-chapter={chapter} style={{ "--detail": detail, "--notes": notesFade, "--heading": heading }}>
        <div className="delivery-type" aria-hidden="true" style={{ transform: "translateX(" + (8 - Math.max(0, p - .39)*116) + "vw)", opacity: 1 - smoothstep(.84,.94,p) }}>VIJAY BUFFET STALLS</div>
        <div ref={mountRef} aria-hidden="true" className="absolute inset-0" />
        {panel > 0 && (
          <aside className="dispatch-load" aria-label="What travels with your stall"
            style={{transform:"translateY(" + (1-panel)*100 + "%)"}}>
            {[
              ["Steel counters", "Foam protects the polished finish."],
              ["Jali panels", "Corner guards cushion the edges."],
              ["LED signage", "Bracing limits movement in transit."],
            ].map(([name, copy], index) => (
              <div key={name} style={{opacity:smoothstep(.397 + index*.003,.409 + index*.003,p)}}>
                <span>0{index+1}</span>
                <h2 className="font-editorial">{name}</h2>
                <p>{copy}</p>
              </div>
            ))}
          </aside>
        )}
        <header className="delivery-heading">
          <p className="delivery-label">0{chapter+1} / 04 &nbsp; &middot; &nbsp; {label}</p>
          <h1 className="font-editorial">{title} <em>{accent}</em></h1>

        </header>
        {chapter === 2 && <PackingDetails progress={packing} />}
        {chapter === 1 && (
          <aside className="delivery-care" aria-label="How we protect your stall">
            {DISPATCH.map(([Icon, name, text], index) => {
              const start = .515;
              const active = index === 0 ? 1 : smoothstep(start, start + .025, p);
              return (
                <div key={name} className="delivery-note" style={{"--reveal":active}}>
                  <span className="delivery-icon"><Icon size={21} strokeWidth={1.6}/></span>
                  <div><h2 className="font-editorial">{name}</h2><p>{text}</p></div>
                </div>
              );
            })}
          </aside>
        )}
        <div className="delivery-caption">
          <p>{caption}</p>
        </div>
        <div className="delivery-bottom">
          <span className="inline-flex items-center gap-2">
            <ArrowDown size={16}/>{["Scroll to follow your stall", "On the move", "Protected in transit", unloading > .956 ? "Delivery complete" : "Venue handover"][chapter]}
          </span>
          <a href="#coverage"><MapPin size={15}/>{chapter===3?"Check your city":"Delivery areas"}<ArrowDown size={14}/></a>
        </div>
        <div className="delivery-progress" style={{transform:"scaleX("+uiProgress+")"}}/>
      </div>
    </section>
  );
}
