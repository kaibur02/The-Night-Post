import { chromium } from "playwright-core";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: [
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--autoplay-policy=no-user-gesture-required",
  ],
});
const err = [];
try {
  let p = await b.newPage({
    viewport: { width: +process.env.W || 1024, height: +process.env.H || 576 },
  });
  p.on("pageerror", (e) => {
    console.log("ERROR", e);
    err.push(e);
  });
  p.on("console", (m) => {
    console.log(m.text().slice(0, 800));
    if (m.type() === "error") err.push(m.text());
  });
  await p.goto("file://" + process.cwd() + "/test.html?stop");
  await p.waitForFunction(() => !!window.test);
  await p.waitForTimeout(980);
  await p.evaluate(() => {
    let T = window.test;
    T.skip = true;
    T.pass = (time) => {
      for (let k = 0; k < time; k += 0.1) T.render(0.1);
    };
    T.click = (choice = 0) => {
      let { mode, current } = T.read();
      if (mode === "film") {
        T.render(current.duration + 0.1);
      } else if (mode === "pilot") {
        T.pass(74);
      } else if (mode === "talk" && current.ask) T.choose(choice);
      else if (mode === "walk" && T.read().inRoom) {
        T.set(0, 0.21, 0);
        T.act();
      } else if (mode === "typing") {
        for (let i = 0; i < 24; i++)
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyJ" }));
      } else if (mode === "toy") {
        let u = T.toy;
        let click = (j) => {
          u.input(j);
          T.render(0.151);
        };
        if (u.id === "oven") for (let j = 0; j < 3; j++) for (let i = 0; i < [2, 5, 3][j]; i++) click(j);
        if (u.id === "bells") {
          for (let seq of u.seq) {
            T.pass(6);
            for (let j of seq) click(j);
          }
        }
        if (u.id === "scope") for (let k = 0; k < 5; k++) click(k);
        if (u.id === "join") for (let k = 0; k < 3; k++) click(k);
        T.pass(1.71);
      } else if (mode === "talk" || mode === "letter") {
        T.render(0.15);
        T.advance();
      } else throw Error("Cannot advance: " + JSON.stringify(T.read()));
    };
    T.until = (mode = "walk", n = 0) => {
      for (let i = 0; i < 165; i++) {
        if (T.read().mode === mode) return;
        T.click(n);
      }
      throw Error("loop at " + JSON.stringify(T.read()));
    };
    T.find = (id) => {
      let p = T.interact.find((v) => v[0] === id);
      if (!p) throw Error(id + " not in interactive objects");
      for (let a = 0; a < 2 * Math.PI; a += 0.221)
        for (let d of [1.31, 1.72, 2.02, 0.894]) {
          let x = p[1] - Math.sin(a) * d,
            z = p[2] + Math.cos(a) * d;
          if (!T.valid(x, z)) continue;
          T.set(x, z, a);
          if (T.read().focus === p[4]) return;
        }
      throw Error("cannot focus " + id);
    };
    T.do = (id) => {
      T.find(id);
      T.act();
      if (T.read().mode === "walk") throw Error("failed to interact with " + id);
    };
    T.go = (id, n = 0) => {
      T.do(id);
      T.until("walk", n);
    };
    T.newGame = () => {
      T.start();
      T.until();
    };
  });
  let test = (body) => p.evaluate(body);
  let shot = async (name) => {
    await p.evaluate(() => {
      let T = window.test;
      T.skip = false;
      T.render(0.031);
      T.skip = true;
    });
    await p.waitForTimeout(500);
    await p.screenshot({ path: "/tmp/" + name + ".jpg", quality: 93 });
  };
  if (process.argv[2]) await eval("(async()=>{" + process.argv[2] + "})()");
  else
    await test(() => {
      let T = window.test;
      for (let order of ["012", "021", "102", "120", "201", "210"]) {
        T.newGame();
        let idx = +order[0] % 2;
        if (idx) for (let name of ["fin", "sol", "nell"]) T.go(name);
        T.go("gil", idx);
        if (!idx)
          for (let name of ["cat", "seat", "east", "roost", "swim", "wash", "phone", "home"]) T.go(name);
        for (let i of order) T.go(["nell", "fin", "sol"][+i], idx);
        for (let i of order) {
          let id = ["oven", "bells", "scope"][+i];
          T.go(id);
          if (!T.read().flags[id]) throw Error(id + " incomplete");
          T.go(["nell", "fin", "sol"][+i]);
          T.go("gil", idx);
          if (!T.read().flags.ready) {
            T.command("title");
            T.command("continue");
          }
        }
        if (!T.read().flags.ready) throw Error("final missing");
        T.do("north");
        T.until("credits", idx);
        console.log(order, JSON.stringify(T.read().flags), T.read().mode);
      }
    });
  await p.waitForTimeout(500);
  if (err.length) throw Error("browser errors");
} finally {
  await b.close();
}
