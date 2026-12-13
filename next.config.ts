import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Badge dev di pojok menutupi navigasi bawah empat kolom di layar 360 px; error tetap tampil.
  devIndicators: false,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
