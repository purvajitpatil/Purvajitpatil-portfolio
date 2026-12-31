/* Tells Bing and the other search engines of indexnow.org that the site has changed. Runs after each production build, and never stops one. */
import { readdir, readFile } from "node:fs/promises";

const site = process.env.NEXT_PUBLIC_SITE_URL;
if (process.env.VERCEL_ENV === "production" && site) {
  try {
    const root = new URL("../public/", import.meta.url);
    /* The file proves that the message comes from the owner of the site. It is public. */
    const file = (await readdir(root)).find((name) => /^[0-9a-f]{32}\.txt$/.test(name));
    const key = (await readFile(new URL(file, root), "utf8")).trim();
    const urlList = [...(await (await fetch(`${site}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)/g)].map(([, url]) => url);
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(site).host, key, urlList }), signal: AbortSignal.timeout(10_000),
    });
    console.log(`IndexNow: ${response.status} for ${urlList.length} pages`);
  } catch (error) {
    console.log("IndexNow: not reached,", String(error));
  }
}
