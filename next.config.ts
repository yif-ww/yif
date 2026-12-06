import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 70 is used by the hero portraits; 75 is the Next.js default.
    qualities: [70, 75],
  },
  async redirects() {
    return [
      {
        source: "/yoruba-world-day-2026",
        destination: "/events/yoruba-world-day-2026",
        permanent: false,
      },
      {
        source: "/ywd2026",
        destination: "/events/yoruba-world-day-2026",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
