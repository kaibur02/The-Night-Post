import { sfx, bell } from "./sound.js";
import { TAU, PI, clamp } from "./render.js";
export const birdIcon =
  '<svg viewBox="0 0 100 60" fill="currentColor"><path d="M2 8L40 16L50 26L61 13L98 4L68 25L56 36L62 53L49 44L34 56L42 34Z"/><path fill="none" stroke="#bf5a34" stroke-width="1.2" d="M2 8L48 34L98 4M48 34L40 16M48 34L61 13M48 34L34 56"/></svg>';
export function mark(id) {
  return (
    '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="40" stroke-dasharray="1 5"/>' +
    ({
      oven: '<path d="M50 81V27 M50 38Q32 30 50 16 Q65 31 50 38 M50 52Q30 50 29 34 Q51 38 50 52 M50 52Q70 50 71 34 Q49 38 50 52 M50 70Q29 66 29 51 Q48 54 50 70 M50 70Q71 66 71 51 Q52 54 50 70"/>',
      bells:
        '<path d="M25 60Q34 52 34 41 C34 18 66 18 66 41 Q66 52 75 60Z M44 61Q50 76 56 61 M44 27Q50 16 56 27 M26 72Q33 67 42 72 T58 72T74 72"/>',
      scope:
        '<path d="M58 22A29 29 0 1 0 76 67 A29 29 0 0 1 58 22M67 31L70 40L79 43L70 46L67 54L64 46L55 43L64 40Z"/>',
      mail: '<path d="M23 32H77V68H23ZM23 32L50 54L77 32M23 68L43 49M77 68L57 49"/>',
    }[id] || "") +
    "</svg>"
  );
}
export class Toy {
  constructor(id, el, finish, again = false) {
    this.id = id;
    this.el = el;
    this.finish = finish;
    this.again = again;
    this.t = 0;
    this.close = 0;
    this.hover = -1;
    this.sel = 0;
    this.off = false;
    this.opening();
    this.render();
  }
  opening() {
    let title = {
      oven: "The brass seal",
      bells: "The call for tea",
      scope: "The summer swallow",
      join: "Air mail",
    }[this.id];
    if (this.id === "bells" && this.again) title = "The tide bells";
    this.el.innerHTML =
      '<div class="toy ' +
      this.id +
      '"><h2>' +
      title +
      '</h2><canvas width="1100" height="690"></canvas><small id="mechanic"></small><button id="leaveToy">Back</button></div>';
    this.cn = this.el.querySelector("canvas");
    this.ctx = this.cn.getContext("2d");
    this.status = this.el.querySelector("small");
    this.el.querySelector("button").onclick = (e) => {
      e.stopPropagation();
      this.finish(false);
    };
    this.cn.onpointermove = (e) => {
      this.hover = this.hit(e);
      this.cn.style.cursor = this.hover >= 0 ? "pointer" : "default";
    };
    this.cn.onpointerleave = () => (this.hover = -1);
    this.cn.onclick = (e) => {
      e.stopPropagation();
      let j = this.hit(e);
      if (j >= 0) this.input(j);
    };
    this.rings = [6, 3, 5];
    this.roll = [...this.rings];
    this.played = [];
    this.stage = 0;
    this.seq = [
      [0, 1, 2],
      [2, 0, 1, 0, 2],
    ];
    this.demo = this.again ? -1 : 0.61;
    this.next = 0;
    this.last = [-5, -5, -5];
    this.seen = [];
    this.traced = 0;
    this.star = [
      [121, 261],
      [334, 202],
      [532, 338],
      [726, 182],
      [971, 242],
    ];
    this.press = [];
    this.stamps = [
      [287, 371],
      [550, 452],
      [795, 324],
    ];
    this.status.textContent = {
      oven: "Click a ring to turn it    ·    1   2   3",
      scope: "Trace the bright stars    ·    Click or use ←  → and Enter",
      bells: "1     2     3       ·       R   to listen again",
      join: "Press each seal into the paper    ·    1   2   3",
    }[this.id];
    if (this.id === "bells" && this.again) this.status.textContent = "1     2     3";
  }
  hit(e) {
    let r = this.cn.getBoundingClientRect(),
      x = ((e.clientX - r.left) / r.width) * 1100,
      y = ((e.clientY - r.top) / r.height) * 690;
    if (this.id === "oven") {
      let d = Math.hypot(x - 550, y - 345);
      return d < 288 ? Math.floor(d / 96) : -1;
    }
    if (this.id === "bells")
      return Math.abs(x - 550) < 495 && y > 85 && y < 547
        ? Math.floor((x - 55) / 330)
        : y > 557 && Math.abs(x - 550) < 100
          ? 3
          : -1;
    return (this.id === "scope" ? this.star : this.stamps).findIndex(
      ([a, b]) => Math.hypot(x - a, y - b) < (this.id === "scope" ? 51 : 112),
    );
  }
  key(code) {
    if (code === "Escape" || code === "Backspace") {
      this.finish(false);
      return;
    }
    if (code === "KeyR" && this.id === "bells") this.input(3);
    if (this.id === "scope") {
      if (code === "ArrowLeft" || code === "KeyA") this.sel = (this.sel + 4) % 5;
      if (code === "ArrowRight" || code === "KeyD") this.sel = (this.sel + 1) % 5;
      if (["Enter", "Space", "KeyE"].includes(code)) this.input(this.sel);
    } else if (/^Digit[123]$/.test(code)) this.input(+code.at(-1) - 1);
  }
  ring(j) {
    this.last[j] = this.t;
    bell([57, 62, 69][j], 0.173, 0, 0.5 * (j - 1));
    sfx("tap");
  }
  input(j) {
    if (this.close || this.off) return;
    if (this.id === "oven") {
      this.rings[j]++;
      sfx("tap");
      bell(44 + j * 7, 0.03);
      if (this.rings.every((n) => !(n % 8))) this.win();
    } else if (this.id === "bells") {
      if (this.again) {
        if (j < 3) this.ring(j);
        return;
      }
      if (j === 3) {
        this.next = 0;
        this.demo = this.t + 0.31;
        this.played = [];
        return;
      }
      if (this.demo >= 0) return;
      this.ring(j);
      let seq = this.seq[this.stage];
      this.played.push(j);
      if (seq[this.played.length - 1] !== j) {
        this.next = 0;
        this.demo = this.t + 0.91;
        this.played = [];
      } else if (this.played.length === seq.length) {
        if (++this.stage === 2) {
          this.win();
        } else {
          this.demo = this.t + 1.44;
          this.next = 0;
          this.played = [];
          bell(81, 0.057, 0.4);
        }
      }
    } else if (this.id === "scope") {
      if (j === this.traced) {
        this.traced++;
        this.sel = Math.min(4, j + 1);
        bell([66, 69, 71, 76, 78][j], 0.121);
        if (j === 4) this.win();
      } else {
        this.sel = j;
        this.traced = 0;
        sfx("tap");
      }
    } else if (this.id === "join") {
      if (this.press[j]) return;
      sfx("ink");
      bell([62, 66, 69][j], 0.076, 0.11);
      this.press[j] = this.t + 0.001;
      if (this.press.filter(Boolean).length === 3) this.win();
    }
  }
  win() {
    this.close = this.t + 1.36;
    bell(74, 0.052, 0.28);
    bell(81, 0.038, 0.41);
  }
  tick(dt) {
    this.t += dt;
    if (this.close && this.t > this.close) {
      this.off = true;
      this.finish(true);
      return;
    }
    if (this.id === "bells" && this.demo >= 0 && this.t >= this.demo) {
      let a = this.seq[this.stage];
      if (this.next < a.length) {
        this.ring(a[this.next++]);
        this.demo = this.t + 0.73;
      } else this.demo = -1;
    }
    this.render();
  }
  render() {
    let c = this.ctx,
      gold = "#ffda89",
      ivory = "#ffeed1",
      red = "#c04b34",
      t = this.t,
      ink = "#163143";
    function circle(x, y, r, color, line = 0) {
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      if (line) {
        c.lineWidth = line;
        c.strokeStyle = color;
        c.stroke();
      } else {
        c.fillStyle = color;
        c.fill();
      }
    }
    function line(points, col, w = 3) {
      c.beginPath();
      for (let [a, b] of points) c.lineTo(a, b);
      c.strokeStyle = col;
      c.lineWidth = w;
      c.stroke();
    }
    function label(s, x, y, size = 28, c0 = ivory) {
      c.font = "500 " + size + "px dm-sans";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = c0;
      c.fillText(s, x, y);
    }
    function fill(path, color, stroke, width = 3) {
      let p = new Path2D(path);
      if (color) {
        c.fillStyle = color;
        c.fill(p);
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke(p);
      }
    }
    c.clearRect(0, 0, 1100, 690);
    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";
    if (this.id === "oven") {
      c.translate(550, 345);
      circle(0, 0, 319, "#42292a");
      circle(0, 0, 311, gold, 4);
      circle(0, 0, 295, "#b16836", 3);
      for (let i = 0; i < 72; i++) {
        c.rotate(TAU / 72);
        line(
          [
            [0, 298],
            [0, i % 6 ? 302 : 308],
          ],
          gold,
          2,
        );
      }
      for (let i = 2; i >= 0; i--) {
        c.save();
        let r = 96 * (i + 1);
        this.roll[i] += (this.rings[i] - this.roll[i]) * 0.21;
        c.rotate((this.roll[i] * PI) / 4);
        let g = c.createLinearGradient(-r, -r, r, r);
        g.addColorStop(0, "#ffdb82");
        g.addColorStop(0.55, "#ba7037");
        g.addColorStop(1, "#edab4f");
        circle(0, 0, r - 2, g);
        circle(0, 0, r - 5, this.hover === i ? "#fffecc" : "#724022", this.hover === i ? 6 : 2);
        c.clip(
          new Path2D(
            "M" +
              (r - 6) +
              " 0A" +
              (r - 6) +
              " " +
              (r - 6) +
              " 0 1 0 " +
              (-r + 6) +
              " 0A" +
              (r - 6) +
              " " +
              (r - 6) +
              " 0 1 0 " +
              (r - 6) +
              " 0",
          ),
        );
        line(
          [
            [0, -209],
            [0, 251],
          ],
          "#582e21",
          11,
        );
        fill("M0 -158 Q-67 -206 0 -263 Q65 -211 0 -158", "#64301e");
        for (let y of [-95, -19, 57, 133, 207])
          for (let s of [-1, 1]) {
            c.save();
            c.scale(s, 1);
            c.translate(0, y);
            fill("M0 0 Q101 -7 126 -114 Q16 -95 0 0", "#5b3324");
            line(
              [
                [20, -23],
                [84, -77],
              ],
              "#e4a855",
              4,
            );
            c.restore();
          }
        for (let k = 0; k < 17; k++) {
          let x = Math.sin(k * 20.72) * 230,
            y = Math.cos(k * 3.86) * 240;
          circle(x, y, 1.84, "#fff5c271");
        }
        c.restore();
      }
      fill("M-15 -334 L0 -300 L15 -334Z", ivory);
    } else if (this.id === "bells") {
      line(
        [
          [58, 73],
          [1042, 73],
        ],
        "#cca071",
        18,
      );
      line(
        [
          [58, 65],
          [1042, 65],
        ],
        "#ffdb8a",
        3,
      );
      for (let i = 0; i < 3; i++) {
        let x = 220 + i * 330,
          u = t - this.last[i],
          a = Math.exp(-3.94 * u);
        c.save();
        c.translate(x, 73);
        c.rotate(Math.sin(u * 16) * a * 0.339);
        let scale = 1.06 - i * 0.124;
        line(
          [
            [0, 0],
            [0, 210],
          ],
          gold,
          4,
        );
        c.translate(0, 258);
        c.scale(scale, scale);
        c.shadowColor = gold;
        c.shadowBlur = 59 * a;
        circle(0, 104, 23, gold);
        let g = c.createLinearGradient(-120, 0, 120, 0);
        g.addColorStop(0, "#623823");
        g.addColorStop(0.27, "#e9a04a");
        g.addColorStop(0.5, "#ffdc89");
        g.addColorStop(0.89, "#a2562f");
        g.addColorStop(1, "#df8d50");
        fill(
          "M-125 90 Q-83 43 -82 -31 C-82 -163 82 -163 82 -31 Q83 43 125 90Z",
          a > 0.11 ? "#fff7c4" : g,
          this.hover === i ? "#fffde8" : gold,
          5,
        );
        line(
          [
            [-116, 81],
            [116, 81],
          ],
          ink,
          6,
        );
        line(
          [
            [-125, 92],
            [125, 92],
          ],
          gold,
          10,
        );
        label(i + 1, 0, 12, 49, ink);
        c.restore();
        if (a > 0.02) circle(x, 330, 133 + (1 - a) * 49, "rgba(255,240,172," + a + ")", 6);
      }
      if (!this.again) {
        let seq = this.seq[Math.min(1, this.stage)];
        seq.forEach((j, i) => {
          circle(550 + (i - (seq.length - 1) / 2) * 42, 508, 8, gold, i < this.played.length ? 0 : 2);
        });
        label(this.close ? "♪" : this.demo >= 0 ? "Finch" : "Kit", 550, 574, 33, gold);
        if (this.demo < 0 && !this.close) label("↻", 550, 632, 38);
      }
    } else if (this.id === "scope") {
      let g = c.createRadialGradient(550, 320, 28, 550, 320, 566);
      g.addColorStop(0, "#244967");
      g.addColorStop(1, "#081426");
      c.beginPath();
      c.ellipse(550, 344, 544, 299, 0, 0, TAU);
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = "#dab673";
      c.lineWidth = 6;
      c.stroke();
      c.clip();
      for (let i = 0; i < 440; i++) {
        let x = (i * 373.1415) % 1100,
          y = (222 + Math.sin(i * 39) * 1913) % 683;
        circle(x, y, 1.1 + Math.cos(i * 31 + t * 0.71) * 0.81, "#b9d3e5");
      }
      let a = this.star;
      if (this.traced > 1) line(a.slice(0, this.traced), gold, 4);
      if (this.close)
        line(
          [
            a[0],
            [347, 318],
            [496, 401],
            [467, 495],
            [532, 444],
            [612, 493],
            [586, 401],
            [744, 333],
            a[4],
          ],
          gold,
          3,
        );
      a.forEach(([x, y], i) => {
        let s = 13 + 3 * Math.sin(t * 3 + i);
        c.save();
        c.translate(x, y);
        c.shadowColor = gold;
        c.shadowBlur = 26;
        if (i === this.hover || this.sel === i) circle(0, 0, 35, ivory, 2);
        c.scale(s / 13, s / 13);
        fill("M0 -23 L5 -5 L21 0 L5 5 L0 23 L-5 5 L-21 0 L-5 -5Z", i < this.traced ? gold : ivory);
        c.restore();
      });
    } else {
      c.save();
      c.translate(550, 345);
      c.rotate(-0.036);
      c.fillStyle = "#ebd7b0";
      c.fillRect(-469, -253, 938, 506);
      line(
        [
          [-469, -253],
          [0, 38],
          [469, -253],
        ],
        "#71513b",
        3,
      );
      line(
        [
          [-469, 253],
          [-119, -36],
        ],
        "#ae8762",
        2,
      );
      line(
        [
          [469, 253],
          [119, -36],
        ],
        "#ae8762",
        2,
      );
      c.restore();
      this.stamps.forEach(([x, y], i) => {
        c.save();
        c.translate(x, y);
        c.rotate([-0.36, 0.09, 0.27][i]);
        let p = this.press[i];
        if (p) {
          let k = 1 + 0.28 * Math.exp(-12 * (t - p));
          c.scale(k, k);
        }
        let col = p ? red : "#9f835f";
        circle(0, 0, 108, col, 5);
        circle(0, 0, 94, col, 1);
        label(["NELL", "FINCH", "SOL"][i], 0, -54, 21, col);
        if (p) {
          c.scale(i === 2 ? -1 : 1, 1);
          fill(
            i === 1
              ? "M-12 -30 L0 -42 L13 -30 L5 25 L29 63 L1 46 L-32 66 L-4 22Z"
              : "M-76 -25 L-12 -16 L66 35 L0 26Z",
            col,
          );
        } else label("" + (i + 1), 0, 9, 58, i === this.hover ? red : col);
        c.restore();
      });
    }
    c.restore();
  }
}
