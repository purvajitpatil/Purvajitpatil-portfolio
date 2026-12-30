import type { NextConfig } from "next";
import { widths } from "./src/lib/widths.mjs";

const config: NextConfig = {
  poweredByHeader: false,
  /* The sizes are made by scripts/pictures.mjs. src/lib/pictures.ts finds them. */
  images: { loader: "custom", loaderFile: "./src/lib/pictures.ts", imageSizes: [], deviceSizes: [...widths, 3840] },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/(media|pictures|images)/(.*)",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default config;
