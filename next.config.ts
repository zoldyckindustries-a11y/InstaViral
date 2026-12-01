import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // links antigos da V2 continuam funcionando
  async redirects() {
    return [
      { source: "/v2", destination: "/", permanent: false },
      { source: "/v2/:path*", destination: "/:path*", permanent: false },
    ];
  },
};

export default nextConfig;
