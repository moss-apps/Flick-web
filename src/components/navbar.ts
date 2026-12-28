import flicklogo from "../assets/flick_logo.svg";
import type { AppRoute } from "../routes";
import { REPO_URL } from "../site";

let hasBoundNavbarScroll = false;
let mobileNavAbortController: AbortController | null = null;

function getRouteLinkClasses(isActive: boolean): string {
  return isActive
    ? "bg-white text-black"
    : "text-gray-400 hover:bg-white/5 hover:text-white";
}

function routeLink(href: string, label: string, isActive: boolean): string {
  return `
    <a
      href="${href}"
      ${isActive ? 'aria-current="page"' : ""}
      class="inline-flex items-center justify-center rounded-lg px-3 py-2 text-xs font-medium transition-colors md:text-[13px] ${getRouteLinkClasses(isActive)}"
    >
      ${label}
    </a>
  `;
}

function getRouteLinks(currentRoute: AppRoute): string {
  return [
    routeLink("/", "Home", currentRoute === "home"),
    routeLink("/release-notes", "Releases", currentRoute === "release-notes"),
    routeLink("/downloads", "Downloads", currentRoute === "downloads"),
    routeLink("/community", "Community", currentRoute === "community"),
  ].join("");
}

export function Navbar(currentRoute: AppRoute = "home"): string {
  return `
<nav id="main-nav" class="fixed top-0 left-0 z-50 w-full border-b border-transparent px-4 py-3.5 transition-colors duration-200 sm:px-6 md:px-8 lg:px-16">
  <div class="flex items-center justify-between gap-3">
    <div class="flex items-center gap-6">
      <a href="/" class="flex items-center gap-2.5">
        <img src="${flicklogo}" alt="" width="32" height="32" class="h-8 w-8 opacity-90">
        <span class="text-base font-semibold tracking-wide text-white">Flick</span>
      </a>

      <div class="hidden items-center gap-1 rounded-xl border border-white/10 bg-[#161616] p-1 md:flex">
        ${getRouteLinks(currentRoute)}
      </div>
    </div>

    <div class="flex items-center gap-2.5">
      <a
        href="${REPO_URL}"
        target="_blank"
        rel="noopener"
        title="Flick on GitHub"
        class="hidden items-center gap-2.5 rounded-xl border border-white/12 bg-[#171717] px-3.5 py-2 text-xs text-gray-200 transition-colors hover:border-white/20 hover:bg-[#202020] md:inline-flex"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="h-4 w-4 text-white" aria-hidden="true">
          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
        </svg>
        <span class="font-medium text-white">GitHub</span>
        <span id="nav-version-tag" title="Latest commit on main" class="font-mono text-[11px] text-gray-500 tabular-nums">…</span>
      </a>

      <button
        id="mobile-nav-toggle"
        type="button"
        aria-expanded="false"
        aria-controls="mobile-nav-panel"
        aria-label="Open navigation menu"
        class="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#171717] text-white transition-colors hover:bg-white/10 md:hidden"
      >
        <svg id="mobile-nav-open-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        <svg id="mobile-nav-close-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" class="hidden" aria-hidden="true">
          <path d="M6 6l12 12M18 6l-12 12" />
        </svg>
      </button>
    </div>
  </div>

  <div
    id="mobile-nav-panel"
    class="mt-3 hidden rounded-xl border border-white/10 bg-[#141414] p-2 md:hidden"
  >
    <div class="grid grid-cols-2 gap-1">
      ${getRouteLinks(currentRoute)}
    </div>
    <a
      href="${REPO_URL}"
      target="_blank"
      rel="noopener"
      class="mt-2 flex items-center justify-between rounded-lg border-t border-white/8 px-3 py-2.5 text-xs font-medium text-gray-200 transition-colors hover:bg-white/5"
    >
      <span class="flex items-center gap-2.5">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="h-4 w-4" aria-hidden="true">
          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
        </svg>
        GitHub
      </span>
      <span id="mobile-nav-version-tag" title="Latest commit on main" class="font-mono text-[11px] font-normal text-gray-500 tabular-nums">…</span>
    </a>
  </div>
</nav>`;
}

export function initNavbarScroll(): void {
  const onScroll = () => {
    const nav = document.getElementById("main-nav");
    if (!nav) return;
    const isScrolled = window.scrollY > 24;
    nav.classList.toggle("bg-[#101010]/92", isScrolled);
    nav.classList.toggle("backdrop-blur-md", isScrolled);
    nav.classList.toggle("border-white/8", isScrolled);
    nav.classList.toggle("border-transparent", !isScrolled);
  };

  if (!hasBoundNavbarScroll) {
    window.addEventListener("scroll", onScroll, { passive: true });
    hasBoundNavbarScroll = true;
  }

  onScroll();
}

export function initMobileNavbar(): void {
  const nav = document.getElementById("main-nav");
  const toggle = document.getElementById("mobile-nav-toggle");
  const panel = document.getElementById("mobile-nav-panel");
  const openIcon = document.getElementById("mobile-nav-open-icon");
  const closeIcon = document.getElementById("mobile-nav-close-icon");

  if (!nav || !toggle || !panel || !openIcon || !closeIcon) return;

  const setOpen = (isOpen: boolean) => {
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu",
    );
    panel.classList.toggle("hidden", !isOpen);
    openIcon.classList.toggle("hidden", isOpen);
    closeIcon.classList.toggle("hidden", !isOpen);
  };

  setOpen(false);

  toggle.addEventListener("click", (event) => {
    event.stopPropagation();
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    setOpen(!isOpen);
  });

  panel.addEventListener("click", (event) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest("a")) setOpen(false);
  });

  mobileNavAbortController?.abort();
  mobileNavAbortController = new AbortController();
  const signal = mobileNavAbortController.signal;

  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape") return;
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      setOpen(false);
      toggle.focus();
    },
    { signal },
  );

  document.addEventListener(
    "click",
    (event) => {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (event.target instanceof Node && !nav.contains(event.target)) setOpen(false);
    },
    { signal },
  );

  window.addEventListener(
    "resize",
    () => {
      if (window.innerWidth >= 768) setOpen(false);
    },
    { signal },
  );
}
