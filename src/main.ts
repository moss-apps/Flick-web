import "./style.css";
import { initMobileNavbar, initNavbarScroll } from "./components/navbar";
import {
  fetchLatestRelease,
  fetchLatestCommit,
  fetchContributors,
  initReleaseNotesPage,
} from "./api/github";
import { initAnimations, initHeroAnimation, initNavbarAnimation } from "./animations";
import { initFooter } from "./components/footer";
import { renderPage } from "./render";
import {
  normalizePath,
  routeFromPath,
  routeMeta,
  VALID_PATHS,
  type AppRoute,
} from "./routes";
import { SITE_ORIGIN } from "./site";
import { buildStructuredData } from "./structured-data";

let releaseRefreshTimer: ReturnType<typeof setInterval> | null = null;
let imageModalBound = false;

function getCurrentRoute(): AppRoute {
  return routeFromPath(window.location.pathname);
}

function scrollToHash(hash: string, smooth = false): boolean {
  if (!hash || hash === "#") return false;
  let id: string;
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    id = hash.slice(1);
  }
  const target = document.getElementById(id);
  if (!target) return false;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({
    behavior: smooth && !reduceMotion ? "smooth" : "auto",
    block: "start",
  });
  return true;
}

function navigate(href: string): void {
  const url = new URL(href, window.location.origin);
  const normalized = normalizePath(url.pathname);
  if (!VALID_PATHS.has(normalized)) return;

  const samePath = normalized === normalizePath(window.location.pathname);
  const destination = `${normalized}${url.search}${url.hash}`;

  if (samePath) {
    if (window.location.hash === url.hash && url.hash) {
      if (scrollToHash(url.hash, true)) return;
    }
    window.history.pushState({}, "", destination);
    if (!scrollToHash(url.hash, true)) window.scrollTo({ top: 0, behavior: "auto" });
    return;
  }

  window.history.pushState({}, "", destination);
  renderApp();
  if (!scrollToHash(url.hash)) window.scrollTo({ top: 0, behavior: "auto" });
}

function renderApp(): void {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;

  if (releaseRefreshTimer !== null) {
    clearInterval(releaseRefreshTimer);
    releaseRefreshTimer = null;
  }

  const route = getCurrentRoute();
  applyMeta(route);
  app.innerHTML = renderPage(route);

  initMobileNavbar();
  initNavbarScroll();
  initNavbarAnimation();
  initAnimations();
  initFooter();
  void fetchLatestCommit();

  if (route === "release-notes") {
    void initReleaseNotesPage();
    initImageModal();
    return;
  }

  if (route === "home") {
    void fetchLatestRelease();
    initHeroAnimation();
    void fetchContributors();
    return;
  }

  if (route === "downloads") {
    void fetchLatestRelease();
    releaseRefreshTimer = setInterval(
      () => {
        void fetchLatestRelease();
      },
      5 * 60 * 1000,
    );
  }
}

window.addEventListener("popstate", () => {
  renderApp();
  if (!scrollToHash(window.location.hash)) window.scrollTo({ top: 0, behavior: "auto" });
});

document.addEventListener("click", (e) => {
  if (e.button !== 0) return;
  const anchor = (e.target as HTMLElement | null)?.closest("a");
  if (!anchor) return;
  if (
    e.defaultPrevented ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey ||
    anchor.hasAttribute("download") ||
    anchor.target === "_blank"
  ) {
    return;
  }
  const href = anchor.getAttribute("href");
  if (!href) return;
  let url: URL;
  try {
    url = new URL(href, window.location.origin);
  } catch {
    return;
  }
  if (url.origin !== window.location.origin) return;
  const path = normalizePath(url.pathname);
  if (!VALID_PATHS.has(path)) return;
  e.preventDefault();
  navigate(`${path}${url.search}${url.hash}`);
});

renderApp();
if (window.location.hash) {
  requestAnimationFrame(() => scrollToHash(window.location.hash));
}

function initImageModal(): void {
  if (imageModalBound) return;
  imageModalBound = true;

  document.addEventListener("click", (e) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    const modal = document.getElementById("image-modal") as HTMLDialogElement | null;
    const modalImg = document.getElementById(
      "image-modal-img",
    ) as HTMLImageElement | null;
    if (!modal || !modalImg) return;

    if (target.id === "image-modal-close" || target.closest("#image-modal-close")) {
      modal.close();
      return;
    }
    if (target === modalImg || target === modal) {
      modal.close();
      return;
    }

    const releaseImg = target.closest("img[data-release-img]") as HTMLImageElement | null;
    if (releaseImg) {
      modalImg.src = releaseImg.src;
      modalImg.alt = releaseImg.alt || "Release screenshot preview";
      if (!modal.open) modal.showModal();
    }
  });

  document.addEventListener("close", (e) => {
    if ((e.target as HTMLElement | null)?.id !== "image-modal") return;
    const modalImg = document.getElementById(
      "image-modal-img",
    ) as HTMLImageElement | null;
    if (modalImg) modalImg.removeAttribute("src");
  });
}

function applyMeta(route: AppRoute): void {
  const meta = routeMeta(route);
  const url = meta.path === "/" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${meta.path}`;
  document.title = meta.title;
  setAttr('meta[name="description"]', "content", meta.description);
  setAttr(
    'meta[name="robots"]',
    "content",
    meta.noindex ? "noindex, nofollow" : "index, follow",
  );
  setAttr('meta[property="og:title"]', "content", meta.title);
  setAttr('meta[property="og:description"]', "content", meta.description);
  setAttr('meta[property="og:url"]', "content", url);
  setAttr('meta[name="twitter:title"]', "content", meta.title);
  setAttr('meta[name="twitter:description"]', "content", meta.description);
  setAttr('link[rel="canonical"]', "href", url);

  const structuredData = buildStructuredData(route);
  let ldJson = document.getElementById("ld-json");
  if (!structuredData) {
    ldJson?.remove();
    return;
  }
  if (!ldJson) {
    ldJson = document.createElement("script");
    ldJson.id = "ld-json";
    ldJson.setAttribute("type", "application/ld+json");
    document.head.appendChild(ldJson);
  }
  ldJson.textContent = structuredData;
}

function setAttr(selector: string, attr: string, value: string): void {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}
