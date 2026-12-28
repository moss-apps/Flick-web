import { LATEST_RELEASE_URL, PLAY_STORE_URL, RELEASES_URL } from "../site";

const NIGHTLY_RELEASE_URL = "https://github.com/moss-apps/Flick/releases/tag/canary";
const PRIMARY_BUTTON =
  "inline-flex w-full items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-gray-200 sm:w-auto";
const SECONDARY_BUTTON =
  "inline-flex w-full items-center justify-center rounded-xl border border-white/15 px-5 py-3 text-sm font-medium text-gray-200 transition-colors hover:bg-white/5 hover:text-white sm:w-auto";

function qrBlock(id: string, caption: string): string {
  return `
    <div class="w-36 shrink-0">
      <div class="rounded-xl border border-white/10 bg-white p-2.5">
        <div id="${id}" class="flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-[#F5F5F5] text-center text-xs leading-snug text-gray-600">
          Generating QR…
        </div>
      </div>
      <p class="mt-2.5 text-center text-xs text-gray-500">${caption}</p>
    </div>`;
}

export function DownloadsPage(): string {
  return `
<section id="downloads-view" class="relative min-h-screen bg-[#101010] pt-28 pb-20 text-white md:pt-32 md:pb-24">
  <div class="mx-auto max-w-7xl px-6 lg:px-16">
    <div class="max-w-3xl" data-animate="fade-up">
      <p class="text-xs font-medium text-gray-500">Downloads</p>
      <h1 class="mt-3 text-3xl font-semibold tracking-tight leading-tight text-balance md:text-5xl">
        Download Flick
      </h1>
      <p class="mt-5 max-w-2xl text-base leading-relaxed text-gray-400 md:text-lg">
        Install from Google Play for store-managed updates, download the GitHub APK for the full feature set, or run Nightly test builds alongside them. Requires Android 8.0 (API 26) or later.
      </p>
    </div>

    <div class="mt-10 grid gap-6 lg:grid-cols-2" data-animate-stagger="[data-animate-child]">
      <article data-animate-child class="rounded-2xl border border-white/10 bg-[#161616] p-6 md:p-8">
        <div class="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div class="min-w-0 flex-1">
            <p class="text-xs font-medium text-gray-400">GitHub Releases · full build</p>
            <h2 class="mt-2 text-xl font-semibold tracking-tight text-white md:text-2xl">Flick APK</h2>
            <div class="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono">
              <span id="flick-card-version-tag" class="text-sm text-white tabular-nums">Checking releases…</span>
              <span id="flick-card-size-tag" class="text-xs text-gray-400 tabular-nums"></span>
            </div>
          </div>
          ${qrBlock("flick-qr-code", "Scan for APK")}
        </div>

        <p class="mt-6 text-sm leading-relaxed text-gray-400">
          The <code class="font-mono text-xs text-gray-200">full</code> flavor includes All Files Access for direct scanning, Android Auto, and GitHub release updates. Published GitHub releases currently use beta version tags.
        </p>

        <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a id="flick-card-download-btn" href="${LATEST_RELEASE_URL}" class="${PRIMARY_BUTTON}">Download from GitHub</a>
          <a href="/release-notes" class="${SECONDARY_BUTTON}">Release notes</a>
        </div>
        <div id="flick-card-alternate-downloads" class="mt-3 text-xs text-gray-400"></div>
      </article>

      <article data-animate-child class="rounded-2xl border border-white/10 bg-[#161616] p-6 md:p-8">
        <div class="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div class="min-w-0 flex-1">
            <p class="text-xs font-medium text-gray-400">Google Play · play build</p>
            <h2 class="mt-2 text-xl font-semibold tracking-tight text-white md:text-2xl">Google Play Store</h2>
            <div class="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-gray-500">
              <span>Managed by Play In-App Updates</span>
            </div>
          </div>
          ${qrBlock("playstore-qr-code", "Scan to open listing")}
        </div>

        <p class="mt-6 text-sm leading-relaxed text-gray-400">
          Uses scoped MediaStore and folder access (SAF) rather than All Files Access. Updates come only through Google Play, not from GitHub.
        </p>

        <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a id="playstore-download-btn" href="${PLAY_STORE_URL}" target="_blank" rel="noopener" class="${PRIMARY_BUTTON}">Open in Play Store</a>
          <a href="/faq" class="${SECONDARY_BUTTON}">Compare versions</a>
        </div>
      </article>
    </div>

    <p class="mt-5 text-xs leading-relaxed text-gray-500">
      The Play and GitHub full builds share the same application ID and release signing key, so they can replace one another, but each flavor only updates through its own channel.
    </p>

    <section id="nightly" aria-labelledby="nightly-title" class="mt-16 scroll-mt-28 border-t border-white/10 pt-12">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="text-xs font-medium text-gray-500">Rolling test builds · GitHub only</p>
          <h2 id="nightly-title" class="mt-2 text-2xl font-semibold tracking-tight text-white md:text-3xl">Flick Nightly</h2>
        </div>
        <a href="/faq" class="text-sm text-gray-400 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white">Nightly FAQ</a>
      </div>

      <article id="nightly-card" class="mt-6 rounded-2xl border border-white/12 bg-[#161616] p-6 md:p-8">
        <div class="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div class="min-w-0 flex-1">
            <p class="text-xs font-medium text-gray-400">Latest automated build</p>
            <h3 class="mt-2 text-xl font-semibold tracking-tight text-white">Nightly APK</h3>
            <div class="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono">
              <span id="nightly-version-tag" class="text-sm text-white tabular-nums">Checking latest build…</span>
              <span id="nightly-size-tag" class="text-xs text-gray-400 tabular-nums">arm64-v8a</span>
            </div>
          </div>
          ${qrBlock("nightly-qr-code", "Arm64 Android only")}
        </div>

        <p class="mt-6 text-sm leading-relaxed text-gray-300">
          Built from the latest <code class="font-mono text-xs text-gray-200">main</code> commit after green CI (or a manual workflow run). Uses the <code class="font-mono text-xs text-gray-200">full</code> feature set, including All Files Access and Android Auto. Not on Google Play.
        </p>

        <dl class="mt-6 grid grid-cols-1 gap-x-6 gap-y-4 border-y border-white/8 py-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt class="text-xs text-gray-500">Commit</dt>
            <dd id="nightly-commit" class="mt-1 break-all font-mono text-xs text-gray-200 tabular-nums">—</dd>
          </div>
          <div>
            <dt class="text-xs text-gray-500">Built (UTC)</dt>
            <dd id="nightly-built" class="mt-1 text-xs text-gray-200 tabular-nums">—</dd>
          </div>
          <div>
            <dt class="text-xs text-gray-500">Application ID</dt>
            <dd class="mt-1 break-all font-mono text-xs text-gray-200">com.mossapps.flick.canary</dd>
          </div>
          <div>
            <dt class="text-xs text-gray-500">Architecture</dt>
            <dd class="mt-1 text-xs text-gray-200">arm64-v8a only</dd>
          </div>
        </dl>

        <div class="mt-6 space-y-3 text-sm leading-relaxed text-gray-400">
          <p>
            <strong class="font-medium text-gray-200">Installs alongside regular Flick.</strong>
            Nightly has its own application ID and signing key. It will not overwrite or update your Play Store or GitHub release install, and those builds never update Nightly. It keeps its own separate library and settings, and updates itself in-app after the first manual install on arm64 devices.
          </p>
          <p>
            <strong class="font-medium text-gray-200">Expect rough edges.</strong>
            Nightly is test software from the newest code and can break playback, library scans, or Android Auto. Keep a regular build installed for daily listening and verify the APK checksum below.
          </p>
        </div>

        <div class="mt-6 rounded-xl border border-white/10 bg-[#101010] p-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-medium text-gray-400">SHA-256</span>
            <a id="nightly-sha-link" href="${NIGHTLY_RELEASE_URL}" target="_blank" rel="noopener" class="text-xs text-gray-400 underline decoration-white/25 underline-offset-4 hover:text-white">SHA256SUMS file</a>
          </div>
          <div class="mt-2.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <code id="nightly-sha256" class="break-all font-mono text-xs leading-relaxed text-gray-300">Loaded from the release notes</code>
            <button id="nightly-copy-sha" type="button" disabled class="shrink-0 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-gray-200 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40">
              Copy checksum
            </button>
          </div>
        </div>

        <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a id="nightly-download-btn" href="https://github.com/moss-apps/Flick/releases/download/canary/flick-nightly-arm64.apk" class="${PRIMARY_BUTTON}">Download Nightly APK (arm64)</a>
          <a id="nightly-release-link" href="${NIGHTLY_RELEASE_URL}" target="_blank" rel="noopener" class="${SECONDARY_BUTTON}">View release on GitHub</a>
        </div>
        <p id="nightly-status" role="status" class="mt-4 text-xs text-gray-500">Loading Nightly release metadata…</p>
      </article>
    </section>

    <div class="mt-12 grid gap-6 lg:grid-cols-2" data-animate="fade-up">
      <section class="rounded-2xl border border-white/10 bg-[#141414] p-6">
        <h2 class="text-base font-semibold text-white">What each link points to</h2>
        <p class="mt-3 text-sm leading-relaxed text-gray-400">
          The Flick APK button and QR code resolve to the latest published non-Nightly GitHub release that has an APK asset. If multiple APK variants are attached, the universal build is used by default. Nightly links resolve to the rolling <code class="font-mono text-xs text-gray-200">canary</code> tag.
        </p>
      </section>

      <section class="rounded-2xl border border-white/10 bg-[#141414] p-6">
        <h2 class="text-base font-semibold text-white">Direct sources</h2>
        <div class="mt-3 divide-y divide-white/8 text-sm">
          <a href="${RELEASES_URL}" target="_blank" rel="noopener" class="flex items-center justify-between py-3 text-gray-300 transition-colors hover:text-white">
            <span>All GitHub releases</span><span class="text-xs text-gray-500">GitHub</span>
          </a>
          <a href="${PLAY_STORE_URL}" target="_blank" rel="noopener" class="flex items-center justify-between py-3 text-gray-300 transition-colors hover:text-white">
            <span>Flick on Google Play</span><span class="text-xs text-gray-500">Play Store</span>
          </a>
          <a href="/feed.xml" class="flex items-center justify-between py-3 text-gray-300 transition-colors hover:text-white">
            <span>Release feed</span><span class="text-xs text-gray-500">Atom XML</span>
          </a>
        </div>
      </section>
    </div>
  </div>
</section>`;
}
