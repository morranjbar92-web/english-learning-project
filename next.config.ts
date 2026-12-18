import type { NextConfig } from "next";

// Two deployment targets share one codebase:
//   GitHub Pages (main): static export. The classroom client points
//     its API base URL at the Render server; API routes are NOT part
//     of the static export.
//   Render (render-server): server build with API routes compiled.
//
// GitHub Pages build: npm run build:static
//   → moves src/app/api → src/app/.api-hidden, runs next build,
//     then restores src/app/api from .api-hidden.
// Render build: REACT_APP_RENDER=true npm run build
//   → builds with API routes included (no output:"export").
// Two deployment targets share one codebase:
//   GitHub Pages (static): `npm run build:static` hides the API routes, runs
//     `next build` with a static export, then restores them.
//   Render (server): `REACT_APP_RENDER=true npm run build` keeps the API
//     routes and produces a Node server build.
//
// Default `npm run build` is now a **server** build (no static export) so it
// always succeeds with the API routes present. Static export is only
// enabled when `REACT_APP_STATIC=true` (set automatically by build:static).
const isRender = process.env.REACT_APP_RENDER === "true";
const isStatic = process.env.REACT_APP_STATIC === "true";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  basePath: "/english-learning-project",
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  ...(isStatic ? { output: "export" as const } : {}),
};

export default nextConfig;

