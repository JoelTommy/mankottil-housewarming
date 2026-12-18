import type { NextConfig } from "next";

// Dev and production builds keep separate output folders so a running
// dev server (preview) and `next build` never overwrite each other.
const nextConfig: NextConfig = {
  allowedDevOrigins: ["*.vercel.run"],
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
};

export default nextConfig;
