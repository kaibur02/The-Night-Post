import { letters, names, sideKeys, trio } from "./story.js";
import { birdIcon, mark } from "./play.js";
export const $ = (id) => document.getElementById(id);
$("app").innerHTML = `
<div id="letterbox"></div><div id="shade"></div><div id="prompts"></div>
<div id="film"></div><div id="mask"></div>
<div id="layer"></div><div id="menu"></div>
<div id="load"><div>${birdIcon}<em>The Night Post</em></div></div>
`;
export function body(id, s = "") {
  let el = $(id);
  el.innerHTML = s;
  return el;
}
export function buttons(el, handler) {
  el.querySelectorAll("button").forEach(
    (b) =>
      (b.onclick = (e) => {
        e.stopPropagation();
        handler(b.dataset.id, b);
      }),
  );
}
export const button = (id, txt, cls = "") =>
  '<button class="' + cls + '" data-id="' + id + '">' + txt + "</button>";
export function musicButton(muted, running) {
  const control = $("menu-music");
  if (!control) return;
  const action = muted ? "Unmute" : running ? "Mute" : "Play";
  const waves =
    action === "Mute"
      ? '<path d="M15.5 8a5.7 5.7 0 0 1 0 8M18.5 5a10 10 0 0 1 0 14"/>'
      : action === "Unmute"
        ? '<path d="m16 9 6 6m0-6-6 6"/>'
        : '<path d="M16 8v8l6-4Z"/>';
  control.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9Z"/>${waves}</svg>${action} music`;
  control.title = action + " main menu music";
}
export function title(can, reset) {
  const el = body(
    "menu",
    `<div class="titles"><div class="brand">
 <div class="sigil">${birdIcon}<small>PORT &nbsp; MERROW</small></div>
 <h1>The Night<br><i>Post</i></h1>
 <nav>${can ? button("continue", "Continue", "prime") : ""}${button("begin", can ? "New passage" : "Begin", can ? "" : "prime")}${button("options", "Settings")}${button("help", "Controls")}</nav>
 </div><button id="menu-music" data-id="music"></button><div class="advice"><span>Headphones recommended</span>${button("screen", "⛶ &nbsp; Fullscreen")}</div></div>`,
  );
  buttons(el, reset);
}
export function card(head, content, handler, back = "Back", cls = "") {
  let el = body(
    "menu",
    `<div class="backdrop"><article class="card ${cls}"><div class="sigil">${birdIcon}</div><h2>${head}</h2>${content}${back ? button("back", back, "return") : ""}</article></div>`,
  );
  buttons(el, handler);
  return el;
}
export const controls = `
 <dl>${[
   ["W A S D", "Move"],
   ["Mouse  /  Arrows", "Look around"],
   ["Shift", "Run"],
   ["E  /  Space  /  Click", "Interact or continue"],
   ["M  /  Tab", "Satchel & map"],
   ["Esc  /  P", "Pause"],
   ["F", "Fullscreen"],
 ]
   .map(([a, b]) => "<dt>" + a + "</dt><dd>" + b + "</dd>")
   .join("")}</dl>
 <p class="info">If the pointer is free, hold the left mouse button and drag to look. Use the scroll wheel to change your view.</p>`;
export function options(cfg) {
  return `<section class="prefs">${[
    ["music", "Music"],
    ["sound", "Environment & effects"],
    ["look", "Mouse speed"],
  ]
    .map(
      ([k, label]) =>
        "<label>" +
        label +
        '<input aria-label="' +
        label +
        '" data-key="' +
        k +
        '" type="range" min="' +
        (k === "look" ? 0.12 : 0) +
        '" max="' +
        (k === "look" ? 2 : 1) +
        '" step=".01" value="' +
        cfg[k] +
        '"></label>',
    )
    .join("")}
 ${[
   ["quality", "Resolution limit", ["720p", "1080p", "1440p", "2160p"]],
   ["font", "Reading size", ["Standard", "Large", "Extra large"]],
   ["motion", "Camera movement", ["Full", "Reduced"]],
   ["invert", "Vertical look", ["Normal", "Inverted"]],
 ]
   .map(
     ([k, label, opts]) =>
       "<label>" +
       label +
       '<select data-key="' +
       k +
       '">' +
       opts
         .map(
           (v, j) =>
             '<option value="' + j + '" ' + (j === cfg[k] ? "selected" : "") + ">" + v + "</option>",
         )
         .join("") +
       "</select></label>",
   )
   .join("")}</section>`;
}
export function read(id, back = "Continue") {
  let [tag, head, ...paragraphs] = letters[id],
    sign = paragraphs.pop();
  return `<div class="pagearea"><article class="letter ${id === "last" ? "blue" : ""}"><small>${tag}</small><div class="seal">${mark(trio.includes(id) ? id : "mail")}</div>
 <div class="cursive"><p>${head}</p>${paragraphs.map((s) => "<p>" + s + "</p>").join("")}<p class="signed">${sign}</p></div>
 ${button("back", back + " &nbsp; →", "paperbutton")}</article></div>`;
}
function mapSketch(x, z, angle) {
  let locs = [
    [0, 42, "Post"],
    [-43, 0, "Bakery"],
    [0, -43, "Light"],
    [43, 0, "Boat yard"],
    [0, 0, "Green"],
    [-26, 26, ""],
    [-26, -26, ""],
    [26, -26, ""],
    [26, 26, ""],
  ];
  return `<svg id="chart" viewBox="-83 -75 166 164">
 <defs><pattern id="water" width="16" height="11" patternUnits="userSpaceOnUse"><path d="M1 2 Q3 4 5 2 Q7 4 9 2" stroke="#34515a" stroke-width=".28" fill="none" opacity=".34"/></pattern></defs>
 <rect x="-83" y="-75" width="166" height="164" fill="url(#water)"/>
 <g stroke="#685749" fill="none" stroke-width="1.18"><path d="M0 73V-61 M-61 0H61 M0 42L-26 26L-43 0L-26 -26L0 -43L26 -26L43 0L26 26Z" stroke-dasharray=".8 .56"/></g>
 ${locs.map(([u, v, s], i) => `<g transform="translate(${u} ${v})"><circle r="${s ? 11 : 5}" fill="#bbc3a0" stroke="#53635a" stroke-width=".5"/><circle r="${s ? 9.7 : 4}" stroke-dasharray=".6 1" fill="none" stroke="#657363" stroke-width=".32"/>${s ? `<text x="0" y="${i === 2 ? -13 : 17}" font-family="caveat" font-size="7" text-anchor="middle" fill="#293947" style="paint-order:stroke;stroke:#f4dfb8;stroke-width:1">${s}</text>` : ""}</g>`).join("")}
 <g fill="none" stroke="#433d3c" stroke-width=".81"><path d="M-6 39H6V46H-6ZM-6 39L0 43L6 39 M-47 5V-1L-43 -4L-39 -1V5Z M-50 -1L-43 -6L-36 -1M-43 -12V-5 M-46 -11L-40 -7 M-40 -11L-46 -7M-4 -38L-2 -48H2L4 -38ZM-3 -46H3M-4 -48L0 -51L4 -48 M36 2L39 5H47L50 2ZM43 1V-7L48 0H43 M0 6V-3 M-5 1Q-8 -4 -3 -5Q0 -10 3 -5Q8 -4 5 1Z"/>
 <path d="M-69 -50V-65L-72 -60M-69 -65L-66 -60"/><text x="-69" y="-67" fill="#303c40" font-size="5" stroke="none" text-anchor="middle">N</text></g>
 <g fill="#64443b">${[
   [0, -61],
   [0, 73],
   [61, 0],
   [-61, 0],
 ]
   .map(([u, v]) => '<circle cx="' + u + '" cy="' + v + '" r="1.8"/>')
   .join("")}</g>
 <g transform="translate(${x} ${z}) rotate(${(angle * 180) / Math.PI})"><circle r="4.2" fill="#ffecd4"/><path d="M0 -6L3.4 3.6L0 2L-3.4 3.6Z" fill="#b33e29"/></g></svg>`;
}
export function journal(f, pos, yaw) {
  let notes = [...trio, ...sideKeys, "last"].filter((k) => (k === "last" ? f.ready : f[k]));
  return `<div class="bookarea"><div class="book">
 <section><small>Port Merrow &nbsp; • &nbsp; Postal district 8</small>${mapSketch(pos.x, pos.z, yaw)}</section>
 <section><h2>Satchel</h2>
 ${f.met ? `<div class="slips">${["Nell", "Finch", "Sol"].map((s, i) => '<div class="slip"><i>' + s + '</i><div class="postmark ' + (f[trio[i]] ? "red" : "") + '">' + mark(trio[i]) + "</div></div>").join("")}</div>` : ""}
 <div class="letters">${notes.map((k) => button(k, names[k])).join("")}</div>
 ${!notes.length ? '<p class="ticket">Ferry ticket &nbsp; • &nbsp; Return<br>Port Merrow &nbsp; / &nbsp; 06:10</p>' : ""}
 ${button("back", "Close &nbsp; ×", "paperbutton")}</section>
 </div></div>`;
}
