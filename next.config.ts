import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Badge dev di pojok menutupi navigasi bawah empat kolom di layar 360 px; error tetap tampil.
  devIndicators: false,
  partialPrefetching: true,
  images: {
    // 90 untuk gambar diam Nusa (components/nusa/outfit-still.tsx) yang garis tepinya mudah pecah.
    qualities: [75, 90],
  },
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
