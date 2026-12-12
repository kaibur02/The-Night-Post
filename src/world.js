import { T, V, scene, PI, TAU, rnd, pick, clamp, lerp, un } from "./render.js";
import { Batch, rgb, make, tint, paint, halo, stamp, light } from "./mesh.js";
export const land = make(),
  Y = 1.8,
  roads = [],
  blocks = [],
  motions = [],
  labels = [],
  hooks = [],
  lamps = [],
  places = {
    post: [0, 42],
    garden: [0, 0],
    loaf: [-43, 0],
    yard: [43, 0],
    lens: [0, -43],
    hill: [-26, 26],
    pool: [26, 26],
    nest: [-26, -26],
    moon: [26, -26],
  };
export const stepZone = (x, z, r) => roads.push({ x, z, r });
export function block(x, z, w, d, h = 4, yaw = 0, round = false) {
  blocks.push({ x, z, w, d, h, c: Math.cos(yaw), s: Math.sin(yaw), round });
}
export function circle(x, z, r, h = 4) {
  block(x, z, r, r, h, 0, true);
}
const dif = (x, z, a) => (x - a.x) ** 2 + (z - a.z) ** 2;
export function surface(x, z) {
  for (let a of roads) {
    if (a.r) {
      if (dif(x, z, a) < a.r * a.r) return a.kind || "grass";
    } else {
      let u = x - a.x,
        v = z - a.z;
      if (Math.abs(u * a.c - v * a.s) < a.w && Math.abs(u * a.s + v * a.c) < a.d)
        return a.kind || "wood";
    }
  }
}
export function free(x, z, r = 0.265, y = 0) {
  for (let a of blocks) {
    if (a.h < y) continue;
    let u = x - a.x,
      v = z - a.z;
    if (a.round) {
      if (u * u + v * v < (a.w + r) ** 2) return false;
    } else if (Math.abs(u * a.c - v * a.s) < a.w + r && Math.abs(u * a.s + v * a.c) < a.d + r)
      return false;
  }
  return true;
}
export function valid(x, z) {
  return !!surface(x, z) && free(x, z);
}
let b = new Batch(),
  wood = "764a3e",
  deck = "ad7956",
  dark = "372b35",
  cream = "ffdfac",
  glass = "ffae52",
  pine = "254955",
  iron = "263543",
  red = "ce4434";
function flush() {
  b.flush(land, true);
}
function localBlock(x, z, w, d, h = 3, angle = 0) {
  let p = b.point(x, 0, z);
  block(p.x, p.z, w, d, h, Math.atan2(b.transform.elements[8], b.transform.elements[10]) + angle);
}
function localHalo(x, y, z, size = 2, c = "ff8938", v = 0.35) {
  let p = b.point(x, y, z);
  lamps.push(halo(scene, p.x, p.y, p.z, size, c, v));
}
function sign(x, y, z, w, h, text, c, bg, ry = 0, size = 90) {
  let p = b.point(x, y, z);
  let angle = Math.atan2(b.transform.elements[8], b.transform.elements[10]) + ry;
  labels.push(stamp(scene, p.x, p.y, p.z, w, h, text, c, bg, angle, "700 " + size + "px dm-sans"));
}
function glow(x, y, z, r = 4, i = 1) {
  b.lamp(x, y, z, r, i);
}
function mountain() {
  for (let k = 0; k < 3; k++) {
    let r = 285 - k * 69,
      phase = rnd(0, TAU),
      heights = [],
      m = 380;
    for (let j = 0; j < m; j++) {
      let a = (j / m) * TAU;
      let h =
        (0.115 +
          0.044 * Math.cos(a * 8 + phase) +
          0.032 * Math.cos(a * 17 + phase) +
          0.014 * Math.cos(a * 33) +
          0.009 * Math.sin(a * 68) +
          rnd(-0.009, 0.009)) *
        (1 - k * 0.22);
      h *= 0.54 + 0.46 * clamp(Math.abs(Math.sin(a + 0.35)) * 2);
      heights.push(h * r + 1.1);
    }
    for (let j = 0; j < m; j++) {
      let a = (j / m) * TAU,
        next = ((j + 1) / m) * TAU,
        u = heights[j],
        v = heights[(j + 1) % m],
        col = tint(["495165", "384559", "223d4f"][k], rnd(0.9, 1.1)),
        pt = (a, r, y) => [r * Math.sin(a), y, -r * Math.cos(a)];
      b.quad(pt(a, r, u), pt(next, r, v), pt(next, r * 0.76, -1), pt(a, r * 0.76, -1), col);
      if (k === 2) {
        for (let s = 0; s < 4; s++) {
          let t = lerp(a, next, s / 4),
            h = lerp(u, v, s / 4) - 0.5;
          b.tri(pt(t - 0.005, r, h - 0.4), pt(t + 0.005, r, h - 0.4), pt(t, r, h + rnd(1, 3.2)), col);
        }
        if (rnd() < 0.72) {
          let px = Math.sin(a) * r * 0.78,
            pz = -Math.cos(a) * r * 0.78;
          b.box(px, 1.9, pz, 4, 4, 3, "4f525c", 0, -a);
          b.cyl(px, 4.5, pz, 0, 3, 2, "382f43", 4, 0, -a + PI / 4);
          for (let i of [-1, 0, 1])
            b.box(
              px + i * Math.cos(a) - Math.sin(a) * 1.54,
              2.4,
              pz + i * Math.sin(a) + Math.cos(a) * 1.54,
              0.38,
              0.66,
              0.22,
              glass,
              0,
              -a,
              0,
              1.42,
            );
        }
      }
    }
  }
  // terraces of trees & cottages along the far shores
  for (let j = 0; j < 47; j++) {
    let a = rnd(0, TAU),
      r = rnd(83, 106),
      x = Math.sin(a) * r,
      z = Math.cos(a) * r;
    if (x > 69 && z < 3 && z > -33) x += 15;
    b.ball(x, -1, z, 17, 7, 14, "354852", 1);
    for (let i = 0; i < 9; i++) {
      let h = rnd(3, 11),
        u = x + rnd(-6, 6),
        v = z + rnd(-4, 4);
      b.cyl(u, h / 2 + 1, v, 0, h * 0.22, h, "163e47", 6);
    }
    if (j % 3 === 0) {
      b.push(x, 1, z, PI + a);
      b.box(0, 3, 0, 7, 6, 5, "e6ac77");
      roof(7, 5, 6, 3, "51333b", false);
      for (let i = -2; i <= 2; i++)
        for (let y of [2, 4.4]) b.box(i * 1.22, y, 2.55, 0.6, 1, 0.1, "ffa964", 0, 0, 0, 1.48);
      b.pop();
    }
  }
  flush();
}
function island(x, z, r, kind = "grass") {
  stepZone(x, z, r - 0.27);
  roads.at(-1).kind = kind;
  let col = kind === "stone" ? "ad8670" : pick(["849244", "95904d", "769054", "7c914f"]);
  b.cyl(x, Y - 0.085, z, r, r + 0.18, 0.16, col, 56);
  b.cyl(x, 0.79, z, r + 0.1, r + 0.54, 1.75, "64504b", 40);
  for (let j = 0; j < r * 4.3; j++) {
    let t = (j * TAU) / Math.floor(r * 4.3),
      a = rnd(1.3, 3.8),
      h = rnd(1.3, 3);
    let p = r + rnd(0, 0.59);
    b.ball(
      x + Math.sin(t) * p,
      0.38,
      z + Math.cos(t) * p,
      a,
      h,
      a * 0.92,
      tint("514955", rnd(0.62, 1.2)),
      0,
      0,
      0,
      rnd(-0.2, 0.2),
      t,
    );
  }
  for (let i = 0; i < r * r * 1.85; i++) {
    let a = rnd(0, TAU),
      l = r * Math.sqrt(rnd()),
      u = x + Math.sin(a) * l,
      v = z + Math.cos(a) * l;
    let w = rnd(0.13, 0.78);
    if (kind === "stone") {
      b.cyl(u, Y + 0.002, v, w, w, 0.013, tint(col, rnd(0.79, 1.16)), 6, 0, a);
      continue;
    }
    b.tri(
      [u - w, Y + 0.008, v],
      [u + w, Y + 0.008, v + 0.13],
      [u + w * 0.5, Y + 0.008, v - w],
      tint(col, rnd(0.82, 1.14)),
    );
  }
}
function foliage(x, z, r, rich = false, hue = "ffae48") {
  // tufts and sprays
  let col = pick(["588344", "689447", "93ab51", "5b8754"]);
  for (let i = 0; i < Math.ceil(r * r * 32); i++) {
    let t = rnd(0, TAU),
      l = r * Math.sqrt(rnd()),
      u = x + l * Math.cos(t),
      v = z + l * Math.sin(t),
      h = rnd(0.11, rich ? 0.69 : 0.36) * (1.2 - (0.5 * l) / r),
      w = rnd(0.031, 0.085);
    let a = Math.sin(i) * w,
      d = Math.cos(i) * w;
    b.tri(
      [u + a, Y, v + d],
      [u - a, Y, v - d],
      [u + h * 0.36 + Math.cos(t) * w * 2, Y + h, v + Math.sin(t) * h * 0.39],
      tint(col, rnd(0.81, 1.36)),
      0,
      0.23 * h,
    );
    if (rich && rnd() < 0.144) {
      let c = pick([hue, hue, "ffdd97", "f6ead2", "ff7439"]),
        py = Y + h + 0.07;
      b.ball(u, py, v, 0.16, 0.113, 0.158, c, 0, 0.81, 0.052);
      b.tri([u - 0.025, Y, v], [u + 0.025, Y, v], [u, py, v], pine, 0, 0.041);
    }
  }
}
function tree(x, z, h = 5, kind = 0, walk = true) {
  if (walk) circle(x, z, h * 0.069, h);
  b.push(x, Y, z, rnd(0, 6), 0, 0, h / 5);
  if (kind === 1) {
    b.cyl(0, 1.9, 0, 0.075, 0.22, 4, "553d3a", 7);
    for (let j = 0; j < 5; j++) {
      let w = 1.39 - j * 0.21,
        y = 1.9 + j * 0.63;
      b.cyl(0, y, 0, 0, w, 1.92, tint("245555", 1 + j * 0.079), 9, 0, j * 0.31);
      for (let k = 0; k < 8; k++) {
        let t = k * 0.785 + j * 0.1;
        b.tri(
          [Math.sin(t) * w, y - 0.62, Math.cos(t) * w],
          [Math.sin(t + 0.75) * w * 0.91, y - 0.69, Math.cos(t + 0.75) * w * 0.91],
          [Math.sin(t + 0.34) * w * 1.14, y - 1.21, Math.cos(t + 0.34) * w * 1.14],
          "28544b",
          0,
          0.075,
        );
      }
    }
  } else {
    let leaf = kind === 2 ? "d65b29" : pick(["537737", "8b9033", "628440", "47774c"]);
    b.rod([0, 0, 0], [0.15, 2.6, 0], 0.155, "543936", 7, 0, 0.33);
    for (let j = 0; j < 7; j++) {
      let t = j * 2.4,
        w = j === 6 ? 0.16 : rnd(0.95, 1.62),
        u = Math.sin(t) * w,
        v = Math.cos(t) * w,
        y = 3.27 + j * 0.202;
      b.rod([0.13, 1.48 + j * 0.165, 0], [u, y, v], 0.048, "674237", 6, 0, 0.14);
      for (let k = 0; k < 4; k++) {
        let dx = u + rnd(-0.7, 0.7),
          dz = v + rnd(-0.78, 0.78),
          dy = y + rnd(-0.39, 0.45);
        b.ball(
          dx,
          dy,
          dz,
          rnd(1.13, 2.36),
          rnd(1.17, 2),
          rnd(1.2, 2.28),
          tint(leaf, rnd(0.81, 1.29)),
          0,
          0,
          0.055,
        );
      }
      for (let k = 0; k < 36; k++) {
        let a = rnd(0, TAU),
          r = rnd(0.6, 1.54),
          dx = u + Math.cos(a) * r,
          dz = v + Math.sin(a) * r,
          dy = y + rnd(-0.85, 0.88);
        b.tri(
          [dx - 0.18, dy, dz],
          [dx + 0.14, dy + 0.08, dz + 0.13],
          [dx + 0.03, dy - 0.26, dz + 0.13],
          tint(leaf, rnd(0.86, 1.65)),
          0,
          0.11,
        );
      }
    }
  }
  b.pop();
}
function rail(x1, z1, x2, z2, r = 0.05, h = 0.83, c = wood) {
  let l = Math.hypot(x2 - x1, z2 - z1),
    count = Math.ceil(l / 2.55);
  for (let i = 0; i <= count; i++) {
    let x = lerp(x1, x2, i / count),
      z = lerp(z1, z2, i / count);
    b.cyl(x, Y + h * 0.5, z, r * 1.68, r * 1.85, h + 0.16, c, 7);
  }
  for (let py of [Y + h, Y + h * 0.45]) b.rod([x1, py, z1], [x2, py, z2], r, c, 6);
}
function lantern(x, y, z, sz = 1, hanging = false) {
  b.push(x, y, z, 0, 0, 0, sz);
  b.cyl(0, 0, 0, 0.14, 0.125, 0.36, "ffbf55", 8, 0, 0, 0, 2.02);
  b.cyl(0, 0.225, 0, 0.062, 0.235, 0.125, iron, 8);
  b.cyl(0, -0.21, 0, 0.18, 0.1, 0.075, dark, 8);
  for (let i of [-1, 1]) b.box(i * 0.135, 0, 0, 0.022, 0.4, 0.035, wood);
  if (hanging) b.cyl(0, 0.42, 0, 0.019, 0.019, 0.29, iron, 6);
  localHalo(0, 0, 0, sz * 2.22, "ff8037", 0.57);
  glow(0, 0, 0, 4.9 * sz, 2.94);
  b.pop();
}
function pole(x, z, ry = 0) {
  b.push(x, Y, z, ry);
  b.cyl(0, 1.52, 0, 0.067, 0.106, 3.28, iron, 8);
  b.cyl(0, 0.28, 0, 0.142, 0.21, 0.56, iron);
  b.cyl(0, 3.21, 0, 0.107, 0.13, 0.24, "af6a3f");
  b.box(0.34, 2.99, 0, 0.99, 0.087, 0.082, iron);
  b.rod([0, 2.37, 0], [0.57, 3, 0], 0.036, iron);
  lantern(0.65, 2.33, 0, 1.14, true);
  b.pop();
}
function wire(a, d, sag, mode = 0, count = 18) {
  let pt = (t) => [
    lerp(a[0], d[0], t),
    lerp(a[1], d[1], t) - 4 * sag * t * (1 - t),
    lerp(a[2], d[2], t),
  ];
  for (let j = 0; j < count; j++) {
    let [x, y, z] = pt(j / count),
      p = pt((j + 1) / count);
    b.rod([x, y, z], p, 0.016, iron, 4);
    if (mode === 1 && j % 2 === 0) {
      b.ball(x, y - 0.107, z, 0.125, 0.172, 0.125, pick(["ffcb7a", "ffa942", "ffe1b0"]), 0, 1.91);
      b.box(x, y - 0.04, z, 0.045, 0.081, 0.04, iron);
    }
    if (mode === 2) {
      let [u, v, w] = pt((j + 0.78) / count);
      b.tri(
        [x, y, z],
        [u, v, w],
        [(x + u) / 2, y - rnd(0.31, 0.53), (z + w) / 2 + 0.03],
        pick([cream, red, "2a8985", "f2a731"]),
        0,
        0.085,
      );
    }
  }
}
function bridge(a, d, width = 3.54, lit = true) {
  let [x1, z1] = a,
    [x2, z2] = d,
    l = Math.hypot(x2 - x1, z2 - z1),
    ang = Math.atan2(x2 - x1, z2 - z1),
    x = (x1 + x2) / 2,
    z = (z1 + z2) / 2;
  roads.push({ x, z, w: width / 2 - 0.238, d: l / 2, c: Math.cos(ang), s: Math.sin(ang) });
  b.push(x, 0, z, ang);
  let k = Math.ceil(l / 0.345);
  b.box(0, Y - 0.19, 0, width - 0.05, 0.17, l, dark);
  for (let j = 0; j < k; j++) {
    let p = ((j + 0.5) * l) / k - l / 2;
    b.box(
      0,
      Y - 0.063 + rnd(-0.009, 0.008),
      p,
      width + rnd(-0.03, 0.07),
      0.143,
      l / k - 0.019,
      tint(deck, rnd(0.76, 1.2)),
      0,
      rnd(-0.005, 0.005),
    );
    if (j % 2 === 0)
      for (let s of [-1, 1]) b.cyl((width / 2 - 0.32) * s, Y + 0.014, p, 0.022, 0.022, 0.009, dark, 5);
  }
  let count = Math.ceil(l / 3.85);
  for (let s of [-1, 1]) {
    let u = s * (width / 2 - 0.087);
    b.box(u, Y + 0.054, 0, 0.13, 0.123, l, wood);
    for (let j = 0; j <= count; j++) {
      let p = l * (j / count - 0.5),
        h = lit ? 0.74 : 0.52;
      b.cyl(u, (Y + h) / 2, p, 0.114, 0.16, Y + h + 0.2, wood, 8);
      b.cyl(u, Y + h + 0.1, p, 0.105, 0.13, 0.08, cream, 8);
      for (let y of [0.012, 0.076, 0.14]) b.cyl(u, Y + 0.375 + y, p, 0.132, 0.137, 0.049, "ce9d66", 8);
      if (j < count) {
        wire([u, Y + 0.46, p], [u, Y + 0.46, p + l / count], 0.19, 0, 6);
      }
      if (lit && j > 0 && j < count && j % 4 === (s === 1 ? 1 : 3)) pole(u, p, s > 0 ? PI : 0);
    }
  }
  if (lit && l > 14) {
    for (let s of [-1, 1])
      for (let u of [-1, 1])
        b.cyl(u * width * 0.48, Y + 2.2, s * (l / 2 - 2.2), 0.072, 0.089, 4.4, "65443c", 8);
    for (let s of [-1, 1])
      wire(
        [s * width * 0.48, Y + 4.33, -l / 2 + 2.2],
        [s * width * 0.48, Y + 4.33, l / 2 - 2.2],
        1.1,
        1,
        Math.ceil(l * 1.6),
      );
    for (let s of [-1, 1])
      wire(
        [-width * 0.48, Y + 4.33, s * (l / 2 - 2.2)],
        [width * 0.48, Y + 4.33, s * (l / 2 - 2.2)],
        0.37,
        2,
        9,
      );
  }
  b.pop();
}
function path(a, d, w = 2) {
  let l = Math.hypot(a[0] - d[0], a[1] - d[1]),
    yaw = Math.atan2(d[0] - a[0], d[1] - a[1]);
  b.push(...[a[0], Y, a[1], yaw]);
  for (let j = 0; j < l; j += 0.67) {
    for (let s = -1; s <= 1; s++)
      b.cyl(
        s * w * 0.319 + rnd(-0.09, 0.09),
        rnd(0.006, 0.019),
        j + rnd(-0.136, 0.136),
        rnd(0.43, 0.56) * w * 0.51,
        0.53 * w * 0.51,
        0.026,
        tint("d3a371", rnd(0.79, 1.13)),
        7,
        0,
        rnd(-0.2, 0.2),
      );
    if (rnd() < 0.6) b.cyl(pick([-1, 1]) * w * 0.566, 0.018, j, 0.17, 0.18, 0.02, "c59b77", 5);
  }
  b.pop();
}
function roof(w, d, h, r, c, fine = true) {
  let u = w / 2 + 0.49,
    v = d / 2 + 0.39,
    l = Math.hypot(u, r);
  for (let s of [-1, 1]) {
    b.push((s * u) / 2, h + r / 2, 0, 0, 0, -s * Math.atan2(r, u));
    b.box(0, 0, 0, l + 0.24, 0.21, 2 * v, c);
    if (fine)
      for (let j = 0; j < l; j += 0.38)
        b.box((j - l / 2) * s, 0.105, 0, 0.081, 0.066, 2 * v, tint(c, 1.18));
    for (let z of [-v, v]) b.box(0, -0.026, z, l + 0.17, 0.249, 0.147, "e2b780");
    b.pop();
  }
  b.cyl(0, h + r + 0.127, 0, 0.15, 0.15, 2 * v + 0.34, dark, 8, PI / 2);
  for (let s of [-1, 1]) b.tri([-u, h, (s * d) / 2], [u, h, (s * d) / 2], [0, h + r, (s * d) / 2], wood);
}
function windowFrame(x, y, z, w, h, shutter = false, luminous = true) {
  b.push(x, y, z);
  b.box(0, 0, 0, w + 0.148, h + 0.19, 0.12, dark);
  let g = pick(["ffac57", "ffd281", "ff9751"]);
  b.box(0, 0, 0.07, w, h, 0.04, luminous ? g : "487080", 0, 0, 0, luminous ? 1.08 : 0);
  for (let i of [-1, 0, 1]) {
    b.box(w * 0.496 * i, 0, 0.104, 0.063, h + 0.098, 0.06, i === 0 ? wood : "a58065");
    b.box(0, h * 0.49 * i, 0.109, w + 0.133, 0.058, 0.061, i === 0 ? wood : "a58065");
  }
  b.box(0, -h * 0.5 - 0.078, 0.12, w + 0.33, 0.107, 0.275, wood);
  if (shutter)
    for (let s of [-1, 1]) {
      b.box(s * (w * 0.5 + 0.32), 0, -0.011, 0.434, h + 0.03, 0.12, "336565");
      for (let j of [-1, 1]) b.box(s * (w * 0.5 + 0.32), j * h * 0.3, 0.065, 0.442, 0.077, 0.073, pine);
    }
  if (luminous) glow(0, 0, 0.37, 3.8, 1.3);
  b.pop();
}
function house(x, z, yaw, w, d, h, col, roofCol, name = "", awning = false, background = false) {
  b.push(x, Y, z, yaw);
  if (!background) localBlock(0, 0, w / 2 + 0.09, d / 2 + 0.16, h + 1.34);
  b.box(0, h / 2, 0, w, h, d, col);
  b.box(0, 0.31, 0, w + 0.08, 0.62, d + 0.08, wood);
  for (let i of [-1, 1])
    for (let j of [-1, 1]) b.box((i * w) / 2, h / 2, (j * d) / 2, 0.146, h, 0.146, wood);
  for (let j = 0.74; j < h; j += 0.315) b.box(0, j, 0, w + 0.045, 0.03, d + 0.046, tint(col, 0.81));
  roof(w, d, h, h * 0.49, roofCol);
  b.box(-w * 0.246, h * 1.27, -0.56, 0.68, h * 0.86, 0.74, "9c5641");
  b.box(-w * 0.246, h * 1.7, -0.56, 0.8, 0.192, 0.87, dark);
  let front = d / 2;
  b.box(0, 1.15, front + 0.066, 1.45, 2.35, 0.12, wood);
  b.box(0, 1.113, front + 0.154, 1.25, 2.226, 0.13, "28565b");
  windowFrame(0, 1.65, front + 0.219, 0.72, 0.71);
  b.ball(0.431, 1.02, front + 0.25, 0.135, 0.135, 0.147, "ffbd57", 1);
  b.box(0, 0.074, front + 0.34, 1.85, 0.147, 0.68, "cc9c75");
  for (let s of [-1, 1]) {
    windowFrame(s * w * 0.31, 1.63, front + 0.063, w * 0.203, 1.48, false);
    b.push((s * w) / 2, 0, 0, (s * PI) / 2);
    windowFrame(0, 1.63, 0.05, d * 0.3, 1.45, true);
    b.pop();
  }
  if (h > 4.9) for (let i of [-1, 1]) windowFrame(i * w * 0.244, 4, front + 0.06, 1.03, 1.23, true);
  windowFrame(0, h + 0.61, front + 0.065, 0.95, 0.9);
  if (awning) {
    for (let i = -7; i <= 7; i++) {
      let c = i % 2 === 0 ? cream : roofCol;
      b.box((i * w) / 15, 2.91, front + 0.77, w / 15, 0.089, 1.61, c, 0.29);
      b.box((i * w) / 15, 2.56, front + 1.535, w / 15, 0.26, 0.064, c);
    }
  }
  if (name) {
    let y = awning ? 3.63 : 2.97;
    b.box(0, y, front + 0.18, w * 0.72, 0.765, 0.21, wood);
    sign(0, y, front + 0.298, w * 0.69, 0.619, name, "ffe4aa", "22424b", 0, 111);
    lantern(-w * 0.27, 2.11, front + 0.46, 0.85);
  }
  b.pop();
}
export function boat(b, x = 0, y = 0, z = 0, angle = 0, size = 1, sail = false, color = "ab4233") {
  b.push(x, y, z, angle, 0, 0, size);
  let pts = [
    [-2.2, 0.03, 0.2],
    [-1.6, 0.68, 0.13],
    [-0.85, 0.89, 0.055],
    [0.8, 0.9, 0.025],
    [1.7, 0.66, 0.09],
    [2.03, 0.5, 0.09],
  ];
  for (let s of [-1, 1]) {
    for (let j = 1; j < pts.length; j++) {
      let [a, u, p] = pts[j - 1],
        [d, v, q] = pts[j];
      b.quad(
        [s * u, 0.71 + p, a],
        [s * v, 0.71 + q, d],
        [s * v * 0.66, -0.17, d],
        [s * u * 0.66, -0.17, a],
        color,
      );
      b.rod([s * u, 0.71 + p, a], [s * v, 0.71 + q, d], 0.075, cream);
      b.rod([s * u * 0.9, 0.43 + p, a], [s * v * 0.9, 0.43 + q, d], 0.04, "e29b54");
    }
  }
  b.box(0, 0.16, 0, 1.14, 0.17, 3.29, wood);
  b.box(0, 0.374, 2.02, 1, 0.84, 0.11, color);
  for (let i of [-1, 0, 1]) b.box(0, 0.602, i * 1.15, 1.37, 0.079, 0.34, deck);
  if (sail) {
    b.cyl(0, 2.69, 0, 0.039, 0.094, 4.77, wood);
    b.rod([0, 1, -1.9], [0, 4.61, 0], 0.021, wood);
    b.tri([0, 1.15, -1.83], [0, 4.48, 0], [0.22, 1.36, -0.1], cream);
    b.tri([0, 1.17, 0.09], [0, 4.81, 0.08], [0.52, 1.25, 2.1], "ffc482");
    b.tri([0, 5, 0], [0, 4.65, 0], [0, 4.77, 0.9], red, 0, 0.14);
  }
  b.pop();
}
function skiff(x, z, yaw, size = 1, sail = false, c) {
  let hull = make(scene, x, 0.022, z, yaw);
  paint(hull, (b) => boat(b, 0, 0, 0, 0, size, sail, c));
  motions.push((t) => {
    hull.position.y = 0.047 * Math.cos(t * 1.41 + z);
    hull.rotation.z = 0.045 * Math.sin(t * 1.21 + x);
    hull.rotation.x = 0.026 * Math.cos(t + z);
  });
}
function crate(x, z, sz = 0.83, ang = 0, mail = false) {
  b.push(x, Y, z, ang, 0, 0, sz);
  localBlock(0, 0, 0.5, 0.5, sz);
  b.box(0, 0.48, 0, 0.98, 0.96, 0.98, mail ? "dcab6d" : "8f543a");
  if (mail) {
    b.box(0, 0.48, 0, 0.066, 0.986, 1.01, cream);
    b.box(0, 0.48, 0, 1.01, 0.986, 0.066, cream);
    b.box(0.19, 0.98, 0.2, 0.23, 0.024, 0.158, "fff3da", 0, -0.1);
  } else
    for (let i of [-1, 1]) {
      b.box(0, 0.48, i * 0.507, 1.28, 0.089, 0.06, deck, 0, 0, 0.763);
      for (let j of [0.057, 0.928]) b.box(0, j, i * 0.51, 1.06, 0.105, 0.063, deck);
    }
  b.pop();
}
function barrel(x, z, y = Y, flowers = false) {
  b.push(x, y, z);
  b.lathe(
    [
      [0, 0.35],
      [0.46, 0.43],
      [0.952, 0.36],
      [0.956, 0],
    ],
    wood,
    12,
  );
  for (let h of [0.15, 0.75]) b.cyl(0, h, 0, 0.416, 0.42, 0.072, iron, 12);
  if (flowers)
    for (let i = 0; i < 26; i++) {
      let u = rnd(-0.27, 0.27),
        v = rnd(-0.26, 0.26),
        h = rnd(1.06, 1.48);
      b.rod([u, 0.94, v], [u + 0.1, h, v], 0.021, pine, 4);
      b.ball(u + 0.1, h, v, 0.19, 0.155, 0.185, pick(["ffc543", "ff6835", "fff2b3"]), 0, 0.26, 0.061);
    }
  b.pop();
  circle(x, z, 0.42, 1);
}
function bench(x, z, yaw = 0) {
  b.push(x, Y, z, yaw);
  localBlock(0, 0, 1.17, 0.41, 1);
  for (let i of [-1, 1]) {
    b.box(i * 0.94, 0.25, 0, 0.089, 0.53, 0.7, iron);
    b.box(i * 0.94, 0.68, -0.32, 0.083, 0.91, 0.073, iron);
  }
  for (let j = -1; j <= 1; j++) {
    b.box(0, 0.49, j * 0.211, 2.34, 0.087, 0.19, deck);
    b.box(0, 0.941 + j * 0.183, -0.29, 2.34, 0.156, 0.09, deck);
  }
  b.pop();
}
function postbox(x, z, yaw = 0) {
  b.push(x, Y, z, yaw);
  circle(x, z, 0.428, 1.71);
  b.cyl(0, 0.8, 0, 0.401, 0.413, 1.61, red, 16);
  b.cyl(0, 0.151, 0, 0.436, 0.475, 0.302, iron, 16);
  b.cyl(0, 1.601, 0, 0.41, 0.472, 0.1, "b72d29", 16);
  b.oval(0, 1.64, 0, 0.831, 0.28, 0.831, red);
  b.box(0, 1.26, 0.402, 0.53, 0.116, 0.07, dark);
  b.box(0, 1.35, 0.451, 0.63, 0.063, 0.173, "ab282a");
  b.box(0, 0.865, 0.414, 0.424, 0.264, 0.06, cream);
  b.line(
    [
      [-0.2, 0.98, 0.45],
      [0, 0.856, 0.45],
      [0.2, 0.98, 0.45],
    ],
    0.013,
    red,
  );
  b.pop();
}
function lighthouse() {
  let x = -3,
    z = -47;
  b.push(x, Y, z);
  circle(x, z, 2.63, 23);
  for (let j = 0; j < 5; j++)
    b.cyl(
      0,
      1.52 + 3.04 * j,
      0,
      2.48 - (j + 1) * 0.222,
      2.48 - j * 0.222,
      3.04,
      j % 2 ? "cb4833" : "ffdda2",
      28,
    );
  for (let j = 0; j < 5; j++) {
    let phi = j * 1.9;
    b.push(0, 0, 0, phi);
    let d = 2.4 - j * 0.222;
    b.box(0, 1.48 + j * 3.04, d, 0.427, 1.17, 0.205, wood);
    b.box(0, 1.48 + j * 3.04, d + 0.115, 0.34, 0.991, 0.065, glass, 0, 0, 0, 1.52);
    b.pop();
  }
  b.cyl(0, 15.29, 0, 2.07, 1.67, 0.56, iron, 26);
  for (let i = 0; i < 20; i++) {
    let a = (i * TAU) / 20;
    b.cyl(Math.cos(a) * 1.99, 15.9, Math.sin(a) * 1.99, 0.027, 0.028, 0.83, iron, 5);
  }
  b.ring(0, 16.32, 0, 1.99, 0.045, wood, PI / 2, 0, 0, 0, 20);
  b.cyl(0, 16.8, 0, 1.24, 1.24, 2.52, "ffcd73", 12, 0, 0, 0, 1.74);
  for (let i = 0; i < 12; i++)
    b.cyl(
      Math.cos((i * TAU) / 12) * 1.24,
      16.7,
      Math.sin((i * TAU) / 12) * 1.24,
      0.058,
      0.064,
      2.43,
      iron,
      6,
    );
  b.cyl(0, 18.47, 0, 0.17, 1.91, 1.44, red, 12);
  b.cyl(0, 19.7, 0, 0.042, 0.087, 1.7, iron);
  b.tri([0, 20.55, 0], [0, 19.83, 0], [1.94, 20.16, 0], red, 0, 0.28);
  localHalo(0, 16.78, 0, 17, "ff9648", 0.75);
  b.pop();
  let cone = new T.ConeGeometry(6, 61, 32, 1, true).translate(0, -30.5, 0).rotateZ(PI / 2);
  let beam = new T.Mesh(
    cone,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      uniforms: un,
      vertexShader:
        "varying float w;void main(){w=position.x/61.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying float w;uniform float night;void main(){gl_FragColor=vec4(1.,.83,.46,(.095+.16*night)*pow(1.-w,2.));}",
    }),
  );
  scene.add(beam);
  beam.position.set(x, Y + 16.77, z);
  motions.push((t) => (beam.rotation.y = t * 0.33));
}
function mill(x, z, h) {
  b.push(x, Y, z);
  circle(x, z, 1.61, h);
  b.cyl(0, h / 2, 0, 0.93, 1.64, h, "c5976a", 10);
  b.cyl(0, h + 0.4, 0, 0.12, 1.54, 1.56, red, 10);
  windowFrame(0, 2, 1.53, 0.58, 0.91);
  b.pop();
  let fan = make(scene, x, Y + h - 0.5, z + 1.55);
  paint(fan, (b) => {
    for (let i = 0; i < 4; i++) {
      b.push(0, 0, 0, 0, 0, (PI / 2) * i);
      b.box(0, 1.78, 0, 0.11, 3.76, 0.11, wood);
      b.box(0.32, 2.17, 0, 0.583, 2.88, 0.072, cream);
      for (let j = 0; j < 8; j++) b.box(0.3, 0.84 + j * 0.36, 0.052, 0.65, 0.051, 0.062, wood);
      b.pop();
    }
    b.oval(0, 0, 0.09, 0.58, 0.58, 0.54, red);
  });
  motions.push((t) => (fan.rotation.z = t * 0.33));
}
function settle() {
  // the post office & landing
  house(5.36, 41.35, -PI / 2, 7.4, 5.6, 5.34, "db7543", "593746", "NIGHT   POST");
  postbox(1.96, 46.18, -0.97);
  barrel(1.89, 38.42, Y, true);
  crate(1.31, 39.12, 0.86, 0.2, true);
  crate(1.89, 39.96, 0.63, -0.19, true);
  pole(-5.56, 44.61);
  pole(1.91, 36.93, PI);
  bench(-6.8, 42, PI / 2);
  tree(-7.46, 39.16, 7.1, 2);
  tree(-4.67, 48.66, 5);
  tree(5.85, 49.1, 6.4, 1);
  tree(-3.73, 34.12, 7.3, 1);
  tree(5.66, 34.34, 6.9, 1);
  skiff(5.7, 56, -0.312, 1.49, true);
  skiff(-4.9, 66, PI, 1.43, false, "1c6871");
  // the green
  tree(-4.32, -4.93, 8.9, 2);
  tree(5.37, 4.71, 6.25);
  tree(4.62, -6.83, 5.16, 1);
  bench(-4.65, 4.07, 2.45);
  bench(-4.54, -3.71, 0.4);
  for (let s of [-1, 1]) for (let d of [-1, 1]) pole(2.7 * s, 2.69 * d, s > 0 ? PI : 0);
  // signpost
  b.push(2.06, Y, -2.19, -0.33);
  b.cyl(0, 1.47, 0, 0.074, 0.112, 2.94, wood);
  circle(2.06, -2.19, 0.12, 3);
  ["LIGHT   ↑", "←   BAKERY", "BOATS   →", "POST   ↓"].forEach((t, i) => {
    b.box(0, 2.67 - i * 0.418, 0, 2.21, 0.38, 0.13, i % 2 ? pine : wood);
    sign(0, 2.67 - i * 0.418, 0.074, 2.15, 0.35, t, "fde5b7", null, 0, 116);
  });
  b.pop();
  // west
  house(-47.84, -3.92, 0.6, 8.71, 6.1, 5.26, "d78f51", "b33632", "BUN   &   SON", true);
  mill(-49.56, 4.97, 7.42);
  tree(-38, -7.02, 6.6, 2);
  tree(-37.41, 7.31, 5);
  b.push(-45.89, Y, 1.62, 0.42);
  localBlock(0, 0, 1.4, 0.52, 1.29);
  for (let s of [-1, 1]) b.box(s * 1.09, 0.5, 0, 0.177, 1, 0.78, wood);
  b.box(0, 0.94, 0, 2.8, 0.135, 1.03, deck);
  for (let i = -2; i <= 2; i++)
    for (let j of [-1, 1]) {
      b.oval(i * 0.527, 1.12, j * 0.226, 0.445, 0.283, 0.324, "df842b");
      for (let k of [-1, 0, 1])
        b.box(i * 0.527 + k * 0.083, 1.255, j * 0.226, 0.031, 0.023, 0.122, "ffe098", 0, 0.24);
    }
  b.pop();
  barrel(-42.39, -2.48, Y, true);
  pole(-42.64, 4.73);
  bench(-44.3, 7.64, PI);
  crate(-48.5, 1.91);
  // boat works
  house(48.93, -1.39, -1.23, 9.13, 5.71, 4.11, "467375", "963f37", "FINCH   MARINE");
  tree(37.4, -7.37, 6.24, 1);
  tree(48.68, 7.82, 6.75, 2);
  tree(38.61, 6.67, 5.3);
  pole(41.72, -3.43);
  barrel(45.14, -4.52);
  crate(44.87, -5.57);
  crate(43.86, -5.8, 0.76, -0.19);
  boat(b, 43.75, Y + 0.84, 4.37, 1.32, 1.21, false, "328588");
  block(43.75, 4.37, 1.08, 2.51, 1.9, 1.32);
  for (let s of [-1, 1]) b.box(43.75 + s * 1.28, Y + 0.4, 4.37, 0.38, 0.8, 1.34, wood);
  // three bronze bells
  b.push(40.47, Y, 2.88, 2.69);
  localBlock(0, 0, 1.82, 0.24, 2.7);
  for (let s of [-1, 1]) b.box(1.78 * s, 1.26, 0, 0.13, 2.52, 0.16, wood);
  b.box(0, 2.47, 0, 3.93, 0.183, 0.24, wood);
  for (let i = -1; i <= 1; i++) {
    let sz = 0.386 - i * 0.072;
    b.cyl(i * 1.14, 2.03, 0, 0.024, 0.024, 0.87, iron);
    b.cyl(i * 1.14, 1.79, 0, sz * 0.48, sz, 0.53, "cd843b");
    b.ring(i * 1.14, 1.52, 0, sz, 0.038, "ffd071", PI / 2);
    b.ball(i * 1.14, 1.46, 0, 0.18, 0.18, 0.18, dark, 1);
  }
  b.pop();
  // north
  lighthouse();
  house(5.51, -46.51, -0.57, 5.4, 4.9, 3.81, "fcbd79", "346165", "WEATHER");
  tree(-7.74, -39.88, 5.16, 1);
  tree(6.72, -38.23, 6.73, 1);
  tree(1.26, -51.74, 6.27);
  bench(3.89, -39.6, -2.66);
  pole(-2.98, -40.91);
  barrel(3.23, -43.42, Y, true);
  // telescope
  b.push(-5.44, Y, -43, 0.67);
  circle(-5.44, -43, 0.59, 2);
  for (let i = 0; i < 3; i++)
    b.rod([Math.sin(i * 2.094) * 0.53, 0, Math.cos(i * 2.094) * 0.53], [0, 1.37, 0], 0.047, wood);
  b.cyl(0, 1.58, 0, 0.081, 0.183, 1.62, "d59342", 14, 1.94);
  b.cyl(0, 1.84, -0.688, 0.211, 0.211, 0.186, iron, 14, 1.94);
  b.pop();
}
function hideaways() {
  // wind in the sheets
  for (let i of [-1, 1]) b.cyl(-26 + 3.48 * i, Y + 1.54, 23.84, 0.054, 0.093, 3.08, wood);
  wire([-29.48, Y + 2.94, 23.84], [-22.52, Y + 2.94, 23.84], 0.37);
  for (let j = -2; j <= 2; j++) {
    let u = -26 + j * 1.23,
      y = Y + 2.57 + 0.047 * j * j;
    b.box(u, y - 0.78, 23.85, 1.128, 1.58, 0.035, j % 2 ? "e1ba84" : "ffefc8", -0.085, 0, 0, 0, 0.11);
    for (let s of [-1, 1]) b.box(u + s * 0.39, y, 23.85, 0.063, 0.189, 0.098, wood);
  }
  block(-26, 23.85, 3.48, 0.12, 2.8);
  bench(-27.78, 28.21, 2.4);
  tree(-22, 26, 5.94, 2);
  pole(-29, 25);
  // swimming club
  tree(29.7, 27.12, 5.64, 1);
  tree(25.26, 29.93, 5);
  b.push(27.76, Y, 24.32, -0.74);
  localBlock(0, 0, 1.86, 0.53);
  for (let j = -1; j <= 1; j++) {
    b.box(j * 1.2, 1.17, 0, 1.19, 2.34, 0.93, pick([red, "238580", "d49133"]));
    b.box(j * 1.2, 1.134, 0.494, 1.05, 2.2, 0.099, cream);
    b.box(j * 1.2, 1.15, 0.556, 0.912, 2.04, 0.042, j ? "438384" : red);
    b.ball(j * 1.2 + 0.31, 1, 0.593, 0.13, 0.13, 0.116, wood);
  }
  b.ring(0, 1.54, 0.668, 0.361, 0.098, cream);
  b.pop();
  bench(24.2, 27.78, 2.49);
  pole(23.3, 23.55);
  // rookery
  tree(-28.53, -28.51, 7.5);
  tree(-29.44, -25.45, 6.84, 1);
  tree(-23.4, -29, 5.35, 1);
  for (let i = 0; i < 5; i++) {
    let x = -28 + i,
      z = -27 + Math.sin(i * 3) * 1.44,
      h = rnd(1.51, 2.87);
    b.push(x, Y, z, rnd(-0.39, 0.83));
    circle(x, z, 0.196, h);
    b.cyl(0, h / 2, 0, 0.045, 0.061, h, wood);
    b.box(0, h, 0, 0.58, 0.7, 0.53, cream);
    b.cyl(0, h + 0.532, 0, 0.024, 0.626, 0.433, red, 4, 0, 0.785);
    b.cyl(0, h, 0.267, 0.115, 0.115, 0.05, dark, 12, PI / 2);
    b.pop();
  }
  bench(-27, -23.61, 2.93);
  pole(-23.62, -26.96);
  // phone shelter
  house(28, -28.65, -0.6, 3.52, 2.32, 3.34, "418986", "62434d", "CALLS");
  bench(24.21, -24.08, 2.71);
  tree(22.5, -27.41, 5.5, 2);
  pole(29.6, -25.61);
  // end of each pier
  for (let [x, z, angle] of [
    [-61, 0, 1.57],
    [61, 0, -1.57],
    [0, -61, 0],
    [0, 73, PI],
  ]) {
    b.push(x, 0, z, angle);
    b.cyl(0, Y - 0.157, 0, 3.4, 3.32, 0.285, deck, 12);
    for (let j = -5; j <= 5; j++) {
      let l = Math.sqrt(3.25 ** 2 - (j * 0.56) ** 2);
      b.box(0, Y - 0.024, j * 0.56, 2 * l, 0.066, 0.532, tint(deck, rnd(0.76, 1.16)));
    }
    for (let i of [-1, 1])
      for (let s of [-1, 1]) b.cyl(i * 2.19, 1.16, s * 2.16, 0.165, 0.183, 2.64, wood);
    pole(-2.19, -2.1);
    b.pop();
    stepZone(x, z, 3.04);
    roads.at(-1).kind = "wood";
  }
  bench(-62.59, 0.32, 1.48);
  crate(62.1, -1.12, 0.8);
  barrel(62.25, 0.06);
  crate(1.47, 73.4, 1.18, 0.25);
  crate(0.61, 74.3, 0.733, 0.08, true);
  postbox(0, -62.72);
}
export function buildWorld() {
  mountain();
  for (let [id, [x, z]] of Object.entries(places))
    island(x, z, id === "garden" ? 10.3 : id === "post" ? 11 : Math.abs(x) === 26 ? 5.61 : 11.76);
  settle();
  hideaways();
  flush();
  function join(a, d, wide = true) {
    let [x, z] = places[a],
      [u, v] = places[d],
      l = Math.hypot(u - x, v - z),
      iv = (m) => [x + ((u - x) * m) / l, z + ((v - z) * m) / l],
      r = (name) =>
        name === "garden"
          ? 9.62
          : Math.abs(places[name][0]) === 26
            ? 4.9
            : name === "post"
              ? 10.31
              : 11.02;
    bridge(iv(r(a)), iv(l - r(d)), wide ? 3.77 : 2.78, wide);
    path([x, z], iv(r(a) + 0.278), wide ? 2.32 : 1.57);
    path([u, v], iv(l - r(d) - 0.251), wide ? 2.32 : 1.57);
  }
  for (let name of ["loaf", "yard", "post", "lens"]) join("garden", name);
  for (let [a, d] of [
    ["hill", "loaf"],
    ["hill", "post"],
    ["pool", "post"],
    ["pool", "yard"],
    ["nest", "loaf"],
    ["nest", "lens"],
    ["moon", "lens"],
    ["moon", "yard"],
  ])
    join(a, d, false);
  bridge([0, 52.26], [0, 71.21], 3.6);
  path([0, 42], [0, 52.7], 2.3);
  bridge([0, -54.08], [0, -59.45], 2.7, false);
  path([0, -43], [0, -54.5], 1.63);
  for (let s of [-1, 1]) {
    bridge([s * 54, 0], [s * 59.52, 0], 2.6, false);
    path([s * 43, 0], [s * 54.52, 0], 1.66);
  }
  flush();
  for (let [i, [x, z]] of Object.entries(places)) {
    let r = i === "garden" ? 10 : i === "post" ? 10.7 : Math.abs(x) === 26 ? 5.34 : 11.46;
    for (let j = 0; j < r * 14; j++) {
      let a = rnd(0, TAU),
        w = r * Math.sqrt(rnd(0.12, 1)),
        u = Math.cos(a) * w,
        v = Math.sin(a) * w;
      if (Math.min(Math.abs(u), Math.abs(v)) < 1.59 && r > 7) continue;
      foliage(
        x + u,
        z + v,
        rnd(0.55, 1.38),
        rnd() < 0.68,
        pick(["ffc23c", "f07130", "f8d59c", "ffbf8f"]),
      );
    }
    flush();
  }
  for (let i = 0; i < 29; i++) {
    let t = (i * TAU) / 29,
      r = rnd(15, 23),
      x = Math.cos(t) * r,
      z = Math.sin(t) * r;
    if (Math.min(Math.abs(x), Math.abs(z)) < 6) continue;
    skiff(x, z, t + 0.4, rnd(0.61, 1.12), i % 4 === 0, pick([red, "2d7672", wood]));
  }
  for (let s of [-1, 1])
    for (let d of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        let t = ((j + 1) * PI) / 14,
          x = s * (Math.cos(t) * 50 + 11),
          z = d * (Math.sin(t) * 50 + 11),
          ang = Math.atan2(-x, -z);
        b.cyl(x, 1, z, 5.76, 6.04, 1.67, "57454a", 13);
        house(
          x,
          z,
          ang,
          rnd(5.23, 8),
          5.7,
          rnd(3.7, 6.7),
          pick(["dc7655", "63877b", "ac7957", "edbb8c", "67758a"]),
          pick(["9e4841", "4b3941", "385460"]),
          "",
          false,
          true,
        );
        tree(x + 4.12, z + 0.05, rnd(4.54, 10), 1, false);
        if (j > 0) {
          let a = (j * PI) / 14;
          wire([x, 7, z], [s * (Math.cos(a) * 50 + 11), 7, d * (Math.sin(a) * 50 + 11)], 1.5, 1);
        }
      }
      flush();
    }
  skiff(65, 7.2, -0.1, 1.86, true);
  skiff(-59, 4.5, 1.7, 1.59, true);
  skiff(-7, -59, 2.1, 1.6);
}
