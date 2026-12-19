import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Run `npm run lint` yourself; a lint warning should not block a deploy.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
