import { scene, un, V, rnd, PI, TAU, pick, lerp, clamp, smooth } from "./render.js";
import { Batch, make, tint, halo, paint } from "./mesh.js";
import { actors } from "./actors.js";
import { Y } from "./world.js";
import { at } from "./cinema.js";
import { sfx, bell } from "./sound.js";
const floor = "9b5933",
  timber = "643627",
  chalk = "ffe3b7",
  ink = "172532",
  red = "ac3522",
  teal = "256268",
  brass = "cc823b";
let room,
  outer,
  wall,
  lift,
  magic,
  oldState = [],
  paper = [],
  b = new Batch(),
  memo = [],
  keys = [],
  glints = [],
  lit = 0,
  listener;
export const pastObjects = [
  ["type", 0.06, -1.02, 2.35, "Typewriter"],
  ["bowl", -4.46, 0.21, 1.82, "Yellow bowl"],
  ["boots", 1.35, 5.16, 1.55, "Boots"],
  ["calendar", 4.96, 1.46, 1.87, "Calendar"],
  ["window", -0.03, -4.77, 1.84, "Window"],
  ["stove", 3.87, -3.61, 2.19, "Kettle"],
  ["photo", -4.31, 2.33, 1.66, "Photograph"],
];
const phrases = {
  boots: [
    "me Dad’s work boots. My shoes fit inside them, with room for a foot in each.",
    "me In the morning there will be a peppermint in the toe of the left one. I have to remember not to put my foot in first.",
  ],
  bowl: [
    "me I haven’t told him about the chip in the yellow one.",
    "me It makes a little bay for the milk.",
  ],
  window: [
    "me From here I can see the back of Nell’s shop. When it’s cold she draws a little eye in the steam on the window.",
    "me There’s the eye. And look. She’s given it eyelashes.",
  ],
  calendar: [
    "me WEDNESDAY. There’s a gold star on it.",
    "me There’s a gold star on every Wednesday, even the ones that haven’t happened yet.",
  ],
  stove: [
    "me Two short whistles, one long. It’s the first thing I learned to do on my own.",
    "me Don’t let the steam get your knuckles.",
  ],
  photo: [
    "me What a funny pair they were. Mum never looked at the camera. She always turned to look at Dad instead.",
  ],
};
export function remember(id) {
  if (id !== "type") return phrases[id];
  return [
    "me The last little clack of the keys. He goes on holding his fingers over them.",
    "little I caught you.",
    "me He turns the sheet face down. Too late. I’ve seen my name.",
    "gil Well. There goes my job.",
    "me He looks worried enough for me to be brave.",
    "little You can keep it. If I can do the endings.",
    "gil What sort of endings?",
    "little The bit where you put “lots of love” and there’s room left on the paper.",
    "me He takes the cover off the stool next to him.",
    { together: true },
    "gil We’re rather stuck tonight, as a matter of fact. Perhaps you could help.",
    "me On the page, as far as he’s got.",
    "moon Dear Kit, I have an excellent view of the stairs.",
    "me Underneath that he’s typed my name again and rubbed it out until the paper’s as thin as a skin of milk.",
    "little Move over.",
    { type: true },
    { cut: "room", duration: 14, caption: "We use up the whole ribbon." },
    { cut: "dark", duration: 2.7 },
    { dawn: true },
    { cut: "table", duration: 7.7, caption: "A spoon against the side of a bowl." },
  ];
}
export const typeLine = "You can always come in.";
export function freeRoom(x, z, r = 0.21, cam = false) {
  if (Math.abs(x) > 5.13 - r || z < -5.13 + r || z > 8.51 - r) return false;
  if (z > 4.17 - r && Math.abs(x) > 1.91 - r) return false;
  if (z > 3.93 - r && Math.abs(x) > 1.36 - r && z < 4.35 + r) return false;
  if (cam) return true;
  for (let [u, v, w, d] of [
    [0, -1.54, 1.56, 0.72],
    [0.36, -2.57, 0.41, 0.44],
    [-4.64, 0.16, 0.56, 2.96],
    [-3.13, -4.7, 1.15, 0.42],
    [3.79, -3.88, 0.84, 0.92],
    [4.67, -0.15, 0.49, 1.02],
    [1.44, 5.23, 0.36, 0.49],
    [-1.53, 6.42, 0.26, 0.91],
  ])
    if (Math.abs(x - u) < w + r && Math.abs(z - v) < d + r) return false;
  return true;
}
function bulb(x, y, z, size = 1, parent = wall) {
  let a = halo(parent, x, y, z, size * 2.93, "ff913a", 0.71);
  glints.push(a);
  b.lamp(x, y, z, 4.8 * size, 2.82);
}
function pendulum(x, y, z, s = 1, parent = wall) {
  b.cyl(x, (5.62 + y) * 0.5, z, 0.017, 0.017, 5.62 - y, ink, 6);
  b.cyl(x, y, z, 0.113 * s, 0.494 * s, 0.287 * s, teal, 22);
  b.cyl(x, y - 0.139 * s, z, 0.499 * s, 0.474 * s, 0.032, brass, 22);
  b.oval(x, y - 0.19 * s, z, 0.257 * s, 0.397 * s, 0.257 * s, "ffbf5a", 0, 0, 0, 2.51);
  bulb(x, y - 0.27, z, s, parent);
}
function framed(x, y, z, w, h, a) {
  b.push(x, y, z, a);
  b.box(0, 0, 0, w, 0.11 + h, 0.084, timber);
  b.box(0, 0, 0.041, w - 0.1, h, 0.05, brass);
  b.box(0, 0, 0.07, w - 0.15, h - 0.072, 0.042, chalk);
  b.box(0, 0, 0.104, w - 0.272, h - 0.216, 0.029, "475468");
  b.cyl(0.1, 0.166, 0.132, 0.176, 0.176, 0.013, "ffc972", 18, PI / 2);
  for (let s of [-1, 1]) {
    b.oval(s * 0.143, -0.014, 0.145, 0.193, 0.193, 0.013, "3a2125");
    b.oval(s * 0.143, -0.168, 0.145, 0.247, 0.244, 0.012, s === 1 ? red : ink);
  }
  b.pop();
}
function bookcase(x, z, ang) {
  b.push(x, 0, z, ang);
  b.box(0, 1.69, 0, 2.44, 3.41, 0.44, timber);
  for (let j = 0; j < 6; j++) {
    b.box(0, 0.22 + j * 0.558, 0.3, 2.59, 0.086, 0.49, floor);
    for (let s = 0; s < 13; s++) {
      let h = rnd(0.229, 0.478);
      b.box(
        -1.069 + s * 0.173,
        0.275 + j * 0.558 + h * 0.5,
        0.297,
        0.157,
        h,
        0.313,
        pick([red, teal, chalk, ink, "9e542e", "d18446"]),
        0,
        0,
        rnd(-0.031, 0.031),
      );
      b.box(-1.069 + s * 0.173, 0.373 + j * 0.558, 0.463, 0.152, 0.017, 0.022, brass);
    }
  }
  b.pop();
}
function bowl(x, z, c) {
  b.push(x, 1.21, z);
  b.lathe(
    [
      [0, 0.09],
      [0.09, 0.182],
      [0.16, 0.212],
      [0.174, 0.198],
      [0.07, 0.109],
      [0.07, 0],
    ],
    c,
  );
  b.ring(0, 0.168, 0, 0.21, 0.01, chalk, PI / 2);
  b.pop();
}
function typewriter() {
  b.push(-0.21, 0.96, -1.311, 0, 0, 0, 0.91);
  b.box(0, 0.12, 0, 0.822, 0.243, 0.576, ink, 0.168);
  b.box(0, 0.29, -0.23, 0.879, 0.199, 0.226, teal);
  b.cyl(0, 0.438, -0.281, 0.079, 0.079, 0.873, ink, 14, 0, 0, PI / 2);
  for (let s of [-1, 1]) b.cyl(0.49 * s, 0.438, -0.281, 0.054, 0.054, 0.103, timber, 12, 0, 0, PI / 2);
  b.box(0, 0.584, -0.236, 0.584, 0.726, 0.022, chalk, -0.27);
  for (let i = 0; i < 5; i++)
    b.box(-0.072, 0.89 - i * 0.06, -0.305 + i * 0.016, 0.346, 0.016, 0.021, timber, -0.27);
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 9; i++)
      b.cyl(
        -0.326 + i * 0.079,
        0.252 - 0.022 * row,
        -0.044 + row * 0.113,
        0.033,
        0.029,
        0.053,
        chalk,
        10,
        0.15,
      );
  b.box(0, 0.224, 0.257, 0.398, 0.035, 0.066, brass);
  b.pop();
}
export function buildRoom() {
  room = make(scene, 0, Y, 0);
  room.visible = false;
  wall = make(room);
  magic = make(room);
  magic.visible = false;
  for (let j = 0; j < 40; j++)
    for (let s of [-1, 1])
      b.box(2.674 * s, -0.061, j * 0.35 - 5.166, 5.336, 0.123, 0.342, tint(floor, rnd(0.79, 1.16)));
  // small woven rugs
  for (let [x, z, w, h] of [
    [0, 0.08, 5.6, 5.3],
    [0, 6, 1.49, 4.1],
  ]) {
    for (let i = 0; i < 5; i++)
      b.box(
        x,
        0.009 + i * 0.004,
        z,
        w - 0.123 * i,
        0.016,
        h - 0.123 * i,
        [red, "c89559", "7d3d2c", "d69965", "983e27"][i],
      );
    for (let s of [-1, 1])
      for (let j = 0; j < 20; j++)
        b.box(x - w * 0.46 + (w * 0.92 * j) / 19, 0.013, z + s * h * 0.5, 0.051, 0.014, 0.22, "ddc19a");
  }
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      b.box(i * 0.846, 0.033, j * 0.805, 0.301, 0.009, 0.301, "c67549", 0, 0.785);
      b.box(i * 0.846, 0.041, j * 0.805, 0.224, 0.009, 0.224, "4a4246", 0, 0.785);
    }
  // Writing desk
  for (let i of [-1, 1])
    for (let j of [-1, 1]) b.cyl(i * 1.34, 0.431, -1.54 + j * 0.532, 0.092, 0.061, 0.917, timber);
  b.box(0, 0.884, -1.54, 3.12, 0.146, 1.45, floor);
  b.box(0, 0.745, -1.54, 3, 0.218, 1.28, timber);
  for (let i = 0; i < 11; i++)
    b.box(
      1.048,
      0.966 + i * 0.018,
      -1.37,
      0.591,
      0.016,
      0.731,
      pick([chalk, "e4ac71", "aed6da"]),
      0,
      rnd(-0.18, 0.18),
    );
  b.cyl(-1.14, 1.006, -1.65, 0.209, 0.234, 0.089, brass);
  b.cyl(-1.14, 1.373, -1.65, 0.037, 0.046, 0.726, brass);
  b.cyl(-1.14, 1.7, -1.65, 0.147, 0.364, 0.317, teal, 18);
  b.oval(-1.14, 1.528, -1.65, 0.42, 0.215, 0.39, "ffbe5a", 0, 0, 0, 2.58);
  bulb(-1.14, 1.48, -1.65, 0.91, room);
  b.cyl(0.67, 1.066, -1.99, 0.116, 0.103, 0.23, "e28547");
  b.ring(0.785, 1.093, -1.99, 0.08, 0.015, chalk);
  typewriter();
  b.flush(room, true);
  pendulum(0, 3.46, 0.36, 1.56);
  pendulum(0.54, 3.23, 6.42, 0.87);
  // gallery and narrow passage
  b.box(0, 5.42, 1.12, 10.56, 0.21, 15.18, "604434");
  for (let side of [-1, 1]) {
    for (let [x, z, w, d] of [
      [side * 5.329, -0.53, 0.29, 9.72],
      [side * 3.34, 4.19, 4.04, 0.21],
      [side * 1.985, 6.41, 0.155, 4.54],
      [side * 3.864, -5.29, 2.84, 0.215],
    ]) {
      b.box(x, 2.648, z, w, 5.39, d, "bd865c");
      b.box(x, 0.828, z, w + 0.061, 1.68, d + 0.082, "315656");
      b.box(x, 1.65, z, w + 0.092, 0.092, d + 0.131, timber);
      b.box(x, 0.11, z, w + 0.11, 0.22, d + 0.153, timber);
    }
    for (let j = 0; j < 31; j++)
      b.box(side * 5.161, 3.53, -5.05 + j * 0.299, 0.04, 3.63, 0.014, "975c46");
    b.box(side * 1.36, 1.66, 4.08, 0.168, 3.312, 0.361, timber);
    b.box(side * 2.47, 3, -5.23, 0.155, 4.66, 0.368, timber);
    b.box(side * 1.16, 3, -5.23, 0.097, 4.66, 0.218, timber);
  }
  b.box(0, 2.56, 8.62, 4, 5.4, 0.146, "43696b");
  b.box(0, 4.36, 4.17, 2.64, 2.19, 0.31, "c18a63");
  b.box(0, 3.226, 4.09, 2.951, 0.234, 0.4, timber);
  for (let i = -2; i <= 2; i++) b.box(0, 5.17, i * 2, 10.58, 0.29, 0.33, timber);
  b.box(0, 0.57, -5.31, 5, 1.14, 0.31, teal);
  b.box(0, 1.18, -5.22, 5.322, 0.18, 0.71, floor);
  b.box(0, 3.04, -5.22, 5.32, 0.12, 0.21, timber);
  b.box(0, 5, -5.22, 5.32, 0.17, 0.221, timber);
  for (let i = -9; i <= 9; i++) b.box(i * 0.783, -0.7, -21, 0.712, 5, 0.61, ink);
  for (let i = -6; i <= 6; i++) {
    let h = rnd(-1.51, 1.24);
    b.box(i * 1.46, h, -15, 1.39, 3.63, 3, "203b50");
    b.cyl(i * 1.46, h + 2.41, -15, 0, 1.66, 1.48, "342632", 4, 0, PI * 0.25);
    b.box(i * 1.46, h + 1, -13.48, 0.37, 0.61, 0.081, "ffae49", 0, 0, 0, 1.48);
  }
  for (let s of [-1, 1])
    for (let i = 0; i < 7; i++)
      b.cyl(s * (1.78 + 0.11 * i), 3.01, -4.96, 0.151, 0.14, 4.15, i % 2 ? "ab4b35" : "c66543", 7, 0.04);
  bookcase(-3.48, -4.68, 0);
  bookcase(4.9, -0.26, -PI / 2);
  b.box(-4.73, 0.553, 0.12, 0.84, 1.12, 5.77, teal);
  b.box(-4.68, 1.146, 0.12, 0.981, 0.121, 5.82, floor);
  bowl(-4.55, 0, "ffc047");
  bowl(-4.71, -0.58, teal);
  bowl(-4.57, 0.59, chalk);
  for (let i = -2; i <= 2; i++) b.box(-4.94, 2.78, i * 0.847, 0.44, 1.47, 0.817, "864731");
  b.cyl(-4.39, 1.52, 1.49, 0.109, 0.116, 0.641, teal);
  for (let j = 0; j < 13; j++) {
    let p = [rnd(-4.73, -4.17), rnd(1.95, 2.33), rnd(1.29, 1.69)];
    b.rod([-4.39, 1.66, 1.49], p, 0.012, "46623f");
    b.ball(...p, 0.14, 0.151, 0.136, pick([chalk, red, "ffc366"]), 1);
  }
  framed(-4.43, 1.73, 2.32, 0.874, 0.831, PI / 2);
  framed(1.87, 2.35, 6.31, 1.18, 0.93, -PI / 2);
  framed(-1.87, 2.12, 5.35, 1.247, 0.86, PI / 2);
  for (let i of [1.18, 1.53]) {
    b.oval(i, 0.143, 5.21, 0.243, 0.26, 0.514, "452327");
    b.cyl(i, 0.334, 5.32, 0.132, 0.096, 0.492, timber, 12);
    b.cyl(i, 0.58, 5.32, 0.109, 0.109, 0.02, ink);
  }
  b.box(5.13, 1.91, 1.54, 0.087, 1.27, 1.07, chalk);
  b.box(5.07, 2.356, 1.54, 0.078, 0.37, 1.11, red);
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 7; k++)
      b.box(
        5.071,
        1.41 + j * 0.152,
        1.1 + k * 0.144,
        0.02,
        0.063,
        0.061,
        k === 2 ? "ffb111" : timber,
        0,
        0,
        0,
        k === 2 ? 1.5 : 0,
      );
  b.box(3.82, 0.662, -3.751, 1.524, 1.33, 1.37, ink);
  b.box(3.82, 0.631, -3.03, 1.26, 0.684, 0.11, timber);
  b.box(3.82, 0.64, -2.96, 1.14, 0.562, 0.064, "ff6025", 0, 0, 0, 1.68);
  bulb(3.82, 0.64, -2.791, 1.51);
  for (let j = 0; j < 7; j++) b.box(3.32 + j * 0.163, 0.62, -2.92, 0.037, 0.71, 0.048, ink);
  b.cyl(4.23, 3.3, -4.12, 0.182, 0.196, 4.1, ink);
  b.oval(3.59, 1.544, -3.54, 0.611, 0.49, 0.599, "d55523");
  b.cyl(3.59, 1.794, -3.54, 0.146, 0.197, 0.069, ink);
  b.ring(3.59, 1.791, -3.54, 0.267, 0.041, ink);
  b.rod([3.39, 1.51, -3.54], [3.14, 1.744, -3.54], 0.052, "bb481e", 12, 0, 0.129);
  b.flush(wall, true);
  for (let i = 0; i < 244; i++) {
    let a = i * 2.397,
      r = rnd(2.58, 16.74),
      y = rnd(-4.24, 13.6),
      s = rnd(0.26, 0.98);
    b.push(Math.cos(a) * r, y, Math.sin(a) * r - 2, a, rnd(-1, 1), rnd(-2, 2), s);
    b.box(0, 0, 0, 0.85, 0.55, 0.011, pick(["fff2c4", "ffab59", "b0e3ff"]), 0, 0, 0, 1.276);
    b.line(
      [
        [-0.4, 0.24, 0.016],
        [0, -0.021, 0.01],
        [0.4, 0.24, 0.016],
      ],
      0.012,
      "b36040",
      4,
      1.1,
    );
    b.pop();
  }
  b.flush(magic);
}
export function enterRoom() {
  oldState = scene.children.map((o) => [o, o.visible]);
  for (let [o] of oldState)
    if (o !== scene.children[0] && o !== actors.small.root && o !== actors.young.root) o.visible = false;
  room.visible = wall.visible = true;
  magic.visible = false;
  let child = actors.small,
    man = actors.young;
  child.root.visible = man.root.visible = true;
  child.root.position.set(0, Y + 0.034, 6.66);
  child.angle = PI;
  man.root.position.set(0.693, Y + 0.038, -2.68);
  man.angle = 0;
  man.bow = 0.176;
  un.dust.value = 1;
  lit = 0;
}
export function together() {
  actors.small.root.position.set(-0.336, Y + 0.037, -2.581);
  actors.small.angle = 0.51;
  actors.young.root.position.x = 0.375;
  actors.young.angle = -0.491;
  actors.young.bow = 0.236;
}
export function exitRoom() {
  for (let [o, v] of oldState) o.visible = v;
  room.visible = false;
  actors.young.root.visible = actors.small.root.visible = false;
  oldState = [];
  un.dust.value = 0;
}
export function roomShot(k = 0) {
  if (k > 0) {
    if (!lit) {
      sfx("rise");
      lit = 1;
    }
    const u = smooth(k * 1.62);
    magic.visible = true;
    magic.position.y = (u - 1) * 16 + 1;
    magic.rotation.y = k * 0.74;
    wall.position.y = -u * 15;
    wall.visible = u < 0.47;
    un.dust.value = 1 - u * 0.54;
    actors.young.angle = -0.491 - u * 0.81;
    actors.small.angle = 0.51 + u * 0.76;
    actors.young.bow = 0.236 + 0.21 * u;
    return at(-2.51 - u * 2.26, 3.98 + u * 0.28, -3.851 - u * 2.18, 0, 3.091, -2.49, 39 + u * 16);
  }
  wall.position.y = 0;
  return at(-2.51, 3.98, -3.851, 0, 3.091, -2.49, 39);
}
export function resetRoom() {
  if (oldState.length) exitRoom();
  wall.position.y = 0;
}
