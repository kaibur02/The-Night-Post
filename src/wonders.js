import { scene, PI, TAU, V, T, un, rnd, lerp, clamp, pick, smooth, camera } from "./render.js";
import { make, paint, halo, Batch, rgb, tint } from "./mesh.js";
import { Y, boat, motions } from "./world.js";
import { actors, shade } from "./actors.js";
import { bell, sfx } from "./sound.js";
export const effects = {},
  props = {};
let cat, wing, cloud, trail, letters, burst, swarm, tree, river, stars, paperSky;
function specks(parent, count, span, height, y, kind = 0) {
  let g = new T.BufferGeometry(),
    p = [],
    c = [];
  for (let j = 0; j < count; j++) {
    p.push(rnd(-span, span), rnd(y, height + y), rnd(-span, span));
    c.push(...rgb(pick(kind === 2 ? ["ffaa54", "ffdd74", "c8efff"] : ["ffd56a", "ffe2a6", "ff9864"])));
  }
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("col", new T.Float32BufferAttribute(c, 3));
  let m = new T.ShaderMaterial({
    uniforms: { ...un, kind: { value: kind } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `uniform float tm,night,kind;uniform vec2 screen;attribute vec3 col;varying vec3 color;void main(){
 vec3 p=position;float h=position.x*41.25+position.y*3.7;
 p.x+=sin(h+tm*.57)*1.32;p.y+=sin(h-tm*.64)*.52;p.z+=sin(h-tm*.39)*.54;
 if(kind==1.){p.y=mod(p.y+tm*1.26,15.);p.x+=sin(p.y*.49)*1.62;}
 vec4 v=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*v;gl_PointSize=clamp(screen.y*(kind==2.?.47:.144)/-v.z,1.9,52.);
 color=col*(.62+.46*sin(h+tm*1.47))*(kind>.5?1.6:.59+night*.59)*smoothstep(.6,2.,-v.z);
 }`,
    fragmentShader: `varying vec3 color;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(color,1.26*exp(-d*d*21.)+.28*max(0.,1.-d));}`,
  });
  let o = new T.Points(g, m);
  parent.add(o);
  o.frustumCulled = false;
  return o;
}
function bird(parent, size = 1, fire = 0) {
  let root = make(parent),
    wings = [],
    c = fire ? "ffcb72" : "fff2c9",
    d = fire ? "fb7843" : "98a9ba",
    cream = fire ? "fff0b4" : "ead3aa";
  root.scale.setScalar(size);
  paint(root, (b) => {
    for (let s of [-1, 1]) {
      b.tri([0, 0.09, -0.77], [s * 0.17, 0.18, 0.1], [0, -0.157, 0.31], c, fire);
      b.tri([0, 0.09, -0.77], [s * 0.17, 0.18, 0.1], [0, 0.21, 0.334], cream, fire * 0.87);
      b.tri([0, -0.157, 0.12], [s * 0.21, 0.061, 1.01], [s * 0.144, 0.153, 0.082], d, fire * 0.92);
      b.tri([0, 0.12, -0.6], [s * 0.076, 0.115, -0.79], [0, 0.461, -1.09], cream, fire);
      b.tri([0, 0.429, -1.076], [s * 0.033, 0.34, -1.04], [0, 0.287, -1.36], d, fire * 0.78);
    }
  });
  for (let s of [-1, 1]) {
    let w = make(root, s * 0.113, 0.109, 0);
    paint(w, (b) => {
      const p = (x, y, z) => [s * x, y, z];
      b.tri(p(0, 0, -0.43), p(0.63, 0.123, -0.327), p(0.161, 0.032, 0.44), c, fire);
      b.tri(p(0.161, 0.032, 0.44), p(0.63, 0.123, -0.327), p(0.92, 0.082, 0.216), cream, fire * 0.79);
      b.tri(p(0.63, 0.123, -0.327), p(0.92, 0.082, 0.216), p(1.76, 0.014, 0.486), c, fire * 1.18);
      b.tri(p(0.161, 0.032, 0.44), p(0.92, 0.082, 0.216), p(1.54, 0.12, 0.71), d, fire * 0.96);
      b.tri(p(0.63, 0.123, -0.327), p(1.76, 0.014, 0.486), p(1.36, 0.041, 0.205), cream, fire * 0.86);
      if (size > 2) {
        for (let j = 0; j < 9; j++) {
          let o = 0.27 + j * 0.132;
          b.tri(
            p(o, 0.061, 0.25),
            p(o + 0.2, 0.091, 0.31),
            p(o + 0.33, 0.108, 1.05 - 0.051 * j),
            j % 2 ? d : cream,
            fire * (0.8 + j * 0.025),
          );
        }
        for (let j = 0; j < 19; j++) {
          let t = j / 19;
          b.ball(s * (0.19 + t * 1.07), 0.153, -0.335 + t * 0.38, 0.032, 0.032, 0.032, "fff0bb", 0, 2);
        }
      }
    });
    wings.push(w);
  }
  if (fire) halo(root, 0, 0.21, 0, 4.89, "ff9a3c", 0.347);
  return {
    root,
    flap(t, amp = 0.516) {
      wings.forEach((w, i) => (w.rotation.z = (i * 2 - 1) * (0.11 + Math.sin(t) * amp)));
    },
  };
}
function catModel() {
  let root = make(scene, -3.11, Y + 0.061, 4.64, -0.87),
    tail = make(root, 0, 0.183, -0.186),
    face = make(root, 0, 0.44, 0.128);
  shade(root, 0.46);
  paint(root, (b) => {
    b.oval(0, 0.24, -0.037, 0.361, 0.384, 0.496, "ce6d30");
    for (let s of [-1, 1]) b.oval(0.081 * s, 0.127, 0.156, 0.107, 0.233, 0.116, "ffe8bf");
  });
  paint(face, (b) => {
    b.oval(0, 0, 0, 0.366, 0.317, 0.327, "e0843c");
    b.oval(0, -0.057, 0.123, 0.182, 0.113, 0.126, "ffdfaa");
    for (let s of [-1, 1]) {
      b.cyl(s * 0.106, 0.133, 0, 0, 0.084, 0.182, "cf6926", 5, 0, 0, -s * 0.25);
      b.oval(0.071 * s, 0.007, 0.152, 0.033, 0.052, 0.021, "332137");
      b.line(
        [
          [s * 0.084, -0.045, 0.155],
          [s * 0.234, -0.018, 0.143],
        ],
        0.005,
        "ffe4b5",
      );
    }
    b.oval(0, -0.028, 0.184, 0.036, 0.026, 0.03, "6e3841");
  });
  paint(tail, (b) => {
    b.line(
      [
        [0, 0, 0],
        [0.21, -0.04, -0.12],
        [0.35, 0.13, -0.19],
        [0.281, 0.28, -0.21],
      ],
      0.034,
      "e28b3a",
    );
    b.rod([0.281, 0.28, -0.21], [0.213, 0.32, -0.21], 0.036, "ffe2ae");
  });
  cat = root;
  motions.push((t) => {
    tail.rotation.y = Math.sin(t * 2) * 0.45;
    face.rotation.y = Math.sin(0.71 * t) * 0.49;
    face.rotation.z = 0.113 * Math.sin(t);
  });
}
export function envelope(b, x, y, z, a = 0, s = 1, em = 0) {
  b.push(x, y, z, a, 0, 0, s);
  b.box(0, 0, 0, 0.46, 0.285, 0.029, "ffddb0", 0, 0, 0, em);
  b.line(
    [
      [-0.226, 0.135, 0.018],
      [0, -0.031, 0.018],
      [0.226, 0.135, 0.018],
    ],
    0.008,
    "a45434",
    4,
    em,
  );
  b.cyl(0, -0.02, 0.022, 0.046, 0.046, 0.018, "d83a24", 10, PI / 2, 0, 0, em);
  b.pop();
}
export function initWonders() {
  specks(scene, 2730, 59, 6.6, 1.13);
  catModel();
  let flock = make();
  for (let i = 0; i < 17; i++) {
    let gull = bird(flock, rnd(0.19, 0.372));
    let phi = rnd(-1, 1),
      h = rnd(9, 17),
      r = rnd(22, 39);
    motions.push((t) => {
      let a = t * 0.109 + phi;
      gull.root.position.set(Math.cos(a) * r, h + Math.sin(a * 3 + i) * 0.76, Math.sin(a) * r + 13);
      gull.root.rotation.y = PI - a;
      gull.flap(t * 3.6 + i, 0.264 + Math.sin(t * 0.571 + i) * 0.21);
    });
  }
  // spiral of swallows above the sails
  tree = effects.oven = make(scene, -49.56, Y + 4.6, 4.97);
  tree.visible = false;
  specks(tree, 465, 6.4, 11, 0, 1);
  for (let i = 0; i < 33; i++) {
    let g = bird(tree, rnd(0.138, 0.38), 1.32),
      phi = i * 2.399,
      r = rnd(2.8, 5.16);
    motions.push((t) => {
      if (!tree.visible) return;
      let a = t * 0.49 + phi;
      g.root.position.set(Math.cos(a) * r, 2 + 0.269 * i + Math.sin(t * 0.943 + phi), Math.sin(a) * r);
      g.root.rotation.y = PI - a;
      g.flap(t * 4 + i);
    });
  }
  river = effects.bells = make(scene, 51, 0.23, 1);
  river.visible = false;
  for (let i = 0; i < 18; i++) {
    let obj = make(river);
    let s = rnd(0.24, 0.69);
    paint(obj, (b) => {
      boat(b, 0, 0, 0, 0, s, true, "b85c37");
      let j = b.s.length;
      for (let k = 0; k < j; k += 3) b.s[k] = 1.16;
    });
    halo(obj, 0, s * 1.8, 0, s * 7, "ff7c29", 0.48);
    motions.push((t) => {
      if (!river.visible) return;
      let a = t * 0.167 + (i * TAU) / 18;
      obj.position.set(
        (15.65 + (i % 4)) * Math.sin(a) - 8,
        5.36 + 1.51 * Math.cos(a * 2 + i) + (i % 3),
        (14.67 + (i % 4)) * Math.cos(a),
      );
      obj.rotation.set(0.13 * Math.sin(t * 0.62 + i), -a - PI / 2, 0.09 * Math.cos(t + i));
    });
  }
  stars = effects.scope = make(scene, 13.7, 23, -78);
  stars.visible = false;
  const line = [
    [-27, 5, 1],
    [-19, 6, 0],
    [-11, 4, 0],
    [0, 0, 0],
    [10, 4, 0],
    [20, 7, 0],
    [28, 7, 0],
    [20, 7, 0],
    [11, 0, 0],
    [3, -3, 0],
    [5, -8, 0],
    [0, -5, 0],
    [-5, -8, 0],
    [-3, -3, 0],
    [-12, 0, 0],
    [-19, 6, 0],
  ];
  paint(stars, (b) => {
    b.line(line, 0.047, "9adfed", 6, 1.2);
    for (let [x, y, z] of line) {
      b.ball(x, y, z, 0.54, 0.54, 0.54, "fffed1", 1, 2.43);
      halo(stars, x, y, z, 3.91, "b6f0ff", 0.81);
    }
  });
  specks(stars, 501, 22, 17, -8, 2);
  // objects left on seats and piers
  let marks = {
    wash: [-27.74, 28.17],
    swim: [24.16, 27.7],
    roost: [-27.04, -23.55],
    phone: [24.23, -24.08],
    seat: [-62.56, 0.27],
    east: [62.15, -1.12],
    home: [-6.83, 42.08],
  };
  for (let [id, [x, z]] of Object.entries(marks)) {
    let p = make(scene, x, Y + (id === "east" ? 0.853 : 0.584), z, rnd(-0.88, 0.88));
    props[id] = p;
    paint(p, (b) => {
      b.push(0, 0, 0, 0, -PI / 2);
      envelope(b, 0, 0, 0, 0, 1, 0.84);
      b.pop();
    });
    halo(p, 0, 0.03, 0, 1.11, "ffce7f", 0.24);
  }
  // shared baker's stamp
  paint(scene, (b) => {
    b.cyl(-45.79, Y + 1.25, 1.77, 0.071, 0.136, 0.368, "843423", 16);
    b.ball(-45.79, Y + 1.49, 1.77, 0.256, 0.194, 0.266, "e64826", 1);
  });
  wing = bird(scene, 4.69, 1.18);
  wing.root.visible = false;
  effects.wing = wing.root;
  cloud = make();
  cloud.visible = false;
  effects.cloud = cloud;
  specks(cloud, 4419, 98, 61, 7, 2);
  paperSky = make(cloud);
  let b = new Batch();
  for (let i = 0; i < 1380; i++) {
    let a = rnd(0, TAU),
      r = rnd(32, 95),
      y = 32 + Math.cos(3 * a) * 16 + rnd(-6, 6);
    let x = Math.sin(a) * r,
      z = Math.cos(a) * r;
    b.box(
      x,
      y,
      z,
      0.634,
      0.414,
      0.032,
      pick(["ffd482", "fff9d1", "ff8444"]),
      rnd(-2, 2),
      a,
      rnd(-2, 2),
      1.413,
    );
  }
  b.flush(paperSky);
  motions.push((t) => (paperSky.rotation.y = t * 0.047));
}
export function animateWonders(t) {
  if (wing.root.visible) wing.flap(t * 2.12, 0.39);
}
export function setMagic(done) {
  for (let id of ["oven", "scope", "bells"]) effects[id].visible = !!done[id];
}
// Maritime weather. Close chimneys breathe and carry sparks away from the roofs.
export function chimneys() {
  let g = new T.BufferGeometry(),
    p = [],
    ph = [];
  for (let [x, y, z] of [
    [5.92, 10.94, 39.54],
    [-49.93, 10.81, -3.17],
    [50.19, 8.88, -3.7],
    [4.69, 8.42, -47.72],
  ]) {
    for (let j = 0; j < 29; j++) {
      p.push(x, y, z);
      ph.push(j / 29);
    }
  }
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("offset", new T.Float32BufferAttribute(ph, 1));
  let haze = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: un,
    vertexShader: `
 uniform vec2 screen;uniform float tm;attribute float offset;varying float f;
 void main(){
 vec3 p=position;float u=fract(offset+tm*.117);f=u;p.y+=u*5.8;p.x+=5.2*u*u+u*.65*sin(tm*.71+u*10.);p.z+=sin(u*6.+tm*.37)*u*.74;
 vec4 v=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*v; gl_PointSize=min(265.,screen.y*(.74+u*4.)/max(-v.z,.05));
 }`,
    fragmentShader: `
 uniform float night;varying float f;void main(){
 float s=1.-smoothstep(.05,.49,length(gl_PointCoord-.5));
 gl_FragColor=vec4(mix(vec3(.99,.77,.68),vec3(.46,.58,.71),night),s*s*.098*(1.-f)*smoothstep(0.,.06,f));
 }`,
  });
  let o = new T.Points(g, haze);
  scene.add(o);
  o.frustumCulled = false;
}
export function featherTrails() {
  let stream = make(effects.cloud);
  const sides = [];
  for (let side of [-1, 1]) {
    let g = new T.BufferGeometry(),
      buf = new Float32Array(78 * 3),
      colors = [];
    for (let j = 0; j < 78; j++)
      colors.push(1 - j / 78, 0.72 * (1 - j / 78) ** 2, 0.27 * (1 - j / 78) ** 2);
    g.setAttribute("position", new T.BufferAttribute(buf, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    let line = new T.Line(
      g,
      new T.LineBasicMaterial({
        vertexColors: true,
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    );
    line.frustumCulled = false;
    stream.add(line);
    sides.push({ side, g, buf });
  }
  let last = 0;
  motions.push((t) => {
    if (!effects.cloud.visible) return;
    for (let { side, g, buf } of sides) {
      let wing = effects.wing.children[side < 0 ? 1 : 2],
        v = wing.localToWorld(V(side * 1.741, 0.014, 0.47));
      if (Math.abs(t - last) > 0.34 || last === 0) {
        for (let j = 0; j < 78; j++) v.toArray(buf, j * 3);
      } else if (t - last > 1 / 82) {
        buf.copyWithin(3, 0, buf.length - 3);
        v.toArray(buf);
      }
      g.attributes.position.needsUpdate = true;
    }
    if (t - last > 1 / 82 || t < last) last = t;
  });
}
