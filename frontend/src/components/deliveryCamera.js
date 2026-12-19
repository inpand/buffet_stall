/*
 * Camera coordinates are relative to the truck, in the same units as its bed.
 * Horizontal and vertical framing limits keep the cab in view in portrait too.
 * Angles are in degrees; the lens is the vertical field of view.
 */
// time    yaw   pitch   aim X   aim Y   height  width  lens
const shots = [
  [0,       20,   11,     10.1,  5.04,    15.5,   23,   30],
  [.022,    20,   11,     10.1,  5.04,    15.5,   23,   30],
  [.16,     4,   10,      5.7,   4.65,    15,     23,   34],
  [.245,    0,   10.9,    0,     3.95,    16.5,   27,   34],
  [.39,     0,   10.9,    0,     3.95,    16.5,   27,   34],
  [.414,   -4,    5.2,   -.25,   1.76,    11.9,   15.6, 31],
  [.437,    5,    4.6,    0,     1.76,    11.5,   15.4, 30],
  [.475,   39,    4.2,    .85,   1.78,    10.8,   15,   30],
  [.513,   73,    3.6,   2.85,   1.72,     8.6,    9.4, 28],
  [.553,   87,    4.8,   3.4,    1.72,     7.35,   6.6, 27],
  [.578,   92,   11,     3.1,    1.68,     8.1,    6.8, 29],
  [.607,  101,   53,     1.25,   1.36,    18,     11.8, 35],
  [.633,   90,   86,      .42,   1,       23.6,   15.5, 34],
  [.643,   90,   86,      .42,   1,       23.6,   15.5, 34],
  [.665,   87,   51,     1.6,    1.34,    17.6,   12,   34],
  [.689,   90,    9,     3.1,    1.73,     8.7,    7.5, 29],
  [.711,   63,    7,     1.9,    1.77,    10.6,   12.8, 30],
  [.739,   19,    6,      .32,   1.84,    12.7,   15.5, 32],
  [.762,    0,    7,      .05,   1.9,     13.2,   15.6, 32],
  [.813,    4,    9,      .1,    1.95,    13.5,   15.8, 32],
  [.875,   24,   17,      .4,    2.13,    14.5,   16.2, 33],
  [.921,   43,   27,      .7,    2.28,    17,     17.8, 34],
  [.975,   19,    9,      .25,   4.25,    17.5,   21.5, 31],
  [1,      -6,    9,    -2.6,    4.65,    17.5,   24,   30],
  [1.0512,-67,   11,    -5.5,    1.94,     8.5,   10,   32],
  [1.1024,-65,   10,    -5.85,   1.94,     8.5,   10,   32],
  [1.18,  -29,   10,    -7.1,    1.98,     8.8,   11,   32],
  [1.225, -22,    8,    -7.52,   1.72,     8.4,   10,   32],
  [1.285,  -8,    8,    -8,      3.12,    13.5,   17,   31],
  [1.32,   -4,    7,    -8,      5.32,    19.2,   23,   30],
];

// Shape-preserving Hermite interpolation matches velocities at each waypoint
// and comes to rest at a turning point instead of overshooting it.
const rates = shots.map((row, i) => row.map((value, k) => {
  if (!i || i === shots.length - 1 || !k) return 0;
  const a = shots[i-1], b = shots[i+1];
  const left = (value - a[k]) / (row[0] - a[0]);
  const right = (b[k] - value) / (b[0] - row[0]);
  return left * right <= 0 ? 0 : 2 * left * right / (left + right);
}));

function frameAt(p) {
  const i = Math.max(1, shots.findIndex(row => row[0] >= p));
  const a = shots[i-1], b = shots[i];
  const span = b[0] - a[0];
  const t = (p - a[0]) / span;
  return a.map((v, k) =>
    v + (b[k] - v) * t*t*(3-2*t) +
    span*t*(1-t)*((1-t)*rates[i-1][k] - t*rates[i][k])
  );
}

const rad = Math.PI / 180;
export function frameDelivery(camera, p, {truckX, lane, follow, offset, roadHeading, overhead}) {
  const [, yaw, pitch, aim, height, frameHeight, frameWidth, lens] = frameAt(p);
  // Ease into a wider lens on narrow screens without cropping the trailer.
  const portrait = Math.min(1, Math.max(0, (1.12-camera.aspect)/.54));
  const fov = lens + portrait * 14;
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  // Leave room for the packaging illustration as the camera sweeps alongside.
  const side = Math.max(0, Math.min(1, (p-.689)/.048, (.862-p)/.05));
  const shift = side * side * (3-2*side) * (1-portrait);
  const span = Math.max(frameHeight * camera.aspect, frameWidth + 5.5 * shift);
  const radius = span / (2*camera.aspect*Math.tan(fov*rad/2));
  // Track the truck's heading through the front-to-side orbit.
  const tracking = Math.min(1, Math.max(0, (p-.643)/.046), Math.max(0, (.895-p)/.075));
  const lock = tracking * tracking * (3 - 2 * tracking);
  const heading = yaw*rad + roadHeading * (overhead * .26 * (1-lock) - lock);
  const planar = Math.cos(pitch*rad) * radius;
  const x = -7.55 + (truckX + 7.55) * follow + aim * (1 + lock*(Math.cos(roadHeading)-1));
  const move = Math.min(1,Math.max(0,(p-1.23)/.072));
  const z = -6.4 * move * move * (3-2*move) + lane * (.5 + follow * .5) + offset * (.88 + .12*lock) + aim * Math.sin(roadHeading)*lock;
  camera.position.set(x + Math.sin(heading)*planar, height + Math.sin(pitch*rad)*radius, z + Math.cos(heading)*planar);
  camera.lookAt(x, height, z);
  camera.translateX(span * .165 * shift);
}
