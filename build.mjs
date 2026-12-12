import fs from "node:fs";
import { build } from "esbuild";
const fonts = [
  "lora-latin-400-normal",
  "lora-latin-400-italic",
  "dm-sans-latin-500-normal",
  "dm-sans-latin-700-normal",
  "caveat-latin-500-normal",
];
let fontcss = fonts
  .map((f) => {
    let [family, w, s] = f.split(/-latin-|-(?=normal|italic)/);
    return (
      "@font-face{font-family:" +
      family +
      ";font-weight:" +
      w +
      ";font-style:" +
      s +
      ";src:url(data:font/woff2;base64," +
      fs.readFileSync("node_modules/@fontsource/" + family + "/files/" + f + ".woff2", "base64") +
      ")}"
    );
  })
  .join("");
const dev = process.argv.includes("--test");
let js = (
  await build({
    entryPoints: ["src/main.js"],
    bundle: true,
    minify: !dev,
    write: false,
    define: { DEV: String(dev) },
    legalComments: "inline",
    loader: { ".ogg": "dataurl", ".mp3": "dataurl" },
  })
).outputFiles[0].text;
const html = fs
  .readFileSync("src/page.html", "utf8")
  .replace("/*fonts*/", fontcss)
  .replace("/*css*/", () => fs.readFileSync("src/style.css", "utf8"))
  .replace("/*code*/", () => js.replace(/<\/script/gi, "<\\/script"));
fs.writeFileSync(dev ? "test.html" : "The Night Post.html", html);
