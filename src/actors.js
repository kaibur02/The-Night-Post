import { T, scene, V, PI, TAU, un, rnd, clamp, lerp } from "./render.js";
import { Batch, paint, make, halo, tint } from "./mesh.js";
import { circle, Y } from "./world.js";
export const actors = {};
export function shade(parent, r = 0.58) {
  let mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {},
    vertexShader:
      "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:
      "varying vec2 v;void main(){gl_FragColor=vec4(.03,.023,.06,.59*pow(max(0.,1.-2.*length(v-.5)),1.65));}",
  });
  let o = new T.Mesh(new T.PlaneGeometry(2 * r, 1.7 * r).rotateX(-PI / 2), mat);
  parent.add(o);
  o.position.y = 0.062;
  return o;
}
const navy = "203349",
  cream = "ffdfa4",
  dark = "271a26",
  boot = "563032",
  gold = "ffb437",
  brass = "e78d33",
  scarf = "dd2825",
  white = "ffedcb";
const clothes = {
  kit: ["e8851d", "3f2227", "ffb786", 1],
  gil: ["32516b", "b4a698", "de9060", 1.088],
  nell: ["5c8990", "422835", "9b5038", 1.024],
  fin: ["346065", "af4b24", "f7ac78", 1.065],
  sol: ["752e43", "cac0aa", "b97146", 0.952],
  young: ["315664", "593532", "e6a172", 1.089],
  small: ["eebb42", "47232b", "ffb786", 0.68],
};
function person(id, x, z, yaw) {
  const [coat, hair, skin, h] = clothes[id],
    kit = id === "kit" || id === "small",
    dad = id === "gil" || id === "young",
    cook = id === "nell",
    boy = id === "fin",
    old = id === "sol",
    wide = dad || cook;
  let root = make(scene, x, Y + 0.028, z, yaw);
  root.scale.setScalar(h);
  shade(root);
  let hip = make(root, 0, 0.766, 0),
    body = make(hip),
    head = make(body, 0, 0.649, 0),
    eyes = make(head, 0, 0.139, 0.003),
    mouth = make(head, 0, 0.049, 0.218),
    legs = [],
    arms = [],
    tail = [],
    brows = [],
    lock;
  if (!kit && id !== "young") circle(x, z, 0.336, 1.87);
  let rad = wide ? 0.271 : 0.221;
  for (let s of [-1, 1]) {
    let thigh = make(hip, s * 0.113, 0, 0),
      shin = make(thigh, 0, -0.338, 0),
      shoe = make(shin, 0, -0.328, 0.045);
    paint(thigh, (b) => {
      b.cyl(0, -0.158, 0, 0.109, 0.089, 0.365, navy, 12);
      b.oval(0, -0.338, 0, 0.18, 0.154, 0.185, navy);
    });
    paint(shin, (b) => {
      b.cyl(0, -0.135, 0, 0.089, 0.063, 0.292, navy, 12);
      b.cyl(0, -0.244, 0, 0.092, 0.083, 0.215, boot);
      b.cyl(0, -0.156, 0, 0.094, 0.094, 0.042, "975239");
    });
    paint(shoe, (b) => {
      b.oval(0, 0.009, 0, 0.186, 0.156, 0.313, boot);
      b.oval(0, -0.043, 0, 0.193, 0.081, 0.315, dark);
      b.box(0, 0.057, 0.049, 0.174, 0.038, 0.044, "9a4f30");
    });
    legs.push({ thigh, shin, shoe, s });
    let arm = make(body, s * rad, 0.496, 0),
      elbow = make(arm, 0, -0.273, 0);
    let sleeve = dad || cook ? white : coat;
    paint(arm, (b) => {
      b.oval(0, -0.096, 0, 0.188, 0.36, 0.201, sleeve);
      b.cyl(0, -0.205, 0, 0.094, 0.089, 0.144, sleeve, 14);
      b.oval(0, -0.264, 0, 0.179, 0.152, 0.184, sleeve);
    });
    paint(elbow, (b) => {
      b.cyl(0, -0.111, 0, 0.089, 0.072, 0.223, sleeve, 14);
      b.cyl(0, -0.215, 0, 0.079, 0.083, 0.064, kit ? brass : navy, 14);
      b.oval(0, -0.294, 0.012, 0.128, 0.164, 0.145, skin);
      b.oval(-s * 0.033, -0.285, 0.076, 0.064, 0.101, 0.066, skin);
    });
    arms.push({ arm, elbow, s });
  }
  paint(body, (b) => {
    b.lathe(
      [
        [-0.156, 0],
        [-0.154, rad + 0.063, 0.221],
        [0.023, rad + 0.026, 0.165],
        [0.238, rad, 0.161],
        [0.457, rad + 0.009, 0.171],
        [0.522, rad, 0.146],
        [0.58, 0.12, 0.106],
        [0.59, 0],
      ],
      coat,
    );
    b.cyl(0, 0.619, 0, 0.096, 0.104, 0.168, skin, 14);
    if (kit || old) {
      b.lathe(
        [
          [-0.177, 0],
          [-0.177, 0.3, 0.236],
          [-0.121, 0.288, 0.219],
        ],
        kit ? "b74321" : navy,
      );
      b.oval(0, 0.448, -0.123, 0.538, 0.37, 0.22, kit ? "bd481d" : navy);
    }
    if (cook) {
      b.oval(0, 0.15, 0.1, 0.534, 0.639, 0.232, white);
      for (let s of [-1, 1]) b.rod([s * 0.127, 0.32, 0.194], [s * 0.177, 0.544, 0.087], 0.028, white);
      b.box(0, 0.115, 0.209, 0.271, 0.154, 0.036, "e2a063");
    } else {
      for (let i = 0; i < 4; i++) b.oval(0.032, 0.049 + i * 0.11, 0.172, 0.045, 0.045, 0.025, cream);
      if (dad || boy) {
        for (let s of [-1, 1])
          b.tri([0, 0.381, 0.19], [s * 0.132, 0.563, 0.102], [0, 0.584, 0.114], white);
      }
    }
    if (id === "kit") {
      // traveller's bag with brass letter clasp
      b.line(
        [
          [-0.202, 0.536, 0.085],
          [-0.133, 0.456, 0.15],
          [0.042, 0.271, 0.179],
          [0.18, 0.138, 0.134],
          [0.25, 0.046, 0.014],
        ],
        0.029,
        boot,
      );
      b.line(
        [
          [-0.218, 0.55, -0.086],
          [-0.119, 0.39, -0.243],
          [0.02, 0.19, -0.211],
          [0.213, 0.022, -0.206],
        ],
        0.033,
        boot,
      );
      b.push(0.094, 0.006, -0.193, 0.01, 0.06, 0.1);
      b.box(0, 0, 0, 0.446, 0.322, 0.145, "58302b");
      b.box(0, 0.044, -0.078, 0.453, 0.185, 0.043, "a14624");
      b.box(0, 0.137, -0.001, 0.45, 0.025, 0.17, "ca6732");
      for (let s of [-1, 1]) {
        b.box(s * 0.153, 0.005, -0.11, 0.04, 0.27, 0.023, boot);
        b.box(s * 0.153, -0.034, -0.126, 0.055, 0.055, 0.021, brass);
      }
      b.box(0, 0.044, -0.114, 0.135, 0.083, 0.02, cream);
      b.line(
        [
          [-0.066, 0.081, -0.129],
          [0, 0.031, -0.129],
          [0.066, 0.081, -0.129],
        ],
        0.009,
        boot,
      );
      b.pop();
    }
    b.oval(0, 0.588, 0, 0.493, 0.156, 0.431, kit ? scarf : boy ? "e99832" : old ? "38756d" : white);
    if (kit || boy) b.oval(-0.127, 0.581, -0.16, 0.193, 0.134, 0.174, kit ? scarf : gold);
  });
  if (id === "kit") {
    let last = body;
    for (let i = 0; i < 9; i++) {
      let o = make(last, i ? 0 : -0.133, i ? 0 : 0.579, i ? -0.12 : -0.188);
      paint(o, (b) => {
        b.box(0, 0, -0.058, 0.168, 0.033, 0.14, i === 7 ? cream : scarf);
        if (i === 8)
          for (let k = -2; k <= 2; k++) b.box(0.031 * k, 0, -0.16, 0.014, 0.013, 0.094, scarf);
      });
      tail.push(o);
      last = o;
    }
  }
  paint(head, (b) => {
    // head, hair and ears
    b.lathe(
      [
        [-0.006, 0.048, 0.06, 0, 0.059],
        [0.022, 0.125, 0.146, 0, 0.048],
        [0.095, 0.204, 0.197, 0, 0.027],
        [0.195, 0.231, 0.219, 0, 0.006],
        [0.296, 0.23, 0.211],
        [0.39, 0.192, 0.174],
        [0.452, 0.104, 0.135],
        [0.48, 0],
      ],
      skin,
      32,
    );
    b.oval(0, 0.236, -0.063, 0.511, 0.512, 0.463, hair);
    if (kit) b.oval(0, 0.355, 0.016, 0.506, 0.252, 0.454, hair);
    if (kit || old || cook) b.oval(0, 0.111, -0.105, 0.522, 0.404, 0.372, hair);
    for (let s of [-1, 1]) {
      b.oval(s * 0.222, 0.122, 0, 0.091, 0.132, 0.073, skin);
      if (!boy) b.oval(s * 0.23, 0.069, 0.028, 0.033, 0.047, 0.031, gold);
      b.oval(s * 0.199, 0.278, 0.086, 0.106, 0.239, 0.164, hair, 0, 0, -s * 0.086);
      b.oval(s * 0.143, 0.106, 0.181, 0.077, 0.028, 0.019, tint(skin, 0.88), 0, s * 0.663, 0.06);
      if (kit || old) {
        b.oval(s * 0.222, 0.152, 0.085, 0.072, 0.293, 0.135, hair, 0.085, -s * 0.21, s * 0.129);
        b.oval(s * 0.247, 0.048, -0.04, 0.072, 0.221, 0.117, hair, 0.129, 0.412, s * 0.28);
      }
      if (dad || old) {
        b.ring(s * 0.096, 0.152, 0.223, 0.071, 0.008, "3e2726", 0, s * 0.28, 0, 0, 24);
        b.rod([s * 0.166, 0.153, 0.204], [s * 0.235, 0.161, 0.042], 0.007, "352430");
      }
    }
    if (dad || old) b.rod([-0.026, 0.154, 0.244], [0.026, 0.154, 0.244], 0.007, "352430");
    b.oval(0, 0.113, 0.222, 0.048, 0.039, 0.048, tint(skin, 0.96));
    if (dad) {
      for (let s of [-1, 1])
        b.oval(s * 0.047, 0.083, 0.226, 0.125, 0.047, 0.041, hair, 0, 0.135 * s, -s * 0.19);
    }
    if (kit || boy || cook) {
      for (let j = 0; j < 6; j++)
        b.oval(
          -0.174 + j * 0.065,
          0.31 + 0.025 * Math.cos(j * 1.56),
          0.169 - Math.abs(j - 2) * 0.018,
          0.121,
          0.193,
          0.142,
          hair,
          0.04,
          0,
          -0.46,
        );
    }
    if (id === "kit" || id === "gil") {
      // post cap
      b.push(0, 0.388, -0.015, 0, -0.1, kit ? -0.108 : 0.03);
      b.oval(0, 0.013, 0.148, 0.53, 0.067, 0.357, navy, 0.146);
      b.cyl(0, 0.038, 0, 0.257, 0.255, 0.101, navy, 28);
      b.cyl(0, 0.022, 0, 0.259, 0.26, 0.015, brass, 28);
      b.oval(0, 0.106, -0.022, 0.585, 0.196, 0.569, dad ? "324861" : "29455b");
      b.oval(0, 0.069, 0.258, 0.073, 0.074, 0.022, gold);
      b.oval(0, 0.209, -0.025, 0.064, 0.039, 0.063, brass);
      b.pop();
    } else if (id === "small" || id === "young") {
      b.oval(0.007, 0.345, 0.107, 0.48, 0.207, 0.241, hair, 0.069, 0.307, -0.18);
    } else if (boy) {
      b.oval(0, 0.395, -0.018, 0.541, 0.384, 0.53, "c94427");
      b.cyl(0, 0.348, 0, 0.281, 0.281, 0.116, "df4b29", 24);
      b.oval(0, 0.615, -0.034, 0.116, 0.114, 0.12, "ffac45");
    } else {
      b.oval(0, 0.431, -0.191, 0.296, 0.29, 0.294, hair);
      if (cook) {
        b.oval(0, 0.396, -0.023, 0.531, 0.266, 0.508, "da5439");
        for (let s of [-1, 1])
          b.oval(s * 0.069, 0.54, 0.087, 0.231, 0.116, 0.139, redColor(), 0, 0, s * 0.504);
      } else b.oval(0, 0.289, 0.122, 0.475, 0.227, 0.212, hair, 0.083, 0.176, 0.26);
    }
  });
  for (let s of [-1, 1]) {
    let brow = make(head, s * 0.096, 0.218, 0.209);
    paint(brow, (b) => b.oval(0, 0, 0, 0.081, 0.017, 0.018, dad ? hair : dark, 0, s * 0.35, s * 0.063));
    brows.push(brow);
    paint(eyes, (b) => {
      b.oval(s * 0.096, 0.014, 0.208, 0.04, 0.067, 0.024, dark, 0, 0.42 * s);
      b.oval(s * 0.096 - 0.003, 0.026, 0.221, 0.012, 0.014, 0.007, white, 0, 0, 0, 1);
    });
  }
  paint(mouth, (b) => {
    b.line(
      [
        [-0.034, 0.007, -0.009],
        [-0.014, 0, -0.006],
        [0.014, 0, -0.006],
        [0.034, 0.007, -0.009],
      ],
      0.005,
      "7e382a",
    );
  });
  root.traverse((o) => {
    let s = o.geometry?.attributes.spec;
    if (s) for (let i = 0; i < s.count; i++) s.setZ(i, -1);
  });
  const a = {
    root,
    legs,
    arms,
    hip,
    body,
    head,
    tail,
    eyes,
    mouth,
    brows,
    phase: rnd(0, TAU),
    angle: yaw,
    pace: 0,
    step: 0,
    talk: 0,
    gesture: 0,
    smile: 1,
    look: 0,
    bow: 0,
  };
  actors[id] = a;
  return a;
}
function redColor() {
  return "b73730";
}
export function cast() {
  person("small", 0, 7, PI).root.visible = false;
  person("young", 0, -2, 0).root.visible = false;
  person("kit", 0, 71, PI);
  person("gil", 0.73, 42.56, -0.72);
  person("nell", -44.47, 0.126, 1.13);
  person("fin", 43.75, -0.88, -1.26);
  person("sol", 0.93, -44.13, -0.461);
}
export function animateActors(t, dt, speaker = "", gesture = "") {
  for (let [id, a] of Object.entries(actors)) {
    if (!a.root.visible) continue;
    let p = t + a.phase,
      s = Math.sin(p * 1.92),
      k = a.step,
      f = a.pace,
      w = clamp(f * 1.66),
      isKit = id === "kit",
      speaking = speaker === id;
    a.talk = lerp(a.talk, +speaking, 1 - Math.exp(-dt * 9));
    let nod = a.talk,
      beat = Math.sin(p * 12.61) * Math.sin(p * 3.49),
      breathe = 0.009 * s;
    let wave = id === "gil" && gesture === "wave",
      reach = gesture === "reach" && (isKit || id === "gil"),
      hug = gesture === "hug" && (isKit || id === "gil");
    let gest = wave ? 1 : reach ? 0.72 : hug ? 0.8 : speaking ? 0.245 + 0.17 * Math.sin(p * 1.76) : 0;
    if (gesture === "write" && (id === "young" || id === "small"))
      gest = 0.61 + 0.134 * Math.sin(p * 14);
    if (gesture === "worry" && id === "gil") gest = 0.33;
    if (gesture === "turn" && id === "kit") gest = 0.45;
    a.gesture = lerp(a.gesture, gest, 1 - Math.exp(-dt * 5));
    a.root.rotation.y = a.angle;
    a.hip.position.y = 0.762 + breathe + (0.031 + 0.022 * f) * Math.sin(k * 2 - 0.27) * w + 0.024 * w;
    a.hip.rotation.y = Math.sin(k) * 0.091 * w;
    a.body.rotation.set(
      0.159 * f + 0.016 * s + a.bow,
      -Math.sin(k) * 0.237 * w,
      0.023 * Math.sin(p) + Math.cos(k) * 0.045 * w,
    );
    a.head.rotation.set(
      -0.019 + 0.043 * Math.sin(p * 1.63) - 0.1 * f + 0.028 * nod * Math.sin(p * 6) + a.bow * 0.4,
      0.085 * Math.sin(p * 0.81) + a.look,
      0.043 * Math.sin(p * 0.83) + 0.054 * nod,
    );
    a.eyes.scale.y = Math.max(0.07, clamp(Math.abs(((p + 0.21) % 3.83) - 0.116) * 14));
    if (gesture === "laugh") {
      a.eyes.scale.y = 0.17;
      a.head.rotation.x -= 0.083 + 0.045 * Math.sin(p * 17);
      a.hip.position.y += Math.abs(Math.sin(p * 17)) * 0.012;
    }
    if (gesture === "worry") {
      a.head.rotation.x += 0.096;
      a.head.rotation.z -= 0.11;
    }
    if (gesture === "write" && id === "small") a.head.rotation.x -= 0.22;
    if (gesture === "turn" && id === "kit") a.head.rotation.z += 0.14;
    a.mouth.scale.y = a.smile + nod * (beat * 2.28 + 0.52);
    for (let [i, b] of a.brows.entries()) {
      b.position.y = 0.218 + nod * 0.009 * s;
      b.rotation.z = (i ? 1 : -1) * (0.056 - (1 - a.smile) * 0.23);
    }
    for (let { thigh, shin, shoe, s } of a.legs) {
      let u = s * Math.sin(k),
        v = s * Math.cos(k);
      thigh.rotation.x = w * (-u * (0.376 + f * 0.391) - 0.18 * f);
      shin.rotation.x = w * (0.066 + Math.max(0, v) * (0.63 + 0.39 * f));
      shoe.rotation.x = -thigh.rotation.x * 0.636 - shin.rotation.x * 0.47;
    }
    for (let { arm, elbow, s } of a.arms) {
      let g = s === -1 || hug || gesture === "write" || gesture === "laugh" ? a.gesture : 0;
      arm.rotation.x = Math.sin(k) * w * s * (0.36 + 0.245 * f) - 0.037 - g * (wave ? 2.15 : 1.52);
      arm.rotation.z =
        s *
        (0.128 + 0.081 * f + 0.041 * Math.cos(p) + g * (wave ? 0.69 + 0.24 * Math.sin(p * 7) : 0.18));
      elbow.rotation.x =
        -0.23 - 0.041 * Math.sin(p * 2) - f * 0.71 - g * (wave ? 0.677 : 0.672 + 0.41 * Math.sin(p * 4));
      elbow.rotation.z = -s * (0.14 + g * 0.43);
    }
    a.tail.forEach((o, i) => {
      o.rotation.x = i ? Math.sin(p * 4 - i * 0.69) * 0.129 + 0.069 : -1.026 + 0.74 * f;
      o.rotation.y = i ? 0.083 * Math.sin(p * 3.4 - i * 0.61) : 0.58 - 0.36 * f;
      o.rotation.z = i ? 0.031 * Math.sin(p + i * 0.6) : 0.26;
    });
  }
}
