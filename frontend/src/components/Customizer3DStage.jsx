import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Layers, Pause, Play, RotateCcw, Grid } from "lucide-react";

const LENGTH_CONFIG = {
  "6ft": { scaleX: 0.72, chafers: 2, dims: "6 ft × 2.5 ft × 34\"", weight: "~95 kg" },
  "8ft": { scaleX: 0.88, chafers: 3, dims: "8 ft × 2.5 ft × 34\"", weight: "~125 kg" },
  "12ft": { scaleX: 1.06, chafers: 5, dims: "12 ft × 2.5 ft × 34\"", weight: "~175 kg" },
  "16ft": { scaleX: 1.28, chafers: 7, dims: "16 ft × 2.5 ft × 34\"", weight: "~230 kg" },
};

const CAMERA_PRESETS = {
  studio: { label: "45° Studio", pos: [4.9, 2.75, 5.9], target: [0, 1.05, 0] },
  front: { label: "Front", pos: [0, 1.45, 6.4], target: [0, 1.1, 0] },
  top: { label: "Top Plan", pos: [0.01, 6.8, 1.2], target: [0, 0.9, 0] },
  side: { label: "Side", pos: [6.4, 1.6, 0.2], target: [0, 1.05, 0] },
};

const LED_HEX_MAP = {
  warm: 0xffb830,
  white: 0xdbeafe,
  crimson: 0xf43f5e,
  emerald: 0x10b981,
};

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

function makeFloralTex() {
  return createCanvasTex((ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 18, w / 2, h / 2, 330);
    grad.addColorStop(0, "#FFFBE6");
    grad.addColorStop(0.55, "#F5B800");
    grad.addColorStop(1, "#6E4200");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#3B210B";
    ctx.lineWidth = 24;
    ctx.strokeRect(12, 12, w - 24, h - 24);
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
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 198, 0, Math.PI * 2);
    ctx.stroke();
  });
}

function makeGeoTex() {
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

function makeDiamondMintTex() {
  return createCanvasTex((ctx, w, h) => {
    ctx.fillStyle = "#2E8B57";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#E9F5EE";
    ctx.lineWidth = 10;
    for (let i = -h; i < w + h; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i, h);
      ctx.lineTo(i + h, 0);
      ctx.stroke();
    }
  });
}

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
  });
}

function makeNameBoardTex(text, glowHex) {
  return createCanvasTex(
    (ctx, w, h) => {
      ctx.fillStyle = "#14110F";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = glowHex;
      ctx.lineWidth = 14;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.font = "700 64px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = glowHex;
      ctx.shadowBlur = 22;
      ctx.fillStyle = "#FFF9E6";
      ctx.fillText((text || "VIJAY CATERING").toUpperCase().slice(0, 22), w / 2, h / 2);
    },
    1024,
    256
  );
}

function makeMughalArchGeo() {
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

export default function Customizer3DStage({
  finishId,
  finishName,
  lengthId,
  gradeId,
  ledId,
  ledBrightness = 85,
  includeNameBoard,
  includeInduction,
  cateringName,
}) {
  const mountRef = useRef(null);
  const [explodeView, setExplodeView] = useState(false);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [activePreset, setActivePreset] = useState("studio");

  const stateRef = useRef({ ledId, lengthId, ledBrightness, explodeView, autoOrbit, showGrid });
  const cameraAnimRef = useRef(null);
  const sceneRefs = useRef(null);

  useEffect(() => {
    stateRef.current = { ledId, lengthId, ledBrightness, explodeView, autoOrbit, showGrid };
  }, [ledId, lengthId, ledBrightness, explodeView, autoOrbit, showGrid]);

  const selectPreset = (presetKey) => {
    setActivePreset(presetKey);
    const p = CAMERA_PRESETS[presetKey];
    if (p) {
      cameraAnimRef.current = {
        pos: new THREE.Vector3(...p.pos),
        target: new THREE.Vector3(...p.target),
      };
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0c11);
    scene.fog = new THREE.FogExp2(0x0b0c11, 0.042);

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    const isNarrow = width < 520;
    const camera = new THREE.PerspectiveCamera(isNarrow ? 52 : 38, width / height, 0.1, 100);
    camera.position.set(isNarrow ? 6.1 : 4.9, isNarrow ? 3.2 : 2.75, isNarrow ? 7.5 : 5.9);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.32;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 1.05, 0);
    controls.minDistance = 3.2;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.7;

    scene.add(new THREE.AmbientLight(0xffffff, 0.58));
    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.5);
    keyLight.position.set(5, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe2e8f0, 0.9);
    fillLight.position.set(-5, 5, 5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xc8102e, 0.9);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    const ledPoint = new THREE.PointLight(0xffc145, 2.6, 7.5);
    ledPoint.position.set(0, 1.05, 1.5);
    scene.add(ledPoint);

    // CAD Studio Floor + Subtle Blueprint Grid
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(14, 64),
      new THREE.MeshStandardMaterial({ color: 0x13141a, metalness: 0.55, roughness: 0.24 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(12, 24, 0x8b1a2b, 0x262833);
    grid.position.y = 0.005;
    grid.material.opacity = 0.42;
    grid.material.transparent = true;
    scene.add(grid);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const ssMat = new THREE.MeshStandardMaterial({ color: 0xdce2e8, metalness: 0.92, roughness: 0.16 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe5b84b, metalness: 0.92, roughness: 0.18 });
    const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xffd76a });

    const floralTex = makeFloralTex();
    const geoTex = makeGeoTex();
    const diamondTex = makeDiamondMintTex();
    const emeraldTex = makeEmeraldFluteTex();
    const mandalaTex = makeMughalMandalaTex();

    const jaliFloralMat = new THREE.MeshStandardMaterial({
      map: floralTex,
      emissive: new THREE.Color(0xffb830),
      emissiveMap: floralTex,
      emissiveIntensity: 0.68,
    });
    const jaliGeoMat = new THREE.MeshStandardMaterial({
      map: geoTex,
      emissive: new THREE.Color(0xffe194),
      emissiveMap: geoTex,
      emissiveIntensity: 0.72,
    });
    const jaliMandalaMat = new THREE.MeshStandardMaterial({
      map: mandalaTex,
      emissive: new THREE.Color(0xffd77a),
      emissiveMap: mandalaTex,
      emissiveIntensity: 0.65,
    });
    const diamondMat = new THREE.MeshStandardMaterial({ map: diamondTex, roughness: 0.35, metalness: 0.25 });
    const emeraldMat = new THREE.MeshStandardMaterial({ map: emeraldTex, roughness: 0.35, metalness: 0.2 });

    sceneRefs.current = {
      scene,
      rootGroup,
      ssMat,
      goldMat,
      ledStripMat,
      ledPoint,
      jaliFloralMat,
      jaliGeoMat,
      jaliMandalaMat,
      diamondMat,
      emeraldMat,
      boardTex: null,
    };

    let frameId;
    const animate = (now) => {
      frameId = requestAnimationFrame(animate);
      const {
        ledId: curLed,
        lengthId: curLen,
        ledBrightness: curBright,
        explodeView: curExplode,
        autoOrbit: curOrbit,
        showGrid: curGrid,
      } = stateRef.current;

      controls.autoRotate = curOrbit;
      grid.visible = curGrid;

      // Smooth Camera Preset Glide
      if (cameraAnimRef.current) {
        camera.position.lerp(cameraAnimRef.current.pos, 0.08);
        controls.target.lerp(cameraAnimRef.current.target, 0.08);
        if (camera.position.distanceTo(cameraAnimRef.current.pos) < 0.03) {
          cameraAnimRef.current = null;
        }
      }

      // Smooth Modular Length Scale
      const targetScaleX = LENGTH_CONFIG[curLen]?.scaleX ?? 1.0;
      rootGroup.scale.x += (targetScaleX - rootGroup.scale.x) * 0.12;

      // Smooth Explode View Layer Separation
      rootGroup.children.forEach((child) => {
        const basePos = child.userData.basePos;
        const explodeOffset = child.userData.explodeOffset;
        if (basePos && explodeOffset) {
          const tx = basePos.x + (curExplode ? explodeOffset.x : 0);
          const ty = basePos.y + (curExplode ? explodeOffset.y : 0);
          const tz = basePos.z + (curExplode ? explodeOffset.z : 0);
          child.position.x += (tx - child.position.x) * 0.12;
          child.position.y += (ty - child.position.y) * 0.12;
          child.position.z += (tz - child.position.z) * 0.12;
        }
      });

      // Live LED Color & Brightness Dimmer
      const brightFactor = curBright / 100;
      if (curLed === "rgbw") {
        const hue = (now * 0.00022) % 1;
        const c = new THREE.Color().setHSL(hue, 0.88, 0.56);
        ledStripMat.color.copy(c);
        ledPoint.color.copy(c);
        jaliFloralMat.emissive.copy(c);
        jaliGeoMat.emissive.copy(c);
        jaliMandalaMat.emissive.copy(c);
      } else {
        const hex = LED_HEX_MAP[curLed] ?? 0xffb830;
        const c = new THREE.Color(hex);
        ledStripMat.color.copy(c);
        ledPoint.color.copy(c);
        jaliFloralMat.emissive.copy(c);
        jaliGeoMat.emissive.copy(c);
        jaliMandalaMat.emissive.copy(c);
      }

      ledPoint.intensity = 3.0 * brightFactor;
      jaliFloralMat.emissiveIntensity = 0.85 * brightFactor;
      jaliGeoMat.emissiveIntensity = 0.9 * brightFactor;
      jaliMandalaMat.emissiveIntensity = 0.8 * brightFactor;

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
      renderer.dispose();
      [floralTex, geoTex, diamondTex, emeraldTex, mandalaTex, envTarget, pmremGenerator].forEach((d) =>
        d.dispose()
      );
      if (sceneRefs.current?.boardTex) sceneRefs.current.boardTex.dispose();
    };
  }, []);

  // Rebuild stall geometry & tag explode layers
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    const {
      rootGroup,
      ssMat,
      goldMat,
      ledStripMat,
      jaliFloralMat,
      jaliGeoMat,
      jaliMandalaMat,
      diamondMat,
      emeraldMat,
    } = refs;

    if (gradeId === "ss304") {
      ssMat.color.setHex(0xdce2e8);
      ssMat.metalness = 0.92;
      ssMat.roughness = 0.16;
    } else {
      ssMat.color.setHex(0xc4cad0);
      ssMat.metalness = 0.8;
      ssMat.roughness = 0.28;
    }

    while (rootGroup.children.length > 0) {
      rootGroup.remove(rootGroup.children[0]);
    }

    const darkBrown = new THREE.MeshStandardMaterial({ color: 0x241612, metalness: 0.45, roughness: 0.28 });
    const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xf6efe2, roughness: 0.42, metalness: 0.1 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.35, metalness: 0.15 });
    const blackMarble = new THREE.MeshStandardMaterial({ color: 0x141416, metalness: 0.55, roughness: 0.14 });

    const add = (mesh, explodeOffset = { x: 0, y: 0, z: 0 }) => {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.basePos = mesh.position.clone();
      mesh.userData.explodeOffset = explodeOffset;
      rootGroup.add(mesh);
    };

    let boardY = 2.28;
    let boardZ = -0.14;

    if (finishId === "mughal-ivory") {
      [-1.85, 0, 1.85].forEach((xPos, i) => {
        const w = i === 1 ? 2.25 : 1.05;
        const body = new THREE.Mesh(new THREE.BoxGeometry(w, 0.92, 1.06), ivoryMat);
        body.position.set(xPos, 0.52, 0);
        add(body, { x: (i - 1) * 0.25, y: 0, z: 0 });
        const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.06, 1.14), blackMarble);
        top.position.set(xPos, 1.01, 0);
        add(top, { x: (i - 1) * 0.25, y: 0.28, z: 0 });
      });
      const mandala = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 36), jaliMandalaMat);
      mandala.rotation.x = Math.PI / 2;
      mandala.position.set(0, 0.54, 0.55);
      add(mandala, { x: 0, y: 0, z: 0.55 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 16, 48), ledStripMat);
      ring.position.set(0, 0.54, 0.56);
      add(ring, { x: 0, y: 0, z: 0.68 });

      const arch = new THREE.Mesh(makeMughalArchGeo(), ivoryMat);
      arch.position.set(0, 1.82, -0.22);
      add(arch, { x: 0, y: 0.55, z: -0.25 });
      boardY = 2.68;
      boardZ = -0.14;
    } else if (finishId === "noir-gold") {
      const body = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.92, 1.14), darkBrown);
      body.position.set(0, 0.52, 0);
      add(body, { x: 0, y: 0, z: 0 });
      const deck = new THREE.Mesh(new THREE.BoxGeometry(4.52, 0.07, 1.24), ssMat);
      deck.position.set(0, 1.01, 0);
      add(deck, { x: 0, y: 0.28, z: 0 });

      [-1.4, 0, 1.4].forEach((xPos) => {
        const lat = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.34, 0.05), jaliGeoMat);
        lat.position.set(xPos, 0.27, 0.58);
        add(lat, { x: 0, y: 0, z: 0.52 });
        const pod = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.4, 0.06), whiteMat);
        pod.position.set(xPos, 0.7, 0.58);
        add(pod, { x: 0, y: 0, z: 0.62 });
        const med = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 24), goldMat);
        med.rotation.x = Math.PI / 2;
        med.position.set(xPos, 0.7, 0.62);
        add(med, { x: 0, y: 0, z: 0.78 });
      });

      [-1.75, 1.75].forEach((xPos) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.38, 0.24), jaliGeoMat);
        col.position.set(xPos, 1.74, -0.32);
        add(col, { x: 0, y: 0.45, z: -0.2 });
      });
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.36, 0.4), darkBrown);
      canopy.position.set(0, 2.52, -0.32);
      add(canopy, { x: 0, y: 0.78, z: -0.2 });
      boardY = 2.52;
      boardZ = -0.1;
    } else if (finishId === "emerald-cart") {
      const body = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.04, 1.2), emeraldMat);
      body.position.set(0, 0.58, 0);
      add(body, { x: 0, y: 0, z: 0 });
      const top = new THREE.Mesh(new THREE.BoxGeometry(4.06, 0.1, 1.38), ssMat);
      top.position.set(0, 1.15, 0);
      add(top, { x: 0, y: 0.3, z: 0 });

      const apron = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.44, 0.06), jaliGeoMat);
      apron.position.set(0, 0.3, 0.61);
      add(apron, { x: 0, y: 0, z: 0.48 });

      [0.74, 0.86, 0.98].forEach((r, idx) => {
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(r, 0.025, 12, 48, Math.PI),
          idx % 2 === 0 ? ledStripMat : goldMat
        );
        arc.rotation.z = Math.PI;
        arc.position.set(0, 1.1, 0.63);
        add(arc, { x: 0, y: 0.15, z: 0.62 });
      });

      [-1.22, 1.22].forEach((xPos) => {
        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 16, 36), whiteMat);
        tire.position.set(xPos, 0.36, 0.66);
        add(tire, { x: 0, y: 0, z: 0.72 });
        for (let s = 0; s < 6; s++) {
          const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.024, 0.02), goldMat);
          spoke.rotation.z = (s * Math.PI) / 6;
          spoke.position.set(xPos, 0.36, 0.66);
          add(spoke, { x: 0, y: 0, z: 0.72 });
        }
      });

      [-1.75, 1.75].forEach((xPos) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.25, 16), ssMat);
        pole.position.set(xPos, 1.8, -0.35);
        add(pole, { x: 0, y: 0.45, z: -0.2 });
      });
      boardY = 2.42;
      boardZ = -0.35;
    } else if (finishId === "brushed-ss") {
      const body = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.96, 1.18), diamondMat);
      body.position.set(0, 0.56, 0);
      add(body, { x: 0, y: 0, z: 0 });
      const deck = new THREE.Mesh(new THREE.BoxGeometry(4.14, 0.07, 1.28), ssMat);
      deck.position.set(0, 1.07, 0);
      add(deck, { x: 0, y: 0.28, z: 0 });

      [
        [-1.92, 0.48],
        [1.92, 0.48],
        [-1.92, -0.48],
        [1.92, -0.48],
      ].forEach(([px, pz]) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.32, 16), ssMat);
        pole.position.set(px, 1.75, pz);
        add(pole, { x: 0, y: 0.42, z: 0 });
      });
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.15, 0.32, 1.22), diamondMat);
      canopy.position.set(0, 2.48, 0);
      add(canopy, { x: 0, y: 0.78, z: 0 });

      const med = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 24), goldMat);
      med.rotation.x = Math.PI / 2;
      med.position.set(0, 0.58, 0.61);
      add(med, { x: 0, y: 0, z: 0.58 });

      [-1.25, 1.25].forEach((xPos) => {
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 14, 32), goldMat);
        wheel.position.set(xPos, 0.28, 0.61);
        add(wheel, { x: 0, y: 0, z: 0.58 });
      });
      boardY = 2.48;
      boardZ = 0.62;
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.88, 1.1), darkBrown);
      body.position.set(0, 0.48, 0);
      add(body, { x: 0, y: 0, z: 0 });
      const deck = new THREE.Mesh(new THREE.BoxGeometry(4.54, 0.07, 1.2), ssMat);
      deck.position.set(0, 0.96, 0);
      add(deck, { x: 0, y: 0.28, z: 0 });

      [-1.62, -0.54, 0.54, 1.62].forEach((xPos) => {
        const jali = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.76, 0.05), jaliFloralMat);
        jali.position.set(xPos, 0.48, 0.56);
        add(jali, { x: 0, y: 0, z: 0.55 });
      });

      [-1.65, 1.65].forEach((xPos) => {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.24, 0.26), jaliFloralMat);
        tower.position.set(xPos, 1.62, -0.25);
        add(tower, { x: 0, y: 0.45, z: -0.2 });
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 0.28), jaliFloralMat);
      bridge.position.set(0, 2.32, -0.25);
      add(bridge, { x: 0, y: 0.75, z: -0.2 });
      boardY = 2.32;
      boardZ = -0.1;
    }

    // Dynamic Chafing Dishes OR Glowing Induction Cutout Burners
    const count = LENGTH_CONFIG[lengthId]?.chafers ?? 4;
    const deckY = finishId === "emerald-cart" ? 1.24 : finishId === "brushed-ss" ? 1.14 : 1.06;
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const xPos = -1.55 + t * 3.1;

      if (includeInduction) {
        const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 24), blackMarble);
        burner.position.set(xPos, deckY - 0.03, 0.08);
        add(burner, { x: 0, y: 0.42, z: 0 });

        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.015, 10, 24), ledStripMat);
        coil.rotation.x = Math.PI / 2;
        coil.position.set(xPos, deckY - 0.01, 0.08);
        add(coil, { x: 0, y: 0.44, z: 0 });
      }

      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.13, 20), ssMat);
      pot.position.set(xPos, deckY + (includeInduction ? 0.02 : 0), 0.08);
      add(pot, { x: 0, y: 0.62, z: 0 });

      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        goldMat
      );
      lid.position.set(xPos, deckY + 0.06 + (includeInduction ? 0.02 : 0), 0.08);
      add(lid, { x: 0, y: 0.78, z: 0 });
    }

    // Dynamic Backlit Catering Name Board
    if (includeNameBoard) {
      if (refs.boardTex) refs.boardTex.dispose();
      const glowHex =
        ledId === "rgbw"
          ? "#38BDF8"
          : ledId === "emerald"
            ? "#10B981"
            : ledId === "crimson"
              ? "#F43F5E"
              : "#F5B800";
      const bTex = makeNameBoardTex(cateringName, glowHex);
      refs.boardTex = bTex;
      const bMat = new THREE.MeshStandardMaterial({
        map: bTex,
        emissive: new THREE.Color(glowHex),
        emissiveMap: bTex,
        emissiveIntensity: 0.9,
      });
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.44, 0.08), bMat);
      board.position.set(0, boardY, boardZ);
      add(board, { x: 0, y: 0.95, z: 0.15 });
    }
  }, [finishId, lengthId, gradeId, ledId, includeNameBoard, includeInduction, cateringName]);

  const lenInfo = LENGTH_CONFIG[lengthId] ?? LENGTH_CONFIG["12ft"];

  return (
    <div className="relative h-[390px] sm:h-auto sm:aspect-[16/11] w-full overflow-hidden rounded-3xl bg-[#0B0C11] shadow-2xl ring-1 ring-black/15">
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Top Futuristic Telemetry HUD */}
      <div className="pointer-events-none absolute top-2.5 sm:top-3.5 left-2.5 sm:left-3.5 right-2.5 sm:right-3.5 flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full bg-[#8B1A2B]/90 px-3 py-1 sm:px-3.5 sm:py-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-md ring-1 ring-white/15">
          {finishName} • {lenInfo.dims}
        </span>

        {/* Interactive Explode & Auto-Orbit Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            onClick={() => setExplodeView((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold backdrop-blur-md transition cursor-pointer ${
              explodeView
                ? "bg-[#F5B800] text-[#141416] shadow-md"
                : "bg-black/65 text-white ring-1 ring-white/20 hover:bg-white/15"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>{explodeView ? "Assemble" : "Explode View"}</span>
          </button>

          <button
            onClick={() => setShowGrid((v) => !v)}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition cursor-pointer ${
              showGrid
                ? "bg-white/20 text-[#F5B800] ring-1 ring-[#F5B800]/50"
                : "bg-black/65 text-white ring-1 ring-white/20 hover:bg-white/15"
            }`}
            title="Toggle CAD Floor Grid"
          >
            <Grid className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={() => selectPreset("studio")}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-md ring-1 ring-white/20 hover:bg-white/15 cursor-pointer"
            title="Reset Camera View"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={() => setAutoOrbit((v) => !v)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-md ring-1 ring-white/20 hover:bg-white/15 cursor-pointer"
            title={autoOrbit ? "Pause Rotation" : "Resume Rotation"}
          >
            {autoOrbit ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Bottom Camera Presets + Live Specs HUD */}
      <div className="pointer-events-none absolute bottom-3.5 left-3.5 right-3.5 rounded-2xl bg-black/78 px-4 py-3 text-white backdrop-blur-md ring-1 ring-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          {Object.entries(CAMERA_PRESETS).map(([key, p]) => (
            <button
              key={key}
              onClick={() => selectPreset(key)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition cursor-pointer ${
                activePreset === key
                  ? "bg-[#C8102E] text-white"
                  : "bg-white/10 text-zinc-300 hover:bg-white/20"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-[11px] text-zinc-300">
          <span>
            Est. Weight: <strong className="text-[#F5B800]">{lenInfo.weight}</strong>
          </span>
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold text-white">
            {lenInfo.chafers} Chafers
          </span>
        </div>
      </div>
    </div>
  );
}
