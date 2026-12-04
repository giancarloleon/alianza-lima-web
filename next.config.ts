import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org', // Aquí le damos permiso a Wikipedia
      },
    ],
  },
  experimental: {
    agentFeedback: true,
    // El CSS va dentro del HTML: no hay una petición que bloquee el primer pintado
    // (PageSpeed: «Solicitudes que bloquean el renderizado», ~600 ms en móvil).
    inlineCss: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;