import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RotateCcw } from "lucide-react";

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

// 5. Round Kiosk helpers (round_kiosk.jpg) — herringbone backlit jali skin, marble, faceted lamp, brand plaque
function makeKioskJaliTex(w, h, panels) {
  return createCanvasTex((ctx, W, H) => {
    ctx.fillStyle = "#5E4010";
    ctx.fillRect(0, 0, W, H);
    const pw = W / panels;
    const m = Math.max(5, Math.min(H, pw) * 0.07);
    for (let p = 0; p < panels; p++) {
      const x0 = p * pw + m * 0.7;
      const iw = pw - m * 1.4;
      const y0 = m;
      const ih = H - 2 * m;
      const g = ctx.createLinearGradient(0, y0, 0, y0 + ih);
      g.addColorStop(0, "#FFE9A0");
      g.addColorStop(0.5, "#FBCF5C");
      g.addColorStop(1, "#F2B534");
      ctx.fillStyle = g;
      ctx.fillRect(x0, y0, iw, ih);

      // Herringbone slats: left half "/", right half "\"
      ctx.strokeStyle = "#5A3A08";
      ctx.lineWidth = Math.max(2, Math.min(pw, H) * 0.016);
      const step = Math.max(8, Math.min(iw * 0.16, ih * 0.14));
      for (let half = 0; half < 2; half++) {
        const hx = x0 + (half * iw) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(hx, y0, iw / 2, ih);
        ctx.clip();
        for (let d = -ih; d < iw / 2 + ih; d += step) {
          ctx.beginPath();
          if (half === 0) {
            ctx.moveTo(hx + d, y0 + ih);
            ctx.lineTo(hx + d + ih, y0);
          } else {
            ctx.moveTo(hx + d, y0);
            ctx.lineTo(hx + d + ih, y0 + ih);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.strokeStyle = "#7A5210";
      ctx.lineWidth = Math.max(2, m * 0.5);
      ctx.beginPath();
      ctx.moveTo(x0 + iw / 2, y0);
      ctx.lineTo(x0 + iw / 2, y0 + ih);
      ctx.stroke();

      // Brass frame
      ctx.strokeStyle = "#D4A93A";
      ctx.lineWidth = m * 0.9;
      ctx.strokeRect(x0, y0, iw, ih);
    }
  }, w, h);
}

function makeMarbleTex() {
  return createCanvasTex((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#F8F4EB");
    g.addColorStop(1, "#E8E0CF");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      const r = Math.random();
      ctx.strokeStyle = `rgba(${110 + r * 50},${100 + r * 45},${85 + r * 40},${0.08 + r * 0.2})`;
      ctx.lineWidth = 0.6 + r * 2.6;
      let x = Math.random() * w;
      let y = Math.random() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let k = 0; k < 9; k++) {
        x += (Math.random() - 0.35) * 150;
        y += (Math.random() - 0.5) * 150;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }, 1024, 1024);
}

function makeFacetTex() {
  return createCanvasTex((ctx, w, h) => {
    ctx.fillStyle = "#FFF1BD";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#8A5C12";
    ctx.lineWidth = 5;
    for (let i = -h; i < w + h; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.moveTo(i + h, 0);
      ctx.lineTo(i, h);
      ctx.stroke();
    }
    ctx.strokeStyle = "#D4A93A";
    ctx.lineWidth = 16;
    ctx.strokeRect(0, 0, w, h);
  }, 512, 512);
}

function makeKioskLogoTex() {
  return createCanvasTex((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#3A2410");
    g.addColorStop(1, "#1C0F06");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#E8BD52";
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, w - 60, h - 60);
    ctx.textAlign = "center";
    ctx.fillStyle = "#F2C75C";
    ctx.font = "italic 700 150px Georgia, serif";
    ctx.fillText("Vijay", w / 2, h / 2 + 34);
    ctx.font = "600 34px Georgia, serif";
    ctx.fillStyle = "#FFE7A8";
    ctx.fillText("BUFFET STALL  •  COIMBATORE", w / 2, h - 62);
  }, 1024, 350);
}

// 6. Banquet line helpers (banquet_line.jpg) — ornate fan jali panels + damask red carpet
function makeFanJaliTex() {
  return createCanvasTex((ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.75);
    g.addColorStop(0, "#FFE08A");
    g.addColorStop(0.6, "#EDB73A");
    g.addColorStop(1, "#B07A12");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#3A2208";
    ctx.fillStyle = "#3A2208";
    // Two mirrored fans of petals
    [
      [w * 0.29, h * 0.5, 0],
      [w * 0.71, h * 0.5, Math.PI],
    ].forEach(([cx, cy, base]) => {
      for (let i = 0; i <= 10; i++) {
        const a = base + (i / 10 - 0.5) * Math.PI * 0.95;
        const L = 300 * (0.82 + 0.18 * Math.cos((i / 10 - 0.5) * Math.PI));
        ctx.lineWidth = 17;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * L * 0.5, cy + Math.sin(a) * L * 0.5, L * 0.5, 24, a, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.lineWidth = 10;
      [60, 120].forEach((r) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, base - 1.3, base + 1.3);
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();
    });
    // Centre vertical ornament
    ctx.lineWidth = 9;
    for (let y = 120; y < h - 100; y += 90) {
      ctx.beginPath();
      ctx.ellipse(w / 2, y + 40, 22, 40, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Corner arcs
    [[0, 0], [w, 0], [0, h], [w, h]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 150, 0, Math.PI * 2);
      ctx.stroke();
    });
    // Frame
    ctx.lineWidth = 46;
    ctx.strokeRect(0, 0, w, h);
    ctx.strokeStyle = "#E8BD52";
    ctx.lineWidth = 8;
    ctx.strokeRect(30, 30, w - 60, h - 60);
  }, 1024, 1024);
}

function makeCarpetTex() {
  return createCanvasTex((ctx, w, h) => {
    ctx.fillStyle = "#8E1228";
    ctx.fillRect(0, 0, w, h);
    const s = 128;
    for (let x = 0; x < w; x += s) {
      for (let y = 0; y < h; y += s) {
        ctx.strokeStyle = "#C23A4E";
        ctx.lineWidth = 8;
        ctx.save();
        ctx.translate(x + s / 2, y + s / 2);
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-s * 0.33, -s * 0.33, s * 0.66, s * 0.66);
        ctx.restore();
        ctx.strokeStyle = "#D9A441";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x + s / 2, y + s / 2, s * 0.17, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#6E0C1D";
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, 512, 512);
}

// 7. Portal counter helpers (portal_counter.png) — star-lattice glow, daisy cut-outs, logos
function makeStarLatticeTex() {
  const w = 512;
  const r = w / 4 / Math.sqrt(3);
  const h = Math.round(6 * r);
  return createCanvasTex((ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#FFD23F");
    g.addColorStop(1, "#FFB400");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#6B4A0A";
    ctx.lineWidth = 4;
    const hexW = Math.sqrt(3) * r;
    for (let row = -1; row <= 5; row++) {
      for (let col = -1; col <= 5; col++) {
        const cx = col * hexW + (((row % 2) + 2) % 2 ? hexW / 2 : 0);
        const cy = row * 1.5 * r;
        const v = [];
        for (let k = 0; k < 6; k++) {
          const a = Math.PI / 6 + (k * Math.PI) / 3;
          v.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
        }
        ctx.beginPath();
        v.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = v[k];
          const b = v[(k + 2) % 6];
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
        }
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.16, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }, w, h);
}

function makeDaisyTex() {
  return createCanvasTex((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#FFF4C2";
    ctx.strokeStyle = "#B8892B";
    ctx.lineWidth = 7;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.ellipse(w / 2 + Math.cos(a) * 70, h / 2 + Math.sin(a) * 70, 52, 28, a, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 40, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.stroke();
  }, 256, 256);
}

function makePortalLogoTex() {
  return createCanvasTex((ctx, w, h) => {
    ctx.fillStyle = "#EFEDE6";
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = "center";
    ctx.fillStyle = "#2B170A";
    ctx.font = "italic 700 120px Georgia, serif";
    ctx.fillText("Vijay", w / 2, h / 2 + 10);
    ctx.font = "700 36px Georgia, serif";
    ctx.fillText("CATERING", w / 2, h / 2 + 62);
    ctx.fillRect(w / 2 - 120, h / 2 + 76, 240, 4);
  }, 512, 256);
}

function makeMedallionTex() {
  return createCanvasTex((ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0, "#4A2A12");
    g.addColorStop(1, "#1F0F05");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = "center";
    ctx.fillStyle = "#FFF1C4";
    ctx.font = "italic 700 170px Georgia, serif";
    ctx.fillText("Vijay", w / 2, h / 2 + 10);
    ctx.fillStyle = "#FFD97A";
    ctx.font = "700 62px Georgia, serif";
    ctx.fillText("CATERING", w / 2, h / 2 + 90);
    ctx.fillRect(w / 2 - 150, h / 2 + 112, 300, 5);
    ctx.font = "600 34px Georgia, serif";
    ctx.fillText("COIMBATORE", w / 2, h / 2 + 160);
  }, 512, 512);
}

// 8. Rose-gold line helpers (rosegold_line.png) — heart-cutout plates and lit wave panels
function drawHeart(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.95);
  ctx.bezierCurveTo(x + s * 1.35, y + s * 0.15, x + s * 0.75, y - s * 0.95, x, y - s * 0.3);
  ctx.bezierCurveTo(x - s * 0.75, y - s * 0.95, x - s * 1.35, y + s * 0.15, x, y + s * 0.95);
  ctx.fill();
}

// mode "color": gold plate with cream cut-outs; mode "glow": black plate, white cut-outs
function makeHeartPanelTex(mode) {
  return createCanvasTex((ctx, w, h) => {
    if (mode === "glow") {
      ctx.fillStyle = "#000";
    } else {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#EEC079");
      g.addColorStop(0.5, "#C98F46");
      g.addColorStop(1, "#E3B068");
      ctx.fillStyle = g;
    }
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = mode === "glow" ? "#FFFFFF" : "#FFF3D6";
    const c = w / 2;
    for (let row = 0; row * c * 0.95 < h + c; row++) {
      for (let col = -1; col < 3; col++) {
        const x = col * c + c / 2 + (row % 2 ? c / 2 : 0);
        const y = row * c * 0.95 + c / 2;
        drawHeart(ctx, x, y, c * 0.34);
      }
    }
  }, 256, 560);
}

function makeWavePanelTex() {
  return createCanvasTex((ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, h * 0.68);
    g.addColorStop(0, "#FFF6D8");
    g.addColorStop(0.55, "#FFE6A6");
    g.addColorStop(1, "#FFC862");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const wave = (i, dx) => {
      ctx.beginPath();
      for (let y = 0; y <= h; y += 6) {
        const x = dx + w * (i / 6) + Math.sin((y / h) * Math.PI * 2.2 + i * 0.5) * w * 0.2 + (y / h) * w * 0.18;
        if (y === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };
    for (let i = -3; i < 12; i++) {
      ctx.strokeStyle = "#B97E1C";
      ctx.lineWidth = 13;
      wave(i, 0);
      ctx.strokeStyle = "#FFF7E0";
      ctx.lineWidth = 3;
      wave(i, -4);
    }
    // soft inner edge shadow so the panel reads as backlit and recessed
    const e = ctx.createLinearGradient(0, 0, w, 0);
    e.addColorStop(0, "rgba(120,70,10,0.35)");
    e.addColorStop(0.12, "rgba(120,70,10,0)");
    e.addColorStop(0.88, "rgba(120,70,10,0)");
    e.addColorStop(1, "rgba(120,70,10,0.35)");
    ctx.fillStyle = e;
    ctx.fillRect(0, 0, w, h);
  }, 256, 560);
}

// 9. Noir lattice (model_3990.jpg) — dark plate with glowing cream star-lattice lines
function makeNoirLatticeTex() {
  const w = 512;
  const r = w / 4 / Math.sqrt(3);
  const h = Math.round(6 * r);
  return createCanvasTex((ctx, W, H) => {
    ctx.fillStyle = "#140B06";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#FFEFC4";
    ctx.lineWidth = 9;
    const hexW = Math.sqrt(3) * r;
    for (let row = -1; row <= 5; row++) {
      for (let col = -1; col <= 5; col++) {
        const cx = col * hexW + (((row % 2) + 2) % 2 ? hexW / 2 : 0);
        const cy = row * 1.5 * r;
        const v = [];
        for (let k = 0; k < 6; k++) {
          const a = Math.PI / 6 + (k * Math.PI) / 3;
          v.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
        }
        ctx.beginPath();
        v.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = v[k];
          const b = v[(k + 2) % 6];
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
        }
        ctx.stroke();
      }
    }
  }, w, h);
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

// Shared food & table-decor builders (brass chafers, dessert stand, cake cloche, fruit bowl, flowers, plates)
function makeFoodKit(gold) {
  const m = (c, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const mats = {
    biryani: m(0xe0a93c, 0.9),
    curry: m(0xb34a1b, 0.45),
    green: m(0x3f7d34, 0.55),
    sweet: m(0x4a1f0f, 0.3),
    cream: m(0xf4e7c8, 0.5),
    pink: m(0xe98ab0, 0.45),
    red: m(0xc8102e, 0.35),
    orange: m(0xf28a1b, 0.45),
    lime: m(0x8dc63f, 0.45),
    plate: m(0xffffff, 0.15),
    leaf: m(0x2f8f3a, 0.6),
    white: m(0xfff8ec, 0.5),
    marigold: m(0xffa51f, 0.6),
  };
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xe6f2f2,
    transparent: true,
    opacity: 0.16,
    roughness: 0.03,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const chafer = (food) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.13, 28), gold);
    body.position.y = 0.065;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 8, 28), gold);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.13;
    g.add(body, rim);
    if (food) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.175, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), food);
      f.scale.y = 0.45;
      f.position.y = 0.115;
      g.add(f);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const rr = 0.05 + (i % 3) * 0.035;
        const bit = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 6), i % 2 ? mats.leaf : mats.red);
        bit.position.set(Math.cos(a) * rr, 0.185 - rr * 0.25, Math.sin(a) * rr);
        g.add(bit);
      }
    } else {
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.19, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2), gold);
      lid.scale.y = 0.85;
      lid.position.y = 0.13;
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), gold);
      knob.position.y = 0.3;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 8, 18), gold);
      ring.position.y = 0.34;
      g.add(lid, knob, ring);
    }
    return g;
  };

  const dessertStand = () => {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 24), gold);
    base.position.y = 0.01;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.32, 10), gold);
    pole.position.y = 0.17;
    const low = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.015, 28), mats.plate);
    low.position.y = 0.13;
    const up = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.015, 28), mats.plate);
    up.position.y = 0.27;
    g.add(base, pole, low, up);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const jam = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), mats.sweet);
      jam.position.set(Math.cos(a) * 0.14, 0.175, Math.sin(a) * 0.14);
      g.add(jam);
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const mac = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.025, 14), i % 2 ? mats.pink : mats.lime);
      mac.position.set(Math.cos(a) * 0.085, 0.292, Math.sin(a) * 0.085);
      g.add(mac);
    }
    const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), mats.red);
    cherry.position.y = 0.31;
    g.add(cherry);
    return g;
  };

  const clocheCake = () => {
    const g = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 28), mats.plate);
    plate.position.y = 0.01;
    const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 28), mats.cream);
    cake.position.y = 0.07;
    const icing = new THREE.Mesh(new THREE.CylinderGeometry(0.137, 0.137, 0.025, 28), mats.pink);
    icing.position.y = 0.13;
    const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), mats.red);
    cherry.position.y = 0.16;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), glass);
    dome.position.y = 0.02;
    dome.scale.y = 1.15;
    dome.renderOrder = 3;
    g.add(plate, cake, icing, cherry, dome);
    return g;
  };

  const fruitBowl = () => {
    const g = new THREE.Group();
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.21, 26, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), gold);
    bowl.position.y = 0.2;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.03, 16), gold);
    foot.position.y = 0.015;
    g.add(bowl, foot);
    [mats.red, mats.orange, mats.lime, mats.red, mats.orange, mats.lime].forEach((fm, i) => {
      const a = (i / 6) * Math.PI * 2;
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 12), fm);
      f.position.set(Math.cos(a) * 0.1, 0.225, Math.sin(a) * 0.1);
      g.add(f);
    });
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), mats.orange);
    top.position.y = 0.285;
    g.add(top);
    return g;
  };

  const flowerVase = () => {
    const g = new THREE.Group();
    const profile = [
      [0.001, 0], [0.07, 0], [0.075, 0.03], [0.045, 0.1], [0.05, 0.16], [0.085, 0.22], [0.075, 0.25], [0.001, 0.25],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    const vase = new THREE.Mesh(new THREE.LatheGeometry(profile, 24), gold);
    vase.material = gold;
    g.add(vase);
    const cols = [mats.marigold, mats.pink, mats.white, mats.marigold, mats.pink, mats.white, mats.marigold];
    cols.forEach((c, i) => {
      const a = (i / cols.length) * Math.PI * 2;
      const r = i === 0 ? 0 : 0.07;
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), c);
      f.position.set(Math.cos(a) * r, 0.31 + (i % 2) * 0.03, Math.sin(a) * r);
      g.add(f);
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), mats.leaf);
      leaf.scale.set(1.6, 0.5, 0.8);
      leaf.position.set(Math.cos(a) * (r + 0.07), 0.27, Math.sin(a) * (r + 0.07));
      g.add(leaf);
    });
    return g;
  };

  const platesStack = () => {
    const g = new THREE.Group();
    for (let i = 0; i < 10; i++) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.014, 28), i % 5 === 4 ? gold : mats.plate);
      p.position.y = 0.01 + i * 0.016;
      g.add(p);
    }
    return g;
  };

  return { mats, chafer, dessertStand, clocheCake, fruitBowl, flowerVase, platesStack };
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
}

export default function Stall3DStage({ modelId, modelTitle, labelClassName = "left-0" }) {
  const mountRef = useRef(null);
  const [rebuildCount, setRebuildCount] = useState(0);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    const isNarrow = width < 520;
    const camera = new THREE.PerspectiveCamera(isNarrow ? 52 : 38, width / height, 0.1, 100);
    camera.position.set(isNarrow ? 6.2 : 5.0, isNarrow ? 3.2 : 2.75, isNarrow ? 7.6 : 6.0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setClearColor(0x000000, 0);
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
      new THREE.CircleGeometry(7, 64),
      new THREE.ShadowMaterial({ opacity: 0.4 })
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
    const carpetMat = new THREE.MeshStandardMaterial({ color: 0x801228, roughness: 0.85 });
    const greenTurfMat = new THREE.MeshStandardMaterial({ color: 0x1e5c30, roughness: 0.9 });
    const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xffe28a });

    const floralTex = makeFloralJaliTex();
    const mughalTex = makeMughalJaliTex();
    const mandalaTex = makeMughalMandalaTex();
    const geoTex = makeGeoLatticeTex();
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
    const standeeMat = new THREE.MeshStandardMaterial({
      map: standeeTex,
      emissive: new THREE.Color(0xffc94d),
      emissiveMap: standeeTex,
      emissiveIntensity: 0.78,
    });

    const parts = [];
    const disposables = [floralTex, mughalTex, mandalaTex, geoTex, standeeTex, envTarget, pmremGenerator];

    const pulseMats = [];
    const extraAnim = [];
    const registerPulse = (mat) => {
      mat.userData.base = mat.emissiveIntensity;
      mat.userData.phase = pulseMats.length * 0.7;
      pulseMats.push(mat);
      return mat;
    };
    [floralMat, mughalJaliMat, mandalaMat, geoJaliMat, standeeMat].forEach(registerPulse);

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

    if (modelId === "round-kiosk") {
      // =========================================================================
      // MODEL 5 (round_kiosk.jpg): Round Glass & Gold Jali Kiosk
      // Build order mirrors the real workshop process: marble floor + plinth -> rolled
      // drum + marble top -> laser-cut jali skin & brass rims -> pillars, glass, roof band
      // -> faceted pendant lamp, shelving, brand plaque.
      // =========================================================================
      const R = 1.6;
      camera.position.set(4.5, 2.4, 5.4);
      controls.target.set(0, 1.3, 0);
      controls.minDistance = 3.2;
      ledGlowLight.position.set(0, 1.7, 0.2);
      ledGlowLight.distance = 9;

      const marbleTopTex = makeMarbleTex();
      marbleTopTex.wrapS = marbleTopTex.wrapT = THREE.RepeatWrapping;
      marbleTopTex.repeat.set(0.3, 0.3);
      const drumTex = makeKioskJaliTex(4096, 400, 16);
      const bandTex = makeKioskJaliTex(4096, 128, 16);
      const pillarTex = makeKioskJaliTex(128, 1024, 1);
      const facetTex = makeFacetTex();
      const logoTex = makeKioskLogoTex();
      disposables.push(marbleTopTex, drumTex, bandTex, pillarTex, facetTex, logoTex);

      const glow = (tex, intensity) =>
        registerPulse(new THREE.MeshStandardMaterial({
          map: tex,
          emissive: new THREE.Color(0xffbe45),
          emissiveMap: tex,
          emissiveIntensity: intensity,
          roughness: 0.5,
          side: THREE.DoubleSide,
        }));
      const jaliSkinMat = glow(drumTex, 1.25);
      const bandMat = glow(bandTex, 1.25);
      const pillarMat = glow(pillarTex, 1.4);
      const lampMat = glow(facetTex, 1.4);
      const marbleMat = new THREE.MeshPhysicalMaterial({
        map: marbleTopTex,
        roughness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.1,
      });
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xe6f2f2,
        transparent: true,
        opacity: 0.16,
        roughness: 0.03,
        metalness: 0,
        envMapIntensity: 1.8,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x3a2a12, metalness: 0.8, roughness: 0.35 });
      const logoMat = new THREE.MeshStandardMaterial({
        map: logoTex,
        emissive: new THREE.Color(0xffc861),
        emissiveMap: logoTex,
        emissiveIntensity: 0.35,
        roughness: 0.4,
      });
      const shelfMat = new THREE.MeshStandardMaterial({ color: 0xf1e6cc, roughness: 0.3, metalness: 0.15 });
      const backWallMat = new THREE.MeshStandardMaterial({
        color: 0xe9d3a0,
        emissive: new THREE.Color(0x6b4a10),
        emissiveIntensity: 0.5,
        roughness: 0.6,
        side: THREE.DoubleSide,
      });

      const flatRing = (radius, tube, y, mat) => {
        const m = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 12, 128), mat);
        m.rotation.x = Math.PI / 2;
        m.position.y = y;
        return m;
      };

      // STEP 1 — brass plinth
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.66, 1.7, 0.1, 96), goldMat);
      plinth.position.y = 0.05;
      addPart(plinth, 0.1, 0.9, 0.6);

      // STEP 2 — rolled steel drum + marble top ring + SS work surface
      const drumBody = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.58, 0.95, 96), bronzeMat);
      drumBody.position.y = 0.575;
      addPart(drumBody, 1.3, 2.2, 1.0);

      const topShape = new THREE.Shape();
      topShape.absarc(0, 0, 1.74, 0, Math.PI * 2, false);
      const topHole = new THREE.Path();
      topHole.absarc(0, 0, 1.0, 0, Math.PI * 2, true);
      topShape.holes.push(topHole);
      const topGeo = new THREE.ExtrudeGeometry(topShape, {
        depth: 0.06,
        bevelEnabled: true,
        bevelSize: 0.012,
        bevelThickness: 0.012,
        bevelSegments: 2,
        curveSegments: 96,
      });
      topGeo.rotateX(-Math.PI / 2);
      disposables.push(topGeo);
      const marbleTop = new THREE.Mesh(topGeo, marbleMat);
      marbleTop.position.y = 1.05;
      marbleTop.receiveShadow = true;
      addPart(marbleTop, 1.9, 2.5, 0.8);

      const steelInset = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.02, 64), ss304);
      steelInset.position.y = 1.06;
      addPart(steelInset, 2.0, 2.5, 0.6);

      // STEP 3 — laser-cut jali skin, brass rims, LED glow
      const jaliSkin = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.9, 128, 1, true), jaliSkinMat);
      jaliSkin.position.y = 0.55;
      addPart(jaliSkin, 2.6, 3.6, 0.4, 0.3);

      const rimLow = flatRing(R, 0.03, 0.1, goldMat);
      addPart(rimLow, 3.3, 3.9, 0.5);
      const rimHigh = flatRing(R, 0.03, 1.03, goldMat);
      addPart(rimHigh, 3.4, 4.0, 0.5);

      // STEP 4 — brass pillars, glass cylinder, roof band
      for (let i = 0; i < 6; i++) {
        const th = Math.PI / 6 + (i * Math.PI) / 3;
        const g = new THREE.Group();
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.14, 0.08), goldMat);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.06, 0.095), pillarMat);
        g.add(frame, strip);
        g.position.set(Math.sin(th) * 1.58, 1.66, Math.cos(th) * 1.58);
        g.rotation.y = th;
        addPart(g, 4.0 + i * 0.1, 4.8 + i * 0.1, 1.2);
      }

      const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.56, 1.12, 128, 1, true), glassMat);
      glass.position.y = 1.66;
      glass.renderOrder = 2;
      addPart(glass, 4.4, 5.2, 0.6, 0.6);
      glass.castShadow = false;

      const glassRim = flatRing(1.58, 0.025, 2.2, goldMat);
      addPart(glassRim, 4.6, 5.1, 0.8);

      const ceilingDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.03, 96), goldMat);
      ceilingDisc.position.y = 2.205;
      addPart(ceilingDisc, 4.6, 5.2, 1.0);

      const roofBand = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.72, 0.3, 128, 1, true), bandMat);
      roofBand.position.y = 2.37;
      addPart(roofBand, 4.7, 5.4, 1.1, 0.5);

      const bandRimLow = flatRing(1.72, 0.03, 2.22, goldMat);
      addPart(bandRimLow, 4.9, 5.4, 1.0);
      const bandRimHigh = flatRing(1.72, 0.03, 2.52, goldMat);
      addPart(bandRimHigh, 4.95, 5.45, 1.0);
      const ledRing = flatRing(1.62, 0.015, 2.19, ledStripMat);
      addPart(ledRing, 5.0, 5.5, 0.8);

      const roofCap = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.78, 0.06, 128), goldMat);
      roofCap.position.y = 2.55;
      addPart(roofCap, 5.1, 5.6, 1.0);

      // STEP 5 — pendant faceted lamp, back shelving, brand plaque
      const lampFunnel = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.62, 8, 1, true), lampMat);
      lampFunnel.rotation.x = Math.PI;
      lampFunnel.position.y = 1.88;
      addPart(lampFunnel, 5.4, 6.1, 0.8, 0.3);

      const lampRod = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.1), pillarMat);
      lampRod.position.y = 1.36;
      addPart(lampRod, 5.6, 6.2, 0.6);

      const lampCap = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 8), goldMat);
      lampCap.position.y = 2.19;
      addPart(lampCap, 5.4, 5.9, 0.6);

      const backWall = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.0, 48, 1, true, Math.PI - 1.15, 2.3), backWallMat);
      backWall.position.y = 1.58;
      addPart(backWall, 5.3, 5.9, 0.6);

      const shelfShape = new THREE.Shape();
      shelfShape.absarc(0, 0, 0.93, Math.PI / 2 - 1.1, Math.PI / 2 + 1.1, false);
      shelfShape.absarc(0, 0, 0.62, Math.PI / 2 + 1.1, Math.PI / 2 - 1.1, true);
      shelfShape.closePath();
      const shelfGeo = new THREE.ExtrudeGeometry(shelfShape, { depth: 0.035, bevelEnabled: false });
      shelfGeo.rotateX(-Math.PI / 2);
      disposables.push(shelfGeo);
      [1.25, 1.6, 1.95].forEach((y, i) => {
        const shelf = new THREE.Mesh(shelfGeo, shelfMat);
        shelf.position.y = y;
        addPart(shelf, 5.4 + i * 0.15, 6.0 + i * 0.15, 0.6);
      });

      const plaque = new THREE.Mesh(
        new THREE.CylinderGeometry(R + 0.012, R + 0.012, 0.3, 48, 1, true, -0.275, 0.55),
        logoMat
      );
      plaque.position.y = 0.58;
      addPart(plaque, 5.9, 6.5, 0.5);

      [-1.4, 1.4].forEach((th, i) => {
        const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 32), goldMat);
        medallion.rotation.order = "YXZ";
        medallion.rotation.set(Math.PI / 2, th, 0);
        medallion.position.set(Math.sin(th) * (R + 0.02), 0.58, Math.cos(th) * (R + 0.02));
        addPart(medallion, 6.0 + i * 0.1, 6.5 + i * 0.1, 0.4);
      });

      // ---- Food, decor & live animation (kiosk) -------------------------------
      const fm = (c, r = 0.7, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
      const biryaniMat = fm(0xe0a93c, 0.9);
      const curryMat = fm(0xb34a1b, 0.45);
      const greenMat = fm(0x3f7d34, 0.55);
      const sweetMat = fm(0x4a1f0f, 0.3);
      const creamMat = fm(0xf4e7c8, 0.5);
      const pinkMat = fm(0xe98ab0, 0.45);
      const redMat = fm(0xc8102e, 0.35);
      const orangeMat = fm(0xf28a1b, 0.45);
      const limeMat = fm(0x8dc63f, 0.45);
      const plateMat = fm(0xffffff, 0.15, 0.05);
      const garnishMat = fm(0x2f8f3a, 0.6);
      const TOP_Y = 1.12;
      const hotSpots = [];

      const chafer = (contentMat, hot = true) => {
        const g = new THREE.Group();
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.13, 28), goldMat);
        bowl.position.y = 0.065;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 8, 28), goldMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.13;
        const food = new THREE.Mesh(new THREE.SphereGeometry(0.175, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), contentMat);
        food.scale.y = 0.45;
        food.position.y = 0.115;
        g.add(bowl, rim, food);
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2;
          const rr = 0.05 + (i % 3) * 0.035;
          const bit = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 6), i % 2 ? garnishMat : redMat);
          bit.position.set(Math.cos(a) * rr, 0.185 - rr * 0.25, Math.sin(a) * rr);
          g.add(bit);
        }
        g.userData.hot = hot;
        return g;
      };

      const dessertStand = () => {
        const g = new THREE.Group();
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 24), goldMat);
        base.position.y = 0.01;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.32, 10), goldMat);
        pole.position.y = 0.17;
        const low = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.015, 28), plateMat);
        low.position.y = 0.13;
        const up = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.015, 28), plateMat);
        up.position.y = 0.27;
        g.add(base, pole, low, up);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const jam = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), sweetMat);
          jam.position.set(Math.cos(a) * 0.14, 0.175, Math.sin(a) * 0.14);
          g.add(jam);
        }
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          const mac = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.025, 14), i % 2 ? pinkMat : limeMat);
          mac.position.set(Math.cos(a) * 0.085, 0.292, Math.sin(a) * 0.085);
          g.add(mac);
        }
        const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), redMat);
        cherry.position.y = 0.31;
        g.add(cherry);
        return g;
      };

      const clocheCake = () => {
        const g = new THREE.Group();
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 28), plateMat);
        plate.position.y = 0.01;
        const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 28), creamMat);
        cake.position.y = 0.07;
        const icing = new THREE.Mesh(new THREE.CylinderGeometry(0.137, 0.137, 0.025, 28), pinkMat);
        icing.position.y = 0.13;
        const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), redMat);
        cherry.position.y = 0.16;
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), glassMat);
        dome.position.y = 0.02;
        dome.scale.y = 1.15;
        dome.renderOrder = 3;
        g.add(plate, cake, icing, cherry, dome);
        return g;
      };

      const fruitBowl = () => {
        const g = new THREE.Group();
        const bowl = new THREE.Mesh(
          new THREE.SphereGeometry(0.21, 26, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
          goldMat
        );
        bowl.material = goldMat;
        bowl.position.y = 0.2;
        g.add(bowl);
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.03, 16), goldMat);
        foot.position.y = 0.015;
        g.add(foot);
        const fruits = [redMat, orangeMat, limeMat, redMat, orangeMat, limeMat];
        fruits.forEach((m, i) => {
          const a = (i / fruits.length) * Math.PI * 2;
          const f = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 12), m);
          f.position.set(Math.cos(a) * 0.1, 0.225, Math.sin(a) * 0.1);
          g.add(f);
        });
        const top = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), orangeMat);
        top.position.y = 0.285;
        g.add(top);
        return g;
      };

      const foodItems = [
        { deg: -66, make: () => chafer(biryaniMat) },
        { deg: -44, make: dessertStand },
        { deg: -22, make: () => chafer(curryMat) },
        { deg: 0, make: clocheCake },
        { deg: 22, make: () => chafer(greenMat) },
        { deg: 44, make: fruitBowl },
        { deg: 66, make: () => chafer(sweetMat) },
      ];
      foodItems.forEach((item, i) => {
        const g = item.make();
        const th = (item.deg * Math.PI) / 180;
        g.position.set(Math.sin(th) * 1.37, TOP_Y, Math.cos(th) * 1.37);
        g.scale.setScalar(0.8);
        if (g.userData.hot) hotSpots.push({ x: g.position.x, z: g.position.z });
        addPart(g, 5.0 + i * 0.12, 5.7 + i * 0.12, 0.5, 0.3);
      });

      // Drink jars on the back shelves
      const jarColors = [orangeMat, redMat, limeMat, pinkMat, creamMat];
      [1.25, 1.6, 1.95].forEach((sy, si) => {
        [-0.8, -0.4, 0, 0.4, 0.8].forEach((da, ji) => {
          const a = Math.PI + da;
          const jar = new THREE.Group();
          const body = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.2, 16), jarColors[(ji + si) % 5]);
          body.position.y = 0.1;
          const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16), goldMat);
          lid.position.y = 0.215;
          jar.add(body, lid);
          jar.position.set(Math.sin(a) * 0.78, sy + 0.035, Math.cos(a) * 0.78);
          addPart(jar, 5.6 + si * 0.1 + ji * 0.05, 6.2 + si * 0.1 + ji * 0.05, 0.4, 0.3);
        });
      });

      // Chasing fairy-light ring around the roof band
      const bulbGroup = new THREE.Group();
      const bulbs = [];
      for (let i = 0; i < 44; i++) {
        const a = (i / 44) * Math.PI * 2;
        const mat = new THREE.MeshBasicMaterial({ color: 0xffd56a });
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), mat);
        bulb.position.set(Math.sin(a) * 1.76, 2.16 - 0.025 * Math.abs(Math.sin(a * 5)), Math.cos(a) * 1.76);
        bulbGroup.add(bulb);
        bulbs.push(mat);
      }
      addPart(bulbGroup, 5.2, 5.8, 0.6);
      extraAnim.push((t) => {
        bulbs.forEach((m, i) => {
          const v = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 5 - i * 0.55));
          m.color.setRGB(v, 0.84 * v, 0.42 * v);
        });
        lampFunnel.rotation.y = t * 0.6;
        lampRod.rotation.y = t * 0.6;
      });

      // Steam rising from the hot dishes
      const steamTex = createCanvasTex(
        (ctx, w, h) => {
          const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
          g.addColorStop(0, "rgba(255,255,255,0.9)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        },
        64,
        64
      );
      disposables.push(steamTex);
      const steam = [];
      hotSpots.forEach((spot, si) => {
        for (let k = 0; k < 3; k++) {
          const mat = new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false });
          const sp = new THREE.Sprite(mat);
          sp.visible = false;
          scene.add(sp);
          steam.push({ sp, mat, x: spot.x, z: spot.z, seed: si * 0.37 + k / 3 });
          disposables.push(mat);
        }
      });
      extraAnim.push((t, dt, elapsed) => {
        steam.forEach((s) => {
          s.sp.visible = elapsed > 6.0;
          const ph = (t * 0.45 + s.seed) % 1;
          s.sp.position.set(s.x + Math.sin(t + s.seed * 9) * 0.03, TOP_Y + 0.2 + ph * 0.55, s.z);
          const sc = 0.12 + ph * 0.28;
          s.sp.scale.set(sc, sc, 1);
          s.mat.opacity = 0.38 * Math.sin(Math.PI * ph);
        });
      });
    } else if (modelId === "banquet-line") {
      // =========================================================================
      // MODEL 6 (banquet_line.jpg): Royal Banquet Jali Buffet Line
      // 6 ornate fan-jali counter panels, green top, red damask carpet, 12 brass
      // chafing dishes, two pairs of L-hook light towers with hanging canopy panels
      // and a brass trophy urn.
      // =========================================================================
      camera.position.set(2.9, 2.3, 7.4);
      controls.target.set(0.2, 1.15, 0);
      ledGlowLight.position.set(0, 1.2, 1.8);
      ledGlowLight.distance = 9;
      keyLight.shadow.camera.left = -6.5;
      keyLight.shadow.camera.right = 6.5;
      keyLight.shadow.camera.updateProjectionMatrix();

      const fanTex = makeFanJaliTex();
      const carpetTex = makeCarpetTex();
      carpetTex.wrapS = carpetTex.wrapT = THREE.RepeatWrapping;
      carpetTex.repeat.set(7, 2.6);
      const towerTex = makeKioskJaliTex(128, 512, 1);
      towerTex.wrapS = towerTex.wrapT = THREE.RepeatWrapping;
      towerTex.repeat.set(4, 0.8);
      const hangTex = makeKioskJaliTex(1024, 160, 5);
      disposables.push(fanTex, carpetTex, towerTex, hangTex);

      const glowB = (tex, intensity, tint = 0xffffff) =>
        registerPulse(
          new THREE.MeshStandardMaterial({
            map: tex,
            color: tint,
            emissive: new THREE.Color(0xffbe45),
            emissiveMap: tex,
            emissiveIntensity: intensity,
            roughness: 0.5,
            side: THREE.DoubleSide,
          })
        );
      const fanMat = glowB(fanTex, 0.85, 0xf0c060);
      const towerMat = glowB(towerTex, 0.65, 0xd9a032);
      const hangMat = glowB(hangTex, 0.7, 0xdcab40);
      const carpetMat2 = new THREE.MeshStandardMaterial({ map: carpetTex, color: 0x9a7478, roughness: 0.95 });
      const greenTopMat = new THREE.MeshStandardMaterial({ color: 0x12401e, roughness: 0.9 });
      const bronze = new THREE.MeshStandardMaterial({ color: 0x2a1a0c, metalness: 0.6, roughness: 0.4 });
      const bfm = (c, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
      const biryaniB = bfm(0xe0a93c, 0.9);
      const curryB = bfm(0xb34a1b, 0.45);
      const greenB = bfm(0x3f7d34, 0.55);
      const sweetB = bfm(0x4a1f0f, 0.3);
      const bitRed = bfm(0xc8102e, 0.4);
      const bitGreen = bfm(0x2f8f3a, 0.6);

      const steelDark = new THREE.MeshStandardMaterial({ color: 0x6f757e, metalness: 0.85, roughness: 0.3 });
      const DECK_Y = 0.97;

      // STEP 1 — red damask carpet
      const carpet2 = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 2.9), carpetMat2);
      carpet2.rotation.x = -Math.PI / 2;
      carpet2.position.set(0, 0.012, 0.85);
      carpet2.receiveShadow = true;
      addPart(carpet2, 0.05, 0.9, 0.3, 0.5);

      // STEP 2 — counter body, brass deck edge, green top
      const cBody = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.9, 0.9), bronze);
      cBody.position.set(0, 0.45, 0);
      addPart(cBody, 0.6, 1.5, 1.0);
      const deckEdge = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.035, 1.0), goldMat);
      deckEdge.position.set(0, 0.92, 0);
      addPart(deckEdge, 1.2, 1.8, 1.0);
      const greenTop = new THREE.Mesh(new THREE.BoxGeometry(5.94, 0.03, 0.94), greenTopMat);
      greenTop.position.set(0, 0.95, 0);
      addPart(greenTop, 1.4, 2.0, 1.0);

      // STEP 3 — six ornate glowing jali panels with brass frames
      for (let i = 0; i < 6; i++) {
        const px = -2.45 + i * 0.98;
        const frameB = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.78, 0.04), goldMat);
        frameB.position.set(px, 0.46, 0.45);
        addPart(frameB, 2.2 + i * 0.12, 2.9 + i * 0.12, 0.5);
        const face = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.71, 0.05), fanMat);
        face.position.set(px, 0.46, 0.462);
        addPart(face, 2.4 + i * 0.12, 3.1 + i * 0.12, 0.5);
      }

      // STEP 4 — L-hook light towers, SS gantry and hanging canopy panels
      const makeTowerGeo = (dir) => {
        const sh = new THREE.Shape();
        sh.moveTo(-0.12, 0);
        sh.lineTo(0.12, 0);
        sh.lineTo(0.12, 1.12);
        sh.lineTo(0.12 + dir * 0.34, 1.12);
        sh.lineTo(0.12 + dir * 0.34, 1.28);
        sh.lineTo(-0.12, 1.28);
        sh.closePath();
        const g = new THREE.ExtrudeGeometry(sh, { depth: 0.26, bevelEnabled: false });
        g.translate(0, 0, -0.13);
        return g;
      };
      const towerGeo = makeTowerGeo(1);
      disposables.push(towerGeo);

      [-1.44, 2.0].forEach((cx, pi) => {
        [-1, 1].forEach((side, si) => {
          // One shared L-hook shape; the right-hand tower is a mirror (negative X scale) so both hooks point inward.
          const tower = new THREE.Mesh(towerGeo, [towerMat, goldMat]);
          tower.scale.x = -side;
          tower.position.set(cx + side * 0.72, DECK_Y, -0.22);
          addPart(tower, 3.2 + pi * 0.4 + si * 0.1, 4.1 + pi * 0.4 + si * 0.1, 1.4);
        });
        // SS gantry frame above the hooks (spans past both towers) + hanging jali canopy panel
        [2.62, 2.4].forEach((gy, gi) => {
          const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.0, 8), steelDark);
          bar.rotation.z = Math.PI / 2;
          bar.position.set(cx, gy, -0.22);
          addPart(bar, 3.9 + pi * 0.4 + gi * 0.1, 4.5 + pi * 0.4 + gi * 0.1, 1.0);
        });
        // Posts: from each tower top up to the gantry, plus end caps
        [-0.9, -0.72, 0.72, 0.9].forEach((dx, vi) => {
          const h = dx === -0.9 || dx === 0.9 ? 0.22 : 0.37;
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, h, 8), steelDark);
          post.position.set(cx + dx, 2.62 - h / 2, -0.22);
          addPart(post, 4.0 + pi * 0.4 + vi * 0.04, 4.6 + pi * 0.4 + vi * 0.04, 1.0);
        });
        const hang = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.2, 0.06), hangMat);
        hang.position.set(cx, 2.51, -0.22);
        addPart(hang, 4.2 + pi * 0.4, 4.9 + pi * 0.4, 1.0);
      });

      // STEP 5 — 12 brass chafing dishes (4 open with food + steam), urn, sign
      const openSet = { 2: biryaniB, 5: curryB, 8: greenB, 10: sweetB };
      const hot = [];
      for (let i = 0; i < 12; i++) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.14, 28), goldMat);
        body.position.y = 0.07;
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.012, 8, 28), goldMat);
        band.rotation.x = Math.PI / 2;
        band.position.y = 0.14;
        g.add(body, band);
        if (openSet[i]) {
          const food = new THREE.Mesh(new THREE.SphereGeometry(0.165, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), openSet[i]);
          food.scale.y = 0.45;
          food.position.y = 0.125;
          g.add(food);
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            const bit = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), k % 2 ? bitGreen : bitRed);
            bit.position.set(Math.cos(a) * 0.07, 0.19, Math.sin(a) * 0.07);
            g.add(bit);
          }
        } else {
          const lid = new THREE.Mesh(new THREE.SphereGeometry(0.18, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2), goldMat);
          lid.scale.y = 0.85;
          lid.position.y = 0.14;
          const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), goldMat);
          knob.position.y = 0.3;
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 8, 18), goldMat);
          ring.position.y = 0.34;
          g.add(lid, knob, ring);
        }
        g.position.set(-1.85 + i * 0.395, DECK_Y, 0.05);
        if (openSet[i]) hot.push({ x: g.position.x, z: g.position.z });
        addPart(g, 4.7 + i * 0.07, 5.4 + i * 0.07, 0.6, 0.3);
      }

      // Brass trophy urn at the left end
      const urnGeo = new THREE.LatheGeometry(
        [
          [0.001, 0],
          [0.1, 0],
          [0.1, 0.025],
          [0.04, 0.05],
          [0.035, 0.16],
          [0.07, 0.2],
          [0.14, 0.3],
          [0.15, 0.4],
          [0.13, 0.4],
          [0.125, 0.33],
          [0.001, 0.26],
        ].map(([r, y]) => new THREE.Vector2(r, y)),
        28
      );
      disposables.push(urnGeo);
      const urnMat = goldMat.clone();
      urnMat.side = THREE.DoubleSide;
      const urn2 = new THREE.Mesh(urnGeo, urnMat);
      urn2.position.set(-2.62, DECK_Y, 0.05);
      addPart(urn2, 5.3, 5.9, 0.6);

      const steamB = [];

      // Chasing LED bulbs along the front edge of the green top
      const bGroup = new THREE.Group();
      const bMats = [];
      for (let i = 0; i < 40; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xffd56a });
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), mat);
        b.position.set(-2.9 + i * (5.8 / 39), 0.955, 0.5);
        bGroup.add(b);
        bMats.push(mat);
      }
      addPart(bGroup, 5.0, 5.6, 0.3);
      extraAnim.push((t, dt, elapsed) => {
        bMats.forEach((m, i) => {
          const v = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 5 - i * 0.5));
          m.color.setRGB(v, 0.84 * v, 0.42 * v);
        });
        steamB.forEach((s) => {
          s.sp.visible = elapsed > 5.6;
          const ph = (t * 0.45 + s.seed) % 1;
          s.sp.position.set(s.x + Math.sin(t + s.seed * 9) * 0.03, DECK_Y + 0.2 + ph * 0.55, s.z);
          const sc = 0.12 + ph * 0.28;
          s.sp.scale.set(sc, sc, 1);
          s.mat.opacity = 0.38 * Math.sin(Math.PI * ph);
        });
      });

      // Steam from the open dishes
      const steamTexB = createCanvasTex(
        (ctx, w, h) => {
          const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
          g.addColorStop(0, "rgba(255,255,255,0.9)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        },
        64,
        64
      );
      disposables.push(steamTexB);
      hot.forEach((spot, si) => {
        for (let k = 0; k < 3; k++) {
          const mat = new THREE.SpriteMaterial({ map: steamTexB, transparent: true, opacity: 0, depthWrite: false });
          const sp = new THREE.Sprite(mat);
          sp.visible = false;
          scene.add(sp);
          steamB.push({ sp, mat, x: spot.x, z: spot.z, seed: si * 0.37 + k / 3 });
          disposables.push(mat);
        }
      });
    } else if (modelId === "portal-counter") {
      // =========================================================================
      // MODEL 7 (portal_counter.png): White & Gold Portal Arch Counter
      // White shell counter with arch-shaped star-lattice light panels, round logo
      // medallion, black top with brass edge, and a white portal arch (two shouldered
      // pillars + header beam with lit daisy cut-outs and a centre logo).
      // =========================================================================
      camera.position.set(3.2, 2.2, 5.5);
      controls.target.set(0, 1.45, 0);
      ledGlowLight.position.set(0, 1.3, 1.8);
      ledGlowLight.distance = 9;

      const starTex = makeStarLatticeTex();
      starTex.wrapS = starTex.wrapT = THREE.RepeatWrapping;
      starTex.repeat.set(1.7, 1.7);
      const daisyTex = makeDaisyTex();
      const logoTexP = makePortalLogoTex();
      const medTex = makeMedallionTex();
      disposables.push(starTex, daisyTex, logoTexP, medTex);

      const starMat = registerPulse(
        new THREE.MeshStandardMaterial({
          map: starTex,
          color: 0xffc424,
          emissive: new THREE.Color(0xffb01f),
          emissiveMap: starTex,
          emissiveIntensity: 0.75,
          roughness: 0.5,
          side: THREE.DoubleSide,
        })
      );
      const pearl = new THREE.MeshStandardMaterial({ color: 0xe4e1d8, roughness: 0.32, metalness: 0.05 });
      const medFaceMat = registerPulse(
        new THREE.MeshStandardMaterial({
          map: medTex,
          emissive: new THREE.Color(0xffd27a),
          emissiveMap: medTex,
          emissiveIntensity: 0.9,
        })
      );
      const logoPlateMat = new THREE.MeshStandardMaterial({ map: logoTexP, roughness: 0.5 });
      const pm = (c, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
      const pBiryani = pm(0xe0a93c, 0.9);
      const pCurry = pm(0xb34a1b, 0.45);
      const pRed = pm(0xc8102e, 0.4);
      const pLeaf = pm(0x2f8f3a, 0.6);

      const DECK = 0.98;
      const FRONT = 0.425;

      const roundedShape = (w, h, [tl, tr, br, bl]) => {
        const s = new THREE.Shape();
        s.moveTo(bl, 0);
        s.lineTo(w - br, 0);
        s.quadraticCurveTo(w, 0, w, br);
        s.lineTo(w, h - tr);
        s.quadraticCurveTo(w, h, w - tr, h);
        s.lineTo(tl, h);
        s.quadraticCurveTo(0, h, 0, h - tl);
        s.lineTo(0, bl);
        s.quadraticCurveTo(0, 0, bl, 0);
        return s;
      };

      // STEP 1 — white shell body, brass base trim, black top with brass edge
      const pBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 0.85), pearl);
      pBody.position.set(0, 0.45, 0);
      addPart(pBody, 0.2, 1.0, 1.0);
      const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.035, 0.89), goldMat);
      baseTrim.position.set(0, 0.02, 0);
      addPart(baseTrim, 0.6, 1.2, 0.6);
      const topSlab = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.05, 0.93), blackMarble);
      topSlab.position.set(0, 0.935, 0);
      addPart(topSlab, 1.0, 1.6, 0.9);
      const brassEdge = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.075, 0.035), goldMat);
      brassEdge.position.set(0, 0.935, 0.465);
      addPart(brassEdge, 1.3, 1.9, 0.8);

      // STEP 2 — arch-shaped star-lattice light panels on the front
      [
        { x: -1.12, y: 0.47, w: 0.7, h: 0.36, r: [0.14, 0.14, 0.04, 0.04] },
        { x: -1.12, y: 0.08, w: 0.62, h: 0.32, r: [0.2, 0.2, 0.03, 0.03] },
        { x: 0.42, y: 0.5, w: 0.7, h: 0.32, r: [0.04, 0.28, 0.04, 0.04] },
        { x: 0.62, y: 0.08, w: 0.5, h: 0.38, r: [0.2, 0.2, 0.03, 0.03] },
      ].forEach((sp, i) => {
        const geo = new THREE.ExtrudeGeometry(roundedShape(sp.w, sp.h, sp.r), { depth: 0.02, bevelEnabled: false });
        disposables.push(geo);
        const panel = new THREE.Mesh(geo, [starMat, goldMat]);
        panel.position.set(sp.x, sp.y, FRONT);
        addPart(panel, 1.9 + i * 0.2, 2.7 + i * 0.2, 0.5);
      });

      // Round logo medallion (white ring, gold line, dark glowing face)
      const medRing = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.05, 48), pearl);
      medRing.rotation.x = Math.PI / 2;
      medRing.position.set(0, 0.46, FRONT + 0.02);
      addPart(medRing, 2.8, 3.4, 0.5);
      const medGold = new THREE.Mesh(new THREE.TorusGeometry(0.315, 0.012, 10, 64), goldMat);
      medGold.position.set(0, 0.46, FRONT + 0.05);
      addPart(medGold, 3.0, 3.6, 0.5);
      const medFace = new THREE.Mesh(new THREE.CircleGeometry(0.3, 56), medFaceMat);
      medFace.position.set(0, 0.46, FRONT + 0.047);
      addPart(medFace, 3.1, 3.7, 0.5);

      // STEP 3 — portal arch: two shouldered pillars with lit star-lattice faces
      const pillarShape = new THREE.Shape();
      pillarShape.moveTo(0, 0);
      pillarShape.lineTo(0.42, 0);
      pillarShape.lineTo(0.42, 0.9);
      pillarShape.quadraticCurveTo(0.42, 1.35, 0.85, 1.47);
      pillarShape.lineTo(0, 1.47);
      pillarShape.closePath();
      const pillarGeo = new THREE.ExtrudeGeometry(pillarShape, { depth: 0.3, bevelEnabled: false });
      pillarGeo.translate(0, 0, -0.15);
      const panelShape = new THREE.Shape();
      panelShape.moveTo(0.05, 0.06);
      panelShape.lineTo(0.37, 0.06);
      panelShape.lineTo(0.37, 0.92);
      panelShape.quadraticCurveTo(0.37, 1.26, 0.78, 1.4);
      panelShape.lineTo(0.05, 1.4);
      panelShape.closePath();
      const pillarPanelGeo = new THREE.ExtrudeGeometry(panelShape, { depth: 0.02, bevelEnabled: false });
      disposables.push(pillarGeo, pillarPanelGeo);
      [-1, 1].forEach((side, i) => {
        const g = new THREE.Group();
        const shell = new THREE.Mesh(pillarGeo, pearl);
        const lit = new THREE.Mesh(pillarPanelGeo, [starMat, goldMat]);
        lit.position.z = 0.15;
        g.add(shell, lit);
        g.position.set(side * 1.2, DECK, -0.25);
        g.scale.x = -side; // left pillar as-is, right pillar mirrored (shoulders curve inward)
        addPart(g, 3.4 + i * 0.25, 4.3 + i * 0.25, 1.4);
      });

      // Header beam, lit daisy cut-outs, centre logo plate
      const header = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.4, 0.34), pearl);
      header.position.set(0, 2.65, -0.25);
      addPart(header, 4.2, 5.0, 1.2);
      const HZ = -0.25 + 0.172;
      const daisies = [];
      const dxs = [-1.05, -0.9, -0.75, -0.6, -0.45, -0.3, 0.3, 0.45, 0.6, 0.75, 0.9, 1.05];
      dxs.forEach((dx, i) => {
        const mat = new THREE.MeshStandardMaterial({
          map: daisyTex,
          transparent: true,
          alphaTest: 0.3,
          emissive: new THREE.Color(0xfff3c0),
          emissiveMap: daisyTex,
          emissiveIntensity: 1.0,
          side: THREE.DoubleSide,
        });
        const d = new THREE.Mesh(new THREE.PlaneGeometry(0.135, 0.135), mat);
        d.position.set(dx, 2.68, HZ);
        addPart(d, 4.8 + i * 0.04, 5.4 + i * 0.04, 0.3, 0.2);
        daisies.push(mat);
      });
      const logoPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), logoPlateMat);
      logoPlate.position.set(0, 2.66, HZ);
      addPart(logoPlate, 5.2, 5.8, 0.4);

      // STEP 4 — brass chafers with food on the counter + steam
      const pSteamSpots = [];
      const openFood = { 1: pBiryani, 3: pCurry };
      [-0.75, -0.25, 0.25, 0.75].forEach((cx2, i) => {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.13, 26), goldMat);
        body.position.y = 0.065;
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.011, 8, 26), goldMat);
        band.rotation.x = Math.PI / 2;
        band.position.y = 0.13;
        g.add(body, band);
        if (openFood[i]) {
          const food = new THREE.Mesh(new THREE.SphereGeometry(0.155, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), openFood[i]);
          food.scale.y = 0.45;
          food.position.y = 0.12;
          g.add(food);
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            const bit = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), k % 2 ? pLeaf : pRed);
            bit.position.set(Math.cos(a) * 0.065, 0.18, Math.sin(a) * 0.065);
            g.add(bit);
          }
          pSteamSpots.push({ x: cx2, z: 0.18 });
        } else {
          const lid = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), goldMat);
          lid.scale.y = 0.85;
          lid.position.y = 0.13;
          const knob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), goldMat);
          knob.position.y = 0.28;
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 8, 18), goldMat);
          ring.position.y = 0.32;
          g.add(lid, knob, ring);
        }
        g.position.set(cx2, DECK, 0.18);
        addPart(g, 5.3 + i * 0.1, 6.0 + i * 0.1, 0.6, 0.3);
      });
      const pSteamTex = createCanvasTex(
        (ctx, w, h) => {
          const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
          g.addColorStop(0, "rgba(255,255,255,0.9)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        },
        64,
        64
      );
      disposables.push(pSteamTex);
      const pSteam = [];
      pSteamSpots.forEach((spot, si) => {
        for (let k = 0; k < 3; k++) {
          const mat = new THREE.SpriteMaterial({ map: pSteamTex, transparent: true, opacity: 0, depthWrite: false });
          const sp = new THREE.Sprite(mat);
          sp.visible = false;
          scene.add(sp);
          pSteam.push({ sp, mat, x: spot.x, z: spot.z, seed: si * 0.37 + k / 3 });
          disposables.push(mat);
        }
      });
      extraAnim.push((t, dt, elapsed) => {
        daisies.forEach((m, i) => {
          m.emissiveIntensity = 0.55 + 0.9 * (0.5 + 0.5 * Math.sin(t * 4 - i * 0.55));
        });
        pSteam.forEach((s) => {
          s.sp.visible = elapsed > 5.8;
          const ph = (t * 0.45 + s.seed) % 1;
          s.sp.position.set(s.x + Math.sin(t + s.seed * 9) * 0.03, DECK + 0.2 + ph * 0.5, s.z);
          const sc = 0.12 + ph * 0.26;
          s.sp.scale.set(sc, sc, 1);
          s.mat.opacity = 0.38 * Math.sin(Math.PI * ph);
        });
      });
    } else if (modelId === "rosegold-line") {
      // =========================================================================
      // MODEL 8 (rosegold_line.png): Rose Gold Mirror Buffet Line
      // Raised left pedestal + two long sections; alternating heart-cutout mirror-gold
      // pillars and lit wave panels; arched plate cage, glowing scrolls, heat-lamp rack,
      // tall floral arch frame, articulated lamps, pedestal & roll-top chafers with food.
      // =========================================================================
      camera.position.set(3.4, 2.3, 8.4);
      controls.target.set(-0.2, 1.2, 0);
      ledGlowLight.position.set(0, 1.4, 2.0);
      ledGlowLight.distance = 10;
      keyLight.shadow.camera.left = -7;
      keyLight.shadow.camera.right = 7;
      keyLight.shadow.camera.updateProjectionMatrix();

      const heartColor = makeHeartPanelTex("color");
      const heartGlow = makeHeartPanelTex("glow");
      const waveTex = makeWavePanelTex();
      disposables.push(heartColor, heartGlow, waveTex);

      const GM = new THREE.MeshPhysicalMaterial({
        color: 0xd9a15e,
        metalness: 1,
        roughness: 0.14,
        clearcoat: 0.5,
        clearcoatRoughness: 0.1,
        envMapIntensity: 1.9,
        emissive: new THREE.Color(0x6a4412),
        emissiveIntensity: 0.55,
        side: THREE.DoubleSide,
      });
      const bronzeRG = new THREE.MeshStandardMaterial({ color: 0x2a1a0c, metalness: 0.7, roughness: 0.35 });
      const topGlass = new THREE.MeshPhysicalMaterial({ color: 0xe8e6df, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 });
      const heartMat = registerPulse(
        new THREE.MeshStandardMaterial({
          map: heartColor,
          metalness: 0.7,
          roughness: 0.3,
          envMapIntensity: 1.4,
          emissive: new THREE.Color(0xffe9b8),
          emissiveMap: heartGlow,
          emissiveIntensity: 1.5,
        })
      );
      const waveMat = registerPulse(
        new THREE.MeshStandardMaterial({
          map: waveTex,
          emissive: new THREE.Color(0xffc861),
          emissiveMap: waveTex,
          emissiveIntensity: 0.9,
          roughness: 0.5,
        })
      );
      // Arch panel is an extrude (UVs in metres), so give it its own tiled copies of the heart textures
      const archColor = heartColor.clone();
      const archGlow = heartGlow.clone();
      [archColor, archGlow].forEach((t) => {
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(4, 1.8);
        t.needsUpdate = true;
      });
      disposables.push(archColor, archGlow);
      const archMat = new THREE.MeshStandardMaterial({
        map: archColor,
        metalness: 0.85,
        roughness: 0.22,
        emissive: new THREE.Color(0xffe2a0),
        emissiveMap: archGlow,
        emissiveIntensity: 0.9,
      });
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff1c9 });
      const rm = (c, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
      const fBiryani = rm(0xe0a93c, 0.9);
      const fCurry = rm(0xb34a1b, 0.45);
      const fRed = rm(0xc8102e, 0.4);
      const fLeaf = rm(0x2f8f3a, 0.6);
      const plateDark = rm(0x3a2312, 0.4);

      const ledStripRG = new THREE.MeshBasicMaterial({ color: 0xffd27a });
      // ---- Counter sections -------------------------------------------------
      const A_TOP = 1.0;
      const BC_TOP = 0.92;
      const sections = [
        { x0: -3.8, top: A_TOP, panels: [["H", 0.32], ["W", 0.86], ["H", 0.32]] },
        { x0: -2.3, top: BC_TOP, panels: [["H", 0.32], ["W", 0.3], ["H", 0.32], ["W", 0.3], ["H", 0.32], ["W", 0.3], ["H", 0.32], ["W", 0.3], ["H", 0.32]] },
        { x0: 0.5, top: BC_TOP, panels: [["H", 0.32], ["W", 0.3], ["H", 0.32], ["W", 0.3], ["H", 0.32], ["W", 0.3], ["H", 0.32], ["W", 0.3], ["H", 0.32]] },
      ];
      let pIndex = 0;
      sections.forEach((sec, si) => {
        const width = sec.panels.reduce((a, [, w]) => a + w, 0);
        const cx = sec.x0 + width / 2;
        const body = new THREE.Mesh(new THREE.BoxGeometry(width, sec.top - 0.04, 0.85), bronzeRG);
        body.position.set(cx, (sec.top - 0.04) / 2, 0);
        addPart(body, 0.2 + si * 0.15, 1.0 + si * 0.15, 1.0);

        const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.08, 0.9), GM);
        plinth.position.set(cx, 0.04, 0);
        addPart(plinth, 0.6 + si * 0.15, 1.2 + si * 0.15, 0.6);

        const ph = sec.top - 0.19;
        let px = sec.x0;
        const addPost = (x, wPost, t0) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(wPost, ph + 0.05, 0.06), GM);
          post.position.set(x, 0.08 + ph / 2, 0.45);
          addPart(post, t0, t0 + 0.6, 0.5);
        };
        addPost(px, 0.07, 1.3 + pIndex * 0.07);
        sec.panels.forEach(([kind, w]) => {
          // recessed panel (face sits behind the raised mirror-gold frame)
          const panel = new THREE.Mesh(new THREE.BoxGeometry(w - 0.01, ph, 0.03), kind === "H" ? heartMat : waveMat);
          panel.position.set(px + w / 2, 0.08 + ph / 2, 0.415);
          addPart(panel, 1.3 + pIndex * 0.07, 1.9 + pIndex * 0.07, 0.5);
          pIndex++;
          px += w;
          addPost(px, px >= sec.x0 + width - 0.001 ? 0.07 : 0.035, 1.4 + pIndex * 0.07);
        });
        // top / bottom frame rails
        [0.08 + ph, 0.075].forEach((ry, ri) => {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.02, 0.04, 0.06), GM);
          rail.position.set(cx, ry, 0.45);
          addPart(rail, 2.4 + ri * 0.1 + si * 0.1, 3.0 + ri * 0.1 + si * 0.1, 0.5);
        });
        // warm LED strips tucked under the top rail and above the base
        [0.08 + ph - 0.035, 0.11].forEach((ly, li) => {
          const strip = new THREE.Mesh(new THREE.BoxGeometry(width - 0.05, 0.012, 0.02), ledStripRG);
          strip.position.set(cx, ly, 0.425);
          addPart(strip, 3.0 + li * 0.1 + si * 0.1, 3.6 + li * 0.1 + si * 0.1, 0.4);
        });
        // brass lip on the front edge of the top + stepped base moulding
        const lip = new THREE.Mesh(new THREE.BoxGeometry(width + 0.06, 0.03, 0.035), GM);
        lip.position.set(cx, sec.top + 0.005, 0.46);
        addPart(lip, 3.2 + si * 0.15, 3.8 + si * 0.15, 0.6);
        const baseStep = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.03, 0.94), GM);
        baseStep.position.set(cx, 0.095, 0);
        addPart(baseStep, 0.9 + si * 0.15, 1.5 + si * 0.15, 0.5);

        const band = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.08, 0.9), GM);
        band.position.set(cx, sec.top - 0.07, 0);
        addPart(band, 2.8 + si * 0.15, 3.4 + si * 0.15, 0.7);
        const slab = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.03, 0.9), topGlass);
        slab.position.set(cx, sec.top - 0.015, 0);
        addPart(slab, 3.0 + si * 0.15, 3.6 + si * 0.15, 0.7);
      });

      // ---- Decor builders ---------------------------------------------------
      const roundChafer = (food) => {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.13, 28), GM);
        body.position.y = 0.065;
        const band2 = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 8, 28), GM);
        band2.rotation.x = Math.PI / 2;
        band2.position.y = 0.13;
        g.add(body, band2);
        if (food) {
          const f = new THREE.Mesh(new THREE.SphereGeometry(0.155, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), food);
          f.scale.y = 0.45;
          f.position.y = 0.12;
          g.add(f);
        } else {
          const lid = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), GM);
          lid.scale.y = 0.85;
          lid.position.y = 0.13;
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 8, 18), GM);
          ring.position.y = 0.3;
          const knob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), GM);
          knob.position.y = 0.27;
          g.add(lid, ring, knob);
        }
        return g;
      };

      const arcCage = () => {
        const g = new THREE.Group();
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.04, 32), GM);
        base.position.y = 0.02;
        g.add(base);
        for (let i = 0; i < 9; i++) {
          const r = 0.23 - i * 0.004;
          const pl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.022, 32), i % 2 ? plateDark : GM);
          pl.position.y = 0.06 + i * 0.024;
          g.add(pl);
        }
        for (let k = 0; k < 4; k++) {
          const rib = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 8, 28, Math.PI), GM);
          rib.rotation.y = (k * Math.PI) / 4;
          rib.position.y = 0.04;
          rib.scale.y = 1.7;
          g.add(rib);
        }
        const vase = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 12), GM);
        vase.position.y = 0.47;
        const vaseTop = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 12), GM);
        vaseTop.position.y = 0.55;
        g.add(vase, vaseTop);
        return g;
      };

      const heatLampRack = () => {
        const g = new THREE.Group();
        const tray = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.1, 0.42), GM);
        tray.position.y = 0.05;
        const key = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.025, 0.44), bronzeRG);
        key.position.y = 0.1;
        g.add(tray, key);
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.12, 28), GM);
        bowl.position.y = 0.17;
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), GM);
        dome.position.y = 0.23;
        dome.scale.y = 0.95;
        g.add(bowl, dome);
        [[-0.25, -0.2], [0.25, -0.2], [-0.25, 0.2], [0.25, 0.2]].forEach(([x, z]) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.8, 8), GM);
          post.position.set(x, 0.5, z);
          g.add(post);
        });
        const hood = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.03, 0.44), GM);
        hood.position.y = 0.9;
        hood.rotation.x = -0.1;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), bulbMat);
        bulb.position.set(0, 0.85, 0.12);
        g.add(hood, bulb);
        return g;
      };

      const archFrame = () => {
        const g = new THREE.Group();
        const tray = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.45), GM);
        tray.position.y = 0.03;
        g.add(tray);
        [-0.5, 0.5].forEach((x) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.15, 8), GM);
          post.position.set(x, 0.6, -0.15);
          g.add(post);
        });
        const sh = new THREE.Shape();
        sh.moveTo(-0.52, 0);
        sh.lineTo(0.52, 0);
        sh.lineTo(0.52, 0.12);
        sh.quadraticCurveTo(0.52, 0.28, 0.2, 0.3);
        sh.lineTo(-0.2, 0.3);
        sh.quadraticCurveTo(-0.52, 0.28, -0.52, 0.12);
        sh.closePath();
        const archGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false });
        disposables.push(archGeo);
        const arch = new THREE.Mesh(archGeo, [archMat, GM]);
        arch.position.set(0, 1.17, -0.165);
        g.add(arch);
        [-0.2, 0.2].forEach((x) => {
          const hook = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 6, 12, Math.PI), GM);
          hook.position.set(x, 1.16, -0.14);
          g.add(hook);
        });
        [-0.3, 0.3].forEach((x) => {
          const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.13, 28), heartMat);
          ped.position.set(x, 0.125, 0.02);
          const pedTop = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 28), GM);
          pedTop.position.set(x, 0.205, 0.02);
          const ch = roundChafer(null);
          ch.position.set(x, 0.22, 0.02);
          g.add(ped, pedTop, ch);
        });
        return g;
      };

      const articulatedLamp = () => {
        const g = new THREE.Group();
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.03, 20), GM);
        base.position.y = 0.015;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.55, 8), GM);
        post.position.y = 0.3;
        const arm = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.01, 8, 20, Math.PI * 0.8), GM);
        arm.rotation.z = Math.PI * 0.1;
        arm.position.set(0.11, 0.58, 0);
        const shade = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), GM);
        shade.position.set(0.21, 0.55, 0);
        shade.rotation.z = -0.6;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), bulbMat);
        bulb.position.set(0.23, 0.52, 0);
        g.add(base, post, arm, shade, bulb);
        return g;
      };

      const rollTop = (food) => {
        const g = new THREE.Group();
        [[-0.19, -0.12], [0.19, -0.12], [-0.19, 0.12], [0.19, 0.12]].forEach(([x, z]) => {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 8), GM);
          leg.position.set(x, 0.05, z);
          g.add(leg);
        });
        const pan = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.32), GM);
        pan.position.y = 0.14;
        const fd = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.03, 0.26), food);
        fd.position.y = 0.195;
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 20, 1, true, 0, Math.PI), GM);
        lid.rotation.z = Math.PI / 2;
        lid.rotation.x = -0.5;
        lid.position.set(0, 0.36, -0.2);
        g.add(pan, fd, lid);
        for (let k = 0; k < 6; k++) {
          const bit = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), k % 2 ? fLeaf : fRed);
          bit.position.set(-0.15 + k * 0.06, 0.22, 0.02);
          g.add(bit);
        }
        return g;
      };

      const xDecor = () => {
        const g = new THREE.Group();
        [0.6, -0.6].forEach((a) => {
          const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.6, 8), GM);
          bar.position.y = 0.32;
          bar.rotation.z = a;
          g.add(bar);
        });
        return g;
      };

      // ---- Place decor on the counters --------------------------------------
      const place = (g, x, y, z, t0, scale = 1, flip = false) => {
        g.position.set(x, y, z);
        g.scale.set(flip ? -scale : scale, scale, scale); // flip = mirror left/right so arms point inward
        addPart(g, t0, t0 + 0.7, 0.6, 0.3);
      };
      const fRice = rm(0xf7f1df, 0.9);
      const fSweet = rm(0x4a1f0f, 0.3);
      const steamSpots = [];

      // Left pedestal (plate cage + two pots in front)
      place(arcCage(), -3.05, A_TOP, 0, 4.1);
      [-3.42, -2.68].forEach((x, i) => place(roundChafer(null), x, A_TOP, 0.3, 4.5 + i * 0.1, 0.8));

      // Back row: tall pieces
      place(heatLampRack(), -1.85, BC_TOP, -0.12, 4.5);
      place(archFrame(), -0.6, BC_TOP, -0.1, 4.8, 0.9);
      place(articulatedLamp(), 0.75, BC_TOP, -0.1, 5.0);
      place(archFrame(), 1.5, BC_TOP, -0.1, 5.1, 0.9);
      place(heatLampRack(), 2.55, BC_TOP, -0.12, 5.2);
      place(xDecor(), 3.2, BC_TOP, -0.05, 5.4, 0.75);

      // Front row: round pots (some open with food) and roll-top chafers
      [
        [-2.1, null],
        [-1.65, fBiryani],
        [-1.2, null],
        [-0.75, fCurry],
        [-0.3, null],
        [0.15, null],
      ].forEach(([x, food], i) => {
        place(roundChafer(food), x, BC_TOP, 0.27, 5.4 + i * 0.08, 0.85);
        if (food) steamSpots.push({ x, z: 0.27 });
      });
      [
        [0.95, fBiryani],
        [1.5, fCurry],
        [2.05, fRice],
        [2.6, fSweet],
      ].forEach(([x, food], i) => {
        place(rollTop(food), x, BC_TOP, 0.27, 5.6 + i * 0.08, 0.85);
        steamSpots.push({ x, z: 0.27 });
      });
      place(articulatedLamp(), 0.55, BC_TOP, 0.3, 6.0, 0.8);
      place(articulatedLamp(), 3.0, BC_TOP, 0.3, 6.0, 0.8, true); // mirrored: arm points back over the food

      // Steam over the open roll-top chafers + glowing light animation
      const rgSteamTex = createCanvasTex(
        (ctx, w, h) => {
          const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
          g.addColorStop(0, "rgba(255,255,255,0.9)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        },
        64,
        64
      );
      disposables.push(rgSteamTex);
      const rgSteam = [];
      steamSpots.forEach((spot, si) => {
        for (let k = 0; k < 3; k++) {
          const mat = new THREE.SpriteMaterial({ map: rgSteamTex, transparent: true, opacity: 0, depthWrite: false });
          const sp = new THREE.Sprite(mat);
          sp.visible = false;
          scene.add(sp);
          rgSteam.push({ sp, mat, x: spot.x, z: spot.z, seed: si * 0.37 + k / 3 });
          disposables.push(mat);
        }
      });
      extraAnim.push((t, dt, elapsed) => {
        const v = 0.8 + 0.2 * Math.sin(t * 3);
        bulbMat.color.setRGB(1 * v, 0.95 * v, 0.8 * v);
        const sv = 0.75 + 0.25 * Math.sin(t * 2.5);
        ledStripRG.color.setRGB(sv, 0.82 * sv, 0.48 * sv);
        rgSteam.forEach((s) => {
          s.sp.visible = elapsed > 6.0;
          const ph = (t * 0.45 + s.seed) % 1;
          s.sp.position.set(s.x + Math.sin(t + s.seed * 9) * 0.03, BC_TOP + 0.25 + ph * 0.5, s.z);
          const sc = 0.12 + ph * 0.26;
          s.sp.scale.set(sc, sc, 1);
          s.mat.opacity = 0.38 * Math.sin(Math.PI * ph);
        });
      });
    } else if (modelId === "mughal-arch") {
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

      // ---- Upgrade: gold trim + LED outline, lit backdrop, fairy lights, lanterns, domes, food ----
      const mV2 = (x, y) => new THREE.Vector2(x, y);
      const quadPts = (p0, c, p1, n) => {
        const out = [];
        for (let i = 1; i <= n; i++) {
          const t = i / n;
          out.push(
            mV2(
              (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * c.x + t * t * p1.x,
              (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * c.y + t * t * p1.y
            )
          );
        }
        return out;
      };
      const COUNTER_TOP = 1.065;
      const openPts = [
        mV2(-0.84, 0), mV2(-0.84, 0.3), mV2(-0.84, 0.6), mV2(-0.84, 0.92),
        ...quadPts(mV2(-0.84, 0.92), mV2(-0.84, 1.18), mV2(-0.45, 1.24), 10),
        ...quadPts(mV2(-0.45, 1.24), mV2(-0.15, 1.32), mV2(0, 1.4), 10),
        ...quadPts(mV2(0, 1.4), mV2(0.15, 1.32), mV2(0.45, 1.24), 10),
        ...quadPts(mV2(0.45, 1.24), mV2(0.84, 1.18), mV2(0.84, 0.92), 10),
        mV2(0.84, 0.6), mV2(0.84, 0.3), mV2(0.84, 0),
      ];
      const topY = (x) => {
        let best = 1.2;
        let bd = 9;
        openPts.forEach((p) => {
          if (p.y > 0.9 && Math.abs(p.x - x) < bd) {
            bd = Math.abs(p.x - x);
            best = p.y;
          }
        });
        return best + COUNTER_TOP;
      };

      // Gold trim + glowing LED line tracing the arch opening
      const trimPts = openPts.map((p) => new THREE.Vector3(p.x, p.y + COUNTER_TOP, -0.13));
      const trimCurve = new THREE.CatmullRomCurve3(trimPts);
      const trimGeo = new THREE.TubeGeometry(trimCurve, 220, 0.024, 8, false);
      const ledGeo = new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(trimPts.map((p) => new THREE.Vector3(p.x * 0.985, p.y - 0.012, -0.118))),
        220,
        0.011,
        6,
        false
      );
      disposables.push(trimGeo, ledGeo);
      const archTrim = new THREE.Mesh(trimGeo, goldMat);
      addPart(archTrim, 4.3, 5.0, 0.8, 1);
      const archLed = new THREE.Mesh(ledGeo, ledStripMat);
      addPart(archLed, 4.5, 5.2, 0.8, 1);

      // Lit jali backdrop filling the arch opening
      const openShape = new THREE.Shape();
      openShape.moveTo(-0.84, 0);
      openShape.lineTo(-0.84, 0.92);
      openShape.quadraticCurveTo(-0.84, 1.18, -0.45, 1.24);
      openShape.quadraticCurveTo(-0.15, 1.32, 0, 1.4);
      openShape.quadraticCurveTo(0.15, 1.32, 0.45, 1.24);
      openShape.quadraticCurveTo(0.84, 1.18, 0.84, 0.92);
      openShape.lineTo(0.84, 0);
      openShape.closePath();
      const bdGeo = new THREE.ShapeGeometry(openShape, 24);
      const bdTex = mughalTex.clone();
      bdTex.wrapS = bdTex.wrapT = THREE.RepeatWrapping;
      bdTex.repeat.set(0.45, 0.45);
      bdTex.needsUpdate = true;
      disposables.push(bdGeo, bdTex);
      const bdMat = registerPulse(
        new THREE.MeshStandardMaterial({
          map: bdTex,
          emissive: new THREE.Color(0xffd77a),
          emissiveMap: bdTex,
          emissiveIntensity: 0.55,
          side: THREE.DoubleSide,
        })
      );
      const backdrop = new THREE.Mesh(bdGeo, bdMat);
      backdrop.position.set(0, COUNTER_TOP, -0.25);
      addPart(backdrop, 3.6, 4.4, 0.4, 1);

      // Hanging fairy-light strands under the arch
      const strandGroup = new THREE.Group();
      const strandMats = [0, 1, 2].map(() => new THREE.MeshBasicMaterial({ color: 0xffd56a }));
      const strandBulbGeo = new THREE.SphereGeometry(0.017, 8, 6);
      const strandWireGeo = new THREE.CylinderGeometry(0.003, 0.003, 1, 4);
      disposables.push(strandBulbGeo, strandWireGeo);
      for (let i = 0; i < 15; i++) {
        const x = -0.74 + i * 0.106;
        const yt = topY(x) - 0.04;
        const len = 0.2 + (i % 3) * 0.08;
        const wire = new THREE.Mesh(strandWireGeo, goldMat);
        wire.scale.y = len;
        wire.position.set(x, yt - len / 2, -0.22);
        strandGroup.add(wire);
        const n = Math.floor(len / 0.06) + 1;
        for (let k = 0; k < n; k++) {
          const b = new THREE.Mesh(strandBulbGeo, strandMats[(i + k) % 3]);
          b.position.set(x, yt - 0.01 - k * 0.06, -0.22);
          strandGroup.add(b);
        }
      }
      addPart(strandGroup, 5.0, 5.6, 0.5, 1);

      // Swaying glowing lanterns (fanoos)
      const lanternMat = new THREE.MeshStandardMaterial({
        color: 0xffc04d,
        emissive: new THREE.Color(0xff9d1f),
        emissiveIntensity: 1.2,
        roughness: 0.4,
      });
      const lanterns = [];
      [[-0.5, 0.2], [0, 0.26], [0.5, 0.2]].forEach(([lx, drop], i) => {
        const g = new THREE.Group();
        const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, drop, 4), goldMat);
        chain.position.y = -drop / 2;
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.05, 8), goldMat);
        cap.position.y = -drop - 0.02;
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.16, 8), lanternMat);
        body.position.y = -drop - 0.13;
        const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.04, 8), goldMat);
        bottom.position.y = -drop - 0.23;
        g.add(chain, cap, body, bottom);
        g.position.set(lx, topY(lx) - 0.02, -0.22);
        lanterns.push(g);
        addPart(g, 5.2 + i * 0.12, 5.8 + i * 0.12, 0.5, 1);
      });

      // Mini domes (chhatri) + finials on the crown
      [[0, 0.2], [-0.95, 0.12], [0.95, 0.12]].forEach(([dx, r], i) => {
        const g = new THREE.Group();
        const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), goldMat);
        dome.scale.y = 1.25;
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.7, 0.05, 16), goldMat);
        neck.position.y = -0.025;
        const fin = new THREE.Mesh(new THREE.ConeGeometry(r * 0.16, r * 0.8, 8), goldMat);
        fin.position.y = r * 1.25 + r * 0.35;
        g.add(dome, neck, fin);
        g.position.set(dx, 2.84, -0.2);
        addPart(g, 5.4 + i * 0.12, 6.0 + i * 0.12, 0.6, 0.4);
      });

      // Slim gold corner columns on the three counters
      [[-2.05, 0.55], [0, 1.225], [2.05, 0.55]].forEach(([cx0, hw], si) => {
        [-1, 1].forEach((sd, k) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.92, 12), goldMat);
          col.position.set(cx0 + sd * (hw - 0.03), 0.52, 0.56);
          addPart(col, 2.6 + si * 0.15 + k * 0.05, 3.2 + si * 0.15 + k * 0.05, 0.6);
        });
      });

      // Chasing LED bulbs along the counter edges
      const edgeBulbs = [];
      const edgeGroup = new THREE.Group();
      [[-2.05, 0.55], [0, 1.225], [2.05, 0.55]].forEach(([cx0, hw]) => {
        const n = Math.round((hw * 2) / 0.13);
        for (let i = 0; i < n; i++) {
          const mat = new THREE.MeshBasicMaterial({ color: 0xffd56a });
          const b = new THREE.Mesh(strandBulbGeo, mat);
          b.position.set(cx0 - hw + 0.06 + i * ((hw * 2 - 0.12) / (n - 1)), 1.075, 0.585);
          edgeGroup.add(b);
          edgeBulbs.push(mat);
        }
      });
      addPart(edgeGroup, 4.6, 5.2, 0.3, 1);

      // ---- Food, dessert & decor on the counters --------------------------------
      const kit = makeFoodKit(goldMat);
      const MS_Y = 1.06;
      const steamSpotsM = [];
      const putM = (g, x, z, t0, sc = 1) => {
        g.position.set(x, MS_Y, z);
        g.scale.setScalar(sc);
        addPart(g, t0, t0 + 0.7, 0.6, 0.3);
      };
      // centre counter: front row
      [
        [-0.95, () => kit.chafer(kit.mats.biryani), true],
        [-0.55, () => kit.chafer(null), false],
        [-0.15, () => kit.dessertStand(), false],
        [0.25, () => kit.fruitBowl(), false],
        [0.65, () => kit.chafer(kit.mats.green), true],
        [1.0, () => kit.clocheCake(), false],
      ].forEach(([x, make, hot], i) => {
        putM(make(), x, 0.22, 5.5 + i * 0.07, 0.85);
        if (hot) steamSpotsM.push({ x, z: 0.22 });
      });
      // centre counter: flower vases in front of the lit backdrop
      putM(kit.flowerVase(), -0.45, -0.08, 5.9, 0.9);
      putM(kit.flowerVase(), 0.45, -0.08, 5.95, 0.9);
      // left pedestal
      putM(kit.dessertStand(), -2.05, 0, 5.6, 1.05);
      putM(kit.chafer(null), -2.32, 0.27, 5.75, 0.65);
      putM(kit.chafer(null), -1.78, 0.27, 5.8, 0.65);
      putM(kit.platesStack(), -2.3, -0.28, 5.85, 1);
      // right pedestal
      putM(kit.fruitBowl(), 2.05, 0, 5.6, 1.05);
      putM(kit.chafer(kit.mats.curry), 2.3, 0.27, 5.75, 0.65);
      steamSpotsM.push({ x: 2.3, z: 0.27 });
      putM(kit.flowerVase(), 1.82, -0.22, 5.85, 0.9);

      const mSteamTex = createCanvasTex(
        (ctx, w, h) => {
          const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
          g.addColorStop(0, "rgba(255,255,255,0.9)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        },
        64,
        64
      );
      disposables.push(mSteamTex);
      const mSteam = [];
      steamSpotsM.forEach((spot, si) => {
        for (let k = 0; k < 3; k++) {
          const mat = new THREE.SpriteMaterial({ map: mSteamTex, transparent: true, opacity: 0, depthWrite: false });
          const sp = new THREE.Sprite(mat);
          sp.visible = false;
          scene.add(sp);
          mSteam.push({ sp, mat, x: spot.x, z: spot.z, seed: si * 0.37 + k / 3 });
          disposables.push(mat);
        }
      });

      // Live lighting animation
      extraAnim.push((t, dt, elapsed) => {
        mandalaDisc.rotation.y = t * 0.5;
        const lv = 0.75 + 0.25 * Math.sin(t * 2.6);
        ledStripMat.color.setRGB(lv, 0.88 * lv, 0.54 * lv);
        strandMats.forEach((m, i) => {
          const v = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 4 + i * 2.1));
          m.color.setRGB(v, 0.84 * v, 0.42 * v);
        });
        edgeBulbs.forEach((m, i) => {
          const v = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 5 - i * 0.5));
          m.color.setRGB(v, 0.84 * v, 0.42 * v);
        });
        lanterns.forEach((g, i) => {
          g.rotation.z = Math.sin(t * 1.4 + i * 1.3) * 0.08;
        });
        lanternMat.emissiveIntensity = 1.0 + 0.35 * Math.sin(t * 3);
        mSteam.forEach((s) => {
          s.sp.visible = elapsed > 6.0;
          const ph = (t * 0.45 + s.seed) % 1;
          s.sp.position.set(s.x + Math.sin(t + s.seed * 9) * 0.03, MS_Y + 0.25 + ph * 0.5, s.z);
          const sc = 0.12 + ph * 0.26;
          s.sp.scale.set(sc, sc, 1);
          s.mat.opacity = 0.38 * Math.sin(Math.PI * ph);
        });
      });
    } else if (modelId === "noir-gold-geometric") {
      // =========================================================================
      // MODEL 3 (model_3990.jpg): Noir & Gold Geometric Counter — glossy dark body, polished gold,
      // white capsule pods with ringed medallions, lit star-lattice band, cylinder lit pillars,
      // 3-bay canopy with downlights, bullnose gold edges, food on the counters.
      // =========================================================================
      const noirTex = makeNoirLatticeTex();
      noirTex.wrapS = noirTex.wrapT = THREE.RepeatWrapping;
      noirTex.repeat.set(1.15, 1.15);
      const noirCylTex = noirTex.clone();
      noirCylTex.wrapS = noirCylTex.wrapT = THREE.RepeatWrapping;
      noirCylTex.repeat.set(2.2, 1.4);
      noirCylTex.needsUpdate = true;
      disposables.push(noirTex, noirCylTex);

      const glossDark = new THREE.MeshPhysicalMaterial({
        color: 0x1d110b,
        metalness: 0.5,
        roughness: 0.14,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.3,
      });
      const topMirror = new THREE.MeshPhysicalMaterial({
        color: 0x3a1d0a,
        metalness: 0.55,
        roughness: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.6,
      });
      const latMat = registerPulse(
        new THREE.MeshStandardMaterial({
          map: noirTex,
          emissive: new THREE.Color(0xffe0a0),
          emissiveMap: noirTex,
          emissiveIntensity: 1.1,
          roughness: 0.5,
          side: THREE.DoubleSide,
        })
      );
      const latCylMat = registerPulse(
        new THREE.MeshStandardMaterial({
          map: noirCylTex,
          emissive: new THREE.Color(0xffe0a0),
          emissiveMap: noirCylTex,
          emissiveIntensity: 1.2,
          roughness: 0.5,
        })
      );
      const ringDark = new THREE.MeshStandardMaterial({ color: 0x2a170a, metalness: 0.6, roughness: 0.3 });
      const bulbN = new THREE.MeshBasicMaterial({ color: 0xffd56a });

      // rounded-rectangle extrusion (front face in XY, depth along Z, centred)
      const rrGeo = (w, h, d, r) => {
        const s = new THREE.Shape();
        r = Math.min(r, w / 2, h / 2);
        s.moveTo(r, 0);
        s.lineTo(w - r, 0);
        s.quadraticCurveTo(w, 0, w, r);
        s.lineTo(w, h - r);
        s.quadraticCurveTo(w, h, w - r, h);
        s.lineTo(r, h);
        s.quadraticCurveTo(0, h, 0, h - r);
        s.lineTo(0, r);
        s.quadraticCurveTo(0, 0, r, 0);
        const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 });
        g.translate(-w / 2, -h / 2, -d / 2);
        disposables.push(g);
        return g;
      };
      const hBar = (len, r, mat) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 14), mat);
        m.rotation.z = Math.PI / 2;
        return m;
      };

      // STEP 1 — plinth, body, mirror top with rounded gold bullnose edge
      const baseRail = new THREE.Mesh(new THREE.BoxGeometry(5.62, 0.08, 1.24), goldMat);
      baseRail.position.set(0, 0.04, 0);
      addPart(baseRail, 0.1, 0.9, 0.7);

      const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.92, 1.14), glossDark);
      lowerBody.position.set(0, 0.54, 0);
      addPart(lowerBody, 0.4, 1.3, 1.0);

      const topSlab = new THREE.Mesh(new THREE.BoxGeometry(5.62, 0.06, 1.24), topMirror);
      topSlab.position.set(0, 1.03, 0);
      topSlab.receiveShadow = true;
      addPart(topSlab, 1.1, 1.8, 1.0);
      const lipFront = hBar(5.62, 0.036, goldMat);
      lipFront.position.set(0, 1.03, 0.62);
      addPart(lipFront, 1.5, 2.1, 0.8);
      [-2.81, 2.81].forEach((ex, k) => {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), goldMat);
        cap.position.set(ex, 1.03, 0.62);
        addPart(cap, 1.6 + k * 0.05, 2.1 + k * 0.05, 0.5);
      });

      // Gold cylinder corner posts
      [[-2.75, 0.55], [2.75, 0.55]].forEach(([px, pz], k) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 1.0, 20), goldMat);
        post.position.set(px, 0.52, pz);
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 12), goldMat);
        ball.position.set(px, 1.05, pz);
        addPart(post, 1.8 + k * 0.1, 2.4 + k * 0.1, 0.6);
        addPart(ball, 2.0 + k * 0.1, 2.6 + k * 0.1, 0.5);
      });

      // STEP 2 — five bays: lit star-lattice band below, capsule pods with ringed medallions above
      const podMats = [];
      const makeMedallion = (cx, cy, cz, r, t0) => {
        const g = new THREE.Group();
        const outer = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.12, 10, 36), goldMat);
        const inner = new THREE.Mesh(new THREE.TorusGeometry(r * 0.66, r * 0.09, 10, 32), ringDark);
        const disc = new THREE.Mesh(new THREE.CircleGeometry(r * 0.58, 28), goldMat);
        const eye = new THREE.Mesh(new THREE.CircleGeometry(r * 0.26, 20), ringDark);
        eye.position.z = 0.004;
        g.add(outer, inner, disc, eye);
        g.position.set(cx, cy, cz);
        addPart(g, t0, t0 + 0.6, 0.4, 0.3);
      };
      const buildBay = (xPos, w, y, h, z, t0, nMed, rMed, lowerLat) => {
        const rim = new THREE.Mesh(rrGeo(w, h + 0.04, 0.04, (h + 0.04) / 2), goldMat);
        rim.position.set(xPos, y, z - 0.012);
        addPart(rim, t0, t0 + 0.6, 0.5);
        const mat = registerPulse(
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: new THREE.Color(0xfff1c8),
            emissiveIntensity: 0.55,
            roughness: 0.35,
          })
        );
        podMats.push(mat);
        const pod = new THREE.Mesh(rrGeo(w - 0.02, h, 0.05, h / 2), mat);
        pod.position.set(xPos, y, z);
        addPart(pod, t0 + 0.1, t0 + 0.7, 0.5);
        const meds = nMed === 1 ? [0] : [-0.3, 0, 0.3];
        meds.forEach((dx, mi) => makeMedallion(xPos + dx, y, z + 0.04, rMed, t0 + 0.4 + mi * 0.05));
        if (lowerLat) {
          const frame = new THREE.Mesh(rrGeo(w + 0.02, 0.38, 0.03, 0.05), goldMat);
          frame.position.set(xPos, 0.27, z - 0.012);
          addPart(frame, t0 - 0.2, t0 + 0.4, 0.5);
          const lat = new THREE.Mesh(rrGeo(w - 0.04, 0.34, 0.04, 0.04), latMat);
          lat.position.set(xPos, 0.27, z);
          addPart(lat, t0, t0 + 0.6, 0.5);
        }
      };
      [-2.2, -1.1, 0, 1.1, 2.2].forEach((xPos, i) => {
        const w = i === 0 || i === 4 ? 0.9 : 1.06;
        buildBay(xPos, w, 0.74, 0.42, 0.58, 2.4 + i * 0.15, i === 0 || i === 4 ? 1 : 3, 0.105, true);
      });

      // STEP 3 — mid riser (3 bays) + cylinder lit pillars + canopy header
      const midRiser = new THREE.Mesh(rrGeo(3.5, 0.6, 0.42, 0.05), glossDark);
      midRiser.position.set(0, 1.36, -0.35);
      addPart(midRiser, 3.5, 4.2, 1.2);
      const riserLip = hBar(3.5, 0.03, goldMat);
      riserLip.position.set(0, 1.66, -0.14);
      addPart(riserLip, 3.9, 4.4, 0.6);
      [-1.1, 0, 1.1].forEach((xPos, i) => {
        buildBay(xPos, 1.04, 1.5, 0.28, -0.12, 3.8 + i * 0.12, 3, 0.075, false);
        const frame = new THREE.Mesh(rrGeo(1.06, 0.2, 0.03, 0.04), goldMat);
        frame.position.set(xPos, 1.2, -0.132);
        addPart(frame, 3.8 + i * 0.12, 4.4 + i * 0.12, 0.6);
        const lat = new THREE.Mesh(rrGeo(1.02, 0.17, 0.04, 0.03), latMat);
        lat.position.set(xPos, 1.2, -0.12);
        addPart(lat, 3.9 + i * 0.12, 4.5 + i * 0.12, 0.6);
      });

      // Cylinder pillars: glowing lattice core, gold rings, base and capital
      [-1.68, -0.56, 0.56, 1.68].forEach((xPos, i) => {
        const g = new THREE.Group();
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.94, 28), latCylMat);
        core.position.y = 0.47;
        g.add(core);
        [0.02, 0.47, 0.92].forEach((ry) => {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.016, 10, 28), goldMat);
          ring.rotation.x = Math.PI / 2;
          ring.position.y = ry;
          g.add(ring);
        });
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.05, 24), goldMat);
        foot.position.y = 0.025;
        const capital = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.06, 24), goldMat);
        capital.position.y = 0.94;
        g.add(foot, capital);
        g.position.set(xPos, 1.66, -0.35);
        addPart(g, 4.4 + i * 0.1, 5.1 + i * 0.1, 1.0);
      });
      [-1.82, 1.82].forEach((xPos, i) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.94, 18), goldMat);
        post.position.set(xPos, 2.13, -0.35);
        addPart(post, 4.6 + i * 0.1, 5.2 + i * 0.1, 1.0);
      });

      const headerBox = new THREE.Mesh(rrGeo(3.72, 0.5, 0.42, 0.06), glossDark);
      headerBox.position.set(0, 2.84, -0.35);
      addPart(headerBox, 5.0, 5.6, 1.1);
      [2.59, 3.09].forEach((hy, k) => {
        const bar = hBar(3.72, 0.024, goldMat);
        bar.position.set(0, hy, -0.14);
        addPart(bar, 5.2 + k * 0.1, 5.7 + k * 0.1, 0.6);
      });
      [-1.12, 0, 1.12].forEach((xPos, i) => {
        buildBay(xPos, 1.04, 2.84, 0.34, -0.135, 5.3 + i * 0.14, 1, 0.12, false);
      });

      // Downlights with soft light cones under the canopy
      const coneMats = [];
      const dlGroup = new THREE.Group();
      [-1.12, 0, 1.12].forEach((cx0) => {
        [-0.3, 0, 0.3].forEach((dx) => {
          const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.03, 14), bulbN);
          lamp.position.set(cx0 + dx, 2.575, -0.2);
          const cm = new THREE.MeshBasicMaterial({
            color: 0xffd98a,
            transparent: true,
            opacity: 0.1,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
          coneMats.push(cm);
          const cone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.62, 20, 1, true), cm);
          cone.position.set(cx0 + dx, 2.575 - 0.31, -0.2);
          dlGroup.add(lamp, cone);
        });
      });
      addPart(dlGroup, 5.6, 6.2, 0.3, 1);

      // Chasing LED bulbs along the gold plinth
      const chase = [];
      const chaseGroup = new THREE.Group();
      const chaseGeo = new THREE.SphereGeometry(0.02, 8, 6);
      disposables.push(chaseGeo);
      for (let i = 0; i < 40; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xffd56a });
        const b = new THREE.Mesh(chaseGeo, mat);
        b.position.set(-2.75 + i * (5.5 / 39), 0.085, 0.64);
        chaseGroup.add(b);
        chase.push(mat);
      }
      addPart(chaseGroup, 4.8, 5.4, 0.3, 1);

      // Food & decor on the counter and riser
      const kitN = makeFoodKit(goldMat);
      const NY = 1.06;
      const steamN = [];
      const putN = (g, x, y, z, t0, sc = 1) => {
        g.position.set(x, y, z);
        g.scale.setScalar(sc);
        addPart(g, t0, t0 + 0.7, 0.6, 0.3);
      };
      [
        [-2.2, () => kitN.chafer(kitN.mats.biryani), true],
        [-1.5, () => kitN.dessertStand(), false],
        [-0.8, () => kitN.chafer(null), false],
        [-0.1, () => kitN.fruitBowl(), false],
        [0.6, () => kitN.chafer(kitN.mats.curry), true],
        [1.3, () => kitN.clocheCake(), false],
        [2.0, () => kitN.chafer(kitN.mats.green), true],
        [2.55, () => kitN.flowerVase(), false],
      ].forEach(([x, make, hot], i) => {
        putN(make(), x, NY, 0.3, 5.6 + i * 0.06, 0.85);
        if (hot) steamN.push({ x, z: 0.3 });
      });
      putN(kitN.flowerVase(), -1.1, 1.66, -0.35, 6.0, 0.7);
      putN(kitN.platesStack(), 0, 1.66, -0.35, 6.05, 0.75);
      putN(kitN.flowerVase(), 1.1, 1.66, -0.35, 6.1, 0.7);

      const nSteamTex = createCanvasTex(
        (ctx, w, h) => {
          const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
          g.addColorStop(0, "rgba(255,255,255,0.9)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        },
        64,
        64
      );
      disposables.push(nSteamTex);
      const nSteam = [];
      steamN.forEach((spot, si) => {
        for (let k = 0; k < 3; k++) {
          const mat = new THREE.SpriteMaterial({ map: nSteamTex, transparent: true, opacity: 0, depthWrite: false });
          const sp = new THREE.Sprite(mat);
          sp.visible = false;
          scene.add(sp);
          nSteam.push({ sp, mat, x: spot.x, z: spot.z, seed: si * 0.37 + k / 3 });
          disposables.push(mat);
        }
      });
      extraAnim.push((t, dt, elapsed) => {
        podMats.forEach((m, i) => {
          m.emissiveIntensity = 0.45 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2 - i * 0.6));
        });
        coneMats.forEach((m, i) => {
          m.opacity = 0.08 + 0.05 * Math.sin(t * 1.6 + i * 0.7);
        });
        chase.forEach((m, i) => {
          const v = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 5 - i * 0.5));
          m.color.setRGB(v, 0.84 * v, 0.42 * v);
        });
        nSteam.forEach((s) => {
          s.sp.visible = elapsed > 6.0;
          const ph = (t * 0.45 + s.seed) % 1;
          s.sp.position.set(s.x + Math.sin(t + s.seed * 9) * 0.03, NY + 0.25 + ph * 0.5, s.z);
          const sc = 0.12 + ph * 0.26;
          s.sp.scale.set(sc, sc, 1);
          s.mat.opacity = 0.38 * Math.sin(Math.PI * ph);
        });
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

    // Zoom is clamped to the opening view (no zooming further out) and the wheel only
    // zooms with Ctrl/pinch so the page can still scroll past the model.
    // Auto-fit: frame the whole model for this container's size/aspect, so long models never clip.
    const fitBox = new THREE.Box3();
    parts.forEach((m) => fitBox.expandByObject(m));
    const fitSize = fitBox.getSize(new THREE.Vector3());
    const fitCenter = fitBox.getCenter(new THREE.Vector3());
    const isLong = ["banquet-line", "portal-counter", "rosegold-line"].includes(modelId);
    // Older stalls only zoom out when needed to avoid clipping; the round kiosk keeps its own framing.
    const clipFit = !isLong && modelId !== "round-kiosk";
    const homeDist0 = camera.position.distanceTo(controls.target);
    const fitCamera = !(isLong || clipFit) ? () => {} : () => {
      if (isLong) controls.target.copy(fitCenter);
      const dir = camera.position.clone().sub(controls.target);
      if (dir.lengthSq() < 1e-6) dir.set(0.5, 0.3, 1);
      dir.normalize();
      const vHalf = THREE.MathUtils.degToRad(camera.fov) / 2;
      const hHalf = Math.atan(Math.tan(vHalf) * camera.aspect);
      const phi = Math.atan2(dir.x, dir.z);
      const w = Math.abs(fitSize.x * Math.cos(phi)) + Math.abs(fitSize.z * Math.sin(phi));
      const h = fitSize.y + 0.25 * fitSize.z;
      const depth = Math.abs(fitSize.x * Math.sin(phi)) + Math.abs(fitSize.z * Math.cos(phi));
      let dist = (Math.max(w / 2 / Math.tan(hHalf), h / 2 / Math.tan(vHalf)) + depth / 2) * (isLong ? 0.86 : 1.04);
      if (clipFit) dist = Math.max(dist, homeDist0);
      camera.position.copy(controls.target).addScaledVector(dir, dist);
      controls.maxDistance = dist;
      controls.minDistance = dist * 0.55;
    };
    if (isLong || clipFit) {
      fitCamera();
    } else {
      const homeDist = camera.position.distanceTo(controls.target);
      controls.maxDistance = homeDist;
      controls.minDistance = homeDist * 0.55;
    }
    renderer.domElement.style.touchAction = "pan-y";
    const onWheel = (e) => {
      if (!e.ctrlKey) e.stopImmediatePropagation();
    };
    renderer.domElement.addEventListener("wheel", onWheel, { capture: true });

    // Gold sparkles drifting up around the stall
    const sparkX = modelId === "banquet-line" ? 1.8 : 1;
    const SPARKS = 90;
    const sparkPos = new Float32Array(SPARKS * 3);
    const sparkSpeed = new Float32Array(SPARKS);
    const resetSpark = (i, randomY) => {
      const a = Math.random() * Math.PI * 2;
      const rad = 1.1 + Math.random() * 2.3;
      sparkPos[i * 3] = Math.cos(a) * rad * sparkX;
      sparkPos[i * 3 + 1] = randomY ? Math.random() * 3.2 : 0.1;
      sparkPos[i * 3 + 2] = Math.sin(a) * rad;
      sparkSpeed[i] = 0.12 + Math.random() * 0.25;
    };
    for (let i = 0; i < SPARKS; i++) resetSpark(i, true);
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
    const dotTex = createCanvasTex(
      (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(0.35, "rgba(255,255,255,0.85)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      },
      64,
      64
    );
    const sparkMat = new THREE.PointsMaterial({
      map: dotTex,
      color: 0xf2a900,
      size: 0.1,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const sparks = new THREE.Points(sparkGeo, sparkMat);
    sparks.visible = false;
    scene.add(sparks);
    disposables.push(sparkGeo, sparkMat, dotTex);

    // Warm light that sweeps around the stall
    const sweepLight = new THREE.PointLight(0xffb347, 0, 10);
    scene.add(sweepLight);

    const TIME_SCALE = 3.4; // fast build (~2 seconds)
    const TOTAL_DURATION = 6.7;
    const startTime = performance.now();
    let frameId;
    let lastNow = startTime;

    const animate = (now) => {
      frameId = requestAnimationFrame(animate);
      const t = now / 1000;
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      const elapsed = ((now - startTime) / 1000) * TIME_SCALE;

      parts.forEach((mesh) => {
        const { startSec, endSec, targetPos, targetScale, fromY, fromScale } = mesh.userData;
        if (elapsed >= startSec) {
          mesh.visible = true;
          const k = easeOutCubic((elapsed - startSec) / (endSec - startSec));
          mesh.position.set(targetPos.x, targetPos.y + fromY * (1 - k), targetPos.z);
          const sc = fromScale + (1 - fromScale) * k;
          mesh.scale.set(targetScale.x * sc, targetScale.y * sc, targetScale.z * sc);
        }
      });

      // Living lights: breathing LED glow, orbiting warm sweep light, pulsing jali
      const ramp = Math.min(1, Math.max(0, (elapsed - 2.5) / 1.2));
      const glowMax = { "round-kiosk": 6, "banquet-line": 4.5, "portal-counter": 4, "rosegold-line": 4 }[modelId] ?? 2.7;
      ledGlowLight.intensity = glowMax * ramp * (1 + 0.18 * Math.sin(t * 2.4));
      sweepLight.intensity = 2.6 * ramp;
      sweepLight.position.set(Math.cos(t * 0.8) * 3.2 * sparkX, 2.1 + Math.sin(t * 1.1) * 0.6, Math.sin(t * 0.8) * 3.2);
      pulseMats.forEach((m) => {
        m.emissiveIntensity = m.userData.base * (1 + 0.14 * Math.sin(t * 2.2 + m.userData.phase));
      });

      // Sparkles
      sparks.visible = elapsed > 3.5;
      if (sparks.visible) {
        for (let i = 0; i < SPARKS; i++) {
          sparkPos[i * 3 + 1] += sparkSpeed[i] * dt;
          sparkPos[i * 3] += Math.sin(t * 1.3 + i) * 0.1 * dt;
          if (sparkPos[i * 3 + 1] > 3.3) resetSpark(i, false);
        }
        sparkGeo.attributes.position.needsUpdate = true;
        sparkMat.opacity = 0.75 + 0.2 * Math.sin(t * 3);
      }

      extraAnim.forEach((fn) => fn(t, dt, elapsed));

      controls.autoRotate = elapsed > TOTAL_DURATION;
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
      fitCamera();
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("wheel", onWheel, { capture: true });
      controls.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      disposables.forEach((d) => d.dispose());
    };
  }, [modelId, rebuildCount]);

  return (
    <div className="relative h-[420px] sm:h-[540px] lg:h-[660px] w-full">
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      <div className={`pointer-events-none absolute top-0 max-w-[70%] ${labelClassName}`}>
        <span className="block text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-[#F5B800]">
          Interactive 3D • Drag to Rotate
        </span>
        <p className="font-editorial text-base sm:text-xl font-bold leading-tight text-white">
          {modelTitle}
        </p>
      </div>

      <button
        onClick={() => setRebuildCount((c) => c + 1)}
        className="absolute right-0 top-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold text-white/70 transition hover:text-[#F5B800] cursor-pointer"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>Replay</span>
      </button>
    </div>
  );
}
