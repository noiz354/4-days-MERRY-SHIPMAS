import type { NextConfig } from "next";
import withSerwistInit from "@serwist/next";

const withSerwist = withSerwistInit({
  swSrc: "app/sw.ts",
  swDest: "public/sw.js",
  // Dev runs `next dev --webpack`: the Serwist webpack plugin does not support Turbopack yet.
  disable: process.env.NODE_ENV === "development",
});

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  // Windows Chrome (CDP on :9227) reaches the WSL dev server by IP, not localhost.
  allowedDevOrigins: ["172.24.20.69", "10.255.255.254", "localhost"],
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
