import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["server", "*.ngrok-free.app", "*.ngrok-free.dev"],
};

export default nextConfig;
