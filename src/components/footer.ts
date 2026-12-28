import flicklogo from "../assets/flick_logo.svg";
import type { AppRoute } from "../routes";
import {
  CONTACT_EMAIL,
  FEED_PATH,
  ISSUES_URL,
  PULLS_URL,
  REPO_URL,
  RELEASES_URL,
} from "../site";

export function initFooter(): void {
  const year = document.getElementById("footer-year");
  if (year) year.textContent = String(new Date().getFullYear());

  const button = document.getElementById("back-to-top");
  button?.addEventListener("click", () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });
}

function footerLink(href: string, label: string, external = false): string {
  const attrs = external ? ' target="_blank" rel="noopener"' : "";
  return `<a href="${href}"${attrs} class="transition-colors hover:text-white">${label}</a>`;
}

export function Footer(currentRoute: AppRoute = "home"): string {
  const secondaryAction =
    currentRoute === "home"
      ? `
          <button id="back-to-top" type="button" class="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/5">
            Back to top
          </button>`
      : `
          <a href="/" class="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/5">
            Back home
          </a>`;

  return `
<section class="relative z-20 bg-[#101010] pt-20 pb-12 text-white">
  <div class="mx-auto max-w-7xl px-6 lg:px-16">

    <div class="mb-20 rounded-2xl border border-white/10 bg-[#161616] px-6 py-10 text-center sm:px-10 md:py-14" data-animate="fade-up">
      <div class="mx-auto flex max-w-2xl flex-col items-center">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="mb-5 h-8 w-8 text-gray-300" aria-hidden="true">
          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
        </svg>

        <h2 class="mb-4 text-2xl font-semibold tracking-tight text-balance md:text-3xl">
          Open source, end to end. No ads or tracking
        </h2>

        <p class="mb-8 text-base leading-relaxed text-gray-400 text-balance md:text-lg">
          Flick is MIT-licensed from the Rust audio engine to this website. Read the code, open an issue, or build the APK yourself.
        </p>

        <div class="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <a href="${REPO_URL}" target="_blank" rel="noopener" class="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-gray-200">
            View source on GitHub
          </a>
          ${secondaryAction}
        </div>
      </div>
    </div>

    <footer class="border-t border-white/10 pt-12" data-animate="fade-up">
      <div class="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4">
        <div class="col-span-2 md:col-span-1">
          <div class="flex items-center gap-2.5">
            <img src="${flicklogo}" alt="" width="24" height="24" class="h-6 w-6 opacity-80">
            <span class="font-semibold tracking-wide text-white">Flick</span>
          </div>
          <p class="mt-4 max-w-xs text-sm leading-relaxed text-gray-400">
            Music player for Android with a Rust audio engine. Built by Moss Laboratories and
            Flick Contributors.
          </p>
        </div>

        <div>
          <h3 class="mb-4 text-sm font-medium text-white">Product</h3>
          <ul class="space-y-2.5 text-sm text-gray-400">
            <li>${footerLink("/downloads", "Downloads")}</li>
            <li>${footerLink("/downloads#nightly", "Nightly builds")}</li>
            <li>${footerLink("/release-notes", "Release notes")}</li>
            <li>${footerLink("/supported-dacs", "Supported DACs")}</li>
            <li>${footerLink("/faq", "FAQ")}</li>
          </ul>
        </div>

        <div>
          <h3 class="mb-4 text-sm font-medium text-white">Project</h3>
          <ul class="space-y-2.5 text-sm text-gray-400">
            <li>${footerLink(REPO_URL, "GitHub", true)}</li>
            <li>${footerLink(RELEASES_URL, "Releases", true)}</li>
            <li>${footerLink(ISSUES_URL, "Issue tracker", true)}</li>
            <li>${footerLink(PULLS_URL, "Contribute", true)}</li>
            <li>${footerLink(FEED_PATH, "Release feed")}</li>
          </ul>
        </div>

        <div>
          <h3 class="mb-4 text-sm font-medium text-white">Legal</h3>
          <ul class="space-y-2.5 text-sm text-gray-400">
            <li>${footerLink("/privacy", "Privacy policy")}</li>
            <li>${footerLink("/terms", "Terms of use")}</li>
            <li>${footerLink("/licenses", "Licenses")}</li>
            <li>${footerLink(`mailto:${CONTACT_EMAIL}`, "Contact")}</li>
          </ul>
        </div>
      </div>

      <div class="mt-12 flex flex-col justify-between gap-4 border-t border-white/5 pt-6 md:flex-row md:items-center">
        <span class="text-sm text-gray-400">
          © <span id="footer-year">2026</span> Moss Laboratories and Flick Contributors ·
          <a href="/licenses" class="transition-colors hover:text-white">MIT License</a>
        </span>
        <span class="max-w-md text-xs leading-relaxed text-gray-500 md:text-right">
          Flick is an independent project and is not affiliated with Google, Android, or any DAC manufacturer.
        </span>
      </div>
    </footer>

  </div>
</section>`;
}
