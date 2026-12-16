import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RotateCcw } from "lucide-react";

const ASSEMBLY_STEPS = [
  { id: 1, label: "Mounting Castors, Frame & Carpet Base" },
  { id: 2, label: "Fitting Counter Body & 304 SS Serving Deck" },
  { id: 3, label: "Installing CNC Laser Jali & Backlit LEDs" },
  { id: 4, label: "Building Signature Arch, Tier & Wheel Trim" },
  { id: 5, label: "Placing Brass Chafing Dishes & Catering Signage" },
];

function createCanvasTex(drawFn, w = 1024, h = 1024) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// 1. Royal Gold Radial Lotus Jali (premium_hall.jpg)
function makeFloralJaliTex() {
  return createCanvasTex((ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 18, w / 2, h / 2, 330);
    grad.addColorStop(0, "#FFFBE6");
    grad.addColorStop(0.55, "#F5B800");
    grad.addColorStop(1, "#6E4200");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Bronze mirror border + LED dot trim
    ctx.strokeStyle = "#3B210B";
    ctx.lineWidth = 26;
    ctx.strokeRect(13, 13, w - 26, h - 26);

    ctx.fillStyle = "#FFF4CC";
    for (let p = 30; p < w - 24; p += 26) {
      ctx.beginPath();
      ctx.arc(p, 14, 3, 0, Math.PI * 2);
      ctx.arc(p, h - 14, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Symmetrical radial lotus petals
    ctx.strokeStyle = "#3B210B";
    ctx.lineWidth = 9;
    for (let i = 0; i < 16; i++) {
      const ang = (i * Math.PI) / 8;
      ctx.beginPath();
      ctx.ellipse(
        w / 2 + Math.cos(ang) * 95,
        h / 2 + Math.sin(ang) * 95,
        78,
        22,
        ang,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 198, 0, Math.PI * 2);
    ctx.stroke();
  });
}

// 2. Mughal Mandala & Side Pedestal Texture (premium_mughal.jpg)
function makeMughalJaliTex() {
  return createCanvasTex((ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 16, w / 2, h / 2, 330);
    grad.addColorStop(0, "#FFFDF7");
    grad.addColorStop(0.65, "#FFE39E");
    grad.addColorStop(1, "#A87B24");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#7D5612";
    ctx.lineWidth = 9;
    for (let x = 36; x < w; x += 56) {
      for (let y = 36; y < h; y += 56) {
        ctx.beginPath();
        ctx.arc(x, y, 22, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, w - 18, h - 18);
  });
}

function makeMughalMandalaTex() {
  return createCanvasTex((ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 240);
    grad.addColorStop(0, "#FFFFFF");
    grad.addColorStop(0.6, "#FFE099");
    grad.addColorStop(1, "#9E701E");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#6E4A10";
    for (let r = 40; r <= 210; r += 36) {
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.lineWidth = 6;
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      ctx.beginPath();
      ctx.moveTo(w / 2, h / 2);
      ctx.lineTo(w / 2 + Math.cos(a) * 220, h / 2 + Math.sin(a) * 220);
      ctx.stroke();
    }
  });
}

// 3. Noir & Gold Star-Lattice + Stadium Pod Texture (model_3990.jpg)
function makeGeoLatticeTex() {
  return createCanvasTex((ctx, w, h) => {
    ctx.fillStyle = "#FFF6DC";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#16110E";
    ctx.lineWidth = 9;
    for (let x = 0; x <= w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let x = 24; x < w; x += 48) {
      for (let y = 24; y < h; y += 48) {
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  });
}

// 4. Emerald Fluted Texture (premium_cart.jpg)
function makeEmeraldFluteTex() {
  return createCanvasTex((ctx, w, h) => {
    ctx.fillStyle = "#0F744E";
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 14) {
      ctx.fillStyle = y % 28 === 0 ? "#179666" : "#094E34";
      ctx.fillRect(0, y, w, 7);
    }
  });
}

function makeStandeeTex() {
  return createCanvasTex((ctx, w, h) => {
    ctx.fillStyle = "#14100E";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#F5B800";
    ctx.lineWidth = 22;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.fillStyle = "#FFF4D2";
    ctx.font = "700 54px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("VIJAY", w / 2, h / 2 - 28);
    ctx.font = "700 32px sans-serif";
    ctx.fillStyle = "#F5B800";
    ctx.fillText("CATERING", w / 2, h / 2 + 28);
  });
}

function makeMughalArchGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-1.12, 0);
  shape.lineTo(-1.12, 1.55);
  shape.lineTo(1.12, 1.55);
  shape.lineTo(1.12, 0);
  shape.lineTo(0.84, 0);
  shape.lineTo(0.84, 0.92);
  shape.quadraticCurveTo(0.84, 1.18, 0.45, 1.24);
  shape.quadraticCurveTo(0.15, 1.32, 0, 1.4);
  shape.quadraticCurveTo(-0.15, 1.32, -0.45, 1.24);
  shape.quadraticCurveTo(-0.84, 1.18, -0.84, 0.92);
  shape.lineTo(-0.84, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });
  geo.center();
  return geo;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
}

export default function Stall3DStage({ modelId, modelTitle }) {
  const mountRef = useRef(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [rebuildCount, setRebuildCount] = useState(0);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setStepIdx(0);
    setProgressPct(0);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f1015);
    scene.fog = new THREE.FogExp2(0x0f1015, 0.045);

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    const isNarrow = width < 520;
    const camera = new THREE.PerspectiveCamera(isNarrow ? 52 : 38, width / height, 0.1, 100);
    camera.position.set(isNarrow ? 6.2 : 5.0, isNarrow ? 3.2 : 2.75, isNarrow ? 7.6 : 6.0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Studio PBR Environment Reflections (makes SS 304, Gold & Marble look photorealistic)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 1.05, 0);
    controls.minDistance = 3.5;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 0.75;

    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.4);
    keyLight.position.set(5, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc8102e, 0.85);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    const overheadSpot = new THREE.SpotLight(0xffe8b8, 2.2, 16, Math.PI / 4, 0.55, 1.2);
    overheadSpot.position.set(0, 6.5, 2.2);
    scene.add(overheadSpot);

    const ledGlowLight = new THREE.PointLight(0xffc145, 0, 7);
    ledGlowLight.position.set(0, 1.05, 1.5);
    scene.add(ledGlowLight);

    // Reflective Studio Banquet Floor
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(14, 64),
      new THREE.MeshStandardMaterial({ color: 0x16171d, metalness: 0.55, roughness: 0.22 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const ss304 = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.16,
      clearcoat: 0.35,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.4,
    });
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xebb944,
      metalness: 0.95,
      roughness: 0.14,
      clearcoat: 0.55,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.55,
    });
    const blackMarble = new THREE.MeshPhysicalMaterial({
      color: 0x141416,
      metalness: 0.45,
      roughness: 0.12,
      clearcoat: 0.85,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.35,
    });
    const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xf6efe2, roughness: 0.42, metalness: 0.1 });
    const darkBrownMat = new THREE.MeshStandardMaterial({ color: 0x241612, metalness: 0.45, roughness: 0.28 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.35, metalness: 0.15 });
    const carpetMat = new THREE.MeshStandardMaterial({ color: 0x801228, roughness: 0.85 });
    const greenTurfMat = new THREE.MeshStandardMaterial({ color: 0x1e5c30, roughness: 0.9 });
    const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xffe28a });

    const floralTex = makeFloralJaliTex();
    const mughalTex = makeMughalJaliTex();
    const mandalaTex = makeMughalMandalaTex();
    const geoTex = makeGeoLatticeTex();
    const emeraldTex = makeEmeraldFluteTex();
    const standeeTex = makeStandeeTex();

    const floralMat = new THREE.MeshStandardMaterial({
      map: floralTex,
      emissive: new THREE.Color(0xffb830),
      emissiveMap: floralTex,
      emissiveIntensity: 0.68,
    });
    const mughalJaliMat = new THREE.MeshStandardMaterial({
      map: mughalTex,
      emissive: new THREE.Color(0xffd77a),
      emissiveMap: mughalTex,
      emissiveIntensity: 0.62,
    });
    const mandalaMat = new THREE.MeshStandardMaterial({
      map: mandalaTex,
      emissive: new THREE.Color(0xffd77a),
      emissiveMap: mandalaTex,
      emissiveIntensity: 0.65,
    });
    const geoJaliMat = new THREE.MeshStandardMaterial({
      map: geoTex,
      emissive: new THREE.Color(0xffe194),
      emissiveMap: geoTex,
      emissiveIntensity: 0.72,
    });
    const emeraldMat = new THREE.MeshStandardMaterial({ map: emeraldTex, roughness: 0.35, metalness: 0.2 });
    const standeeMat = new THREE.MeshStandardMaterial({
      map: standeeTex,
      emissive: new THREE.Color(0xffc94d),
      emissiveMap: standeeTex,
      emissiveIntensity: 0.78,
    });

    const parts = [];
    const disposables = [floralTex, mughalTex, mandalaTex, geoTex, emeraldTex, standeeTex, envTarget, pmremGenerator];

    const addPart = (mesh, startSec, endSec, fromY = 1.0, fromScale = 0.2) => {
      mesh.userData.targetPos = mesh.position.clone();
      mesh.userData.targetScale = mesh.scale.clone();
      mesh.userData.startSec = startSec;
      mesh.userData.endSec = endSec;
      mesh.userData.fromY = fromY;
      mesh.userData.fromScale = fromScale;
      mesh.visible = false;
      mesh.castShadow = true;
      parts.push(mesh);
      scene.add(mesh);
    };

    if (modelId === "mughal-arch") {
      // =========================================================================
      // MODEL 2 (premium_mughal.jpg): 3-Part Ivory & Gold Counter + Mandala + Extruded Curved Mughal Arch
      // =========================================================================
      [-2.05, 0, 2.05].forEach((xPos, i) => {
        const w = i === 1 ? 2.45 : 1.1;
        const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 1.12), goldMat);
        base.position.set(xPos, 0.06, 0);
        addPart(base, 0.1 + i * 0.2, 0.8 + i * 0.2, 0.6);

        const body = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.92, 1.06), ivoryMat);
        body.position.set(xPos, 0.54, 0);
        addPart(body, 1.2 + i * 0.2, 1.9 + i * 0.2, 1.0);

        const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.06, 1.16), blackMarble);
        top.position.set(xPos, 1.03, 0);
        addPart(top, 1.8 + i * 0.15, 2.4 + i * 0.15, 1.1);
      });

      // Side Pedestal 3-Tier Details (Top Petal Light + 4 Gold Rosettes + Lower Floral Relief)
      [-2.05, 2.05].forEach((xPos, i) => {
        const topLight = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.26, 0.04), mughalJaliMat);
        topLight.position.set(xPos, 0.82, 0.54);
        addPart(topLight, 2.5 + i * 0.2, 3.1 + i * 0.2, 0.6);

        [-0.3, -0.1, 0.1, 0.3].forEach((dx, rIdx) => {
          const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.03, 16), goldMat);
          rosette.rotation.x = Math.PI / 2;
          rosette.position.set(xPos + dx, 0.58, 0.55);
          addPart(rosette, 2.75 + rIdx * 0.08, 3.35 + rIdx * 0.08, 0.4);
        });

        const lowerRelief = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.28, 0.04), ivoryMat);
        lowerRelief.position.set(xPos, 0.3, 0.54);
        addPart(lowerRelief, 3.0 + i * 0.2, 3.6 + i * 0.2, 0.5);
      });

      // Central Counter: Jali Backdrop + Glowing White-Gold Mandala Ring
      const centerJali = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.8, 0.04), mughalJaliMat);
      centerJali.position.set(0, 0.55, 0.54);
      addPart(centerJali, 2.6, 3.4, 0.6);

      const mandalaDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 36), mandalaMat);
      mandalaDisc.rotation.x = Math.PI / 2;
      mandalaDisc.position.set(0, 0.55, 0.57);
      addPart(mandalaDisc, 3.1, 3.8, 0.5);

      const mandalaRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 16, 48), ledStripMat);
      mandalaRing.position.set(0, 0.55, 0.58);
      addPart(mandalaRing, 3.3, 3.95, 0.5);

      // True Extruded Curved Mughal Archway Overhead
      const archGeo = makeMughalArchGeometry();
      disposables.push(archGeo);
      const archMesh = new THREE.Mesh(archGeo, ivoryMat);
      archMesh.position.set(0, 1.84, -0.22);
      addPart(archMesh, 4.05, 4.95, 1.2);

      const topFrieze = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.16, 0.18), mughalJaliMat);
      topFrieze.position.set(0, 2.68, -0.18);
      addPart(topFrieze, 4.65, 5.2, 1.0);

      const crownCap = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.08, 0.32), ivoryMat);
      crownCap.position.set(0, 2.8, -0.2);
      addPart(crownCap, 4.85, 5.35, 1.0);

      // Props: Water bottles left, candle bowl center, 2 brass lanterns right
      [-2.2, -1.9].forEach((xPos, i) => {
        const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.28, 16), ss304);
        bottle.position.set(xPos, 1.2, 0.08);
        addPart(bottle, 5.5 + i * 0.2, 6.1 + i * 0.2, 0.8);
      });
      const diya = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, 0.11, 16), goldMat);
      diya.position.set(0, 1.12, 0.1);
      addPart(diya, 5.5, 6.0, 0.8);

      [1.88, 2.24].forEach((xPos, i) => {
        const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44 - i * 0.12, 0.18), goldMat);
        lantern.position.set(xPos, 1.28 - i * 0.06, 0.08);
        addPart(lantern, 5.7 + i * 0.2, 6.35 + i * 0.2, 0.9);
      });
    } else if (modelId === "noir-gold-geometric") {
      // =========================================================================
      // MODEL 3 (model_3990.jpg): 5-Bay Stepped Dark-Brown & Gold Counter + White Oval Medallion Pods + 3-Bay Canopy
      // =========================================================================
      const baseRail = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.08, 1.22), goldMat);
      baseRail.position.set(0, 0.04, 0);
      addPart(baseRail, 0.1, 1.1, 0.7);

      const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.92, 1.14), darkBrownMat);
      lowerBody.position.set(0, 0.54, 0);
      addPart(lowerBody, 1.25, 2.0, 1.0);

      const goldDeck = new THREE.Mesh(new THREE.BoxGeometry(5.64, 0.07, 1.26), goldMat);
      goldDeck.position.set(0, 1.03, 0);
      addPart(goldDeck, 1.85, 2.45, 1.2);

      // 5 Bays across lower counter (2 outer + 3 center)
      [-2.2, -1.1, 0, 1.1, 2.2].forEach((xPos, i) => {
        const w = i === 0 || i === 4 ? 0.88 : 1.04;
        const lattice = new THREE.Mesh(new THREE.BoxGeometry(w, 0.34, 0.05), geoJaliMat);
        lattice.position.set(xPos, 0.27, 0.58);
        addPart(lattice, 2.5 + i * 0.15, 3.15 + i * 0.15, 0.5);

        const pod = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.42, 0.06), whiteMat);
        pod.position.set(xPos, 0.72, 0.58);
        addPart(pod, 2.8 + i * 0.15, 3.45 + i * 0.15, 0.6);

        const medallions = i === 0 || i === 4 ? [0] : [-0.3, 0, 0.3];
        medallions.forEach((dx) => {
          const med = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 24), goldMat);
          med.rotation.x = Math.PI / 2;
          med.position.set(xPos + dx, 0.72, 0.62);
          addPart(med, 3.15 + i * 0.15, 3.85 + i * 0.15, 0.5);
        });
      });

      // Mid Riser Shelf (3 Center Bays)
      const midRiser = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.6, 0.42), darkBrownMat);
      midRiser.position.set(0, 1.36, -0.35);
      addPart(midRiser, 4.05, 4.7, 1.2);

      [-1.1, 0, 1.1].forEach((xPos, i) => {
        const midLat = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.22, 0.05), geoJaliMat);
        midLat.position.set(xPos, 1.2, -0.12);
        addPart(midLat, 4.25 + i * 0.12, 4.85 + i * 0.12, 0.8);

        const midPod = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.28, 0.06), whiteMat);
        midPod.position.set(xPos, 1.48, -0.12);
        addPart(midPod, 4.45 + i * 0.12, 5.05 + i * 0.12, 0.8);
      });

      // 4 Vertical Lattice Columns
      [-1.68, -0.56, 0.56, 1.68].forEach((xPos, i) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.98, 0.22), geoJaliMat);
        col.position.set(xPos, 2.15, -0.35);
        addPart(col, 4.7 + i * 0.1, 5.3 + i * 0.1, 1.1);
      });

      // 3-Bay Overhead Canopy Header
      const headerBox = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.46, 0.42), darkBrownMat);
      headerBox.position.set(0, 2.84, -0.35);
      addPart(headerBox, 5.4, 6.0, 1.1);

      [-1.12, 0, 1.12].forEach((xPos, i) => {
        const bay = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.32, 0.06), whiteMat);
        bay.position.set(xPos, 2.84, -0.12);
        addPart(bay, 5.65 + i * 0.16, 6.25 + i * 0.16, 0.9);

        const med = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 24), goldMat);
        med.rotation.x = Math.PI / 2;
        med.position.set(xPos, 2.84, -0.08);
        addPart(med, 5.85 + i * 0.16, 6.45 + i * 0.16, 0.7);
      });
    } else if (modelId === "emerald-cart-theme") {
      // =========================================================================
      // MODEL 4 (premium_cart.jpg): White Frame + Fluted Emerald + 4-Band Gold U-Arc + Star-Spoked Cart Wheels
      // =========================================================================
      const base = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.08, 1.35), whiteMat);
      base.position.set(0, 0.04, 0);
      addPart(base, 0.1, 1.1, 0.7);

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.16, 1.32), whiteMat);
      leftWall.position.set(-1.94, 0.64, 0);
      addPart(leftWall, 1.25, 1.85, 1.0);

      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.16, 1.32), whiteMat);
      rightWall.position.set(1.94, 0.64, 0);
      addPart(rightWall, 1.3, 1.9, 1.0);

      const emeraldBody = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.06, 1.2), emeraldMat);
      emeraldBody.position.set(0, 0.6, 0);
      addPart(emeraldBody, 1.5, 2.2, 1.0);

      const whiteTop = new THREE.Mesh(new THREE.BoxGeometry(4.12, 0.12, 1.44), whiteMat);
      whiteTop.position.set(0, 1.18, 0);
      addPart(whiteTop, 1.85, 2.45, 1.2);

      // Glowing Star-Lattice Lower Apron
      const lowerApron = new THREE.Mesh(new THREE.BoxGeometry(3.74, 0.46, 0.06), geoJaliMat);
      lowerApron.position.set(0, 0.31, 0.62);
      addPart(lowerApron, 2.55, 3.4, 0.6);

      // 4 Concentric Glowing Golden U-Arcs across Upper Front
      [0.72, 0.82, 0.92, 1.02].forEach((radius, idx) => {
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(radius, 0.025, 12, 48, Math.PI),
          idx % 2 === 0 ? ledStripMat : goldMat
        );
        arc.rotation.z = Math.PI;
        arc.position.set(0, 1.12, 0.64);
        addPart(arc, 3.6 + idx * 0.18, 4.4 + idx * 0.18, 1.0);
      });

      // 2x Large Star-Spoked White & Gold Cart Wheels on Front Left & Right
      [-1.24, 1.24].forEach((xPos, i) => {
        const outerTire = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 16, 36), whiteMat);
        outerTire.position.set(xPos, 0.38, 0.67);
        addPart(outerTire, 5.0 + i * 0.35, 5.75 + i * 0.35, 0.8);

        const innerGold = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.018, 12, 32), goldMat);
        innerGold.position.set(xPos, 0.38, 0.68);
        addPart(innerGold, 5.15 + i * 0.35, 5.85 + i * 0.35, 0.8);

        for (let s = 0; s < 6; s++) {
          const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.024, 0.02), goldMat);
          spoke.rotation.z = (s * Math.PI) / 6;
          spoke.position.set(xPos, 0.38, 0.67);
          addPart(spoke, 5.3 + i * 0.35, 6.1 + i * 0.35, 0.5);
        }
      });
    } else {
      // =========================================================================
      // MODEL 1 (premium_hall.jpg): 6-Section Counter + Red Carpet + Dual Cantilevered L-Arches + 10 Brass Chafers + Octagonal Standee
      // =========================================================================
      const carpet = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.02, 2.2), carpetMat);
      carpet.position.set(0, 0.01, 0.15);
      addPart(carpet, 0.05, 0.85, 0.5);

      // 6-section body + green turf top
      const body = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.88, 1.08), darkBrownMat);
      body.position.set(0.25, 0.46, 0);
      addPart(body, 1.0, 1.85, 1.0);

      const deck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.05, 1.14), ss304);
      deck.position.set(0.25, 0.92, 0);
      addPart(deck, 1.6, 2.2, 1.1);

      const turf = new THREE.Mesh(new THREE.BoxGeometry(5.48, 0.02, 1.04), greenTurfMat);
      turf.position.set(0.25, 0.955, 0);
      addPart(turf, 1.9, 2.4, 1.0);

      // 6 Glowing Floral Gold Jali Panels (2 compact end pedestals + 4 wide middle)
      const panelSpecs = [
        { x: -2.1, w: 0.72 },
        { x: -1.16, w: 1.06 },
        { x: -0.02, w: 1.06 },
        { x: 1.12, w: 1.06 },
        { x: 2.24, w: 1.06 },
        { x: 2.94, w: 0.48 },
      ];
      panelSpecs.forEach((p, i) => {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(p.w, 0.78, 0.05), floralMat);
        panel.position.set(p.x, 0.46, 0.56);
        addPart(panel, 2.45 + i * 0.18, 3.1 + i * 0.18, 0.6);
      });

      // Dual Pairs of Illuminated L-Arch Towers + Tubular SS Gantry + Hanging Jali Bridge
      [-0.75, 1.55].forEach((centerX, pairIdx) => {
        [-0.48, 0.48].forEach((dx, colIdx) => {
          const tower = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.18, 0.28), floralMat);
          tower.position.set(centerX + dx, 1.54, -0.2);
          addPart(tower, 3.85 + pairIdx * 0.35 + colIdx * 0.1, 4.55 + pairIdx * 0.35, 1.3);
        });
        const ssTopRail = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.04, 0.34), ss304);
        ssTopRail.position.set(centerX, 2.24, -0.18);
        addPart(ssTopRail, 4.4 + pairIdx * 0.35, 5.0 + pairIdx * 0.35, 1.1);

        const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.22, 0.1), floralMat);
        bridge.position.set(centerX, 2.08, -0.14);
        addPart(bridge, 4.55 + pairIdx * 0.35, 5.15 + pairIdx * 0.35, 1.0);
      });

      // 8x Round Brass Chafing Dishes + 2 End Brass Urns
      [-1.5, -1.05, -0.6, -0.15, 0.3, 0.75, 1.2, 1.65].forEach((xPos, i) => {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.15, 20), goldMat);
        pot.position.set(xPos, 1.05, 0.12);
        addPart(pot, 5.2 + i * 0.08, 5.7 + i * 0.08, 0.8);

        const lid = new THREE.Mesh(
          new THREE.SphereGeometry(0.16, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
          goldMat
        );
        lid.position.set(xPos, 1.12, 0.12);
        addPart(lid, 5.35 + i * 0.08, 5.85 + i * 0.08, 0.9);
      });

      // End Trophy Urns + Left Octagonal Catering Standee
      [-2.1, 2.75].forEach((xPos, i) => {
        const urn = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.09, 0.28, 20), goldMat);
        urn.position.set(xPos, 1.1, 0.1);
        addPart(urn, 5.6 + i * 0.2, 6.15 + i * 0.2, 0.9);
      });

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.38, 12), darkBrownMat);
      pole.position.set(-2.78, 0.7, 0.32);
      addPart(pole, 5.65, 6.2, 0.8);

      const octSign = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 8), standeeMat);
      octSign.rotation.x = Math.PI / 2;
      octSign.position.set(-2.78, 1.5, 0.32);
      addPart(octSign, 5.9, 6.55, 0.9);
    }

    const TOTAL_DURATION = 6.7;
    const startTime = performance.now();
    let frameId;
    let lastStep = -1;
    let lastPct = -1;

    const animate = (now) => {
      frameId = requestAnimationFrame(animate);
      const elapsed = (now - startTime) / 1000;

      parts.forEach((mesh) => {
        const { startSec, endSec, targetPos, targetScale, fromY, fromScale } = mesh.userData;
        if (elapsed >= startSec) {
          mesh.visible = true;
          const t = easeOutCubic((elapsed - startSec) / (endSec - startSec));
          mesh.position.set(targetPos.x, targetPos.y + fromY * (1 - t), targetPos.z);
          const s = fromScale + (1 - fromScale) * t;
          mesh.scale.set(targetScale.x * s, targetScale.y * s, targetScale.z * s);
        }
      });

      if (elapsed > 2.5) {
        ledGlowLight.intensity = 2.7 * Math.min(1, (elapsed - 2.5) / 1.2);
      }
      if (elapsed > TOTAL_DURATION) {
        controls.autoRotate = true;
      }

      const pct = Math.min(100, Math.round((elapsed / TOTAL_DURATION) * 100));
      if (pct !== lastPct) {
        lastPct = pct;
        setProgressPct(pct);
      }

      const currentStep =
        elapsed < 1.3 ? 0 : elapsed < 2.5 ? 1 : elapsed < 4.0 ? 2 : elapsed < 5.3 ? 3 : 4;
      if (currentStep !== lastStep) {
        lastStep = currentStep;
        setStepIdx(currentStep);
      }

      controls.update();
      renderer.render(scene, camera);
    };

    frameId = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.fov = w < 520 ? 52 : 38;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      disposables.forEach((d) => d.dispose());
    };
  }, [modelId, rebuildCount]);

  return (
    <div className="relative h-[380px] sm:h-auto sm:aspect-[16/10.5] w-full overflow-hidden rounded-3xl sm:rounded-[2rem] bg-white p-2 sm:p-2.5 shadow-[0_24px_70px_rgba(20,20,22,0.14)] ring-1 ring-black/5">
      <div className="relative h-full w-full overflow-hidden rounded-[1.25rem] sm:rounded-[1.5rem] bg-[#121318]">
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

        <div className="pointer-events-none absolute top-2.5 sm:top-3.5 left-2.5 sm:left-3.5 right-2.5 sm:right-3.5 flex items-start justify-between gap-2">
          <div className="rounded-xl sm:rounded-2xl bg-black/65 px-3 py-1.5 sm:px-3.5 sm:py-2 text-white backdrop-blur-md ring-1 ring-white/15 max-w-[70%]">
            <span className="block text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.18em] text-[#F5B800] truncate">
              Interactive 3D • Drag to Rotate
            </span>
            <p className="font-editorial text-sm sm:text-lg font-bold leading-tight truncate">
              {modelTitle}
            </p>
          </div>

          <button
            onClick={() => setRebuildCount((c) => c + 1)}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 text-[11px] font-bold text-white backdrop-blur-md ring-1 ring-white/20 transition hover:bg-[#C8102E] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Rebuild</span>
          </button>
        </div>

        <div className="pointer-events-none absolute bottom-3.5 left-3.5 right-3.5 rounded-2xl bg-black/75 px-4 py-3 text-white backdrop-blur-md ring-1 ring-white/10">
          <div className="flex items-center justify-between gap-3 text-[11px] font-semibold">
            <span className="text-[#F5B800] truncate">
              {progressPct === 100
                ? "Assembly Complete • Ready for Banquet Service"
                : ASSEMBLY_STEPS[stepIdx]?.label}
            </span>
            <span className="shrink-0 font-bold text-white">{progressPct}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#C8102E] via-[#F5B800] to-[#F5B800] transition-all duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
