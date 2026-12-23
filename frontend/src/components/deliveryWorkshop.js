import { applyBrandLogo } from "./brandLogo";
import * as THREE from "three";

// The dock is centred on the spreader. Keep the lane at z=0 free for the loader.
export function buildWorkshop(group, box, textures, dockHeight) {
  const build = (...args) => box(group, ...args);
  const finish = (color, metalness = .15, roughness = .65) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness });
  const graphite = finish(0x222831, .54);
  const rib = finish(0x47505c, .65);
  const plaster = finish(0xdacfc0);
  const concrete = finish(0x918b80);
  const shadow = finish(0x10141a);
  const claret = finish(0x79132b, .32);
  const amber = finish(0xe4a033);
  const aluminium = finish(0xaeb6bb, .82, .35);
  const lamps = new THREE.MeshBasicMaterial({color:0xffedc1, toneMapped:false});

  function surface(w, h, draw) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext("2d"), w, h);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    textures.push(map);
    return map;
  }
  const pavement = surface(1024, 512, (ctx,w,h) => {
    ctx.fillStyle = "#ada69b";
    ctx.fillRect(0,0,w,h);
    let seed = 47;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 70000; i++) {
      ctx.fillStyle = random() > .5 ? "#fff9ed23" : "#3927171c";
      ctx.fillRect(random()*w,random()*h,2,2);
    }
    ctx.fillStyle = "#51483e77";
    for (let i=0; i<w; i+=128) ctx.fillRect(i,0,1,h);
    for (let i=0; i<h; i+=128) ctx.fillRect(0,i,w,1);
  });
  const yard = build(new THREE.MeshStandardMaterial({map:pavement,roughness:.95}),
    21,.14,14,0,-.075,-4.5);
  yard.receiveShadow = true;

  // Deep loading hall, roof trusses and recessed strip lights.
  build(shadow, 18, 7, .3, 0, 3.5, -10);
  build(graphite, 18.5,.22,7.6,0,7,-6.5).castShadow = true;
  for(let i=-26;i<=26;i++) build(rib,.035,.05,7.5,i*.34,7.12,-6.5);
  for(const x of [-6,6]) {
    build(graphite,1.8,.31,1.25,x,7.25,-7.6);
    build(aluminium,1.92,.08,1.32,x,7.44,-7.6);
    for(let i=-3;i<=3;i++) build(rib,.14,.2,.05,x+i*.22,7.25,-6.96);
  }
  build(graphite, 9.6,2.12,.5,0,5.9,-3);
  build(finish(0x554e46),9.6,dockHeight,7,0,dockHeight/2,-6.5);
  // Pallet storage sits behind the clear zone for the lifting head.
  const timber = finish(0x805539);
  const packing = finish(0x806e55);
  for (const side of [-1,1]) {
    const x = side*2.68;
    for(const edge of [-1,1]) build(rib,.11,3.45,.16,x+edge*1.5,2.77,-8.1);
    for(let i=0;i<3;i++) {
      const y = dockHeight + i*1.04;
      build(timber,3,.12,1.2,x,y+.06,-8.55);
      for (const offset of [-.69,.69]) {
        build(packing,1.26,.73,.98,x+offset,y+.49,-8.55);
        build(graphite,.055,.73,1,x+offset,y+.49,-8.55);
      }
    }
    build(lamps,2.62,.065,.12,x,4.37,-8.1);
  }
  build(rib,1.94,3.01,.16,0,2.55,-9.62);
  for(let j=0;j<13;j++) build(graphite,1.88,.055,.09,0,1.2+j*.22,-9.48);
  build(lamps,1.52,.065,.16,0,4.24,-9.42);
  for (let j=0;j<4;j++) {
    const z = -3.35 - j*1.8;
    build(rib,9.6,.2,.2,0,4.75,z);
    build(lamps,6.3,.045,.14,0,4.63,z);
    for (const side of [-1,1]) {
      build(rib,.22,4.7,.22,side*4.55,2.35,z);
      build(aluminium,1.5,.09,.1,side*3.98,4.22,z).rotation.z = -side*.65;
    }
  }
  const windows = surface(768,512,(ctx,w,h) => {
    const gradient = ctx.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,"#253749");
    gradient.addColorStop(.45,"#8297a1");
    gradient.addColorStop(.6,"#435460");
    gradient.addColorStop(1,"#1c2932");
    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle = "#ffdfa0";
    for(let i=0;i<4;i++) ctx.fillRect(i*220+30,105,112,5);
    ctx.fillStyle = "#ffffff19";
    ctx.transform(1,0,-.48,1,0,0);
    for(const x of [310,380,730]) ctx.fillRect(x,0,x===380?120:45,h);
  });
  const glass = new THREE.MeshBasicMaterial({map:windows,toneMapped:false});
  for (const side of [-1,1]) {
    const x = side * 6.95;
    build(graphite,4.3,6.94,7,x,3.47,-6.5).receiveShadow = true;
    build(concrete,4.32,.52,7.05,x,.26,-6.5);
    for (let j=0;j<25;j++) {
      build(rib,.038,6.38,.09,x - 2.05 + j*.17,3.72,-2.97);
    }
    for (let j=0;j<38;j++) {
      build(rib,.08,6.38,.045,side*9.1,3.72,-3.08-j*.18);
    }
    // Continuous office glazing wraps around the corner.
    build(shadow,3.85,2.16,.24,x,4.09,-2.85);
    build(glass,3.65,1.94,.04,x,4.09,-2.71);
    for(let j=-2;j<=2;j++) build(graphite,.055,2,.09,x+j*.91,4.09,-2.66);
    build(graphite,3.75,.065,.09,x,4.46,-2.66);
    build(aluminium,3.95,.08,.44,x,3,-2.7);
    build(plaster,4.1,.12,.82,x,5.24,-2.61).castShadow = true;
    build(glass,.09,1.96,6.46,side*9.17,4.09,-6.5);
    for(let j=0;j<=7;j++) build(graphite,.12,2,.06,side*9.2,4.09,-3.28-j*.92);
    build(plaster,.48,.1,6.66,side*9.25,5.16,-6.5);
    build(claret,.15,.24,7.42,side*9.15,6.72,-6.5);
    build(plaster,.34,5.1,.55,side*4.87,2.55,-2.81);
    build(graphite,.12,4.84,.22,side*4.63,2.42,-2.59);
    build(amber,.13,1.18,.13,side*4.9,.59,-2.18);
    build(shadow,.14,.23,.14,side*4.9,.89,-2.18);
    build(amber,.075,.008,3.6,side*4.59,0,.48);
    build(lamps,.78,.09,.12,x,2.64,-2.82);
    build(graphite,.96,.08,.34,x,2.73,-2.85);
  }
  // Staff entrance and louvred intake.
  build(aluminium,1.56,2.4,.2,6.95,1.2,-2.83);
  build(shadow,1.44,2.34,.12,6.95,1.17,-2.69);
  build(glass,1.19,1.65,.04,6.95,1.33,-2.61);
  build(aluminium,.05,.64,.09,7.47,1.1,-2.54);
  build(shadow,2.75,1.54,.16,-6.95,1.46,-2.8);
  for(let i=0;i<12;i++) build(rib,2.68,.065,.14,-6.95,.8+i*.12,-2.67).rotation.x = .45;

  build(claret,18.4,.23,.3,0,6.73,-2.89);
  build(plaster,18.54,.09,.49,0,6.93,-2.82);
  build(graphite,10.42,.19,1.44,0,4.99,-2.3).castShadow = true;
  build(claret,10.45,.16,.1,0,5,-1.56);
  for (let i=-2;i<=2;i++) build(lamps,1.34,.045,.13,i*1.92,4.87,-1.89);
  build(concrete,8.45,dockHeight,4.12,0,dockHeight/2,-.94).receiveShadow = true;
  build(shadow,8.5,.25,.12,0,.89,1.14);
  for(let i=-10;i<=10;i++) build(amber,.19,.19,.04,i*.39,.89,1.215).rotation.z = -.42;
  for(const x of [-3.84,-2.5,2.5,3.84]) build(graphite,.24,.69,.16,x,.38,1.18);

  const sign = surface(2048,256,(ctx,w,h) => {
    const gradient = ctx.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,"#991d35");
    gradient.addColorStop(1,"#600f22");
    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,w,h);
    ctx.textAlign = "center";
    ctx.shadowColor = "#250208";
    ctx.shadowOffsetY = 5;
    ctx.shadowBlur = 5;
    ctx.fillStyle = "#fff9e9";
    ctx.font = "bold 142px Georgia";
    ctx.fillText("VIJAY BUFFET STALLS",w/2+110,147,w-360);
    ctx.fillStyle = "#ffdb94";
    ctx.font = "bold 42px Arial";
    ctx.fillText("M A N U F A C T U R I N G    •    C O I M B A T O R E",w/2+110,216,w-360);
  });
  applyBrandLogo(sign, 152, 128, 240, 214);
  build(aluminium,10.84,1.43,.32,0,5.94,-2.52);
  build(new THREE.MeshBasicMaterial({map:sign,toneMapped:false}),10.74,1.34,.04,0,5.94,-2.34);
}
