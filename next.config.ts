import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components adds Suspense requirements around session reads.
  // This MVP renders auth-aware pages dynamically instead.
  cacheComponents: false,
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
