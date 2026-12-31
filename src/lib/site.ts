const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/$/, "");

/** Every page names the site in its preview. What a page sets itself replaces all of this, so it has to be added again there. */
export const shared = { type: "website", siteName: "Purvajit Patil", locale: "en_IN" } as const;
