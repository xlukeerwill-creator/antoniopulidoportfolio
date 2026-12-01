import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  async redirects() {
    return [
      {
        source: "/thoughts/the-lawyer-learning-to-code",
        destination: "/blog/on-being-a-beginner-again",
        permanent: true,
      },
      { source: "/thoughts", destination: "/blog", permanent: true },
      { source: "/thoughts/:slug", destination: "/blog/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
