import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: { cpus: 1, webpackBuildWorker: false },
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
