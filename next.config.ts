import type { NextConfig } from "next";
import withSerwistInit from "@serwist/next";

const withSerwist = withSerwistInit({
  swSrc: "app/sw.ts",
  swDest: "public/sw.js",
  // Dev runs `next dev --webpack`: the Serwist webpack plugin does not support Turbopack yet.
  disable: process.env.NODE_ENV === "development",
  // B4-02 precache budget <10 MB: heavy lazy assets are runtime CacheFirst, not precached.
  // `exclude` filters webpack assets; public/ files come from globPublicPatterns.
  maximumFileSizeToCacheInBytes: 1 * 1024 * 1024,
  exclude: [
    /ort.*\.mjs$/,
    /.*\.wasm$/,
  ],
  globPublicPatterns: [
    "**/*.{js,css,html,svg,png,jpg,woff2,webmanifest,json}",
    "!models/**",
    "!**/*.wasm",
    "!**/ort*.mjs",
  ],
});

const devOrigin = process.env.DEV_ORIGIN;
// Subpath mount (empty = root, deployment default). `/trippack` is for the
// shared-hostname VPS: Caddy strips `/trippack` before proxying to the app,
// so the app itself still serves at root paths. Client code prefixes fetch
// URLs with NEXT_PUBLIC_BASE_PATH (see lib/api.ts).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  ...(basePath ? { basePath } : {}),
  output: "standalone",
  // Single compression layer: Caddy (deploy/Caddyfile) owns `encode zstd gzip`.
  compress: false,
  reactStrictMode: true,
  // Windows Chrome (CDP on :9227) reaches the WSL dev server by IP, not localhost.
  allowedDevOrigins: devOrigin ? [devOrigin, "localhost"] : ["localhost"],
  serverExternalPackages: ["postgres", "web-push"],
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "recharts",
      "date-fns",
      "@lobehub/icons",
      "antd",
      "radix-ui",
    ],
  },
};

export default withSerwist(nextConfig);
