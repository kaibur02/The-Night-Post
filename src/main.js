import { pebbles, playStones, stoneAction, updateStones } from "./stones.js";
import {
  buildRoom,
  enterRoom,
  together,
  exitRoom,
  resetRoom,
  roomShot,
  remember,
  freeRoom,
  pastObjects,
  typeLine,
} from "./room.js";
import {
  scene,
  camera,
  V,
  draw,
  bake,
  renderer,
  resize,
  un,
  clamp,
  PI,
  TAU,
  lerp,
  smooth,
} from "./render.js";
import { buildWorld, land, motions, valid, surface, free, Y, labels } from "./world.js";
import { cast, actors, animateActors } from "./actors.js";
import {
  chimneys,
  featherTrails,
  initWonders,
  animateWonders,
  setMagic,
  props,
  effects,
} from "./wonders.js";
import {
  at,
  place,
  titleShot,
  stage,
  staging,
  setupCinema,
  talkShot,
  filmShot,
  clearTable,
  breakfast,
  dawnUpdate,
  beginFlight,
  pilot,
} from "./cinema.js";
import { people, story, intro, total, resolveFinal, sideKeys, trio } from "./story.js";
import { Toy, birdIcon } from "./play.js";
import {
  body,
  buttons,
  button,
  $,
  card,
  controls,
  title,
  musicButton,
  options,
  read,
  journal,
} from "./ui.js";
import { initSound, score, sfx, bell, ambience, levels, audioPause } from "./sound.js";
const CONFIG = "merrow.prefs.13",
  SAVE = "merrow.route.13";
let memorySave,
  inRoom = false,
  past = [],
  typed = 0,
  nearDad = false;
function fetchData(k) {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch {}
}
function keep(k, x) {
  try {
    localStorage.setItem(k, JSON.stringify(x));
    return true;
  } catch {
    return false;
  }
}
let cfg = {
  music: 0.74,
  menuMuted: false,
  sound: 0.79,
  quality: 1,
  look: 0.84,
  invert: 0,
  motion: 0,
  font: 0,
  ...fetchData(CONFIG),
};
let mode = "title",
  menu = "",
  time = 0,
  clock = 0,
  tick = 0,
  mask = 0,
  keys = {},
  f = {},
  kit,
  pos,
  yaw = 0,
  pitch = 0.219,
  range = 4.68,
  distance = range;
let queued = [],
  current,
  interlocutor = "",
  speaker = "",
  age = 0,
  serial = 0,
  choice = 0,
  focus = "",
  toy = null,
  buttonTime = 0,
  night = 0,
  sunrise = 0,
  offset = 0,
  fadeT = 0,
  reading = "",
  totalPlay = 0;
let dialogCamera = null,
  eye = V(),
  target = V(),
  fov = 50,
  captured = false,
  drag = false,
  moved = false,
  lastPointer,
  canSave = true;
let autoNight = () => [0, 0.35, 0.69, 1][total(f)];
const wrap = (t) => Math.atan2(Math.sin(t), Math.cos(t));
let shotTime = 0;
function restoreCfg() {
  resize(cfg.quality);
  applyLevels(mode === "title");
  document.documentElement.style.setProperty("--read", [1, 1.14, 1.27][cfg.font]);
  keep(CONFIG, cfg);
}
let audioContext;
function applyLevels(onTitle, immediate = false) {
  // Keep the title toggle independent of the in-game mix.
  levels(onTitle && cfg.menuMuted ? 0 : cfg.music, onTitle ? 0 : cfg.sound, immediate);
}
function showMusicState() {
  if (mode === "title") musicButton(cfg.menuMuted || !cfg.music, audioContext?.state === "running");
}
function setupAudio(onTitle = false) {
  const first = !audioContext;
  audioContext = initSound();
  if (first) audioContext.addEventListener("statechange", showMusicState);
  applyLevels(onTitle, first);
}
function unlockTitle(event) {
  // A portable browser may defer playback until a user gesture.
  if (mode === "title" && audioContext?.state === "suspended" && !event.target.closest?.("#menu-music"))
    audioContext.resume();
}
addEventListener("pointerdown", unlockTitle);
addEventListener("keydown", unlockTitle);
function save() {
  if (f.sent || !f.started || f.ended || mode === "title") return;
  let data = {
    flags: { ...f },
    x: pos.x,
    z: pos.z,
    yaw,
    angle: kit.angle,
    clock: Math.round(totalPlay),
  };
  memorySave = data;
  canSave = keep(SAVE, data);
}
function fetchSave() {
  let s = memorySave || fetchData(SAVE);
  return s && s.flags && s.flags.started ? s : null;
}
function lock() {
  if (document.pointerLockElement || mode !== "walk" || menu) return;
  try {
    $("world")
      .requestPointerLock?.()
      ?.catch(() => {});
  } catch {}
}
function release() {
  if (document.pointerLockElement) document.exitPointerLock();
  captured = false;
  drag = false;
  keys = {};
}
function clearLayer() {
  body("layer");
  body("film");
  body("prompts");
  $("shade").style.opacity = 0;
  focus = "";
}
function fade(a) {
  $("mask").style.opacity = String(clamp(a));
}
function openTitle() {
  mode = "title";
  menu = "";
  resetRoom();
  inRoom = false;
  kit = actors.kit;
  pos = kit.root.position;
  release();
  clearLayer();
  clearTable();
  setMagic({});
  for (let prop of Object.values(props)) prop.visible = true;
  $("letterbox").className = "";
  fade(0);
  time = 0;
  night = 0;
  sunrise = 0;
  f = {};
  kit.root.position.set(0, Y + 0.028, 71);
  kit.angle = PI;
  kit.pace = 0;
  setupAudio(true);
  score("harbour", 1.4);
  title(!!fetchSave(), command);
  showMusicState();
}
function start(data) {
  setupAudio();
  clearLayer();
  body("menu");
  menu = "";
  clearTable();
  release();
  f = data?.flags || {};
  queued = [];
  current = null;
  serial = 0;
  interlocutor = "";
  speaker = "";
  toy = null;
  time = 0;
  totalPlay = data?.clock || 0;
  clock = 0;
  night = autoNight();
  sunrise = 0;
  yaw = data?.yaw || 0;
  kit.angle = data?.angle ?? PI;
  pitch = 0.217;
  distance = range = 4.68;
  pos.set(data?.x || 0, Y + 0.029, data?.z ?? 71);
  if (!valid(pos.x, pos.z)) pos.set(0, Y + 0.029, 71);
  for (let [id, p] of Object.entries(props)) p.visible = !f[id];
  setMagic(f);
  if (data) {
    walk();
    score(total(f) > 1 ? "lamplight" : "harbour");
    mask = 0.86;
  } else run(intro);
}
function command(id) {
  switch (id) {
    case "music": {
      const playing = cfg.music > 0 && !cfg.menuMuted && audioContext.state === "running";
      cfg.menuMuted = playing;
      if (!cfg.music) cfg.music = 0.74;
      keep(CONFIG, cfg);
      setupAudio(true);
      showMusicState();
      break;
    }
    case "begin":
      if (fetchSave()) {
        menu = "check";
        card(
          "Start again?",
          '<p class="info">Your previous passage will be replaced after the opening.</p><nav>' +
            button("yes", "Start a new passage") +
            "</nav>",
          command,
        );
      } else start();
      break;
    case "yes":
      start();
      break;
    case "continue":
      start(fetchSave());
      break;
    case "pause":
      pause();
      break;
    case "resume":
      resume();
      break;
    case "screen":
      toggleScreen();
      break;
    case "help":
      menu = "help";
      card("Controls", controls, command);
      break;
    case "options": {
      menu = "options";
      let el = card("Settings", options(cfg), command);
      for (let n of el.querySelectorAll("[data-key]"))
        n.oninput = () => {
          cfg[n.dataset.key] = +n.value;
          restoreCfg();
        };
      break;
    }
    case "back":
      if (mode === "title") {
        title(!!fetchSave(), command);
        showMusicState();
        menu = "";
      } else pause();
      break;
    case "title":
      audioPause(false);
      openTitle();
      break;
    case "unstick":
      if (mode === "walk") {
        pos.set(0, Y + 0.029, 41);
        yaw = 0;
        pitch = 0.21;
        mask = 1;
        save();
        resume();
      }
      break;
  }
}
function toggleScreen() {
  try {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  } catch {}
}
function pause() {
  if (mode === "title" || mode === "credits") return;
  if (mode === "walk") save();
  menu = "pause";
  release();
  audioPause(true);
  let canMove = mode === "walk" && !inRoom;
  card(
    "Paused",
    "<nav>" +
      button("resume", "Resume") +
      button("help", "Controls") +
      button("options", "Settings") +
      button("screen", "Fullscreen") +
      (canMove ? button("unstick", "Return to the post office") : "") +
      button("title", "Title screen") +
      '</nav><p class="info">' +
      (!canSave
        ? "Storage unavailable. Progress lasts for this session."
        : !f.started
          ? "Your first save follows the opening."
          : f.sent
            ? "Resuming later returns you to the north pier."
            : canMove
              ? "Saved on this device."
              : "Saved before this encounter.") +
      "</p>",
    command,
    null,
  );
}
function resume() {
  menu = "";
  body("menu");
  audioPause(false);
  lock();
}
function book(page) {
  if (mode !== "walk" || inRoom) return;
  menu = page ? "page" : "map";
  release();
  sfx("page");
  save();
  const el = body("menu", page ? read(page, "Return") : journal(f, pos, yaw));
  buttons(el, (id) => {
    if (page) book();
    else if (id === "back") resume();
    else book(id);
  });
}
const interact = [
  ["gil", 0.73, 42.56, 2.99, "Dad"],
  ["nell", -44.47, 0.126, 2.74, "Nell"],
  ["fin", 43.75, -0.88, 2.84, "Finch"],
  ["sol", 0.93, -44.13, 2.91, "Sol"],
  ["oven", -45.79, 1.77, 2.07, "Bread stamp"],
  ["bells", 40.47, 2.88, 2.82, "Tide bells"],
  ["scope", -5.44, -43, 2.3, "Telescope"],
  ["stones", 60.02, -2.21, 1.94, "Flat stones"],
  ["north", 0, -62.72, 2.35, "Post box"],
  ["cat", -3.11, 4.64, 1.97, "Marmalade"],
];
let active = null;
function getFocus() {
  let closest = null,
    distance = Infinity;
  for (let a of inRoom ? pastObjects : interact) {
    let [id, x, z, range] = a;
    if (sideKeys.includes(id) && f[id]) continue;
    let dx = x - pos.x,
      dz = z - pos.z,
      d = Math.hypot(dx, dz);
    if (d > range) continue;
    let dot = (Math.sin(yaw) * dx - Math.cos(yaw) * dz) / (d + 0.001);
    if (d > 1.34 && dot < -0.24) continue;
    let weight = d - 0.72 * dot;
    if (weight < distance) {
      closest = a;
      distance = weight;
    }
  }
  active = closest;
  let name = active?.[4] || "";
  if (name !== focus) {
    focus = name;
    body("prompts", name ? '<div class="prompt"><span class="key">E</span>' + name + "</div>" : "");
  }
}
function move(dt) {
  let x = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0),
    z = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  let speed = inRoom ? 1.892 : keys.ShiftLeft || keys.ShiftRight ? 5.42 : 2.81;
  yaw += ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * dt * 1.72;
  pitch = clamp(pitch + ((keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0)) * dt * 1.34, -0.258, 1.08);
  let len = Math.hypot(x, z),
    dist = 0;
  if (len) {
    let dx = (Math.sin(yaw) * z + Math.cos(yaw) * x) / len,
      dz = (-Math.cos(yaw) * z + Math.sin(yaw) * x) / len;
    let d = dt * speed,
      count = Math.ceil(d / 0.059);
    for (let i = 0; i < count; i++) {
      let h = d / count,
        ok = false;
      for (let a of [0, 0.31, -0.31, 0.72, -0.72, 1.177, -1.177, 1.46, -1.46]) {
        let rx = pos.x + (dx * Math.cos(a) - dz * Math.sin(a)) * h * Math.cos(a),
          rz = pos.z + (dz * Math.cos(a) + dx * Math.sin(a)) * h * Math.cos(a);
        if (inRoom ? freeRoom(rx, rz) : valid(rx, rz)) {
          dist += Math.hypot(pos.x - rx, pos.z - rz);
          pos.x = rx;
          pos.z = rz;
          ok = true;
          break;
        }
      }
      if (!ok) break;
    }
    kit.angle += wrap(Math.atan2(dx, dz) - kit.angle) * (1 - Math.exp(-dt * 17));
  }
  let old = Math.floor((kit.step + 1.27) / PI);
  kit.step += dist * (speed > 3 ? 2.98 : 4.19);
  if (Math.floor((kit.step + 1.27) / PI) !== old)
    sfx(inRoom ? "wood" : surface(pos.x, pos.z), old % 2 ? 0.16 : -0.16);
  kit.pace = lerp(kit.pace, dist > dt * 0.25 ? speed / 5.42 : 0, 1 - Math.exp(-dt * 14));
  if (clock > 5) {
    save();
    clock = 0;
  }
  getFocus();
}
function walkCam(dt) {
  let v = V(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  let aim = pos.clone();
  aim.y += inRoom ? 0.872 : 1.29;
  let d = inRoom ? Math.min(2.66, range) : range;
  for (let k = 0.47; k <= d; k += 0.14) {
    let x = aim.clone().addScaledVector(v, k);
    if (
      x.y < Y + 0.19 ||
      (inRoom ? !freeRoom(x.x, x.z, 0.12, true) : !free(x.x, x.z, 0.083, x.y - Y) && k > 1.1)
    ) {
      d = Math.max(1.13, k - 0.19);
      break;
    }
  }
  distance = d < distance ? d : lerp(distance, d, 1 - Math.exp(-dt * 6.3));
  let eye = aim.clone().addScaledVector(v, distance);
  if (distance < 2.56 && !inRoom) {
    eye.y += 0.49;
    aim.y += 0.03;
  }
  un.torch.value.copy(aim);
  un.torch.value.y += 0.33;
  return { eye, to: aim, f: 55 + kit.pace * (cfg.motion ? 0 : 3.7) };
}
function act() {
  if (mode !== "walk") return;
  getFocus();
  if (!active) {
    lock();
    return;
  }
  let [id, x, z] = active;
  save();
  if (id === "stones") {
    release();
    clearLayer();
    mode = "stones";
    kit.pace = 0;
    playStones(f.stones, (n) => {
      f.stones = n;
      yaw = 0;
      pitch = 0.17;
      walk();
    });
    return;
  }
  kit.angle = Math.atan2(x - pos.x, z - pos.z);
  interlocutor = "";
  if (inRoom) {
    nearDad = id === "type";
    if (nearDad) {
      pos.set(-0.36, Y + 0.039, -0.26);
      kit.angle = PI;
    }
    run(remember(id));
    return;
  }
  let person = { oven: "nell", scope: "sol", bells: "fin" }[id] || id;
  if (staging[person] && (!trio.includes(id) || (!f[id] && f[person]))) {
    interlocutor = person;
    stage(person);
    yaw = Math.atan2(x - pos.x, pos.z - z);
    pitch = 0.16;
  }
  serial = 0;
  run(story(id, f));
}
function walk() {
  clearLayer();
  mode = "walk";
  speaker = "";
  interlocutor = "";
  current = null;
  toy = null;
  active = null;
  dialogCamera = null;
  $("letterbox").className = "";
  keys = {};
  kit.pace = 0;
  un.focus.value = 1;
  if (!inRoom && !valid(pos.x, pos.z)) pos.set(0, Y + 0.029, 41);
  save();
  lock();
  mask = 0.33;
}
function run(list) {
  queued = [...list];
  kit.pace = 0;
  release();
  next();
}
function next() {
  clearLayer();
  choice = 0;
  age = 0;
  speaker = "";
  toy = null;
  mask = 0;
  fade(0);
  if (!queued.length && inRoom) {
    walk();
    return;
  }
  if (!queued.length) {
    score(total(f) > 1 ? "lamplight" : "harbour");
    walk();
    return;
  }
  let a = (current = queued.shift());
  let el = $("layer");
  if (typeof a === "string" || a.ask) {
    mode = "talk";
    serial++;
    let line = a.ask || a.slice(a.indexOf(" ") + 1);
    speaker = a.ask ? "me" : a.split(" ")[0];
    let who = people[speaker] || "",
      sub =
        '<div class="sub ' +
        (!who ? "inner" : "") +
        '">' +
        (who ? '<span class="tag">' + who + "</span>" : "") +
        "<p>" +
        line +
        "</p>";
    $("shade").style.opacity = 1;
    $("letterbox").className = "";
    if (a.ask) {
      sub +=
        '<div class="answers">' +
        a.options.map(([text], i) => button(i, text, i === 0 ? "active" : "")).join("") +
        "</div>";
      body("layer", sub + "</div>");
      buttons(el, (id) => choose(+id));
    } else body("layer", sub + '</div><div class="next">▾</div>');
  } else if (a.page) {
    mode = "letter";
    sfx("open");
    body("layer", read(a.page));
    buttons(el, () => advance());
  } else if (a.play) {
    mode = "toy";
    sfx("page");
    const again = f[a.play];
    toy = new Toy(
      a.play,
      el,
      (done) => {
        if (!done || again) queued = [];
        next();
      },
      again,
    );
  } else if (a.childhood) {
    past = queued;
    queued = [];
    enterRoom();
    inRoom = true;
    nearDad = false;
    kit = actors.small;
    pos = kit.root.position;
    distance = 1.54;
    pitch = 0.17;
    yaw = 0;
    score("paper");
    walk();
    mask = 1;
  } else if (a.type) {
    mode = "typing";
    typed = 0;
    writeType();
  } else if (a.cut) {
    mode = "film";
    $("letterbox").className = "in";
    if (a.caption) body("film", "<p>" + a.caption + "</p>");
  } else if (a.fly) {
    mode = "pilot";
    $("letterbox").className = "";
    sfx("rise");
    beginFlight();
    body(
      "prompts",
      '<div class="prompt" style="padding:.45em 1.18em"><small>W A S D &nbsp; · &nbsp; Glide</small></div>',
    );
  } else if (a.credits) {
    mode = "credits";
    f.ended = true;
    body(
      "layer",
      '<div class="credits"><div class="sigil">' +
        birdIcon +
        '</div><h2>The Night Post</h2><p>For the people who stay on the line.</p><p class="info">An original game, story and score<br>Made for Dejan &nbsp; · &nbsp; Port Merrow</p>' +
        button("end", "Return to shore") +
        "</div>",
    );
    buttons(el, openTitle);
  } else {
    if (a.set) {
      f[a.set] = a.value;
      setMagic(f);
      if (props[a.set]) props[a.set].visible = false;
    }
    if ("music" in a) score(a.music);
    if (a.sfx) sfx(a.sfx);
    if (a.together) together();
    if (a.dawn) {
      queued.push(...past);
      past = [];
      exitRoom();
      inRoom = false;
      kit = actors.kit;
      pos = kit.root.position;
      breakfast();
      night = 0;
      sunrise = 1;
      shotTime = time;
      interlocutor = "gil";
      sfx("horn");
    }
    if (a.after) queued.unshift(...resolveFinal(f));
    next();
  }
}
function choose(i) {
  if (mode !== "talk" || !current.ask) return;
  queued.unshift(...current.options[i][1]);
  sfx("tap");
  next();
}
function writeType() {
  if (typed > typeLine.length) {
    next();
    return;
  }
  let text = typeLine.slice(0, typed);
  body(
    "layer",
    '<div class="type-page"><div>Dear Kit,</div><div>I have an excellent view of the stairs.</div><div>' +
      text +
      '<span class="blink">▏</span></div><small>' +
      (typed === typeLine.length ? "Enter &nbsp; ↵" : "Type &nbsp; · &nbsp; any key") +
      "</small></div>",
  );
  if (!typed) return;
  sfx("ink");
  if (typed % 3 === 1) bell([62, 66, 69, 74, 73, 69, 66, 62][Math.floor(typed / 3)], 0.039);
  if (typed === typeLine.length) bell(86, 0.06);
}
function advance() {
  if (menu || age < 0.12) return;
  if ((mode === "talk" && !current.ask) || mode === "letter") {
    if (mode === "letter") sfx("page");
    next();
  }
}
function rotate(mx, my) {
  if (menu || mode !== "walk") return;
  yaw += mx * 0.00267 * cfg.look;
  pitch = clamp(pitch + my * 0.00224 * cfg.look * (cfg.invert ? -1 : 1), -0.258, 1.08);
}
addEventListener("keydown", (e) => {
  let k = e.code;
  if ((e.altKey || e.ctrlKey || e.metaKey) && k !== "AltLeft") return;
  if (
    ["Tab", "Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(k) &&
    !menu &&
    mode !== "title"
  )
    e.preventDefault();
  if (e.repeat) return;
  if (k === "KeyF" && mode !== "typing") {
    toggleScreen();
    return;
  }
  if (menu) {
    if (menu === "map" || menu === "page") {
      if (["KeyM", "Tab", "Escape", "Backspace", "KeyP"].includes(k)) {
        if (menu === "page" && k !== "KeyM") book();
        else resume();
        e.preventDefault();
      }
    } else if (k === "Escape" || k === "KeyP") {
      if (menu === "pause") resume();
      else command("back");
    }
    return;
  }
  if (mode === "title") {
    if (k === "Enter" && !document.activeElement.matches("button"))
      command(fetchSave() ? "continue" : "begin");
    return;
  }
  if (mode === "credits") {
    if (k === "Enter") openTitle();
    return;
  }
  if ((k === "KeyP" && mode !== "typing") || (k === "Escape" && !["toy", "stones"].includes(mode))) {
    e.preventDefault();
    pause();
    return;
  }
  if (mode === "stones") {
    if (k === "Backspace" || k === "Escape") stoneAction(null);
    else if (k === "Space" || k === "KeyE") stoneAction(true);
    keys[k] = true;
    return;
  }
  if (mode === "toy") {
    toy.key(k);
    return;
  }
  if (mode === "typing") {
    if (!["ShiftLeft", "ShiftRight", "CapsLock"].includes(k)) {
      typed++;
      writeType();
    }
    return;
  }
  keys[k] = true;
  if (mode === "walk" && (k === "KeyM" || k === "Tab")) book();
  if (mode === "talk" && current.ask) {
    let a = current.options;
    if (["KeyS", "ArrowDown", "KeyW", "ArrowUp"].includes(k)) {
      choice = (choice + (["KeyW", "ArrowUp"].includes(k) ? -1 : 1) + a.length) % a.length;
      $("layer")
        .querySelectorAll("button")
        .forEach((b, i) => b.classList.toggle("active", i === choice));
      sfx("tap");
    }
    if (["Space", "KeyE", "Enter"].includes(k)) choose(choice);
    if (k.startsWith("Digit") && a[+k.at(-1) - 1]) choose(+k.at(-1) - 1);
    return;
  }
  if (["Space", "KeyE", "Enter"].includes(k)) {
    if (mode === "walk") act();
    else advance();
  }
});
addEventListener("keyup", (e) => {
  delete keys[e.code];
  if (!menu && mode === "stones" && ["Space", "KeyE"].includes(e.code)) stoneAction(false);
});
addEventListener("blur", () => {
  keys = {};
  drag = false;
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && !menu && mode !== "title" && mode !== "credits") pause();
});
document.addEventListener("pointerlockchange", () => {
  let lost = captured && !document.pointerLockElement;
  captured = !!document.pointerLockElement;
  if (lost && !menu && mode === "walk") pause();
});
addEventListener("pointerdown", (e) => {
  if (e.button || menu) return;
  if (mode === "stones") stoneAction(true);
  drag = mode === "walk";
  moved = false;
  lastPointer = [e.clientX, e.clientY];
});
addEventListener("mousemove", (e) => {
  if (!drag && !captured) return;
  if (drag && lastPointer && Math.hypot(e.clientX - lastPointer[0], e.clientY - lastPointer[1]) > 4)
    moved = true;
  rotate(e.movementX, e.movementY);
});
addEventListener("pointerup", () => {
  if (!menu && mode === "stones") stoneAction(false);
  drag = false;
});
addEventListener("click", (e) => {
  if (menu || e.target.closest("button,input,select")) return;
  if (mode === "typing") {
    typed++;
    writeType();
  } else if (mode === "talk") advance();
  else if (mode === "walk" && !moved) act();
});
addEventListener(
  "wheel",
  (e) => {
    if (mode === "walk" && !menu) range = clamp(range + Math.sign(e.deltaY) * 0.41, 2.61, 6.43);
  },
  { passive: true },
);
addEventListener("resize", () => {
  resize(cfg.quality);
  if (menu) draw(time, night, sunrise);
});
function render(dt) {
  if (menu && mode !== "title") return;
  time += dt;
  age += dt;
  clock += dt;
  if (mode !== "title") totalPlay += dt;
  if (mode !== "film") {
    mask = Math.max(0, mask - dt * 1.96);
    fade(mask);
  }
  if (!sunrise && mode !== "title") night = lerp(night, autoNight(), 1 - Math.exp(-dt * 0.66));
  if (sunrise) dawnUpdate(time - shotTime);
  un.lunar.value = effects.cloud.visible || (mode === "film" && current?.cut === "room") ? 1 : 0;
  un.focus.value = 0;
  un.torch.value.copy(pos).y += 1.52;
  let view,
    gesture = "";
  if (mode === "walk") {
    move(dt);
    view = walkCam(dt);
    un.focus.value = 1;
    let n = pos.distanceTo(actors.gil.root.position);
    if (n < 15 && !f.met && !inRoom) gesture = "wave";
    if (!inRoom)
      for (let id of Object.keys(staging)) {
        let a = actors[id],
          p = a.root.position;
        if (p.distanceTo(pos) < 5.7)
          a.angle += wrap(Math.atan2(pos.x - p.x, pos.z - p.z) - a.angle) * (1 - Math.exp(-dt * 3.8));
      }
  } else if (mode === "title") view = titleShot(time, cfg.motion);
  else if (mode === "pilot") {
    if (age > 4) body("prompts");
    if (pilot(dt, keys, cfg.motion)) next();
  } else if (mode === "film") {
    let q = current,
      u = clamp(age / q.duration);
    fade(
      q.cut === "dark"
        ? 1
        : Math.max(
            q.cut === "out" ? smooth((u - 0.66) / 0.34) : 0,
            (1 - smooth(u * 6)) * (q.cut === "intro" || q.cut === "table" ? 1 : 0.42),
            q.cut === "arrival" ? smooth((u - 0.61) / 0.39) : 0,
          ),
    );
    view = q.cut === "room" ? roomShot(Math.max(0.001, u)) : filmShot(q.cut, u, time, cfg.motion);
    if (q.cut === "room" && u > 0.79) fade(smooth((u - 0.79) / 0.21));
    if (u >= 1) next();
  } else if (mode === "typing") {
    view = roomShot();
  } else if (mode === "toy") {
    toy.tick(dt);
  } else if (mode === "talk" || mode === "letter") {
    if (inRoom && nearDad) {
      view = pos.z > -1 ? at(3.04, 3.56, -1.17, 0, 2.87, -1.42, 51) : roomShot();
    } else if (interlocutor) {
      let a = talkShot(interlocutor, time, speaker, serial, cfg.motion, sunrise);
      view = a;
      un.torch.value.copy(a.eye).lerp(a.to, 0.52);
    } else if (current === "kit Here.") view = at(-1, 3.81, 47, 0, 3, 42);
    else view = walkCam(dt);
    un.focus.value = 1;
    if (interlocutor || (inRoom && nearDad)) un.focus.value = 0;
    if (speaker === "little" && f.sent && !inRoom) fade(1);
  }
  if (view) place(view);
  let a = actors.gil;
  a.smile = f.ready && !sunrise ? 0.36 : 1;
  if (mode === "talk" && typeof current === "string") {
    if (/laugh|smiles|fountain|moustache|joking/.test(current)) gesture = "laugh";
    else if (/worr|sorry|breath|remember her|tired|wait\. |glasses off|cry|angry/.test(current))
      gesture = "worry";
    else if (/hand|reaches|finger|pencil|wrist|stomach/.test(current)) gesture = "reach";
    else if (/straighten|salute|head/.test(current)) gesture = "turn";
  }
  if (mode === "typing" || (mode === "film" && current?.cut === "room")) gesture = "write";
  animateActors(
    time,
    dt,
    inRoom ? (speaker === "little" ? "small" : speaker === "gil" ? "young" : "") : speaker,
    gesture,
  );
  animateWonders(time);
  if (mode === "stones") place(updateStones(dt, keys));
  for (let motion of motions) motion(time);
  if (mode !== "title") ambience(time, dt, pos, night, mode === "pilot" ? 1 : 0, inRoom);
  if (!DEV || !window.test?.skip) draw(time, night, sunrise);
}
let prev = 0;
function frame(now) {
  const dt = clamp((now - prev) / 1000, 0.001, 0.084);
  prev = now;
  render(dt);
  requestAnimationFrame(frame);
}
async function boot() {
  await Promise.all(
    ["700 24px dm-sans", "500 30px caveat", "400 20px lora", "italic 400 20px lora"].map((s) =>
      document.fonts.load(s),
    ),
  );
  restoreCfg();
  buildWorld();
  bake(land);
  cast();
  initWonders();
  setupCinema();
  buildRoom();
  pebbles();
  chimneys();
  featherTrails();
  kit = actors.kit;
  pos = kit.root.position;
  for (let [id, p] of Object.entries(props))
    interact.push([id, p.position.x, p.position.z, 2.14, "Folded paper"]);
  openTitle();
  if (DEV)
    window.test = {
      pause,
      walk,
      skip: false,
      beginFlight,
      pilot,
      start,
      act,
      advance,
      choose,
      move,
      render,
      run,
      book,
      resume,
      keys: () => keys,
      set: (x, z, a = 0) => {
        pos.set(x, Y + 0.029, z);
        yaw = a;
        kit.angle = PI - a;
        getFocus();
      },
      read: () => ({
        mode,
        menu,
        inRoom,
        typed,
        flags: { ...f },
        pos: pos.toArray(),
        focus,
        serial,
        who: interlocutor,
        speaker,
        age,
        night,
        current,
        choice,
        clock: totalPlay,
        valid: valid(pos.x, pos.z),
      }),
      get toy() {
        return toy;
      },
      pastObjects,
      freeRoom,
      writeType,
      interact,
      valid,
      actors,
      command,
      place,
      filmShot,
      draw,
      setMagic,
    };
  render(0.01);
  $("load").style.opacity = 0;
  $("load").style.pointerEvents = "none";
  setTimeout(() => $("load").remove(), 950);
  if (!DEV || !location.search.includes("stop")) requestAnimationFrame(frame);
}
boot().catch((e) => {
  console.error(e.stack);
  $("load")?.remove();
  $("error").textContent = "Could not load The Night Post. " + e.message;
});
