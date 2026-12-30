/* Renders public/Purvajit-Patil-Resume.pdf and the social preview image from their HTML sources. */
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";

const at = (p) => new URL(`../${p}`, import.meta.url);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(at("resume/resume.html").href);
await page.pdf({ path: fileURLToPath(at("public/Purvajit-Patil-Resume.pdf")), format: "A4", preferCSSPageSize: true, printBackground: true, tagged: true });
await page.goto(at("scripts/og.html").href, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: fileURLToPath(at("src/app/opengraph-image.jpg")), type: "jpeg", quality: 84 });
await browser.close();
