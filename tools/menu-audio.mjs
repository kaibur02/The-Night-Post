// Observe the real Web Audio output without adding instrumentation to the game.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";

for (const autoplay of ["no-user-gesture-required", "document-user-activation-required"]) {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--autoplay-policy=" + autoplay,
    ],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 900, height: 540 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (dest, ...args) {
        if (this instanceof GainNode && dest === this.context.destination && !window.probe) {
          const analyser = this.context.createAnalyser();
          connect.call(this, analyser);
          const samples = new Float32Array(analyser.fftSize);
          window.probe = () => {
            analyser.getFloatTimeDomainData(samples);
            return {
              peak: Math.max(...samples),
              level: this.gain.value,
              running: this.context.state === "running",
            };
          };
        }
        return connect.call(this, dest, ...args);
      };
    });
    await page.goto(pathToFileURL("test.html") + "?stop");
    const mute = page.locator("#menu-music");
    const check = async (label) => {
      await page.waitForFunction((s) => document.querySelector("#menu-music")?.textContent === s, label);
    };
    const audible = () => page.waitForFunction(() => window.probe().peak > 0.0005);
    const silent = () =>
      page.waitForFunction(() => window.probe().level < 0.0001 && window.probe().peak < 0.0001);
    await mute.waitFor();
    if (autoplay === "document-user-activation-required") {
      await check("Play music");
      await mute.click();
    }
    await check("Mute music");
    await audible();
    await mute.click();
    await check("Unmute music");
    await silent();
    await page.reload();
    await check("Unmute music");
    await silent();
    await mute.press("Enter");
    await check("Mute music");
    await audible();
    await mute.click();
    await silent();
    await page.locator('[data-id="begin"]').click();
    await audible();
    await page.waitForFunction(() => window.probe().level > 0.56);
    assert.deepEqual(errors, []);
    console.log("PASS", autoplay, "music, mute, reload, keyboard unmute, gameplay mix");
  } finally {
    await browser.close();
  }
}
