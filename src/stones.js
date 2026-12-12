import { scene, V, rnd, PI, TAU, clamp, lerp, smooth, T } from "./render.js";
import { make, paint, halo } from "./mesh.js";
import { at } from "./cinema.js";
import { actors } from "./actors.js";
import { bell, sfx } from "./sound.js";
import { body } from "./ui.js";
import { Y } from "./world.js";
let pebble,
  rings = [],
  time,
  hold,
  air,
  touch,
  aim,
  goal,
  peak,
  velocity,
  long,
  phase,
  flight,
  px,
  start,
  previous,
  done,
  after,
  caption,
  caught = 0,
  rest = 0;
const base = V(60.47, Y + 0.031, -2.21),
  stone = "4d4951";
export function pebbles() {
  paint(scene, (b) => {
    for (let i = 0; i < 14; i++)
      b.oval(
        60.01 + rnd(-0.4, 0.29),
        Y + 0.066 + rnd(0, 0.12),
        -2.21 + rnd(-0.22, 0.29),
        rnd(0.12, 0.27),
        0.1,
        0.21,
        i % 3 ? stone : "bb9466",
      );
  });
  pebble = make();
  paint(pebble, (b) => b.oval(0, 0, 0, 0.193, 0.066, 0.164, "453348"));
  pebble.visible = false;
  for (let j = 0; j < 7; j++) {
    let o = make();
    o.visible = false;
    let ring = make(o);
    paint(ring, (b) => {
      b.ring(0, 0.015, 0, 1, 0.023, "ffdf9c", PI / 2, 0, 0, 1.42, 40);
      b.ring(0, 0.015, 0, 0.74, 0.014, "fffcde", PI / 2, 0, 0, 1.184, 36);
    });
    let drops = make(o);
    paint(drops, (b) => {
      for (let q = 0; q < 13; q++) {
        let a = q * 2.41,
          r = rnd(0.36, 1);
        b.ball(Math.sin(a) * r, rnd(0.3, 1), Math.cos(a) * r, 0.097, 0.158, 0.097, "ffd494", 0, 1.56);
      }
    });
    rings.push({ o, ring, drops, t: 0 });
  }
}
export function playStones(flag, callback) {
  time = 0;
  hold = -1;
  air = 0;
  aim = 0.981;
  phase = "idle";
  done = callback;
  previous = flag || 0;
  after = 0;
  actors.kit.root.position.copy(base);
  actors.kit.angle = PI - aim;
  pebble.visible = true;
  caption = "";
  body(
    "prompts",
    '<div class="prompt" style="padding:.43em 1.2em"><small>Hold & release &nbsp; Space &nbsp; · &nbsp; Backspace to leave</small></div>',
  );
}
export function stoneAction(down) {
  if (down === null) {
    pebble.visible = false;
    for (let a of rings) a.o.visible = false;
    done(previous);
    return;
  }
  if (phase !== "idle") return;
  if (down && hold < 0) hold = time;
  else if (!down && hold >= 0) {
    phase = "throw";
    air = time;
    let span = time - hold;
    peak = 0.5 - 0.5 * Math.cos(Math.min(3.14, span * 3.62));
    let force = clamp(1 - Math.abs(span - 0.8) * 1.42, 0.04, 1);
    goal = 1 + Math.floor(5.68 * force);
    velocity = 5.55 + force * 2.28;
    body("prompts");
    body("film");
    sfx("rustle");
    caught = 0;
  }
}
export function updateStones(dt, keys) {
  time += dt;
  let a = actors.kit,
    { arm, elbow } = a.arms[1],
    q = pebble.position;
  let power = hold < 0 ? 0 : smooth((time - hold) / 0.82);
  if (phase === "idle") {
    aim = clamp(aim + ((keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0)) * dt * 0.48, 0.67, 1.106);
    a.angle = PI - aim;
    arm.rotation.x = 0.13 + power * 1.12;
    arm.rotation.z = 0.24 + power * 0.94;
    elbow.rotation.x = -0.46 - 0.59 * power;
    a.body.rotation.y = 0.59 * power;
    elbow.getWorldPosition(q);
    q.copy(elbow.localToWorld(V(0, -0.291, 0.056)));
  }
  if (phase === "throw") {
    let u = smooth((time - air) / 0.21);
    arm.rotation.z = 0.24 + peak * (1 - u) * 0.96;
    arm.rotation.x = lerp(1.09, -1.64, u);
    elbow.rotation.x = -0.32;
    a.body.rotation.y = lerp(0.59, -0.47, u);
    q.copy(elbow.localToWorld(V(0, -0.297, 0.062)));
    if (u >= 1) {
      phase = "fly";
      start = q.clone();
      flight = 0;
      px = 0;
      touch = 0.94;
    }
  }
  if (phase === "fly") {
    flight += dt;
    px += velocity * dt;
    q.x = start.x + Math.sin(aim) * px;
    q.z = start.z - Math.cos(aim) * px;
    q.y = caught
      ? Math.max(0, 4 * (flight / touch) * (1 - flight / touch) * (0.55 - 0.065 * caught))
      : start.y * (1 - (flight / touch) ** 2) + 0.31 * Math.sin((PI * flight) / touch);
    pebble.rotation.x = flight * 17;
    if (flight >= touch) {
      let ring = rings[caught];
      ring.t = time;
      ring.o.position.set(q.x, 0.036, q.z);
      ring.o.visible = true;
      bell([62, 66, 69, 71, 74, 78][caught], 0.083);
      sfx("splash");
      flight = 0;
      touch = 0.53 - caught * 0.049;
      velocity *= 0.879;
      caught++;
      if (caught === goal) {
        phase = "rest";
        rest = time;
        pebble.visible = false;
        let say =
          previous === 0
            ? "Dad let me have a wish for every skip. I had to get it out before the next splash."
            : caught >= 5 && previous < 5
              ? "I got good enough to fit in an entire sentence."
              : caught === 1
                ? "Stay."
                : ["One more day.", "Let him be all right.", "Please, just a little longer."][
                    caught % 3
                  ];
        body("film", "<p>" + say + "</p>");
        previous = Math.max(previous, caught);
      }
    }
  }
  if (phase === "rest" && time - rest > 3.77) {
    phase = "idle";
    hold = -1;
    pebble.visible = true;
    body("film");
    body(
      "prompts",
      '<div class="prompt" style="padding:.43em 1.3em"><small>Space &nbsp; Again &nbsp; · &nbsp; Backspace &nbsp; Leave</small></div>',
    );
  }
  for (let r of rings)
    if (r.o.visible) {
      let d = time - r.t,
        v = d / 1.86;
      r.o.visible = d < 1.85;
      r.ring.scale.set(1.79 * v + 0.03, 1, 1.79 * v + 0.03);
      r.ring.position.y = -0.12 * v ** 3;
      r.drops.scale.set(1.24 * d, Math.max(0.0001, Math.sin(clamp(d / 0.57) * PI) * 0.44), 1.24 * d);
      r.drops.visible = d < 0.57;
    }
  let dir = V(Math.sin(aim), 0, -Math.cos(aim)),
    side = V(Math.cos(aim), 0, Math.sin(aim)),
    eye = base.clone().addScaledVector(dir, -3.02).addScaledVector(side, 1.31);
  eye.y += 2.42;
  let target = base.clone().addScaledVector(dir, 4.83);
  target.y = 1.23;
  if (phase === "fly" || phase === "rest") {
    let u = phase === "rest" ? 1 - smooth((time - rest - 0.9) / 2.7) : smooth(px / 9);
    eye.lerp(
      q
        .clone()
        .addScaledVector(dir, -6.34)
        .addScaledVector(side, 1.89)
        .add(V(0, 2.7, 0)),
      u,
    );
    target.lerp(q, u * 0.94);
  }
  return { eye, to: target, f: 48 };
}
