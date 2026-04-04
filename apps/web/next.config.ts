import "@sra/env/web";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  serverExternalPackages: ["nodemailer"],
};

export default nextConfig;
