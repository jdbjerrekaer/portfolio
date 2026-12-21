import type { NextConfig } from "next";

const basePath = process.env.BASE_PATH || "";

const isDev = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  // Static export for GitLab Pages. The dev server skips it so the rewrite below may run.
  output: isDev ? undefined : "export",

  // Static hosting serves a folder's index.html by itself; the dev server does not.
  ...(isDev && {
    rewrites: async () => [{ source: "/demos/:path*/", destination: "/demos/:path*/index.html" }],
  }),

  // Trailing slashes for proper static hosting (creates folder/index.html structure)
  trailingSlash: true,

  // Base path for GitLab Pages (empty for local dev, /<project> for Pages)
  basePath: basePath,
  assetPrefix: basePath,

  // Soft cross-page transitions are handled by components/PageTransition
  // (tab-to-tab sideways slide with the View Transitions API, opacity fade
  // for everything else). No framework-level view transition setting needed.

  // Required for static export - disable image optimization
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.licdn.com",
      },
    ],
  },

  // Adtraction toolkit icons import SVGs as React components (named ReactComponent export).
  turbopack: {
    rules: {
      "*.svg": { loaders: [{ loader: "@svgr/webpack", options: { exportType: "named" } }], as: "*.js" },
    },
  },

  // SCSS support is built-in with sass package installed
  sassOptions: {
    silenceDeprecations: ["legacy-js-api"],
  },
};

export default nextConfig;
