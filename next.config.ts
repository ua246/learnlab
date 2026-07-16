import type { NextConfig } from "next";

const devOrigin = process.env.LEARNLAB_DEV_ORIGIN?.trim();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: devOrigin ? [devOrigin] : [],
};

export default nextConfig;
