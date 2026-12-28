import type { IncomingMessage, ServerResponse } from "node:http";
import { defineConfig, type Plugin, type ProxyOptions } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { prerender } from "./prerender.ts";
import { ALLOWED_PATHS, sanitizePagination } from "./api/github-proxy.ts";

const PROXY_ROUTE = /^\/api\/github-proxy(?:\?|$)/;
const githubProxy: Record<string, ProxyOptions> = {
  [PROXY_ROUTE.source]: {
    target: "https://api.github.com",
    changeOrigin: true,
    rewrite: (path) => {
      const url = new URL(path, "http://localhost");
      const ghPath = url.searchParams.get("path") ?? "";
      const qs = url.searchParams.get("qs");
      return `${ghPath}${qs ? `?${qs}` : ""}`;
    },
    configure(proxy) {
      proxy.on("proxyReq", (request) => {
        request.removeHeader("authorization");
        request.removeHeader("cookie");
      });
    },
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "Flick-Web",
    },
  },
};

function sendProxyError(res: ServerResponse, status: number, error: string): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ error }));
}

const githubProxyGuard = (
  req: IncomingMessage,
  res: ServerResponse,
  next: (err?: unknown) => void,
): void => {
  if (!req.url || !PROXY_ROUTE.test(req.url)) {
    next();
    return;
  }

  const url = new URL(req.url, "http://localhost");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    sendProxyError(res, 405, "Method not allowed");
    return;
  }

  const [path, ...extraPaths] = url.searchParams.getAll("path");
  if (!path || extraPaths.length > 0 || path.includes("%")) {
    sendProxyError(res, 400, "Invalid path parameter");
    return;
  }

  if (!ALLOWED_PATHS.has(path)) {
    sendProxyError(res, 403, "Path not allowed");
    return;
  }

  const [qs, ...extraQueries] = url.searchParams.getAll("qs");
  const sanitized = new URLSearchParams({ path });
  const qsString = qs && extraQueries.length === 0 ? sanitizePagination(qs) : "";
  if (qsString) sanitized.set("qs", qsString);
  req.url = `/api/github-proxy?${sanitized.toString()}`;
  next();
};

function githubProxyValidation(): Plugin {
  return {
    name: "github-proxy-validation",
    configureServer(server) {
      server.middlewares.use(githubProxyGuard);
    },
    configurePreviewServer(server) {
      server.middlewares.use(githubProxyGuard);
    },
  };
}

export default defineConfig({
  plugins: [githubProxyValidation(), tailwindcss(), prerender()],
  build: { manifest: true },
  server: {
    port: 3000,
    strictPort: true,
    proxy: githubProxy,
  },
  preview: {
    proxy: githubProxy,
  },
});
