/*
 * Browser checks against a running production build.
 *   npm run build && npm start        (in one terminal)
 *   BASE_URL=http://localhost:3000 npm test
 * CHROMIUM_PATH can point to an installed browser instead of Playwright's own.
 *   npm test gallery phone            runs the checks with one of these words in their name
 *   WORKERS=1 npm test                one check at a time, for slow machines: the films are decoded without a graphics card
 */
import { inflateSync } from "node:zlib";
import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { readdir } from "node:fs/promises";
import { chromium } from "playwright";

const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const results = [];
const opened = new AsyncLocalStorage();

/* Playwright's browser has no graphics card. There the films wait for a press on play, so most checks start as if that had been done. */
async function open(path = "/", { width = 1440, height = 900, booted = true, films = "on", until = "load", never, init, ...options } = {}) {
  const phone = width < 700;
  const context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, ...options });
  opened.getStore()?.push(context);
  const page = await context.newPage();
  page.problems = [];
  page.on("console", (m) => { if (m.type() === "error") page.problems.push(m.text().slice(0, 200)); });
  page.on("pageerror", (e) => page.problems.push(`uncaught: ${e.message.slice(0, 200)}`));
  page.on("response", (r) => { if (r.status() >= 400) page.problems.push(`${r.status()} ${r.url()}`); });
  if (options.javaScriptEnabled !== false) await page.addInitScript(([boot, choice]) => {
    if (boot) sessionStorage.setItem("booted", "1");
    if (choice) sessionStorage.setItem("films", choice);
  }, [booted, films]);
  if (init) await page.addInitScript(init);
  /* Files that are asked for and never arrive */
  if (never) await page.route(never, () => {});
  await page.goto(BASE + path, { waitUntil: until });
  return page;
}
/* The set of pictures that the site was built with, see src/data/media.ts */
const mediaSet = (page) => page.evaluate(() => /media(?:\/|%2F)(\w+)/.exec(document.querySelector("[data-hero-poster]").currentSrc)[1]);
const settle = (page, ms = 700) => page.waitForTimeout(ms);
async function scrollThrough(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 700) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(45); }
}
/* A scene that holds the screen is looked at where it rests, anything else in the middle of the screen. */
const jump = async (page, selector) => {
  await page.locator(selector).first().evaluate((e) => {
    const rest = document.documentElement.dataset.film === "full" && e.closest(".act")?.querySelector(":scope > [data-rest]");
    if (rest) window.scrollTo(0, rest.getBoundingClientRect().top + scrollY); else e.scrollIntoView({ block: "center" });
  });
  await settle(page, 1300);
};
const arrive = (page, id) => page.waitForFunction((i) => {
  const place = document.querySelector(`#${i} [data-rest]`) ?? document.getElementById(i);
  return Math.abs(place.getBoundingClientRect().top) < 130;
}, id, { timeout: 6000 });

const slugs = ["weathergpt", "tervi", "ue-trust", "smart-resort-360", "document-copilot", "velora-ai", "rideup", "pier-studio", "tdc-matchmaker", "proresumebuilder"];
const checks = {};

for (const width of [360, 390, 430, 768, 1024, 1440, 1920]) {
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
  /* Not after "load": the first line is gone by then when the server still has to convert the pictures. */
  const page = await open("/", { booted: false, until: "commit" });
  await page.getByText("Initializing environment").waitFor({ state: "visible" });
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
  await page.waitForFunction(() => document.querySelector("video").currentTime > 0.2, null, { timeout: 12000 });
  /* Without a graphics card the film leaves the mouse hardly any time. Another check presses every button with it. */
  await page.locator("#top").getByRole("button", { name: "Pause films" }).evaluate((button) => button.click());
  assert.equal(await page.evaluate(() => document.querySelector("video").paused), true);
  const context = await browser.newContext();
  await context.route("**/media/**/*.mp4", (r) => r.abort());
  await context.addInitScript(() => { sessionStorage.setItem("booted", "1"); sessionStorage.setItem("films", "on"); });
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
  for (const [name, id] of [["About", "about"], ["Projects", "projects"], ["Resume", "resume"], ["Let’s connect.", "contact"]]) {
    await page.evaluate(() => window.scrollBy(0, -10));
    await page.locator("header").evaluate((h) => h.classList.remove("-translate-y-[150%]"));
    await settle(page, 700);
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name, exact: true }).click({ force: true });
    await arrive(page, id);
  }
};
checks["the About heading never covers its links"] = async () => {
  for (const width of [390, 1024, 1440, 1920]) {
    const page = await open("/", { width, height: 900 });
    await settle(page);
    await jump(page, "#about-title");
    const covered = await page.evaluate(() => {
      const t = document.querySelector("#about-title").getBoundingClientRect();
      return [...document.querySelectorAll("#about a")].filter((a) => { const r = a.getBoundingClientRect(); return r.left < t.right && r.right > t.left && r.bottom > t.top && r.top < t.bottom; }).length;
    });
    assert.equal(covered, 0, `${width}px`);
  }
};
checks["the film: each scene opens fully, and rests with its heading on the screen"] = async () => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await open("/", { width, height });
    await settle(page, 1200);
    const count = await page.locator(".act").count();
    assert.equal(count, 12);
    for (let i = 0; i < count; i++) {
      const act = page.locator(".act").nth(i);
      await act.evaluate((e) => window.scrollTo(0, e.querySelector(":scope > [data-rest]").getBoundingClientRect().top + scrollY));
      await settle(page, 1100);
      const state = await act.evaluate((e) => {
        /* The frame of a cut covers the screen again when the scene is open. */
        const isOpen = (s) => { const frame = s.parentElement, box = frame.getBoundingClientRect(); return getComputedStyle(frame).clipPath === "none" && !frame.style.borderRadius && Math.abs(box.width - s.offsetWidth) < 2 && Math.abs(box.height - s.offsetHeight) < 2; };
        const stage = e.querySelector(".act-stage"), text = e.querySelector("h1, h2, h3, p").getBoundingClientRect();
        const middle = document.elementsFromPoint(innerWidth / 2, innerHeight / 2);
        return { name: e.id || e.getAttribute("aria-label"), open: isOpen(stage), opacity: getComputedStyle(stage).opacity, text: text.top > -2 && text.bottom < innerHeight + 2, on: middle.some((m) => stage.contains(m)) };
      });
      assert.deepEqual(state, { name: state.name, open: true, opacity: "1", text: true, on: true }, `${width}px`);
    }
  }
};
checks["every link and button can be pressed where it rests"] = async () => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await open("/", { width, height });
    await page.waitForFunction(() => ![...document.querySelectorAll("[data-hero-in]")].some((e) => e.style.clipPath), null, { timeout: 15000 });
    await settle(page, 1200);
    const selector = "main a[href], main button, footer a[href], footer button, main input:not([tabindex='-1']), main textarea";
    /* Numbered once, because the links next to the tools change with the word that passes by. */
    const count = await page.evaluate((css) => { const all = document.querySelectorAll(css); all.forEach((e, n) => e.setAttribute("data-nth", n)); return all.length; }, selector);
    assert.ok(count > 70);
    const covered = [];
    for (let i = 0; i < count; i++) {
      const problem = await page.evaluate(async (n) => {
        const a = document.querySelector(`[data-nth="${n}"]`);
        if (!a) return "gone";
        const rest = a.closest(".act")?.querySelector(":scope > [data-rest]");
        const y = Math.max(0, (rest ? rest.getBoundingClientRect().top : a.getBoundingClientRect().top - innerHeight / 2) + scrollY);
        if (Math.abs(scrollY - y) > 2) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 1100)); }
        /* A link that wraps has more than one box. */
        const find = () => [...a.getClientRects()].find((r) => r.width > 0);
        let box = find();
        /* Further down in a text that rolls up: on until it comes to the middle of the screen. */
        for (let i = 0; i < 3 && rest && box && box.top > innerHeight - 40; i++) { window.scrollBy(0, box.top - innerHeight / 2); await new Promise((r) => setTimeout(r, 1100)); box = find(); }
        if (!box || !a.checkVisibility() || box.right < 0 || box.left > innerWidth) return null;
        /* The middle of the part that is on the screen: the neighbours in the gallery reach beyond its edge. */
        const hit = document.elementFromPoint((Math.max(0, box.left) + Math.min(innerWidth, box.right)) / 2, box.top + box.height / 2);
        return a.contains(hit) ? null : `${a.textContent.trim().slice(0, 40) || a.ariaLabel} is under ${hit?.tagName}.${hit?.className}`;
      }, i);
      if (problem) covered.push(problem);
    }
    assert.ok(covered.filter((p) => p === "gone").length <= 4, "only links next to the tools may change");
    assert.deepEqual(covered.filter((p) => p !== "gone"), [], `${width}px`);
  }
};
checks["the chapter bar shows where the film is, and jumps"] = async () => {
  const page = await open("/");
  await settle(page, 1200);
  const bar = page.getByRole("navigation", { name: "Chapters" });
  assert.equal(await bar.locator("[aria-current]").textContent(), "Intro");
  for (const [name, id] of [["Gallery", "gallery"], ["Resume", "resume"], ["Tools", "tools"]]) {
    await page.mouse.move(700, 895);
    await settle(page, 400);
    await bar.getByRole("link", { name }).click();
    await arrive(page, id);
    await settle(page, 900);
    assert.equal(await bar.locator("[aria-current]").textContent(), name);
  }
};
checks["sound is off until somebody asks for it"] = async () => {
  const page = await open("/", { init: () => { window.players = []; const Native = window.AudioContext; window.AudioContext = class extends Native { constructor(...a) { super(...a); window.players.push(this); } }; } });
  await settle(page, 1200);
  assert.equal(await page.evaluate(() => window.players.length), 0);
  const button = page.getByRole("banner").getByRole("button", { name: /sound/i });
  assert.equal(await button.getAttribute("aria-pressed"), "false");
  await button.click();
  await page.waitForFunction(() => window.players[0]?.state === "running", null, { timeout: 4000 });
  assert.equal(await button.getAttribute("aria-pressed"), "true");
  await button.click();
  await page.waitForFunction(() => window.players[0].state !== "running", null, { timeout: 4000 });
};
checks["films play only in the scene on the screen"] = async () => {
  const page = await open("/");
  await settle(page, 1200);
  await jump(page, "article[aria-label=TERVI]");
  await settle(page, 1500);
  const playing = await page.evaluate(() => [...document.querySelectorAll("video")].filter((v) => !v.paused).map((v) => v.closest(".act")?.getAttribute("aria-label")));
  assert.deepEqual(playing, ["TERVI"]);
};
checks["phones held upright get their own cut of the first shot"] = async () => {
  const page = await open("/", { width: 390, height: 844 });
  await page.waitForFunction(() => document.querySelector("video").currentSrc && document.querySelector("[data-hero-poster]").currentSrc, null, { timeout: 9000 });
  const files = await page.evaluate(() => [document.querySelector("[data-hero-poster]").currentSrc, document.querySelector("video").currentSrc]);
  for (const file of files) assert.match(decodeURIComponent(file), /hero-m(-\d+)?\.(webp|mp4)/);
};
checks["low windows show ordinary sections"] = async () => {
  const page = await open("/", { width: 1024, height: 480 });
  await settle(page, 900);
  assert.equal(await page.evaluate(() => document.documentElement.dataset.film), "none");
  const overlaps = await page.evaluate(() => { const all = [...document.querySelectorAll(".act, .backdrop")].map((e) => e.getBoundingClientRect()); return all.filter((r, i) => i && r.top < all[i - 1].bottom - 2).length; });
  assert.equal(overlaps, 0);
};
checks["small windows: everything in a scene can be read"] = async () => {
  for (const [width, height] of [[1366, 625], [1024, 600], [360, 564]]) {
    const page = await open("/", { width, height });
    await settle(page, 1200);
    for (let i = 0; i < await page.locator(".act").count(); i++) {
      const act = page.locator(".act").nth(i);
      const seen = new Set();
      let all = [];
      /* At the resting point, and at the end of the scene, when long text has moved up. The credits also on the way. */
      for (const part of await act.getAttribute("id") === "resume" ? [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] : [0, 1]) {
        await act.evaluate((e, share) => {
          const css = getComputedStyle(e), number = (name) => Number(css.getPropertyValue(name));
          const rest = e.querySelector(":scope > [data-rest]").getBoundingClientRect().top + scrollY;
          window.scrollTo(0, rest + share * (number("--hold") * (1 - number("--rest")) * innerHeight - 4));
        }, part);
        await settle(page, 1100);
        all = await act.evaluate((e) => [...e.querySelectorAll("h1, h2, h3, p, a, button, dd")].filter((x) => x.checkVisibility() && x.textContent.trim()).map((x) => { const r = x.getBoundingClientRect(); return [x.textContent.trim().slice(0, 40), r.top > -2 && r.bottom < innerHeight + 2]; }));
        for (const [text, visible] of all) if (visible) seen.add(text);
      }
      assert.deepEqual(all.map(([text]) => text).filter((text) => !seen.has(text)), [], `${width} x ${height}, scene ${i + 1}`);
    }
    await page.context().close();
  }
};
/* How far the page is from the resting point of a scene, in shares of the window. */
const away = (page, name) => page.evaluate((n) => document.querySelector(`[aria-label="${n}"] > [data-rest]`).getBoundingClientRect().top / innerHeight, name);
checks["another window size keeps the place in the film"] = async () => {
  const page = await open("/");
  await settle(page, 1200);
  await jump(page, "article[aria-label=UE-Trust]");
  for (const [width, height] of [[1200, 760], [1000, 800], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await settle(page, 1600);
    assert.ok(Math.abs(await away(page, "UE-Trust")) < 0.05, `${width} x ${height}: ${await away(page, "UE-Trust")}`);
    const frame = await page.locator("article[aria-label=UE-Trust] .cut").evaluate((e) => [e.offsetWidth, e.offsetHeight, getComputedStyle(e).clipPath]);
    assert.deepEqual(frame, [await page.locator("article[aria-label=UE-Trust]").evaluate((e) => e.offsetWidth), height, "none"], "and the scene is open");
  }
  assert.deepEqual(page.problems, []);
};
checks["a phone that is turned shows the same project, and turned back the same scene"] = async () => {
  const page = await open("/", { width: 390, height: 844 });
  await settle(page, 1200);
  await jump(page, "article[aria-label=TERVI]");
  await page.setViewportSize({ width: 844, height: 390 });
  await settle(page, 1600);
  assert.equal(await page.evaluate(() => document.documentElement.dataset.film), "none");
  assert.ok(await page.evaluate(() => { const r = document.querySelector("article[aria-label=TERVI]").getBoundingClientRect(); return r.top < innerHeight / 2 && r.bottom > innerHeight / 2; }), "TERVI is on the screen");
  await page.setViewportSize({ width: 390, height: 844 });
  await settle(page, 1600);
  assert.equal(await page.evaluate(() => document.documentElement.dataset.film), "full");
  assert.ok(Math.abs(await away(page, "TERVI")) < 0.1, String(await away(page, "TERVI")));
  assert.deepEqual(page.problems, []);
};
checks["reloading the page keeps the place"] = async () => {
  const page = await open("/");
  await settle(page, 1200);
  await jump(page, "article[aria-label=TERVI]");
  const before = await page.evaluate(() => scrollY);
  await page.reload();
  await settle(page, 2500);
  assert.ok(Math.abs((await page.evaluate(() => scrollY)) - before) < 8);
};
checks["an address with an unknown or odd place opens at the top"] = async () => {
  for (const hash of ["#2026", "#nothing", "#a:b"]) {
    const page = await open(`/${hash}`);
    await settle(page, 1500);
    assert.ok((await page.evaluate(() => scrollY)) < 5);
    assert.deepEqual(page.problems, []);
  }
};
checks["the figure stands in front of the name, as a still and as a film"] = async () => {
  const still = await open("/", { films: "off" });
  await settle(still, 1200);
  const picture = await still.evaluate(async () => {
    const figure = document.querySelector(".act-stage .scene-part img");
    await figure.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width: 480, height: 270 });
    const pen = canvas.getContext("2d");
    pen.drawImage(figure, 0, 0, 480, 270);
    const { data } = pen.getImageData(0, 0, 480, 270);
    let solid = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 200) solid++;
    return { share: solid / (480 * 270), after: Boolean(document.querySelector("#hero-name").compareDocumentPosition(figure) & Node.DOCUMENT_POSITION_FOLLOWING), seen: getComputedStyle(figure).opacity };
  });
  assert.ok(picture.share > 0.2 && picture.share < 0.9, `${(picture.share * 100).toFixed(1)}% of the still is covered`);
  assert.deepEqual([picture.after, picture.seen], [true, "1"]);

  /* The canvas is empty again after each frame, so the look at it has to follow the drawing at once. */
  const page = await open("/", { init: () => {
    const draw = WebGLRenderingContext.prototype.drawArrays;
    WebGLRenderingContext.prototype.drawArrays = function (...a) {
      draw.apply(this, a);
      const { width, height } = this.canvas, pixels = new Uint8Array(width * height * 4);
      this.readPixels(0, 0, width, height, this.RGBA, this.UNSIGNED_BYTE, pixels);
      let solid = 0;
      for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 200) solid++;
      window.figure = solid / (width * height);
      WebGLRenderingContext.prototype.drawArrays = draw;
    };
  } });
  await page.waitForFunction(() => window.figure !== undefined && document.querySelector(".act-stage").dataset.figure === "film", null, { timeout: 9000 });
  const share = await page.evaluate(() => window.figure);
  assert.ok(share > 0.2 && share < 0.9, `${(share * 100).toFixed(1)}% of the canvas is covered`);
};
checks["without a graphics card the stills come first, and play starts the films"] = async () => {
  const page = await open("/", { films: null });
  await settle(page, 1500);
  assert.equal(await page.evaluate(() => [...document.querySelectorAll("video")].filter((v) => v.hasAttribute("src")).length), 0);
  await page.locator("#top").getByRole("button", { name: "Play films" }).click();
  const plays = () => document.querySelector(".act-stage").dataset.figure === "film" && document.querySelector("video").currentTime > 0.2;
  await page.waitForFunction(plays, null, { timeout: 12000 });
  await page.reload();
  await page.waitForFunction(plays, null, { timeout: 12000 });
};
checks["large screens get the larger films, and the lighter ones when they do not arrive"] = async () => {
  const file = (page) => page.evaluate(() => document.querySelector("video").currentSrc.split("/").pop());
  const page = await open("/");
  await page.waitForFunction(() => document.querySelector("video").currentTime > 0.2, null, { timeout: 12000 });
  assert.match(await file(page), /^hero-1440p\.mp4$/);
  const slow = await open("/", { never: /hero-1440p\.mp4/ });
  await slow.waitForFunction(() => document.querySelector("video").currentTime > 0.2 && document.querySelector(".act-stage").dataset.figure === "film", null, { timeout: 15000 });
  assert.equal(await file(slow), "hero.mp4");
};
checks["machines with a decoder for AV1 get the films with less data, and the others when one fails"] = async () => {
  for (const broken of [false, true]) {
    const page = await open("/");
    if (broken) await page.route(/-av1\.mp4/, (route) => route.fulfill({ status: 404 }));
    if (await mediaSet(page) !== "footage") return;
    await page.addInitScript(() => { MediaCapabilities.prototype.decodingInfo = async () => ({ supported: true, smooth: true, powerEfficient: true }); });
    await page.reload();
    await page.waitForFunction(() => document.querySelector("video").currentTime > 0.2, null, { timeout: 15000 });
    assert.equal(await page.evaluate(() => document.querySelector("video").currentSrc.split("/").pop()), broken ? "hero-1440p.mp4" : "hero-1440p-av1.mp4");
  }
};
/*
 * Video that was converted with the colour rules of the wrong standard looks right on its own, and jumps when it takes the place of its still.
 * Blue may be further off: next to strong orange the format cannot hold it exactly, and nobody sees it.
 */
checks["every film starts in the colours of its still"] = async () => {
  const page = await open("/", { films: "off" });
  const set = await mediaSet(page);
  const films = (await readdir(new URL(`../public/media/${set}/`, import.meta.url))).filter((f) => f.endsWith(".mp4") && !f.includes("figure"));
  assert.ok(films.length > 14);
  const off = await page.evaluate(async ([names, set]) => {
    const average = (source) => {
      const canvas = new OffscreenCanvas(96, 96).getContext("2d");
      canvas.imageSmoothingQuality = "high";
      canvas.drawImage(source, 0, 0, 96, 96);
      const { data } = canvas.getImageData(0, 0, 96, 96);
      return [0, 1, 2].map((channel) => data.reduce((sum, value, i) => (i % 4 === channel ? sum + value : sum), 0) / 96 / 96);
    };
    const wrong = [];
    for (const name of names) {
      const still = new Image();
      still.src = `/media/${set}/${name.replace(/-(1440p|4k|av1)/g, "").replace("mp4", "webp")}`;
      const film = document.createElement("video");
      film.muted = true;
      film.src = `/media/${set}/${name}`;
      await Promise.all([still.decode(), film.play()]);
      film.pause();
      await new Promise((done) => { film.onseeked = done; film.currentTime = 0; });
      const [a, b] = [average(still), average(film)];
      if (a.some((value, i) => Math.abs(value - b[i]) > [1.5, 1.5, 6][i])) wrong.push(`${name}: still ${a.map(Math.round)}, film ${b.map(Math.round)}`);
      film.removeAttribute("src");
      film.load();
    }
    return wrong;
  }, [films, set]);
  assert.deepEqual(off, []);
};
checks["the figure lies where it is in the whole picture, at every size of the window"] = async () => {
  for (const [width, height] of [[1440, 900], [1024, 768], [2200, 900], [390, 844]]) {
    const page = await open("/", { width, height, films: "off" });
    await settle(page, 4500);
    const off = await page.evaluate(async () => {
      const stage = document.querySelector(".act-stage"), whole = stage.querySelector("[data-hero-poster]"), figure = stage.querySelector(".scene-part img");
      await Promise.all([whole.decode(), figure.decode()]);
      /* Both pictures as the browser shows them, drawn on one canvas. Where the figure is solid, both must be equally dark. */
      const box = whole.getBoundingClientRect(), scale = Math.max(box.width / whole.naturalWidth, box.height / whole.naturalHeight);
      const [px, py] = getComputedStyle(whole).objectPosition.replace(/([+-]) (?=[\d.])/g, "$1").match(/calc\([^)]*\)|\S+/g).map((v) => [/(-?[\d.]+)%/.exec(v)?.[1] / 100 || 0, Number(/(-?[\d.]+)px/.exec(v)?.[1] ?? 0)]);
      const w = whole.naturalWidth * scale, h = whole.naturalHeight * scale, left = box.left + (box.width - w) * px[0] + px[1], top = box.top + (box.height - h) * py[0] + py[1];
      const part = figure.getBoundingClientRect();
      const draw = (paint) => { const c = new OffscreenCanvas(Math.round(part.width), Math.round(part.height)).getContext("2d"); paint(c); return c.getImageData(0, 0, c.canvas.width, c.canvas.height).data; };
      const a = draw((c) => c.drawImage(whole, left - part.left, top - part.top, w, h)), b = draw((c) => c.drawImage(figure, 0, 0, part.width, part.height));
      let sum = 0, count = 0;
      for (let i = 0; i < a.length; i += 4) if (b[i + 3] > 250) { sum += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]); count++; }
      return count ? sum / count : 999;
    });
    assert.ok(off < 14, `${width} x ${height}: ${off.toFixed(1)} apart`);
    await page.context().close();
  }
};
checks["the page runs as a film by itself, and stops when somebody takes over"] = async () => {
  const page = await open("/", { films: "off" });
  await settle(page, 2500);
  const y = () => page.evaluate(() => scrollY);
  await page.getByRole("button", { name: "Watch it as a film" }).click();
  await settle(page, 3000);
  const first = await y();
  await settle(page, 1500);
  assert.ok(first > 200 && (await y()) > first + 80, "it runs");
  await page.keyboard.press("Space");
  const again = page.getByRole("button", { name: "Continue the film" });
  await again.waitFor();
  await settle(page, 300);
  const stop = await y();
  await settle(page, 900);
  assert.ok(Math.abs((await y()) - stop) < 3, "it stands");
  await again.click();
  await settle(page, 5000);
  assert.ok((await y()) > stop + 900, "it goes on, also past the next screen");
  await page.mouse.wheel(0, 100);
  await again.waitFor();
  await page.evaluate(() => window.scrollBy(0, 2 * innerHeight));
  await again.waitFor({ state: "detached" });
  assert.deepEqual(page.problems, []);
};
/* Both shots show the same man. The camera of the first one goes back with that of the second, and the films run in step. */
checks["with film footage, the man stays as he is while the first shot turns into the second"] = async () => {
  /* A window of this width gets the lighter films, which a machine without a graphics card can play in time. */
  const page = await open("/", { width: 1000, height: 640 });
  if ((await mediaSet(page)) !== "footage") return;
  await page.waitForFunction(() => document.querySelector(".act-stage").dataset.figure === "film", null, { timeout: 15000 });
  const sizes = [];
  for (const screens of [0.96, 1.15, 1.3]) {
    await page.evaluate((y) => window.scrollTo(0, y * innerHeight), screens);
    await settle(page, 1600);
    const [first, second, gap] = await page.evaluate(() => {
      const [a, b] = ["hero", "gate"].map((name) => document.querySelector(`[data-film="${name}"]`));
      const size = (film) => new DOMMatrix(getComputedStyle(film.closest("[data-cam]")).transform).a;
      const gap = Math.abs(a.currentTime - b.currentTime);
      return [size(a), size(b), Math.min(gap, a.duration - gap)];
    });
    sizes.push(first / second);
    assert.ok(gap < 0.5, `the films are ${gap.toFixed(2)} s apart at ${screens} screens`);
  }
  for (const size of sizes) assert.ok(Math.abs(size / sizes[0] - 1) < 0.012, `sizes ${sizes.map((v) => v.toFixed(4))}`);
};
checks["on a thin line or with a data saver the stills come first, and play starts the films"] = async () => {
  for (const connection of [{ effectiveType: "3g", downlink: 0.4 }, { effectiveType: "4g", downlink: 10, saveData: true }]) {
    const page = await open("/projects/tervi", { films: null, init: `Object.defineProperty(navigator, "connection", { value: ${JSON.stringify(connection)} })` });
    await settle(page, 1500);
    assert.equal(await page.evaluate(() => [...document.querySelectorAll("video")].filter((v) => v.hasAttribute("src")).length), 0);
    await page.getByRole("contentinfo").getByRole("button", { name: "Play films" }).evaluate((button) => button.click());
    await page.waitForFunction(() => document.querySelector("video").currentTime > 0.2, null, { timeout: 12000 });
  }
};
checks["the page can be read when its stylesheet does not arrive"] = async () => {
  const page = await open("/", { init: () => new MutationObserver((list) => { for (const { addedNodes } of list) for (const n of addedNodes) if (n.rel === "stylesheet") n.remove(); }).observe(document, { childList: true, subtree: true }) });
  await settle(page, 2500);
  assert.deepEqual(page.problems.filter((p) => p.startsWith("uncaught")), []);
  assert.ok(await page.locator("article").getByRole("heading", { name: "WeatherGPT", exact: true }).isVisible());
};
checks["coming back to the tab does not move the page"] = async () => {
  const page = await open("/");
  await settle(page, 1500);
  await page.keyboard.press("Tab");
  const link = page.getByRole("link", { name: "View project WeatherGPT" });
  await link.focus();
  await settle(page, 1300);
  /* What a browser reports when the visitor leaves the tab and returns: the same link again. */
  await link.evaluate((e) => { document.hasFocus = () => false; e.dispatchEvent(new FocusEvent("focusout", { bubbles: true })); delete document.hasFocus; });
  await page.evaluate(() => window.scrollTo(0, 0));
  await settle(page, 1200);
  await link.evaluate((e) => e.dispatchEvent(new FocusEvent("focusin", { bubbles: true })));
  await settle(page, 1200);
  assert.ok((await page.evaluate(() => scrollY)) < 5);
};
checks["trips between pages leave nothing behind"] = async () => {
  const page = await open("/");
  const cdp = await page.context().newCDPSession(page);
  const nodes = async () => { await cdp.send("HeapProfiler.collectGarbage"); await settle(page, 300); return cdp.send("Memory.getDOMCounters"); };
  const trip = async () => {
    await settle(page, 900);
    await page.evaluate(() => window.next.router.push("/projects/tervi"));
    await page.getByRole("heading", { level: 1, name: "TERVI" }).waitFor();
    await settle(page, 900);
    await page.evaluate(() => window.next.router.push("/"));
    await page.locator("#about").waitFor({ state: "attached" });
    await scrollThrough(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await settle(page, 900);
  };
  for (let i = 0; i < 3; i++) await trip();
  const before = await nodes();
  for (let i = 0; i < 3; i++) await trip();
  const after = await nodes();
  assert.ok(after.nodes - before.nodes < 1500 && after.jsEventListeners - before.jsEventListeners < 60, JSON.stringify({ before, after }));
};
checks["phone menu opens, navigates and closes"] = async () => {
  const page = await open("/", { width: 390, height: 844 });
  await settle(page, 1600);
  await page.getByRole("button", { name: "Menu" }).click();
  await settle(page, 900);
  await page.getByRole("dialog").getByRole("link", { name: "Resume" }).click();
  await arrive(page, "resume");
  assert.equal(await page.getByRole("dialog").count(), 0);
  await settle(page, 300);
  await page.evaluate(() => window.scrollBy(0, -200));
  await settle(page);
  await page.getByRole("button", { name: "Menu" }).click();
  await page.keyboard.press("Escape");
  assert.equal(await page.getByRole("dialog").count(), 0);
};
checks["menu links work in a narrow window with a mouse"] = async () => {
  const page = await open("/", { width: 900, height: 800 });
  await settle(page, 1600);
  await page.getByRole("button", { name: "Menu" }).click();
  await settle(page, 900);
  await page.getByRole("dialog").getByRole("link", { name: "Resume" }).click();
  await arrive(page, "resume");
};
checks["a first visit on a project page loads its film and skips the boot screen"] = async () => {
  const page = await open("/projects/weathergpt", { booted: false });
  assert.equal(await page.evaluate(() => document.documentElement.dataset.boot), "done");
  await page.getByRole("heading", { level: 1, name: "WeatherGPT" }).waitFor();
  await page.waitForFunction(() => document.querySelector("video").currentTime > 0.2, null, { timeout: 12000 });
};
checks["project card opens its page with a transition, and back works"] = async () => {
  const page = await open("/");
  await settle(page);
  await jump(page, "article[aria-label=TERVI] a[href='/projects/tervi'].btn");
  await page.locator("article[aria-label=TERVI] a[href='/projects/tervi'].btn").click();
  await page.waitForURL("**/projects/tervi");
  await page.getByRole("heading", { level: 1, name: "TERVI" }).waitFor();
  await settle(page, 1300);
  assert.ok((await page.evaluate(() => scrollY)) < 5, "starts at the top");
  assert.equal(await page.locator(".curtain").evaluate((e) => getComputedStyle(e).visibility), "hidden");
  await page.getByRole("link", { name: "All projects" }).click();
  await page.waitForFunction(() => location.pathname === "/" && document.getElementById("projects"), null, { timeout: 6000 });
  await arrive(page, "projects");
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
const selected = (page) => page.locator("#gallery [aria-live] p").textContent();
checks["the main projects show their evidence, and its links stay on the page"] = async () => {
  for (const slug of ["weathergpt", "tervi", "ue-trust", "smart-resort-360"]) {
    const html = await (await fetch(`${BASE}/projects/${slug}`)).text();
    for (const text of ["What this does not show", "Tests that pass", "Decisions and their price", "Results and method", "<table", "<pre"]) assert.ok(html.includes(text), `${slug}: ${text}`);
  }
  const page = await open("/projects/weathergpt", { width: 390, height: 844 });
  for (const [name, id] of [["Results and method", "results"], ["Tests and decisions", "tests"], ["Known limits", "limits"]]) {
    await page.getByRole("navigation", { name: "On this page" }).getByRole("link", { name }).click();
    await page.waitForFunction((i) => { const y = document.getElementById(i).getBoundingClientRect().top; return y > -20 && y < 200; }, id);
  }
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, "nothing is wider than a phone");
};
checks["the short version: resume, GitHub and the four projects, with and without JavaScript"] = async () => {
  for (const javaScriptEnabled of [true, false]) {
    const page = await open("/short", { width: 390, height: 844, javaScriptEnabled });
    for (const name of ["Resume (PDF)", "GitHub", "LinkedIn", "Email"]) {
      const box = await page.locator("main").getByRole("link", { name, exact: true }).boundingBox();
      assert.ok(box && box.y + box.height < 844, `${name} is on the first screen`);
    }
    assert.equal(await page.locator("main h3").count(), 4);
    assert.equal(await page.locator("video").count(), 0);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  }
};
checks["pictures are there before their scene is, and a failed one gets a second try"] = async () => {
  const page = await open("/");
  let refused = 0;
  await page.route("**/pictures/media/**/tech-*", (route) => (refused++ ? route.continue() : route.abort()));
  await page.reload();
  /* Nobody scrolls. Every picture this window can show arrives all the same. */
  await page.waitForFunction(() => [...document.images].every((i) => !i.getClientRects().length || (i.complete && i.naturalWidth)), null, { timeout: 20000 });
  assert.ok(refused > 1);
};
checks["every size of every picture exists"] = async () => {
  const sources = new Set();
  for (const path of ["/", ...slugs.map((s) => `/projects/${s}`)]) for (const [url] of (await (await fetch(BASE + path)).text()).matchAll(/\/(?:pictures|images|media)\/[^\s"&,]+\.webp/g)) sources.add(url);
  assert.ok(sources.size > 200, `${sources.size}`);
  const bad = [];
  for (const url of sources) if ((await fetch(BASE + url, { method: "HEAD" })).status !== 200) bad.push(url);
  assert.deepEqual(bad, []);
};
checks["gallery: drag, throw, press, buttons and arrow keys select a screen"] = async () => {
  const page = await open("/");
  await jump(page, "#gallery ul");
  await page.locator("#gallery [data-ready=true]").waitFor();
  assert.equal(await selected(page), "Assistant with its sources");
  const box = await page.locator("#gallery [role=group]").boundingBox();
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + 1000, y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(box.x + 1000 - i * 70, y);
  await page.mouse.up();
  await settle(page, 1700);
  assert.notEqual(await selected(page), "Assistant with its sources", "a throw selects another screen");
  assert.equal(new URL(page.url()).pathname, "/", "a drag is not a click");
  const centred = await page.locator("#gallery li a[aria-current=true]").evaluate((e) => { const r = e.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - innerWidth / 2); });
  assert.ok(centred < 4, `rests ${centred}px from the middle`);
  for (let i = 0; i < 9; i++) await page.locator("#gallery [role=group]").press("ArrowLeft");
  await settle(page, 1300);
  assert.equal(await selected(page), "Weather map, here with temperature");
  assert.ok(await page.getByRole("button", { name: "Previous screen" }).getAttribute("aria-disabled"));
  await page.getByRole("button", { name: "Next screen" }).click(); await settle(page, 1100);
  assert.equal(await selected(page), "Assistant with its sources");
  await page.mouse.click(1380, y); await settle(page, 1300);
  assert.equal(await selected(page), "Strategy backtest", "pressing a neighbour selects it");
  await page.getByRole("link", { name: "Open TERVI" }).click();
  await page.waitForURL("**/projects/tervi");
};
checks["gallery: the picture in the middle opens its project"] = async () => {
  const page = await open("/");
  await jump(page, "#gallery ul");
  await page.locator("#gallery [data-ready=true]").waitFor();
  await settle(page, 900);
  const box = await page.locator("#gallery [role=group]").boundingBox();
  await page.mouse.click(720, box.y + box.height / 2);
  await page.waitForURL("**/projects/weathergpt");
};
checks["gallery: finger drag on a phone"] = async () => {
  const page = await open("/", { width: 390, height: 844 });
  await jump(page, "#gallery ul");
  await page.locator("#gallery [data-ready=true]").waitFor();
  const box = await page.locator("#gallery [role=group]").boundingBox();
  const touch = await page.context().newCDPSession(page);
  const send = (type, x) => touch.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: box.y + 100 }] });
  await send("touchStart", 330);
  for (let x = 300; x > 80; x -= 30) await send("touchMove", x);
  await send("touchEnd");
  await settle(page, 1700);
  assert.notEqual(await selected(page), "Assistant with its sources");
};
checks["technologies: pointer and keyboard show where a tool was used"] = async () => {
  const page = await open("/");
  await jump(page, "#technologies dl");
  await settle(page, 1500);
  const panel = page.locator("#technologies [aria-live]");
  await page.getByRole("button", { name: "MongoDB", exact: true }).hover();
  await panel.getByText("one atomic update").waitFor();
  await page.mouse.move(5, 5);
  await panel.getByRole("heading", { name: "React" }).waitFor();
  await page.getByRole("button", { name: "C++", exact: true }).press("Enter");
  await panel.getByRole("link", { name: "UE-Trust" }).waitFor();
  await page.getByRole("button", { name: "Docker", exact: true }).focus();
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "UE-Trust", "the panel follows the list");
};
checks["contact form: validation, honest failure, delivery"] = async () => {
  const page = await open("/");
  await jump(page, "#contact form");
  await settle(page, 1200);
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByText("Enter your name.").waitFor();
  assert.equal(await page.evaluate(() => document.activeElement.name), "name");
  await page.getByLabel("Name", { exact: true }).fill("Test Visitor");
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.com");
  await page.getByLabel("Message", { exact: true }).fill("A message used by the automated check.");
  await page.route("**/api/contact", (r) => r.fulfill({ status: 503, json: { ok: false, code: "not_configured" } }));
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByText("nothing was sent").waitFor();
  assert.match(await page.getByRole("link", { name: "Send it from your own email app" }).getAttribute("href"), /^mailto:.+A%20message/);
  assert.equal(await page.getByText("Message delivered").count(), 0);
  /* The live site hands the message on to FormSubmit, which says when the mailbox is not confirmed yet. */
  await page.unroute("**/api/contact");
  await page.route("**/api/contact", (r) => r.fulfill({ json: { ok: true, forward: { url: "https://formsubmit.co/ajax/someone@example.com", body: { name: "Test Visitor" } } } }));
  let answer = { success: "false", message: "This form needs Activation." }, sent;
  await page.route("https://formsubmit.co/**", (r) => { sent = r.request().postDataJSON(); return r.fulfill({ json: answer, headers: { "Access-Control-Allow-Origin": "*" } }); });
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByText("not confirmed yet").waitFor();
  assert.equal(await page.getByText("Message delivered").count(), 0);
  assert.equal(sent.name, "Test Visitor");
  answer = { success: "true" };
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByText("Message delivered").waitFor();
};
checks["contact API rejects bad input"] = async () => {
  const post = (body) => fetch(`${BASE}/api/contact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: typeof body === "string" ? body : JSON.stringify(body) });
  assert.equal((await post("not json")).status, 400);
  assert.equal((await post({ name: "", email: "x", message: "short" })).status, 422);
  assert.equal((await post("x".repeat(30000))).status, 413);
  assert.equal((await post({ name: "Bot", email: "bot@example.com", message: "Buy something now", website: "spam" })).status, 400);
  assert.equal((await fetch(`${BASE}/api/contact`)).status, 405);
  assert.equal((await fetch(`${BASE}/api/contact`, { method: "POST", headers: { Origin: "https://example.org", "Content-Type": "application/json" }, body: "{}" })).status, 403);
  assert.equal((await fetch(`${BASE}/api/contact`, { method: "POST", headers: { "Content-Type": "text/plain" }, body: "{}" })).status, 415);
};
checks["resume downloads as a PDF"] = async () => {
  const page = await open("/");
  await settle(page, 2200);
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download resume" }).first().click()]);
  assert.equal(download.suggestedFilename(), "Purvajit-Patil-Resume.pdf");
  const pdf = Buffer.from(await (await fetch(`${BASE}/Purvajit-Patil-Resume.pdf`)).arrayBuffer());
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  /* Everybody can read this file, so it must not hold the phone number of the private copy. */
  const parts = [...pdf.toString("latin1").matchAll(/stream\r?\n/g)].map((m) => { try { return inflateSync(pdf.subarray(m.index + m[0].length)).toString("latin1"); } catch { return ""; } });
  /* The letters are stored as numbers, and a table for each font says which letter a number means. Every text is read with every table. */
  const tables = parts.filter((t) => t.includes("beginbfchar")).map((t) => new Map([...t.matchAll(/<(\w{4})> <(\w+)>/g)].map(([, code, letters]) => [parseInt(code, 16), String.fromCharCode(...letters.match(/.{4}/g).map((l) => parseInt(l, 16)))])));
  const escapes = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" };
  const shown = parts.filter((t) => t.includes(" Tf ")).flatMap((t) => [...t.matchAll(/\[((?:\((?:\\[^]|[^\\)])*\)|[^\]])*)\]\s*TJ/g)]).map(([, line]) =>
    [...line.matchAll(/\(((?:\\[^]|[^\\)])*)\)/g)].map(([, s]) => s.replace(/\\(\d{1,3}|[^])/g, (_, c) => (/\d/.test(c) ? String.fromCharCode(parseInt(c, 8)) : escapes[c] ?? c))).join(""));
  const texts = tables.map((table) => shown.map((s) => (s.match(/[^]{2}/g) ?? []).map((c) => table.get(c.charCodeAt(0) * 256 + c.charCodeAt(1)) ?? "").join("")).join("\n"));
  assert.ok(texts.some((t) => t.includes("Vidyapeeth")), "the text of the resume was read");
  assert.ok(texts.some((t) => t.includes("purvajit.online")), "the resume links to this site");
  for (const t of texts) assert.doesNotMatch(t, /\+\d{2}|\d{10}/);
};
checks["the resume rolls up like credits, and its buttons stay"] = async () => {
  for (const [width, height, stays] of [[1440, 900, true], [1366, 650, true], [390, 844, false]]) {
    const page = await open("/", { width, height });
    await settle(page, 1500);
    assert.deepEqual(await page.locator("#resume h3").allTextContents(), ["Education", "Projects", "Open source", "Skills", "Achievements", "Looking for"]);
    const button = page.locator("#resume").getByRole("link", { name: "Download PDF" }), last = page.locator("#resume").getByText("Research and software internships");
    const go = async (screens) => { await page.evaluate((s) => window.scrollTo({ top: document.querySelector("#resume > [data-rest]").getBoundingClientRect().top + scrollY + s * innerHeight, behavior: "instant" }), screens); await settle(page, 1400); };
    await go(0);
    const before = await button.boundingBox(), low = await last.boundingBox();
    await go(1.95);
    const after = await button.boundingBox(), high = await last.boundingBox();
    assert.ok(low.y > height, `the last line waits below the screen, ${width}`);
    assert.ok(high.y > 0 && high.y + high.height < height, `the last line comes up, ${width}: ${high.y}`);
    if (stays) assert.ok(Math.abs(after.y - before.y) < 1, `${width}: ${before.y} and ${after.y}`);
    await page.context().close();
  }
};
checks["back to top"] = async () => {
  const page = await open("/");
  await jump(page, "footer .btn");
  await page.getByRole("button", { name: "Return to top" }).click();
  await page.waitForFunction(() => scrollY < 5, null, { timeout: 6000 });
};
checks["custom cursor changes with what is under it"] = async () => {
  const page = await open("/");
  await jump(page, "article a[data-cursor=view]");
  await settle(page, 900);
  await page.mouse.move(300, 200);
  const box = await page.locator("article a[data-cursor=view]").first().boundingBox();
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
  await page.getByText("I build software that shows its work.").waitFor();
  assert.equal(await page.locator(".boot").isVisible(), false);
  assert.ok(await page.locator("article").getByRole("heading", { name: "WeatherGPT", exact: true }).isVisible());
};
checks["keyboard: skip link and visible focus"] = async () => {
  const page = await open("/");
  await settle(page, 1500);
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "Skip to content");
  await page.keyboard.press("Tab");
  assert.notEqual(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), "none");
};
checks["keyboard: a link in a scene that has not opened brings its scene on the screen"] = async () => {
  const page = await open("/");
  await settle(page, 1500);
  await page.keyboard.press("Tab");
  for (const name of ["View project UE-Trust", "View project WeatherGPT"]) {
    await page.getByRole("link", { name }).focus();
    await settle(page, 1300);
    const seen = await page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return document.activeElement.contains(hit); });
    assert.ok(seen, name);
  }
};
checks["search engines: titles, descriptions, sitemap, robots, preview image"] = async () => {
  const home = await (await fetch(BASE)).text();
  for (const tag of ["<title>", 'name="description"', 'property="og:image"', 'rel="canonical"', "application/ld+json"]) assert.ok(home.includes(tag), tag);
  assert.equal(((await (await fetch(`${BASE}/sitemap.xml`)).text()).match(/<loc>/g) ?? []).length, slugs.length + 2);
  assert.match(await (await fetch(`${BASE}/robots.txt`)).text(), /Sitemap:/);
  const seen = { title: new Set(), description: new Set() };
  for (const path of ["/", "/short", ...slugs.map((s) => `/projects/${s}`)]) {
    const page = await (await fetch(BASE + path)).text();
    const tag = (pattern) => page.match(pattern)?.[1];
    const title = tag(/<title>([^<]+)/), description = tag(/name="description" content="([^"]+)/);
    assert.ok(title.includes("Purvajit Patil") && title.length < 85, title);
    assert.ok(description.length > 60 && description.length < 200, `${path}: ${description.length} characters`);
    for (const [kind, text] of Object.entries({ title, description })) { assert.ok(!seen[kind].has(text), text); seen[kind].add(text); }
    assert.equal(new URL(tag(/rel="canonical" href="([^"]+)/)).pathname, path);
    assert.equal(page.match(/<h1/g).length, 1);
    const image = await fetch(BASE + new URL(tag(/property="og:image" content="([^"]+)/)).pathname);
    assert.equal(image.headers.get("content-type"), "image/jpeg", path);
    const kinds = JSON.parse(tag(/<script type="application\/ld\+json">(.*?)<\/script>/))["@graph"].map((item) => item["@type"]);
    assert.ok(["WebSite", "Person", path.startsWith("/projects/") ? "BreadcrumbList" : "ProfilePage"].every((kind) => kinds.includes(kind)), `${path}: ${kinds}`);
  }
  assert.match(home, /<h1[^>]*>.*?Purvajit<\/span><\/span> <span/);
  assert.match(await (await fetch(`${BASE}/nothing-here`)).text(), /name="robots" content="noindex/);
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

const only = process.argv.slice(2);
const queue = Object.entries(checks).filter(([name]) => !only.length || only.some((part) => name.includes(part)));
const worker = async () => {
  for (let job = queue.shift(); job; job = queue.shift()) {
    const [name, run] = job;
    const start = Date.now();
    const contexts = [];
    try { await opened.run(contexts, run); results.push([true, name]); console.log(`ok    ${name} (${Date.now() - start} ms)`); }
    catch (error) { results.push([false, name]); console.log(`FAIL  ${name}\n      ${String(error.message).split("\n").slice(0, 12).join("\n      ")}`); }
    /* A page that stays open keeps its film running and slows the next check down. */
    await Promise.all(contexts.map((c) => c.close().catch(() => {})));
  }
};
await Promise.all(Array.from({ length: Number(process.env.WORKERS) || 2 }, worker));
await browser.close();
const failed = results.filter(([ok]) => !ok).length;
console.log(`\n${results.length - failed} of ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
