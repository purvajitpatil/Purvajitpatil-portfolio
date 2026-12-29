/*
 * Browser checks against a running production build.
 *   npm run build && npm start        (in one terminal)
 *   BASE_URL=http://localhost:3000 npm test
 * CHROMIUM_PATH can point to an installed browser instead of Playwright's own.
 */
import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const results = [];

async function open(path = "/", { width = 1440, height = 900, booted = true, ...options } = {}) {
  const phone = width < 700;
  const context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, ...options });
  const page = await context.newPage();
  page.problems = [];
  page.on("console", (m) => { if (m.type() === "error") page.problems.push(m.text().slice(0, 200)); });
  page.on("pageerror", (e) => page.problems.push(`uncaught: ${e.message.slice(0, 200)}`));
  page.on("response", (r) => { if (r.status() >= 400) page.problems.push(`${r.status()} ${r.url()}`); });
  if (booted && options.javaScriptEnabled !== false) await page.addInitScript(() => sessionStorage.setItem("booted", "1"));
  await page.goto(BASE + path);
  return page;
}
const settle = (page, ms = 700) => page.waitForTimeout(ms);
async function scrollThrough(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 700) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(45); }
}
const jump = async (page, selector) => { await page.locator(selector).first().evaluate((e) => e.scrollIntoView({ block: "center" })); await settle(page, 900); };

const slugs = ["weathergpt", "tervi", "ue-trust", "smart-resort-360", "velora-ai", "rideup", "pier-studio", "tdc-matchmaker", "proresumebuilder"];
const checks = {};

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  checks[`layout and console at ${width}px`] = async () => {
    for (const path of ["/", "/projects/weathergpt"]) {
      const page = await open(path, { width, height: width < 700 ? 800 : 900 });
      await settle(page);
      await scrollThrough(page);
      await settle(page, 400);
      const state = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - screen.width,
        broken: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.currentSrc).map((i) => i.currentSrc),
        noAlt: [...document.images].filter((i) => !i.hasAttribute("alt")).length,
      }));
      assert.ok(state.overflow <= 0, `${path} is ${state.overflow}px too wide`);
      assert.deepEqual(state.broken, []);
      assert.equal(state.noAlt, 0);
      assert.deepEqual(page.problems, []);
      await page.context().close();
    }
  };
}

checks["boot screen runs, then hands over to the hero"] = async () => {
  const page = await open("/", { booted: false });
  await page.getByText("Initializing portfolio system").waitFor({ state: "visible" });
  await page.waitForFunction(() => document.documentElement.dataset.boot === "done", null, { timeout: 9000 });
  await page.locator(".boot").waitFor({ state: "detached" });
  assert.deepEqual(page.problems, []);
};
checks["boot screen can be skipped"] = async () => {
  const page = await open("/", { booted: false });
  await page.getByRole("button", { name: "Skip intro" }).click();
  await page.waitForFunction(() => document.documentElement.dataset.boot === "done", null, { timeout: 2000 });
};
checks["hero film plays, pauses and falls back to the poster"] = async () => {
  const page = await open("/");
  await page.waitForFunction(() => document.querySelector("video").currentTime > 0.2, null, { timeout: 8000 });
  await page.getByRole("button", { name: "Pause film" }).click();
  assert.equal(await page.evaluate(() => document.querySelector("video").paused), true);
  const context = await browser.newContext();
  await context.route("**/videos/**", (r) => r.abort());
  await context.addInitScript(() => sessionStorage.setItem("booted", "1"));
  const second = await context.newPage();
  await second.goto(BASE);
  await settle(second, 1200);
  const fallback = await second.evaluate(() => ({ poster: document.querySelector("[data-hero-poster]").naturalWidth, video: getComputedStyle(document.querySelector("video")).opacity }));
  assert.ok(fallback.poster > 0);
  assert.equal(fallback.video, "0");
};
checks["desktop navigation reaches every section"] = async () => {
  const page = await open("/");
  await settle(page, 1600);
  for (const [name, id] of [["About", "about"], ["Projects", "projects"], ["Gallery", "gallery"], ["Skills", "skills"], ["Journey", "journey"], ["Contact", "contact"]]) {
    await page.evaluate(() => window.scrollBy(0, -10));
    await page.locator("header").evaluate((h) => h.classList.remove("-translate-y-full"));
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name, exact: true }).click({ force: true });
    await page.waitForFunction((i) => Math.abs(document.getElementById(i).getBoundingClientRect().top) < 130, id, { timeout: 5000 });
  }
};
checks["phone menu opens, navigates and closes"] = async () => {
  const page = await open("/", { width: 390, height: 844 });
  await settle(page, 1600);
  await page.getByRole("button", { name: "Menu" }).click();
  await settle(page, 900);
  await page.getByRole("dialog").getByRole("link", { name: "Skills" }).click();
  await page.waitForFunction(() => Math.abs(document.getElementById("skills").getBoundingClientRect().top) < 130, null, { timeout: 5000 });
  assert.equal(await page.getByRole("dialog").count(), 0);
  await settle(page, 300);
  await page.evaluate(() => window.scrollBy(0, -200));
  await settle(page);
  await page.getByRole("button", { name: "Menu" }).click();
  await page.keyboard.press("Escape");
  assert.equal(await page.getByRole("dialog").count(), 0);
};
checks["project card opens its page with a transition, and back works"] = async () => {
  const page = await open("/");
  await settle(page);
  await jump(page, "a[href='/projects/tervi'].btn");
  await page.locator("a[href='/projects/tervi'].btn").click();
  await page.waitForURL("**/projects/tervi");
  await page.getByRole("heading", { level: 1, name: "TERVI" }).waitFor();
  await settle(page, 1300);
  assert.ok((await page.evaluate(() => scrollY)) < 5, "starts at the top");
  assert.equal(await page.locator(".curtain").evaluate((e) => getComputedStyle(e).visibility), "hidden");
  await page.getByRole("link", { name: "All projects" }).click();
  await page.waitForFunction(() => location.pathname === "/" && Math.abs(document.getElementById("projects").getBoundingClientRect().top) < 130, null, { timeout: 6000 });
  await page.goBack();
  await page.waitForURL("**/projects/tervi");
  assert.deepEqual(page.problems, []);
};
checks["every project page answers and is complete"] = async () => {
  await Promise.all(slugs.map(async (slug) => {
    const response = await fetch(`${BASE}/projects/${slug}`);
    assert.equal(response.status, 200, slug);
    const html = await response.text();
    for (const text of ["The problem", "The solution", "Key features", "How it is built", "Challenges and learnings", "Known limits", "View source"]) assert.ok(html.includes(text), `${slug}: ${text}`);
  }));
  assert.equal((await fetch(`${BASE}/projects/nothing-here`)).status, 404);
};
checks["gallery: drag, throw, buttons and arrow keys"] = async () => {
  const page = await open("/");
  await jump(page, "#gallery ul");
  await page.locator("#gallery [data-ready=true]").waitFor();
  const x = () => page.locator("#gallery ul").evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).e);
  const box = await page.locator("#gallery [role=group]").boundingBox();
  await page.mouse.move(box.x + 900, box.y + 200);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(box.x + 900 - i * 45, box.y + 200);
  await page.mouse.up();
  const released = await x();
  await settle(page, 900);
  const after = await x();
  assert.ok(released < -250, `dragged to ${released}`);
  assert.ok(after <= released, "keeps moving after release");
  assert.equal(new URL(page.url()).pathname, "/", "a drag is not a click");
  await page.getByRole("button", { name: "Previous picture" }).click(); await settle(page, 1000);
  assert.ok((await x()) > after);
  const before = await x();
  await page.locator("#gallery [role=group]").focus();
  await page.keyboard.press("ArrowRight"); await settle(page, 1000);
  assert.ok((await x()) < before);
};
checks["gallery: finger drag on a phone"] = async () => {
  const page = await open("/", { width: 390, height: 844 });
  await jump(page, "#gallery ul");
  await page.locator("#gallery [data-ready=true]").waitFor();
  const box = await page.locator("#gallery [role=group]").boundingBox();
  const touch = await page.context().newCDPSession(page);
  const send = (type, x) => touch.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: box.y + 120 }] });
  await send("touchStart", 330);
  for (let x = 300; x > 80; x -= 30) await send("touchMove", x);
  await send("touchEnd");
  await settle(page, 700);
  const x = await page.locator("#gallery ul").evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).e);
  assert.ok(x < -120, `moved to ${x}`);
};
checks["skills: hover and keyboard show where a tool was used"] = async () => {
  const page = await open("/");
  await jump(page, "#skills [data-hub]");
  await settle(page, 1800);
  await page.locator("#skills [data-star]", { hasText: "MongoDB" }).hover({ force: true });
  await page.locator("#skills [aria-live]").getByText("accepts a ride in one atomic update").waitFor();
  await page.locator("#skills [data-star]", { hasText: "C++" }).focus();
  await page.locator("#skills [aria-live]").getByText("Prometheus traffic exporter").waitFor();
};
checks["contact form: validation, honest failure, delivery"] = async () => {
  const page = await open("/");
  await jump(page, "#contact form");
  await settle(page, 1200);
  await page.getByRole("button", { name: "Transmit message" }).click();
  await page.getByText("Enter your name.").waitFor();
  assert.equal(await page.evaluate(() => document.activeElement.name), "name");
  await page.getByLabel("Name", { exact: true }).fill("Test Visitor");
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.com");
  await page.getByLabel("Message", { exact: true }).fill("A message used by the automated check.");
  await page.route("**/api/contact", (r) => r.fulfill({ status: 503, json: { ok: false, code: "not_configured" } }));
  await page.getByRole("button", { name: "Transmit message" }).click();
  await page.getByText("nothing was sent").waitFor();
  assert.match(await page.getByRole("link", { name: "Send it from your own email app" }).getAttribute("href"), /^mailto:.+A%20message/);
  assert.equal(await page.getByText("Message delivered").count(), 0);
  await page.unroute("**/api/contact");
  await page.route("**/api/contact", (r) => r.fulfill({ json: { ok: true } }));
  await page.getByRole("button", { name: "Transmit message" }).click();
  await page.getByText("Message delivered").waitFor();
};
checks["contact API rejects bad input"] = async () => {
  const post = (body) => fetch(`${BASE}/api/contact`, { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) });
  assert.equal((await post("not json")).status, 400);
  assert.equal((await post({ name: "", email: "x", message: "short" })).status, 422);
  assert.equal((await post("x".repeat(30000))).status, 413);
  assert.equal((await post({ name: "Bot", email: "bot@example.com", message: "Buy something now", website: "spam" })).status, 400);
  assert.equal((await fetch(`${BASE}/api/contact`)).status, 405);
};
checks["resume downloads as a PDF"] = async () => {
  const page = await open("/");
  await settle(page, 2200);
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download resume" }).click()]);
  assert.equal(download.suggestedFilename(), "Purvajit-Patil-Resume.pdf");
  assert.match(await (await fetch(`${BASE}/resume.pdf`)).text(), /^%PDF-/);
};
checks["sound starts off and toggles"] = async () => {
  const page = await open("/");
  await settle(page, 1600);
  const button = page.locator("header nav").getByRole("button", { name: /Sound/ });
  assert.equal(await button.getAttribute("aria-pressed"), "false");
  await button.click();
  assert.equal(await button.getAttribute("aria-pressed"), "true");
  await button.click();
  assert.equal(await button.getAttribute("aria-pressed"), "false");
  assert.deepEqual(page.problems, []);
};
checks["back to top"] = async () => {
  const page = await open("/");
  await jump(page, "footer button");
  await page.getByRole("button", { name: "Back to top" }).click();
  await page.waitForFunction(() => scrollY < 5, null, { timeout: 6000 });
};
checks["custom cursor changes with what is under it"] = async () => {
  const page = await open("/");
  await jump(page, "a[data-cursor=view]");
  await settle(page, 900);
  await page.mouse.move(300, 200);
  const box = await page.locator("a[data-cursor=view]").first().boundingBox();
  await page.mouse.move(box.x + box.width / 2, Math.min(box.y + box.height / 2, 600));
  await page.waitForFunction(() => document.querySelector(".cursor").dataset.state === "view", null, { timeout: 2000 });
};
checks["reduced motion: no boot, no film, everything visible"] = async () => {
  const page = await open("/", { booted: false, reducedMotion: "reduce" });
  await settle(page, 1200);
  await scrollThrough(page);
  const state = await page.evaluate(() => ({
    boot: getComputedStyle(document.querySelector(".boot")).display,
    src: document.querySelector("video").getAttribute("src"),
    faded: [...document.querySelectorAll("main h2, main h3, main p, main dd")].filter((e) => e.checkVisibility() && Number(getComputedStyle(e).opacity) < 0.9).length,
  }));
  assert.deepEqual(state, { boot: "none", src: null, faded: 0 });
};
checks["works without JavaScript"] = async () => {
  const page = await open("/", { javaScriptEnabled: false });
  await page.getByText("Building intelligent digital experiences.").waitFor();
  assert.equal(await page.locator(".boot").isVisible(), false);
  assert.ok(await page.getByRole("heading", { name: "WeatherGPT", exact: true }).isVisible());
};
checks["keyboard: skip link and visible focus"] = async () => {
  const page = await open("/");
  await settle(page, 1500);
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "Skip to content");
  await page.keyboard.press("Tab");
  assert.notEqual(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), "none");
};
checks["search engines: titles, descriptions, sitemap, robots, preview image"] = async () => {
  const home = await (await fetch(BASE)).text();
  for (const tag of ["<title>", 'name="description"', 'property="og:image"', 'rel="canonical"', "application/ld+json"]) assert.ok(home.includes(tag), tag);
  assert.equal(((await (await fetch(`${BASE}/sitemap.xml`)).text()).match(/<loc>/g) ?? []).length, slugs.length + 1);
  assert.match(await (await fetch(`${BASE}/robots.txt`)).text(), /Sitemap:/);
};
if (process.env.CHECK_LINKS) {
  checks["outside links answer"] = async () => {
    const links = new Set();
    for (const path of ["/", ...slugs.map((s) => `/projects/${s}`)]) for (const [, href] of (await (await fetch(BASE + path)).text()).matchAll(/<a[^>]+href="(https?:[^"]+)"/g)) links.add(href);
    const bad = [];
    for (const href of links) {
      const status = await fetch(href, { redirect: "follow", signal: AbortSignal.timeout(15000) }).then((r) => r.status, () => "no answer");
      if (status !== 200) bad.push(`${status} ${href}`);
    }
    assert.deepEqual(bad, []);
  };
}

const only = process.argv[2];
const queue = Object.entries(checks).filter(([name]) => !only || name.includes(only));
const worker = async () => {
  for (let job = queue.shift(); job; job = queue.shift()) {
    const [name, run] = job;
    const start = Date.now();
    try { await run(); results.push([true, name]); console.log(`ok    ${name} (${Date.now() - start} ms)`); }
    catch (error) { results.push([false, name]); console.log(`FAIL  ${name}\n      ${String(error.message).split("\n").slice(0, 12).join("\n      ")}`); }
  }
};
await Promise.all([worker(), worker(), worker()]);
await browser.close();
const failed = results.filter(([ok]) => !ok).length;
console.log(`\n${results.length - failed} of ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
