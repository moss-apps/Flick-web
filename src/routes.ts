export type AppRoute =
  | "home"
  | "downloads"
  | "release-notes"
  | "privacy"
  | "terms"
  | "licenses"
  | "community"
  | "about"
  | "faq"
  | "supported-dacs"
  | "not-found";

export interface RouteMeta {
  route: AppRoute;
  path: string;
  title: string;
  description: string;
  noindex?: boolean;
}

export const ROUTES: readonly RouteMeta[] = [
  {
    route: "home",
    path: "/",
    title: "Flick — Android Music Player with a Rust Audio Engine",
    description:
      "Open-source music player for Android with a Rust audio engine. Direct UAC 2.0 USB DAC output for PCM, native DSD, and DoP, plus Oboe/AAudio hi-res playback on supported DAPs.",
  },
  {
    route: "downloads",
    path: "/downloads",
    title: "Download Flick — Android APK, Google Play & Nightly",
    description:
      "Download the latest Flick release APK for Android, install from Google Play, or try Flick Nightly test builds with version, commit, and SHA-256 checksum details.",
  },
  {
    route: "release-notes",
    path: "/release-notes",
    title: "Flick Release Notes — Changelog & Download Trends",
    description:
      "Changelogs and download trends for Flick for Android, including tagged GitHub releases and rolling Flick Nightly builds.",
  },
  {
    route: "supported-dacs",
    path: "/supported-dacs",
    title: "Supported DACs & DAPs — Flick",
    description:
      "Community-reported USB DAC compatibility (UAC 2.0 and UAC 1.0) and qualified Android digital audio players for Flick.",
  },
  {
    route: "faq",
    path: "/faq",
    title: "Frequently Asked Questions — Flick",
    description:
      "Answers about bit-perfect playback, supported DACs, DSD, Play Store versus GitHub APK builds, Flick Nightly, privacy, and building from source.",
  },
  {
    route: "community",
    path: "/community",
    title: "Community & Contributing — Flick",
    description:
      "How to contribute to Flick: report bugs, propose features, test on your DAC, and open pull requests under the project's contribution rules.",
  },
  {
    route: "about",
    path: "/about",
    title: "About Flick — Moss Laboratories",
    description:
      "Flick is an open-source Android music player made by Moss Laboratories and Flick Contributors with Flutter and Rust.",
  },
  {
    route: "privacy",
    path: "/privacy",
    title: "Privacy Policy — Flick",
    description:
      "How Flick and flick-player.site handle data: no analytics, no tracking, no accounts. A local-first music player and its website.",
  },
  {
    route: "terms",
    path: "/terms",
    title: "Terms of Use — Flick",
    description:
      "The terms that apply to flick-player.site and the Flick Android app, including the MIT license, trademarks, and warranty disclaimer.",
  },
  {
    route: "licenses",
    path: "/licenses",
    title: "Licenses — Flick",
    description:
      "Open-source licenses for Flick Player and the third-party libraries it uses: Flutter and Dart packages, Rust crates, and bundled native codecs.",
  },
];

export const NOT_FOUND_META: RouteMeta = {
  route: "not-found",
  path: "/404",
  title: "Page Not Found — Flick",
  description: "The page you are looking for does not exist.",
  noindex: true,
};

const ROUTE_BY_PATH = new Map(ROUTES.map((meta) => [meta.path, meta]));
const ROUTE_BY_NAME = new Map(ROUTES.map((meta) => [meta.route, meta]));

export function normalizePath(pathname: string): string {
  const withLeading = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const trimmed = withLeading.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

export function routeFromPath(pathname: string): AppRoute {
  return ROUTE_BY_PATH.get(normalizePath(pathname))?.route ?? "not-found";
}

export function routeMeta(route: AppRoute): RouteMeta {
  return ROUTE_BY_NAME.get(route) ?? NOT_FOUND_META;
}

export const VALID_PATHS: ReadonlySet<string> = new Set(ROUTES.map((meta) => meta.path));

export const SITEMAP_PATHS: readonly string[] = ROUTES.map((meta) => meta.path);
