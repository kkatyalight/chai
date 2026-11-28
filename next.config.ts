import type { NextConfig } from "next";

/**
 * Обычная сборка (`npm run build`) — серверное приложение Next.js.
 *
 * Сборка для GitHub Pages (`GH_PAGES=1` + `NEXT_PUBLIC_BASE_PATH=/<repo>`) —
 * статический экспорт в `out/`: на Pages нет Node.js, поэтому API-роуты
 * в такой сборке не участвуют (см. .github/workflows/deploy-pages.yml).
 */
const isPagesBuild = process.env.GH_PAGES === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = isPagesBuild
  ? {
      output: "export",
      basePath,
      trailingSlash: true,
      images: { unoptimized: true },
    }
  : {};

export default nextConfig;
