import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old presentation bookmarks return to the existing sign-in flow.
  async redirects() {
    return [{source:'/sobre/:path*',destination:'/login',permanent:true}];
  },
};

export default nextConfig;
