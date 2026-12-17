import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.209"],
  async redirects() {
    return [
      {
        source: "/testify",
        destination: "/testifying",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
