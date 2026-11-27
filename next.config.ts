import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [{ source: "/", destination: "/accueil", permanent: false }];
  },
  cacheComponents: true,
  experimental: {
    // Dépôt de preuves par action serveur : l’API accepte 25 Mo par fichier.
    serverActions: { bodySizeLimit: "26mb" },
  },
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
