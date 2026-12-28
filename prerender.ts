import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Plugin } from "vite";
import { NOT_FOUND_META, ROUTES, SITEMAP_PATHS, type RouteMeta } from "./src/routes.ts";
import {
  FEED_PATH,
  REPO_NAME,
  REPO_OWNER,
  SITE_AUTHOR,
  SITE_NAME,
  SITE_ORIGIN,
} from "./src/site.ts";
import { buildStructuredData } from "./src/structured-data.ts";

const APP_MARKER = '<div id="app"></div>';

const SITEMAP_PRIORITIES: Record<string, string> = {
  "/": "1.0",
  "/downloads": "0.8",
  "/release-notes": "0.7",
};

const SITEMAP_CHANGEFREQ: Record<string, string> = {
  "/": "weekly",
  "/downloads": "weekly",
  "/release-notes": "weekly",
};

interface GitHubRelease {
  name: string | null;
  tag_name: string;
  html_url: string;
  published_at: string | null;
  body: string | null;
  prerelease: boolean;
  draft: boolean;
}

export function prerender(): Plugin {
  return {
    name: "flick-prerender",
    apply: "build",
    async closeBundle() {
      const root = process.cwd();
      const dist = join(root, "dist");
      const vite = await import("vite");
      const server = await vite.createServer({
        configFile: false,
        root,
        server: { middlewareMode: true },
        appType: "custom",
        logLevel: "error",
      });

      try {
        const { renderPage } = await server.ssrLoadModule("/src/render.ts");
        const template = await readFile(join(dist, "index.html"), "utf8");
        const assetMap = await readAssetMap(join(dist, ".vite", "manifest.json"));

        for (const { path, route } of ROUTES) {
          const body = rewriteAssets(renderPage(route), assetMap);
          let html = template.replace(APP_MARKER, `<div id="app">\n${body}\n</div>`);
          html = applyRouteMeta(html, routeMeta(route), SITE_ORIGIN);
          if (route === "home") {
            const heroAvif = assetMap.get("src/assets/Product-Sample2.avif");
            if (heroAvif) {
              const preload = `<link rel="preload" as="image" href="${heroAvif}" type="image/avif" fetchpriority="high" />`;
              html = html.replace("</head>", `    ${preload}\n  </head>`);
            }
          }
          const outDir = path === "/" ? dist : join(dist, path);
          await mkdir(outDir, { recursive: true });
          await writeFile(join(outDir, "index.html"), html);
        }

        const notFoundBody = rewriteAssets(renderPage("not-found"), assetMap);
        let notFoundHtml = template.replace(
          APP_MARKER,
          `<div id="app">\n${notFoundBody}\n</div>`,
        );
        notFoundHtml = applyRouteMeta(notFoundHtml, NOT_FOUND_META, SITE_ORIGIN);
        await writeFile(join(dist, "404.html"), notFoundHtml);

        const today = new Date().toISOString().slice(0, 10);
        await writeFile(join(dist, "sitemap.xml"), buildSitemap(SITE_ORIGIN, today));

        const releases = await fetchReleases();
        const nowIso = new Date().toISOString();
        const feedUpdated =
          releases
            .map((release) => feedEntryUpdated(release, nowIso))
            .sort()
            .at(-1) ?? nowIso;
        await writeFile(
          join(dist, "feed.xml"),
          buildFeed(SITE_ORIGIN, releases, feedUpdated),
        );

        console.log(
          `prerendered ${ROUTES.length} routes + 404, sitemap (${SITEMAP_PATHS.length} urls), feed (${releases.length} entries)`,
        );
      } finally {
        await server.close();
      }
    },
  };
}

function routeMeta(route: RouteMeta["route"]): RouteMeta {
  return ROUTES.find((entry) => entry.route === route) ?? NOT_FOUND_META;
}

async function readAssetMap(manifestPath: string): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  try {
    const raw = JSON.parse(await readFile(manifestPath, "utf8")) as Record<
      string,
      { file?: string }
    >;
    for (const [key, val] of Object.entries(raw)) {
      if (val?.file && /\.(png|jpe?g|svg|gif|webp|avif|ico)$/i.test(key)) {
        map.set(key, "/" + val.file);
      }
    }
  } catch {
    // no manifest — leave urls untouched
  }
  return map;
}

function rewriteAssets(body: string, assetMap: Map<string, string>): string {
  let out = body;
  for (const [src, hashed] of assetMap) {
    out = out.split("/" + src).join(hashed);
    out = out.split(src).join(hashed);
  }
  return out;
}

function applyRouteMeta(html: string, meta: RouteMeta, origin: string): string {
  const url = origin + (meta.path === "/" ? "/" : meta.path);
  const set = (s: string, re: RegExp, val: string) => s.replace(re, `$1${val}$2`);
  let out = html;
  out = out.replace(/<title>[\s\S]*?<\/title>/, `<title>${meta.title}</title>`);
  out = set(out, /(<meta\s+name="description"\s+content=")[^"]*(")/, meta.description);
  out = out.replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/, `$1${url}$2`);
  out = set(out, /(<meta\s+property="og:title"\s+content=")[^"]*(")/, meta.title);
  out = set(
    out,
    /(<meta\s+property="og:description"\s+content=")[^"]*(")/,
    meta.description,
  );
  out = set(out, /(<meta\s+property="og:url"\s+content=")[^"]*(")/, url);
  out = set(out, /(<meta\s+name="twitter:title"\s+content=")[^"]*(")/, meta.title);
  out = set(
    out,
    /(<meta\s+name="twitter:description"\s+content=")[^"]*(")/,
    meta.description,
  );
  if (meta.noindex) {
    out = set(out, /(<meta\s+name="robots"\s+content=")[^"]*(")/, "noindex, nofollow");
  }
  return applyStructuredData(out, meta.route);
}

function applyStructuredData(html: string, route: RouteMeta["route"]): string {
  const pattern = /<script type="application\/ld\+json" id="ld-json">[\s\S]*?<\/script>/;
  const json = buildStructuredData(route);
  if (!json) return html.replace(pattern, "");
  const safe = json.replace(/</g, "\\u003c");
  const script = `<script type="application/ld+json" id="ld-json">\n${safe}\n</script>`;
  return html.replace(pattern, () => script);
}

function buildSitemap(origin: string, lastmod: string): string {
  const urls = SITEMAP_PATHS.map((path) => {
    const loc = origin + (path === "/" ? "/" : path);
    const changefreq = SITEMAP_CHANGEFREQ[path] ?? "monthly";
    const priority = SITEMAP_PRIORITIES[path] ?? "0.5";
    return [
      "  <url>",
      `    <loc>${loc}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      `    <changefreq>${changefreq}</changefreq>`,
      `    <priority>${priority}</priority>`,
      "  </url>",
    ].join("\n");
  }).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

async function fetchReleases(): Promise<GitHubRelease[]> {
  const repoUrl = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}`;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "Flick-Web-Build",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const options: RequestInit = {
      headers,
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    };
    if (token) {
      const repository = await fetch(repoUrl, options);
      if (!repository.ok) throw new Error(`GitHub responded ${repository.status}`);
      const info: { visibility?: string } = await repository.json();
      if (info.visibility !== "public")
        throw new Error("GitHub repository is not public");
    }

    const response = await fetch(`${repoUrl}/releases?per_page=20`, options);
    if (!response.ok) throw new Error(`GitHub responded ${response.status}`);
    const data = (await response.json()) as GitHubRelease[];
    return data.filter((release) => !release.draft);
  } catch (error) {
    console.warn(`feed: falling back to empty feed (${(error as Error).message})`);
    return [];
  }
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function plainFeedSummary(markdown: string): string {
  return markdown
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#*_`~>-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 400);
}

function feedTitle(release: GitHubRelease): string {
  if (release.tag_name === "canary") {
    const version =
      release.body?.match(/<!--\s*flick-canary-version:\s*([^\s>]+)\s*-->/i)?.[1] ??
      release.body?.match(/^-\s+Version:\s*`?([^`\n]+)`?/m)?.[1];
    return version ? `Flick Nightly ${version}` : "Flick Nightly";
  }
  return (
    (release.name || release.tag_name) + (release.prerelease ? " (pre-release)" : "")
  );
}

function feedEntryUpdated(release: GitHubRelease, fallback: string): string {
  if (release.tag_name === "canary") {
    const built = release.body?.match(/^-\s+Built:\s*([^\s]+)/m)?.[1];
    if (built && !Number.isNaN(Date.parse(built))) {
      return new Date(built).toISOString();
    }
  }
  return release.published_at ?? fallback;
}

function buildFeed(origin: string, releases: GitHubRelease[], updated: string): string {
  const feedUrl = origin + FEED_PATH;
  const entries = releases
    .map((release) => {
      const title = feedTitle(release);
      const publishedAt = feedEntryUpdated(release, release.published_at ?? updated);
      const versionTag =
        release.tag_name === "canary"
          ? (release.body?.match(
              /<!--\s*flick-canary-version:\s*([^\s>]+)\s*-->/i,
            )?.[1] ??
            release.body?.match(/^-\s+Version:\s*`?([^`\n]+)`?/m)?.[1] ??
            publishedAt)
          : null;
      const entryId = versionTag ? `${release.html_url}#${versionTag}` : release.html_url;
      const plainSummary = plainFeedSummary(release.body ?? "").replace(
        /^Flick Nightly\s+/i,
        "",
      );
      const summary = escapeXml(plainSummary);
      return [
        "  <entry>",
        `    <title>${escapeXml(title)}</title>`,
        `    <link href="${escapeXml(release.html_url)}"/>`,
        `    <id>${escapeXml(entryId)}</id>`,
        `    <updated>${escapeXml(publishedAt)}</updated>`,
        `    <summary>${summary}</summary>`,
        "  </entry>",
      ].join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    `  <title>${escapeXml(`${SITE_NAME} Releases`)}</title>`,
    "  <subtitle>Release notes for Flick on Android, including tagged releases and Flick Nightly builds.</subtitle>",
    `  <link href="${escapeXml(feedUrl)}" rel="self"/>`,
    `  <link href="${escapeXml(origin + "/")}"/>`,
    `  <id>${escapeXml(origin + "/")}</id>`,
    `  <updated>${escapeXml(updated)}</updated>`,
    `  <author><name>${escapeXml(SITE_AUTHOR)}</name></author>`,
    entries,
    "</feed>",
    "",
  ].join("\n");
}
