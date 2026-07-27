import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  // www and apex were both resolving to this app with no redirect between
  // them, so Google (and every visitor's browser) saw the identical site
  // live at two different URLs — duplicate content, split link equity,
  // and an ambiguous canonical signal. zfcanada.com (no www) is the
  // canonical domain (see src/config/site.ts), so www permanently
  // redirects here. This only matches when the request's Host header is
  // literally www.zfcanada.com, so local dev / preview URLs are unaffected.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.zfcanada.com" }],
        destination: "https://zfcanada.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
