import { intro, story, letters, sideKeys, resolveFinal } from "../src/story.js";
for (let explore of [false, true]) {
  let f = {},
    words = 0,
    seconds = 0,
    lines = 0;
  function go(seq) {
    for (let a of seq) {
      if (a.ask) {
        words += a.ask.trim().split(/\s+/).length;
        for (let [title] of a.options) words += title.split(/\s+/).length;
        go(a.options[0][1]);
      }
      if (a.page) {
        words += letters[a.page].join(" ").split(/\s+/).length;
      }
      if (typeof a === "string") {
        words += a.split(/\s+/).length - 1;
        lines++;
      }
      if (a.set) f[a.set] = a.value;
      if (a.duration) seconds += a.duration;
      if (a.after) go(resolveFinal(f));
      if (a.fly) seconds += 73.2;
    }
  }
  go(intro);
  let route = ["gil", "nell", "oven", "fin", "bells", "sol", "scope", "gil", "north"];
  if (explore)
    route = [
      "gil",
      "home",
      "cat",
      "wash",
      "seat",
      "nell",
      "oven",
      "nell",
      "nell",
      "swim",
      "east",
      "fin",
      "bells",
      "fin",
      "fin",
      "roost",
      "phone",
      "sol",
      "scope",
      "sol",
      "sol",
      "gil",
      "north",
    ];
  for (let id of route) go(story(id, f));
  console.log({ explore, words, lines, seconds, minutesAt220: words / 220 + seconds / 60 });
}
