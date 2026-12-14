import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["127.0.0.1"],
  async rewrites() {
    // Never proxy production requests to the frontend container's localhost.
    const configured = process.env.NEXT_PUBLIC_API_URL?.split(',').map(s => s.trim()).filter(Boolean);
    const backend = (process.env.API_PROXY_URL || configured?.[0] || 'http://127.0.0.1:3001')
      .replace(/\/(api\/?)?$/, '');
    return [{ source: '/api/:path*', destination: `${backend}/api/:path*` }];
  },
};

export default nextConfig;
