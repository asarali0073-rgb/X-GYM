import { chromium } from "playwright-core";

const CHROME = "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe";
const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(60000);
page.on("pageerror", (e) => console.log("[pageerror]", e.message));
page.on("console", (m) => { if (m.type() === "error") console.log("[err]", m.text()); });

await page.goto("http://localhost:3000", { waitUntil: "load" });
await page.waitForSelector('[data-film="ready"]', { timeout: 60000 });

const scrollToT = async (t) => {
  await page.evaluate((tt) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    window.scrollTo(0, Math.round(max * (tt / 9.8)));
  }, t);
  await page.waitForTimeout(1700);
};

// --- zone hover
await scrollToT(4.6);
const zone = page.locator("[data-zone]");
await zone.hover();
await page.waitForTimeout(800);
console.log("zone open:", await page.evaluate(() => document.querySelector("[data-zone]").classList.contains("open")));
console.log("zone rect hover:", await page.evaluate(() => { const r = document.querySelector("[data-zone]").getBoundingClientRect(); const c = document.querySelector(".coach").getBoundingClientRect(); return { zone: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], coach: [Math.round(c.left), Math.round(c.width), Math.round(c.height)], more: document.querySelector(".more").getBoundingClientRect().height }; }));
await page.screenshot({ path: "shots/hover-zone.png" });

// --- elite hover
await scrollToT(7.2);
console.log("zone open after scroll:", await page.evaluate(() => document.querySelector("[data-zone]").classList.contains("open")));
const elite = page.locator('[data-plan="2"]');
await elite.hover();
await page.waitForTimeout(900);
console.log("elite lift:", await page.evaluate(() => document.querySelector('[data-plan="2"]').classList.contains("lift")));
console.log("elite rect hover:", await page.evaluate(() => { const r = document.querySelector('[data-plan="2"]').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; }));
await page.screenshot({ path: "shots/hover-elite.png" });

// move away, scroll slightly out of range -> lift removed
await page.mouse.move(1200, 700);
await page.waitForTimeout(700);
console.log("elite lift after leave:", await page.evaluate(() => document.querySelector('[data-plan="2"]').classList.contains("lift")));

// --- arrows at end
await scrollToT(9.2);
await page.waitForTimeout(700);
const state = () => page.evaluate(() => ({
  s1: +getComputedStyle(document.querySelector("[data-s1]")).opacity,
  s2: +getComputedStyle(document.querySelector("[data-s2]")).opacity,
  dots: [...document.querySelectorAll("[data-dot]")].map((d) => d.classList.contains("on")),
  arrowOp: getComputedStyle(document.querySelector("[data-arrows]")).opacity,
}));
console.log("at 9.2:", JSON.stringify(await state()));
await page.locator("[data-prev]").click();
await page.waitForTimeout(900);
console.log("after prev:", JSON.stringify(await state()));
await page.screenshot({ path: "shots/prev.png" });
await page.locator("[data-next]").click();
await page.waitForTimeout(900);
console.log("after next:", JSON.stringify(await state()));
// click dot 0
await page.locator('[data-dot="0"]').click();
await page.waitForTimeout(900);
console.log("after dot0:", JSON.stringify(await state()));

// --- scroll back to top: all reversed
await scrollToT(0);
await page.waitForTimeout(800);
console.log("back at 0:", JSON.stringify(await page.evaluate(() => ({
  heroOp: +getComputedStyle(document.querySelector(".hero")).opacity,
  signA: document.querySelector('[data-sign="a"]').style.opacity,
  signB: document.querySelector('[data-sign="b"]').style.visibility,
  s1: getComputedStyle(document.querySelector("[data-s1]")).visibility,
}))));
await page.screenshot({ path: "shots/back-top.png" });

await browser.close();
