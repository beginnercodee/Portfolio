import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60,
  },
  async redirects() {
    return [
      {
        source: '/resume.pdf',
        destination: '/Jamal_Nadeem_Resume.pdf',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
