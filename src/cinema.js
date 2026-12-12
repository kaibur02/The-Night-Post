import { scene, camera, T, V, PI, TAU, rnd, lerp, clamp, smooth, un } from "./render.js";
import { paint, make, halo, tint } from "./mesh.js";
import { actors } from "./actors.js";
import { effects } from "./wonders.js";
import { boat, Y, free } from "./world.js";
import { bell, sfx } from "./sound.js";
import { body, $ } from "./ui.js";
export const at = (x, y, z, a, b, c, f = 51) => ({ eye: V(x, y, z), to: V(a, b, c), f });
export function place(q) {
  camera.position.copy(q.eye);
  camera.lookAt(q.to);
  camera.fov = q.f;
  camera.updateProjectionMatrix();
}
const between = (a, b, u) => ({
  eye: a.eye.clone().lerp(b.eye, u),
  to: a.to.clone().lerp(b.to, u),
  f: lerp(a.f, b.f, u),
});
export function titleShot(t, motion) {
  let w = motion ? 0 : Math.sin(t * 0.096);
  return at(-15 + w * 1.4, 6.7 + w * 0.48, 37.4, -15.2, 6.5, 4, 52);
}
export const staging = {
  gil: [-0.94, 43.51, 0.73, 42.56],
  nell: [-42.82, 0.84, -44.47, 0.126],
  fin: [42.17, -0.41, 43.75, -0.88],
  sol: [-0.61, -42.99, 0.93, -44.13],
};
export function stage(id, table = false) {
  let [x, z, u, v] = staging[id],
    k = actors.kit,
    n = actors[id];
  k.root.position.set(x, Y + 0.028, z);
  n.root.position.set(u, Y + 0.028, v);
  k.angle = Math.atan2(u - x, v - z);
  n.angle = k.angle + PI;
}
function portrait(id, t, who, index, less) {
  let [x, z, u, v] = staging[id],
    a = V(x, 3.34, z),
    b = V(u, 3.44, v),
    delta = b.clone().sub(a).normalize(),
    out = V(-delta.z, 0, delta.x);
  if (out.z < 0) out.negate();
  let drift = less ? 0 : Math.sin(t * 0.293),
    mid = a.clone().lerp(b, 0.5),
    c = mid.clone(),
    eye = mid.clone().addScaledVector(out, 3.59 + 0.17 * drift);
  eye.y += 0.34;
  c.y -= 0.168;
  let f = 42;
  if (index >= 3) {
    let mode = who === "kit" ? 1 : who === id ? 2 : 0;
    if (mode === 0 && index % 8 > 4) mode = 2;
    if (mode) {
      let other = mode === 1 ? b : a,
        subject = mode === 1 ? a : b,
        front = other.clone().sub(subject).normalize();
      eye = subject
        .clone()
        .addScaledVector(front, 1.88)
        .addScaledVector(out, 1.38 + 0.096 * drift);
      c = subject.clone().addScaledVector(front, 0.19);
      eye.y = subject.y + 0.197;
      c.y -= 0.072;
      f = 38.1;
    }
  }
  if (!free(eye.x, eye.z, 0.066, eye.y - Y) && Math.abs(eye.x - actors[id].root.position.x) > 0.42) {
    eye = mid.clone().addScaledVector(out, 2.55);
    eye.y += 0.56;
    c = mid.clone();
    c.y -= 0.14;
    f = 50;
  }
  return { eye, to: c, f };
}
let camp, ferry, ride, waitSpot;
export function setupCinema() {
  camp = make(scene, -2.29, Y, 45.13);
  camp.visible = false;
  paint(camp, (b) => {
    b.cyl(0, 0.778, 0, 0.93, 0.91, 0.106, "99664c", 26);
    b.cyl(0, 0.411, 0, 0.096, 0.143, 0.825, "363243", 12);
    b.cyl(0, 0.068, 0, 0.407, 0.46, 0.103, "463a38", 12);
    for (let i of [-1, 1]) {
      b.push(i * 0.432, 0, 0.072);
      b.lathe(
        [
          [0.843, 0],
          [0.845, 0.096],
          [0.962, 0.178],
          [0.983, 0.181],
          [0.984, 0.16],
          [0.899, 0.07],
        ],
        i === 1 ? "ffb330" : "7aafb1",
        22,
      );
      b.cyl(0, 0.961, 0, 0.152, 0.13, 0.018, "ffdead", 20);
      b.rod([0.01, 0.964, 0], [0.165, 1.135, -0.15], 0.013, "cbc2ae");
      b.pop();
      const offset = i * 0.48;
      let start = b.p.length; // cups
      b.cyl(offset, 0.974, -0.28, 0.085, 0.072, 0.274, i === 1 ? "d44421" : "ffeed2", 14);
      b.cyl(offset, 1.112, -0.28, 0.069, 0.069, 0.007, "654233");
      b.ring(offset + 0.088, 0.991, -0.28, 0.058, 0.014, "ffc899");
    }
    b.box(0, 0.842, 0.441, 0.48, 0.014, 0.304, "ffeecc", 0, -0.16);
    b.rod([-0.092, 0.863, 0.467], [0.188, 0.863, 0.332], 0.016, "bc4324");
    b.cyl(0, 0.972, -0.522, 0.076, 0.101, 0.295, "458076");
    for (let i = 0; i < 6; i++) {
      let p = [rnd(-0.16, 0.16), rnd(1.26, 1.52), -0.5 + rnd(-0.09, 0.09)];
      b.rod([0, 1.04, -0.52], p, 0.008, "405432");
      b.ball(...p, 0.112, 0.09, 0.099, "ff9c33", 1, 0.78, 0.01);
    }
  });
  // ferry running out behind the final two-shot
  ferry = make(scene, -19, 0.004, 53);
  paint(ferry, (b) => {
    boat(b, 0, 0, 0, 0, 2.04, false, "823b32");
    b.box(0, 1.99, 0.92, 2.49, 1.66, 3.55, "eab876");
    b.box(0, 2.89, 0.92, 2.99, 0.16, 4, "462937");
    b.cyl(0, 3.29, 1.5, 0.233, 0.282, 0.93, "714332");
    for (let x of [-1, 1])
      for (let z of [-0.34, 0.49, 1.32, 2.15])
        b.box(1.26 * x, 2.22, z, 0.07, 0.65, 0.52, "ffb55a", 0, 0, 0, 1.19);
  });
  ferry.visible = false;
  ride = new T.CatmullRomCurve3([
    V(0, 10, -66),
    V(-23, 22, -70),
    V(-54, 18, -46),
    V(-66, 12, -9),
    V(-52, 16, 21),
    V(-22, 13, 14),
    V(2, 19, -10),
    V(32, 17, -28),
    V(56, 23, 1),
    V(48, 35, 40),
    V(10, 46, 58),
    V(-29, 52, 35),
    V(-28, 54, -8),
    V(0, 50, -48),
    V(44, 49, -39),
    V(57, 47, 2),
    V(29, 38, 37),
    V(-7, 27, 49),
    V(-22, 19, 26),
    V(-10, 15, 16),
    V(0, 12, 30),
  ]);
}
export function clearTable() {
  camp.visible = false;
  ferry.visible = false;
  effects.wing.visible = false;
  effects.cloud.visible = false;
  actors.kit.root.visible = actors.gil.root.visible = true;
  actors.gil.root.position.set(0.73, Y + 0.028, 42.56);
  actors.gil.angle = -0.72;
}
export function breakfast() {
  camp.visible = true;
  ferry.visible = true;
  actors.kit.root.position.set(-3.39, Y + 0.028, 45.05);
  actors.gil.root.position.set(-1.16, Y + 0.028, 45.18);
  actors.kit.angle = 1.45;
  actors.gil.angle = -1.52;
  effects.cloud.visible = false;
  effects.wing.visible = false;
  actors.kit.root.visible = true;
}
export function talkShot(id, t, who, index, less, dawn) {
  if (dawn) {
    let a = at(-2.44, 3.61, 48.46, -2.28, 3.054, 45.1, 46);
    if (who === "gil" && index % 7 !== 0) a = at(-3.37, 3.53, 46.22, -1.32, 3.27, 45.15, 35);
    if (who === "kit") a = at(-1.37, 3.54, 46.44, -3.24, 3.184, 45.08, 36);
    return a;
  }
  return portrait(id, t, who, index, less);
}
export function filmShot(id, u, t, less) {
  let a = actors.kit.root.position,
    b = effects.wing;
  let m = smooth(u),
    r = less ? 0.53 : m;
  let pan = (x, y) => between(x, y, r);
  switch (id) {
    case "intro":
      if (u < 0.45)
        return between(
          at(-47, 16, 47, 0, 6, 0, 48),
          at(-29, 10, 43, 0, 6, 0, 47),
          less ? 0.6 : smooth(u / 0.45),
        );
      return between(
        at(6.1, 4.4, 69.91, 0, 3.04, 71, 41),
        at(0.03, 4.31, 75.15, 0, 3.19, 71, 54),
        less ? 1 : smooth((u - 0.45) / 0.55),
      );
    case "quiet":
      return pan(at(-2.1, 4.61, 47.4, 0, 3.12, 42.9, 40), at(-1.79, 3.41, 46.7, 0, 3.19, 42.85, 43));
    case "oven":
      return pan(at(-41, 4.7, 3.94, -49.56, 8, 4.97, 52), at(-40.46, 10.6, 12.3, -50, 11.22, 4.3, 57));
    case "bells":
      return pan(
        at(69.11, 13.25, 14.2, 44.84, 5.51, 4.76, 51),
        at(69.81, 14.26, -14.2, 44.2, 6.52, 1.87, 51),
      );
    case "scope":
      return pan(at(2.4, 6.86, -33, 4.7, 16.99, -64, 59), at(2.31, 11.9, -34, 13, 20.8, -70, 54));
    case "silence":
      return at(2.91, 3.71, -61.88, -0.05, 2.96, -62.06, 44);
    case "rise": {
      b.visible = true;
      effects.cloud.visible = true;
      b.scale.setScalar(lerp(0.109, 4.69, smooth((u - 0.03) / 0.71)));
      b.position.set(-1.86 * m, 3.81 + 6.42 * m, -62.81 - 6 * m);
      b.rotation.set(0.17 * m, PI * 0.23 * m, Math.sin(t) * 0.113);
      return pan(at(-2.34, 3, -60.79, 0, 3.56, -63, 47), at(7.41, 4.76, -51.71, -1, 9.31, -66, 58));
    }
    case "arrival": {
      let p = ride.getPointAt(1);
      b.position.copy(p);
      b.position.y -= m * 6.2;
      b.position.z += m * 14;
      b.rotation.set(-0.27, PI, 0);
      return pan(at(8.24, 17, 23, 0, 10.55, 36, 61), at(4.21, 4.6, 48.4, 0, 6.03, 43, 58));
    }
    case "table":
      return pan(
        at(-2.14, 3.6, 46.37, -2.24, 2.66, 45.19, 30),
        at(-2.64, 3.63, 48.63, -2.29, 3.12, 45.14, 42),
      );
    case "breakfast":
      return pan(
        at(-5.32, 3.63, 47.98, -2.28, 3.3, 45.19, 43),
        at(-3.18, 3.49, 48.73, -2.28, 3.18, 45.13, 43),
      );
    case "out":
      return pan(
        at(-2.39, 3.88, 49.67, -2.26, 3.05, 45.06, 46),
        at(-12.02, 17.12, 70.58, -2, 7.2, 32, 49),
      );
    default:
      return null;
  }
}
export function dawnUpdate(time) {
  ferry.position.set(-12 - time * 0.72, 0.06 * Math.cos(time), 58 + 6 * Math.sin(time * 0.012));
  ferry.rotation.y = 1.7;
}
const memories = [
  "A Saturday in June. Mum on the roof in her socks.",
  "Dad tipping a whole drawer of buttons into the bath.",
  "The paper cut I was certain would finish me.",
  "A chair pulled up to a window. Someone picking out a tune.",
  "Red wool on the washing line. The wind working the sleeves.",
  "The light under his door. The light under mine.",
];
let lights = [],
  phrases = [],
  flightTime,
  scrollX,
  scrollY,
  offsetX,
  offsetY,
  flash = 0;
function track(k) {
  let p = ride.getPointAt(k),
    d = ride.getTangentAt(k).normalize(),
    right = V()
      .crossVectors(d, V(0, 1, 0))
      .normalize();
  return { p, d, right };
}
export function beginFlight() {
  effects.cloud.visible = effects.wing.visible = true;
  actors.kit.root.visible = false;
  flightTime = scrollX = scrollY = offsetX = offsetY = flash = 0;
  phrases = [];
  lights = [];
  for (let i = 0; i < 6; i++) {
    let k = 0.105 + i * 0.154,
      { p, d, right } = track(k);
    let pos = p.addScaledVector(right, [0, -4.2, 4.65, 2, -3.61, 0.62][i]);
    pos.y += [0, 1.72, -1.94, 2.2, -1.07, 0.65][i];
    let o = make(effects.cloud, ...pos.toArray());
    o.lookAt(pos.clone().sub(d));
    halo(o, 0, 0, 0, 9.6, "ffba66", 0.64);
    paint(o, (b) => {
      b.box(0, 0, 0, 1.61, 0.99, 0.11, "ffdf80", 0, 0, 0, 1.51);
      b.line(
        [
          [-0.8, 0.49, 0.066],
          [0, -0.081, 0.065],
          [0.8, 0.49, 0.066],
        ],
        0.047,
        "e65822",
        6,
        0.82,
      );
      for (let i = 0; i < 48; i++) {
        let a = (i * TAU) / 48;
        b.ball(Math.cos(a) * 2.41, Math.sin(a) * 2.41, 0, 0.096, 0.096, 0.096, "ffc258", 0, 1.71);
      }
    });
    lights.push({ k, o, pos });
  }
}
export function pilot(dt, keys, less) {
  flightTime += dt;
  let k = clamp(flightTime / 73.2),
    { p, d, right } = track(k);
  let x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0),
    y = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  scrollX = lerp(scrollX, x, 1 - Math.exp(-dt * 4));
  scrollY = lerp(scrollY, y, 1 - Math.exp(-dt * 4));
  offsetX = clamp(offsetX + scrollX * dt * 7, -7, 7);
  offsetY = clamp(offsetY + scrollY * dt * 5.6, -4.28, 4.28);
  let pull = smooth((1 - k) * 14);
  p.addScaledVector(right, offsetX * pull);
  p.y += offsetY * pull;
  let w = effects.wing;
  w.position.copy(p);
  w.lookAt(p.clone().sub(d));
  w.rotateZ(-scrollX * (less ? 0.11 : 0.43));
  w.rotateX(scrollY * 0.21);
  let eye = p.clone().addScaledVector(d, -(less ? 15 : 12.8));
  eye.y += 5.49;
  let to = p.clone().addScaledVector(d, 8.24);
  to.y += 2.13;
  place({ eye, to, f: 63 });
  un.torch.value.copy(p);
  lights.forEach(({ k: when, o, pos }, i) => {
    o.rotation.z += dt * 0.051;
    if (o.visible && p.distanceTo(pos) < 3.39) {
      o.visible = false;
      phrases.push(i);
      body("film", "<p>" + memories[i] + "</p>");
      flash = 5.7;
      sfx("rustle");
      bell(71, 0.089);
      bell(78, 0.049, 0.226);
    }
    if (k > when + 0.014) o.visible = false;
  });
  if ((flash -= dt) < 0) body("film");
  return k >= 1;
}
