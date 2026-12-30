import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  /* 2560 is for the many screens between Full HD and 4K. A picture that is larger than needed only takes longer to unpack. */
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 82, 90], deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 2560, 3840] },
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
        source: "/media/(.*)",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default config;
