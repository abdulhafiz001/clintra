import type { NextConfig } from "next";

const cloudinaryCloudName = process.env.CLOUDINARY_CLOUD_NAME;

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/c/:slug/book",
        destination: "/clinic/:slug",
        permanent: true,
      },
      {
        source: "/d/:slug/book",
        destination: "/doctor/:slug",
        permanent: true,
      },
      {
        source: "/c/:slug",
        destination: "/clinic/:slug",
        permanent: true,
      },
      {
        source: "/d/:slug",
        destination: "/doctor/:slug",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        // The standalone chat widget is intentionally frameable by third-party sites.
        source: "/embed/:path*",
        headers: [{ key: "Content-Security-Policy", value: "frame-ancestors *" }],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      // Uploaded clinic/doctor images are served from the configured Cloudinary cloud only.
      ...(cloudinaryCloudName
        ? [
            {
              protocol: "https" as const,
              hostname: "res.cloudinary.com",
              pathname: `/${cloudinaryCloudName}/**`,
            },
          ]
        : []),
    ],
  },
};

export default nextConfig;
