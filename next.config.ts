import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The menopause companion front-door test is one static HTML file, so the
  // same file can also be previewed as a Claude artifact. Serve it at a clean URL.
  rewrites: async () => [
    { source: "/companion", destination: "/companion/index.html" },
    { source: "/companion/privacy", destination: "/companion/privacy.html" },
  ],
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
};

export default nextConfig;
