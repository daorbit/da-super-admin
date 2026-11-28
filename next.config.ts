import type { NextConfig } from "next";
import { securityHeaders } from "./src/config/security-headers";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  transpilePackages: ["@da-orbit/platform-connector"],
  serverExternalPackages: ["mongoose"],
  experimental: {
    staleTimes: { dynamic: 120, static: 300 },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
