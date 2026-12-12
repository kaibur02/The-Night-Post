import { T, scene, ink, V, rnd, PI, TAU, un } from "./render.js";
const boxG = new T.BoxGeometry(1, 1, 1),
  shapes = new Map(),
  temp = V(),
  norm = V(),
  mat = new T.Matrix4(),
  rot = new T.Quaternion(),
  e = new T.Euler(),
  nmat = new T.Matrix3(),
  cache = new Map();
function shape(s, fn) {
  if (!shapes.has(s)) shapes.set(s, fn());
  return shapes.get(s);
}
export function rgb(c) {
  if (Array.isArray(c)) return c;
  if (!cache.has(c)) {
    let i = typeof c === "string" ? parseInt(c.replace("#", ""), 16) : c;
    cache.set(c, [(i >> 16) / 255, ((i >> 8) & 255) / 255, (i & 255) / 255]);
  }
  return cache.get(c);
}
export function tint(c, f) {
  return rgb(c).map((v) => v * f);
}
export function make(parent = scene, x = 0, y = 0, z = 0, yaw = 0) {
  let o = new T.Group();
  parent?.add(o);
  o.position.set(x, y, z);
  o.rotation.y = yaw;
  return o;
}
export const lights = [];
export function light(x, y, z, r = 4, i = 1) {
  lights.push({ x, y, z, r, i });
}
export class Batch {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.s = [];
    this.i = [];
    this.transform = new T.Matrix4();
    this.stack = [];
  }
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    this.stack.push(this.transform);
    this.transform = this.transform
      .clone()
      .multiply(
        mat.compose(temp.set(x, y, z), rot.setFromEuler(e.set(rx, ry, rz, "YXZ")), norm.set(sx, sy, sz)),
      );
    return this;
  }
  pop() {
    this.transform = this.stack.pop();
  }
  point(x = 0, y = 0, z = 0) {
    return V(x, y, z).applyMatrix4(this.transform);
  }
  lamp(x, y, z, r, i) {
    let a = this.point(x, y, z);
    light(a.x, a.y, a.z, r, i);
  }
  add(g, x, y, z, w, h, d, color, rx = 0, ry = 0, rz = 0, em = 0, wind = 0, type = 0, q = null) {
    mat
      .compose(temp.set(x, y, z), q || rot.setFromEuler(e.set(rx, ry, rz, "YXZ")), norm.set(w, h, d))
      .premultiply(this.transform);
    nmat.getNormalMatrix(mat);
    let off = this.p.length / 3,
      p = g.attributes.position.array,
      n = g.attributes.normal.array,
      c = rgb(color);
    for (let i = 0; i < p.length; i += 3) {
      temp.fromArray(p, i).applyMatrix4(mat);
      norm.fromArray(n, i).applyNormalMatrix(nmat);
      this.p.push(temp.x, temp.y, temp.z);
      this.n.push(norm.x, norm.y, norm.z);
      this.c.push(...c);
      this.s.push(em, wind, type);
    }
    if (g.index) {
      let ii = g.index.array;
      for (let i = 0; i < ii.length; i++) this.i.push(off + ii[i]);
    } else for (let i = 0; i < p.length / 3; i++) this.i.push(off + i);
  }
  box(x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0, em = 0, wind = 0, type = 1) {
    this.add(boxG, x, y, z, w, h, d, c, rx, ry, rz, em, wind, type);
  }
  ball(x, y, z, w, h, d, c, detail = 0, em = 0, wind = 0, rx = 0, ry = 0, rz = 0, type = 0) {
    this.add(
      shape("b" + detail, () => new T.IcosahedronGeometry(0.5, detail)),
      x,
      y,
      z,
      w,
      h,
      d,
      c,
      rx,
      ry,
      rz,
      em,
      wind,
      type,
    );
  }
  oval(x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0, em = 0, steps = 16) {
    this.add(
      shape("o" + steps, () => new T.SphereGeometry(0.5, steps, Math.ceil(steps * 0.67))),
      x,
      y,
      z,
      w,
      h,
      d,
      c,
      rx,
      ry,
      rz,
      em,
    );
  }
  cyl(x, y, z, rt, rb, h, c, k = 10, rx = 0, ry = 0, rz = 0, em = 0, type = 0) {
    let a = Math.max(rt, rb),
      t = +(rt / a).toFixed(3),
      b = +(rb / a).toFixed(3);
    this.add(
      shape([t, b, k].join(","), () => new T.CylinderGeometry(t, b, 1, k)),
      x,
      y,
      z,
      a,
      h,
      a,
      c,
      rx,
      ry,
      rz,
      em,
      0,
      type,
    );
  }
  ring(x, y, z, r, w, c, rx = 0, ry = 0, rz = 0, em = 0, k = 20) {
    let a = Math.round((100 * w) / r) / 100;
    this.add(
      shape("r" + a + "," + k, () => new T.TorusGeometry(1, a, 6, k)),
      x,
      y,
      z,
      r,
      r,
      r,
      c,
      rx,
      ry,
      rz,
      em,
    );
  }
  rod(a, b, r, c, k = 6, em = 0, rb = r) {
    let v = V(...b).sub(V(...a)),
      l = v.length();
    if (l < 0.00001) return;
    let q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), v.normalize()),
      ratio = +(rb / r).toFixed(2);
    this.add(
      shape("l" + k + "," + ratio, () => new T.CylinderGeometry(1, ratio, 1, k, 1, true)),
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      r,
      l,
      r,
      c,
      0,
      0,
      0,
      em,
      0,
      0,
      q,
    );
  }
  line(points, r, c, k = 5, em = 0) {
    for (let j = 1; j < points.length; j++) this.rod(points[j - 1], points[j], r, c, k, em);
  }
  tri(a, b, c, color, em = 0, wind = 0, type = 0) {
    let off = this.p.length / 3,
      n = V(...b)
        .sub(V(...a))
        .cross(V(...c).sub(V(...a)))
        .normalize()
        .transformDirection(this.transform);
    for (let p of [a, b, c]) {
      let w = this.point(...p);
      this.p.push(w.x, w.y, w.z);
      this.n.push(n.x, n.y, n.z);
      this.c.push(...rgb(color));
      this.s.push(em, p === c ? wind : 0, type);
    }
    this.i.push(off, off + 1, off + 2);
  }
  quad(a, b, c, d, col, em = 0) {
    this.tri(a, b, c, col, em);
    this.tri(a, c, d, col, em);
  }
  // A sequence of elliptical rings, with independently shaped profiles.
  lathe(rows, c, k = 24, em = 0) {
    let g = new T.BufferGeometry(),
      p = [],
      i = [];
    rows.forEach(([y, rx, rz = rx, x = 0, z = 0], j) => {
      for (let l = 0; l < k; l++) {
        let t = (l / k) * TAU;
        p.push(x + Math.sin(t) * rx, y, z + Math.cos(t) * rz);
        let v = j * k + l,
          u = j * k + ((l + 1) % k);
        if (j) i.push(v - k, u - k, v, v, u - k, u);
      }
    });
    g.setIndex(i);
    g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    this.add(g, 0, 0, 0, 1, 1, 1, c, 0, 0, 0, em);
  }
  flush(parent = scene, lit = false, material = ink) {
    if (!this.p.length) return;
    let g = new T.BufferGeometry(),
      gl = new Float32Array(this.p.length / 3);
    if (lit) {
      let grid = new Map();
      for (let a of lights) {
        for (let x = Math.floor((a.x - a.r) / 6); x <= Math.floor((a.x + a.r) / 6); x++)
          for (let z = Math.floor((a.z - a.r) / 6); z <= Math.floor((a.z + a.r) / 6); z++) {
            let id = x * 10000 + z;
            if (!grid.has(id)) grid.set(id, []);
            grid.get(id).push(a);
          }
      }
      for (let j = 0; j < this.p.length; j += 3) {
        let x = this.p[j],
          y = this.p[j + 1],
          z = this.p[j + 2],
          ls = grid.get(Math.floor(x / 6) * 10000 + Math.floor(z / 6));
        if (ls)
          for (let a of ls) {
            let d = ((a.x - x) ** 2 + (a.y - y) ** 2 + (a.z - z) ** 2) / (a.r * a.r);
            if (d < 1) gl[j / 3] += a.i * (1 - Math.sqrt(d)) ** 2;
          }
      }
    }
    for (let [key, data] of [
      ["position", this.p],
      ["normal", this.n],
      ["tint", this.c],
      ["spec", this.s],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(data, 3));
    g.setAttribute("glow", new T.BufferAttribute(gl, 1));
    g.setIndex(this.i);
    let obj = new T.Mesh(g, material);
    parent.add(obj);
    this.p = [];
    this.n = [];
    this.s = [];
    this.c = [];
    this.i = [];
    return obj;
  }
}
export function paint(parent, fn) {
  let b = new Batch();
  fn(b);
  return b.flush(parent);
}
let haloTex;
export function halo(parent, x, y, z, size, c = "ff943e", opacity = 0.44) {
  if (!haloTex) {
    let cn = document.createElement("canvas");
    cn.width = cn.height = 128;
    let ctx = cn.getContext("2d"),
      g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let [p, a] of [
      [0, 1],
      [0.065, 0.84],
      [0.17, 0.42],
      [0.42, 0.148],
      [0.7, 0.034],
      [1, 0],
    ])
      g.addColorStop(p, "rgba(255,255,255," + a + ")");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    haloTex = new T.CanvasTexture(cn);
  }
  let o = new T.Sprite(
    new T.SpriteMaterial({
      map: haloTex,
      color: new T.Color(...rgb(c)),
      transparent: true,
      opacity,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  o.position.set(x, y, z);
  o.scale.set(size, size, 1);
  parent.add(o);
  return o;
}
export function stamp(parent, x, y, z, w, h, txt, fg, bg, ry = 0, style = "bold 90px dm-sans") {
  let c = document.createElement("canvas");
  c.width = 1024;
  c.height = Math.round((1024 * h) / w);
  let ctx = c.getContext("2d");
  if (bg) {
    ctx.fillStyle = "#" + bg;
    ctx.fillRect(0, 0, c.width, c.height);
  }
  ctx.fillStyle = "#" + fg;
  ctx.font = style;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(txt, 512, c.height * 0.53, 925);
  let tex = new T.CanvasTexture(c);
  tex.anisotropy = 4;
  let o = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: tex, transparent: !bg, alphaTest: 0.08 }),
  );
  o.position.set(x, y, z);
  o.rotation.y = ry;
  parent.add(o);
  return o;
}
