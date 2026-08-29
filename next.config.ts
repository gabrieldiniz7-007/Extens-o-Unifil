import type { NextConfig } from "next";

/**
 * O site é publicado como HTML estático no GitHub Pages.
 * `NEXT_PUBLIC_BASE_PATH` é preenchido pelo workflow com "/<nome-do-repositorio>";
 * em desenvolvimento fica vazio e o app roda em http://localhost:3000.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: { root: process.cwd() }
};

export default nextConfig;