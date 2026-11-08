import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  eslint: {
    // ESLint issues are caught by IDE/CI; don't block Vercel builds
    ignoreDuringBuilds: false,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.esewa.com.np" },
      { protocol: "https", hostname: "**.khalti.com" },
      { protocol: "https", hostname: "**.fonepay.com" },
    ],
  },
  // Required for Prisma on Vercel serverless
  serverExternalPackages: ["@prisma/client", "prisma"],
};

export default nextConfig;
