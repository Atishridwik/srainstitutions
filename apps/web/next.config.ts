import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ['@sra/platform'],
  serverExternalPackages: ["better-sqlite3", "pg"],
  images: { qualities: [75, 90] },
  devIndicators: false,
  async redirects() {
    return ["/auth/:path*", "/dashboard/:path*"].map(source => ({ source, destination: "/", permanent: false }));
  },
};

export default nextConfig;
