/*
 * Makes every picture of the site in the widths that screens ask for, and writes down how wide the originals are.
 * Run it after a picture was added or changed: npm run pictures
 */
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { widths } from "../src/lib/widths.mjs";

const root = fileURLToPath(new URL("../public/", import.meta.url));
const found = {};
await rm(join(root, "pictures"), { recursive: true, force: true });
for (const folder of ["images/projects", "media/footage", "media/original"]) {
  for (const file of (await readdir(join(root, folder), { recursive: true })).sort()) {
    if (!file.endsWith(".webp") || file.endsWith("-figure.webp")) continue;
    const path = `/${folder}/${file.replaceAll("\\", "/")}`;
    const { width } = await sharp(root + path).metadata();
    found[path] = width;
    for (const w of widths.filter((w) => w < width)) {
      const out = join(root, "pictures", path.replace(/\.webp$/, `-${w}.webp`));
      await mkdir(dirname(out), { recursive: true });
      await sharp(root + path).resize(w).webp({ quality: 84, effort: 6, smartSubsample: true }).toFile(out);
    }
  }
}
/* Previews of the project pages in messengers and social networks, from the first picture of each project */
const covers = [...(await readFile(new URL("../src/data/projects.ts", import.meta.url), "utf8")).matchAll(/cover: shot\("([^"]+)", "([^"]+)"/g)];
await mkdir(join(root, "share"), { recursive: true });
for (const [, slug, file] of covers) await sharp(join(root, "images/projects", slug, `${file}.webp`)).resize(1200, 630, { position: "top" }).jpeg({ quality: 84, mozjpeg: true }).toFile(join(root, "share", `${slug}.jpg`));

await writeFile(new URL("../src/data/pictures.json", import.meta.url), `${JSON.stringify(found, null, 1)}\n`);
console.log(`${Object.keys(found).length} pictures`);
