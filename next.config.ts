import type { NextConfig } from "next";
const production = process.env.NODE_ENV === "production";
const scriptSrc = production
  ? "'self' 'unsafe-inline'"
  : "'self' 'unsafe-inline' 'unsafe-eval'";
const csp = [
  "default-src 'self'",
  `script-src ${scriptSrc}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.tile.openstreetmap.org https://*.openstreetmap.org https://lh3.googleusercontent.com",
  "font-src 'self' data:",
  "connect-src 'self' https://*.openstreetmap.org",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  production ? "upgrade-insecure-requests" : "",
]
  .filter(Boolean)
  .join("; ");
const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(self), payment=(), usb=()",
  },
  ...(production
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];
const privateApiPrefixes = [
  "admin",
  "conversations",
  "messages",
  "notifications",
  "notification-preferences",
  "profile",
  "settings",
  "stay-requests",
  "travel-plans",
  "trips",
  "wishlist",
  "saved-searches",
  "recent-searches",
  "host-application",
  "host",
] as const;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 86400,
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      ...privateApiPrefixes.map((prefix) => ({
        source: `/api/${prefix}/:path*`,
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
        ],
      })),
    ];
  },
};
export default nextConfig;
