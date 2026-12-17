import { chromium } from "playwright-core";
import fs from "node:fs";

const CHROME = "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe";
const outDir = "shots";
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});

async function run(name, width, height, steps) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  page.setDefaultTimeout(60000);
  page.on("console", (m) => {
    if (m.type() !== "log") console.log(`[${name}][${m.type()}]`, m.text());
  });
  page.on("pageerror", (e) => console.log(`[${name}][pageerror]`, e.message));

  const t0 = Date.now();
  await page.goto("http://localhost:3000", { waitUntil: "load" });

  let status = "timeout";
  for (let i = 0; i < 120; i++) {
    status = await page.evaluate(
      () => document.querySelector("[data-film]")?.getAttribute("data-film") || "none",
    );
    if (status === "ready") break;
    await page.waitForTimeout(500);
  }
  const canvasOp = await page.evaluate(
    () => getComputedStyle(document.querySelector("#film")).opacity,
  );
  console.log(`[${name}] film=${status} canvasOpacity=${canvasOp} after ${((Date.now() - t0) / 1000).toFixed(1)}s`);

  const audit = () =>
    page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const vh = document.documentElement.clientHeight;
      const sels = {
        zone: "[data-zone]",
        plans: "[data-plans]",
        card0: '[data-plan="0"]',
        card1: '[data-plan="1"]',
        card2: '[data-plan="2"]',
        wall: "[data-wall]",
        s1: "[data-s1]",
        s2: "[data-s2]",
      };
      const out = { vw, vh };
      for (const [k, sel] of Object.entries(sels)) {
        const el = document.querySelector(sel);
        if (!el) continue;
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        out[k] = {
          x: Math.round(r.left),
          y: Math.round(r.top),
          r: Math.round(r.right),
          b: Math.round(r.bottom),
          w: Math.round(r.width),
          op: +(+cs.opacity).toFixed(2),
          vis: cs.visibility,
          off: r.left < -1 || r.top < -1 || r.right > vw + 1 || r.bottom > vh + 1,
        };
      }
      const c = document.querySelector("#film");
      const ctx = c.getContext("2d");
      const px = ctx.getImageData(640, 360, 1, 1).data;
      out.pixel = [px[0], px[1], px[2]];
      return out;
    });

  for (const T of steps) {
    await page.evaluate((t) => {
      const max = document.documentElement.scrollHeight - innerHeight;
      window.scrollTo(0, Math.round(max * (t / 9.8)));
    }, T);
    await page.waitForTimeout(1700);
    const a = await audit();
    console.log(`[${name}] T=${T}`, JSON.stringify(a));
    await page.screenshot({
      path: `${outDir}/${name}-${String(T).replace(".", "_")}.png`,
      timeout: 60000,
    });
  }
  await page.close();
}

await run("desk", 1440, 900, [0, 1.2, 2.4, 3.6, 4.6, 5.4, 6.3, 6.7, 7.2, 8.0, 8.4, 9.0, 9.7]);
await run("tab", 768, 1024, [0, 4.6, 7.2, 8.4, 9.7]);
await run("phone", 390, 844, [0, 1.2, 4.6, 7.2, 8.4, 9.7]);

await browser.close();
