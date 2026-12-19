import * as THREE from "three";

// All positions are truck-local. The doors stay with the container during pickup.
export function createHandover({ truck, container, load, deck, box, batch, ease, metal, dark, white, gold, red, light }) {
  const rear = deck.x - load.length/2;
  const hinges = [];
  const liner = new THREE.MeshStandardMaterial({color:0x50515a,side:THREE.BackSide});
  const inner = new THREE.Mesh(new THREE.BoxGeometry(load.length-.02,load.height-.02,load.depth-.02),
    [liner, new THREE.MeshBasicMaterial({visible:false}), liner, liner, liner, liner]);
  container.add(inner);
  for (const side of [-1,1]) {
    const hinge = new THREE.Group();
    hinge.position.set(-load.length/2-.043,0,side*load.depth/2);
    container.add(hinge);
    hinges.push({hinge,side});
    box(hinge,white,.065,load.height-.035,load.depth/2,0,0,-side*load.depth/4);
    for(const z of [.24,.7]) {
      box(hinge,metal,.05,load.height-.1,.05,-.052,0,-side*z);
      box(hinge,dark,.06,.055,.18,-.084,-.46,-side*z);
    }
    for(const y of [-.91,0,.91]) box(hinge,dark,.055,.09,.19,-.05,y,-side*.09);
    box(hinge,red,.025,.09,.7,-.047,-.94,-side*.45);
    batch(hinge);
  }
  const lift = new THREE.Group();
  const counter = new THREE.Group();
  truck.add(lift,counter);
  const span = 3.96;
  box(lift,dark,span,.095,1.87,0,-.05,0);
  for(let i=-9;i<=9;i++) box(lift,metal,.18,.018,1.83,i*.2,-.009,0);
  for(const side of [-1,1]) {
    box(lift,gold,span,.07,.035,0,-.046,side*.94);
    for(let j=-6;j<=6;j++) box(lift,dark,.12,.07,.04,j*.3,-.046,side*.94);
  }
  const arms = [-1,1].map(side => box(truck,metal,1,.065,.08,rear,.7,side*.76));
  const enamel = new THREE.MeshStandardMaterial({color:0x511026,roughness:.28,metalness:.25});
  const brass = new THREE.MeshStandardMaterial({color:0xe6ad43,roughness:.27,metalness:.72});
  const wheels = [];
  for(const x of [-1.42,1.42]) {
    for(const z of [-.46,.46]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.092,.092,.065,16),dark);
      wheel.rotation.z = Math.PI/2;
      wheel.position.set(x,.092,z);
      wheels.push(wheel);
      counter.add(wheel);
      box(counter,metal,.08,.11,.06,x,.15,z);
    }
  }
  box(counter,enamel,3.28,.86,1.08,0,.61,0).castShadow = true;
  box(counter,metal,3.42,.085,1.22,0,1.08,0);
  for(const y of [.22,1.01]) box(counter,brass,3.35,.06,1.14,0,y,0);
  for (const x of [-1.57,1.57]) {
    box(counter,brass,.074,1.81,.075,x,1.09,-.43);
    box(counter,brass,.08,.84,.08,x,.61,.535);
  }
  box(counter,brass,3.4,.1,.46,0,1.98,-.43);
  box(counter,light,3.22,.045,.32,0,1.9,-.39);
  for (const x of [-1.06,0,1.06]) {
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(.37,.29,.21,32),metal);
    dish.position.set(x,1.225,.08);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(.37,32,12,0,Math.PI*2,0,Math.PI/2),brass);
    lid.scale.y = .58;
    lid.position.set(x,1.33,.08);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.055,12,8),metal);
    knob.position.set(x,1.57,.08);
    counter.add(dish,lid,knob);
  }
  for(let i=-2;i<=2;i++) {
    const x=i*.6;
    box(counter,light,.48,.63,.025,x,.61,.55);
    const motif = new THREE.Mesh(new THREE.TorusGeometry(.185,.034,8,8),brass);
    motif.position.set(x,.61,.59);
    counter.add(motif);
    box(counter,enamel,.17,.17,.03,x,.61,.59).rotation.z = Math.PI/4;
  }
  batch(lift);
  batch(counter);
  return (t,departure) => {
    const opening = ease(.15,.32,t) * (1-ease(.8,.9,t));
    const extend = ease(.28,.405,t);
    const rollout = ease(.405,.57,t);
    const lower = ease(.58,.72,t);
    const place = ease(.72,.895,t);
    const drop = deck.top - .02;
    for(const {hinge,side} of hinges) hinge.rotation.y = side*opening*3.06;
    lift.visible = t > .28 && t < .90;
    const reach = span * extend * (1-ease(.82,.90,t));
    lift.scale.x = Math.max(.001,reach/span);
    lift.position.set(rear-reach/2,deck.top-drop*lower*(1-ease(.80,.9,t)),0);
    for(const arm of arms) {
      arm.visible = lift.visible;
      const dy = lift.position.y-.75;
      arm.position.set(rear-reach*.3,.75+dy/2-.09,arm.position.z);
      arm.rotation.z = -Math.atan2(dy,reach*.6);
      arm.scale.x = Math.hypot(reach*.6,dy);
    }
    // Cancel the truck departure once the stall is on the forecourt.
    counter.visible = t > .13;
    counter.position.set(rear+2.06-4.04*rollout-departure,deck.top-drop*lower-.02*place,-6.4*place);
    for(const wheel of wheels) wheel.rotation.x = -6.4*place/.092;
  };
}
