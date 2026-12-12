import harbour from "../assets/harbour.ogg";
import kitchen from "../assets/kitchen.ogg";
import lamplight from "../assets/lamplight.ogg";
import paper from "../assets/paper.ogg";
import letters from "../assets/letters.ogg";
import flight from "../assets/flight.ogg";
import dawn from "../assets/dawn.ogg";
const songs = { harbour, kitchen, lamplight, paper, letters, flight, dawn };
let c,
  music,
  bus,
  send,
  noise,
  active,
  song,
  current,
  channels = [],
  waves = [],
  gulls = 4,
  drip = 1.7,
  echo = 0;
const freq = (m) => 440 * 2 ** ((m - 69) / 12);
function gain(to, n = 1) {
  let a = c.createGain();
  a.gain.value = n;
  a.connect(to);
  return a;
}
export function initSound() {
  if (c) {
    if (c.state === "suspended") c.resume();
    return c;
  }
  c = new AudioContext();
  c.resume();
  music = gain(c.destination, 0.57);
  bus = gain(c.destination, 0.81);
  let reverb = c.createConvolver(),
    ir = c.createBuffer(2, c.sampleRate * 2.6, c.sampleRate);
  for (let i = 0; i < 2; i++) {
    let a = ir.getChannelData(i);
    for (let j = 0; j < a.length; j++) a[j] = (Math.random() * 2 - 1) * (1 - j / a.length) ** 4;
  }
  reverb.buffer = ir;
  send = gain(reverb, 0.244);
  reverb.connect(bus);
  noise = c.createBuffer(1, c.sampleRate * 11, c.sampleRate);
  let a = noise.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  for (let j = 0; j < 4; j++) {
    let n = c.createBufferSource();
    n.buffer = noise;
    n.loop = true;
    n.playbackRate.value = 0.67 + j * 0.17;
    let f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = [180, 730, 3900, 396][j];
    f.Q.value = [0.46, 0.64, 0.61, 6][j];
    let pan = c.createStereoPanner();
    pan.pan.value = [-0.26, 0.64, -0.52, 0][j];
    n.connect(f);
    f.connect(pan);
    waves.push(gain(bus, 0));
    pan.connect(waves[j]);
    n.start();
  }
  return c;
}
export function audioPause(p) {
  if (c) {
    if (p) c.suspend();
    else c.resume();
  }
}
export function levels(m, s, immediate = false) {
  if (!c) return;
  if (immediate) music.gain.setValueAtTime(m * 0.78, c.currentTime);
  else music.gain.setTargetAtTime(m * 0.78, c.currentTime, 0.035);
  bus.gain.setTargetAtTime(s, c.currentTime, 0.1);
}
export function score(id, fade = 2) {
  if (!c || song === id) return;
  song = id;
  const t = c.currentTime;
  if (active) {
    let old = active;
    active = null;
    old.gain.gain.cancelScheduledValues(t);
    old.gain.gain.setTargetAtTime(0.0001, t, fade * 0.268 + 0.01);
    old.src.stop(t + fade * 1.67 + 0.2);
  }
  if (!id) return;
  const start = (buffer) => {
    if (song !== id) return;
    let src = c.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    let g = gain(music, 0);
    src.connect(g);
    g.gain.setTargetAtTime(1, c.currentTime, fade * 0.37 + 0.01);
    src.start();
    active = { src, gain: g };
  };
  if (typeof songs[id] !== "string") return start(songs[id]);
  // Decode locally from the embedded Ogg stream, even with network disabled.
  let str = atob(songs[id].split(",")[1]),
    arr = new Uint8Array(str.length);
  for (let i = 0; i < arr.length; i++) arr[i] = str.charCodeAt(i);
  c.decodeAudioData(arr.buffer)
    .then((b) => {
      songs[id] = b;
      start(b);
    })
    .catch((e) => console.warn(e));
}
function tone(hz, d, v = 1, attack = 0.008, delay = 0, pan = 0, kind = "sine", to = hz, wet = true) {
  if (!c) return;
  let t = c.currentTime + delay,
    osc = c.createOscillator(),
    g = gain(bus, 0),
    p = c.createStereoPanner();
  p.pan.value = pan;
  osc.connect(p);
  p.connect(g);
  if (wet) g.connect(send);
  osc.type = kind;
  osc.frequency.value = hz;
  osc.frequency.setValueAtTime(hz, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + attack);
  g.gain.exponentialRampToValueAtTime(0.00001, t + d);
  osc.start(t);
  osc.stop(t + d + 0.03);
}
function hiss(hz, d, v, delay = 0, attack = 0.008, pan = 0, Q = 0.87) {
  if (!c) return;
  let t = c.currentTime + delay,
    n = c.createBufferSource(),
    filter = c.createBiquadFilter(),
    p = c.createStereoPanner();
  p.pan.value = pan;
  filter.type = "bandpass";
  filter.frequency.value = hz;
  filter.Q.value = Q;
  let g = gain(bus, 0);
  n.buffer = noise;
  n.connect(filter);
  filter.connect(p);
  p.connect(g);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + attack);
  g.gain.exponentialRampToValueAtTime(0.00001, t + d);
  n.start(t, Math.random() * 4);
  n.stop(t + d);
}
export function bell(m = 74, v = 0.09, delay = 0, pan = 0) {
  for (let [k, a, d] of [
    [1, 1, 3.81],
    [1.002, 0.32, 3],
    [2, 0.37, 2],
    [2.71, 0.13, 1.1],
    [4.01, 0.084, 0.73],
  ])
    tone(freq(m) * k, d, a * v, 0.011, delay, pan);
}
export function sfx(id, p = 0) {
  if (!c) return;
  switch (id) {
    case "grass":
    case "wood":
    case "stone":
      let timber = id === "wood",
        x = timber ? 102 : 75;
      tone(x + Math.random() * 23, 0.22, 0.098, 0.005, 0, p, "sine", 43, false);
      hiss(timber ? 810 : 1820, 0.139, 0.124, 0, 0.01, p);
      hiss(timber ? 431 : 3400, 0.198, timber ? 0.062 : 0.046, 0.057, 0.01, p);
      if (timber) tone(233 + Math.random() * 10, 0.17, 0.024, 0.006, 0.019, p, "sine", 134);
      break;
    case "page":
      hiss(2070, 0.29, 0.086, 0, 0.065);
      hiss(4240, 0.26, 0.064, 0.123, 0.044);
      tone(248, 0.137, 0.039, 0.01, 0.061, 0, "sine", 123);
      break;
    case "ink":
      hiss(1800, 0.27, 0.16, 0.03, 0.016);
      tone(183, 0.17, 0.18, 0.01, 0.036, 0, "sine", 46);
      hiss(1289, 0.111, 0.08, 0.19);
      break;
    case "open":
      sfx("page");
      bell(76, 0.036);
      bell(81, 0.025, 0.107);
      break;
    case "tap":
      tone(447, 0.081, 0.026, 0.005, 0, 0, "sine", 293);
      hiss(1200, 0.061, 0.037);
      break;
    case "rustle":
      hiss(1180, 1.74, 0.134, 0, 0.416, p);
      hiss(3900, 1.37, 0.057, 0.37, 0.34, p);
      break;
    case "wings":
      for (let j = 0; j < 7; j++) {
        hiss(387 + j * 72, 0.88, 0.35, 0.53 * j, 0.208, 0.7 * Math.sin(j));
        hiss(2505, 0.7, 0.123, j * 0.53 + 0.05, 0.22);
      }
      break;
    case "rise":
      for (let [j, x] of [50, 57, 62, 66, 69, 76, 78, 81, 86].entries())
        bell(x, 0.067 - j * 0.004, j * 0.179, Math.sin(j) * 0.53);
      hiss(522, 4.67, 0.192, 0, 1.32);
      tone(73.42, 6, 0.142, 1.1);
      tone(110, 5.6, 0.1, 1.3);
      break;
    case "splash":
      hiss(1300, 0.398, 0.238, 0.013, 0.022);
      hiss(4290, 0.267, 0.11, 0.042);
      tone(674, 0.179, 0.068, 0.004, 0, 0.07, "sine", 292);
      break;
    case "cat":
      tone(616, 0.38, 0.057, 0.18, 0, 0.21, "triangle", 827);
      tone(827, 0.67, 0.04, 0.01, 0.34, 0.21, "triangle", 435);
      break;
    case "phone":
      for (let j = 0; j < 2; j++) {
        tone(439, 1, 0.043, 0.08, j * 0.27);
        tone(624, 0.933, 0.028, 0.08, j * 0.27);
      }
      break;
    case "horn":
      tone(145, 4, 0.088, 0.69, 0.05, -0.32, "triangle", 141);
      tone(217, 4, 0.063, 0.71, 0, -0.32, "sine", 212);
      break;
  }
}
export function ambience(t, dt, pos, n, air = 0, room = false) {
  if (!c) return;
  let wave = 0.63 + 0.23 * Math.sin(t * 0.74) + 0.17 * Math.cos(t * 1.31 + 0.37),
    d = Math.hypot(pos.x, pos.z);
  let water = Math.min(1, 0.48 + d / 86);
  [
    0.155 * wave + 0.07 + 0.22 * air,
    0.044 * water * wave + 0.047 * air,
    0.007 + 0.015 * wave * wave,
    0.012 + 0.008 * n,
  ].forEach((v, i) => waves[i].gain.setTargetAtTime(v * (room ? 0.24 : 1), c.currentTime, 0.14));
  if (room) {
    if ((echo -= dt) < 0) {
      echo = 0.98;
      tone(867, 0.049, 0.015, 0.001, 0, -0.55);
      hiss(3720, 0.058, 0.043, 0, 0.003, -0.53);
    }
    return;
  }
  if ((gulls -= dt) < 0) {
    gulls = 8 + Math.random() * 14;
    let pan = Math.random() * 1.6 - 0.8;
    if (n < 0.68)
      for (let i = 0; i < 3; i++) {
        let f = 997 + Math.random() * 150;
        tone(f, 0.32, 0.017, 0.098, i * 0.32, pan, "sine", f * 1.27);
        tone(f * 1.27, 0.398, 0.01, 0.017, i * 0.32 + 0.191, pan, "sine", f * 0.76);
      }
    else
      for (let j = 0; j < 7; j++) {
        tone(3921, 0.22, 0.0028, 0.035, 0.171 * j, pan, "sine", 4048);
      }
  }
  if ((drip -= dt) < 0) {
    drip = 0.87 + Math.random() * 4;
    let p = Math.random() * 2 - 1;
    hiss(1081, 0.82, 0.059, 0, 0.148, p);
    tone(318 + Math.random() * 260, 0.23, 0.014, 0.028, 0.18, p, "sine", 825);
    if (Math.random() < 0.26) tone(247, 0.93, 0.009, 0.12, 0.23, p, "triangle", 187);
  }
}
