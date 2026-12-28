import prodsample2 from "../assets/Product-Sample2.png";
import prodsample2Webp from "../assets/Product-Sample2.webp";
import prodsample2Avif from "../assets/Product-Sample2.avif";
import { DownloadStats } from "./download-stats";
import { RELEASES_URL } from "../site";

export function Hero(): string {
  return `
<div id="hero-section" class="relative w-full bg-[#101010] font-sans lg:h-[100dvh] lg:min-h-[700px] lg:overflow-hidden">

  <div class="relative z-10 flex w-full flex-col justify-start px-6 pt-28 pb-6 sm:px-8 md:px-12 lg:absolute lg:top-0 lg:left-0 lg:h-full lg:justify-center lg:px-16 lg:pt-20 lg:pb-0">
    <div class="w-full max-w-2xl lg:w-[54%] lg:pr-8 xl:pr-12">

      <h1 class="mb-5 text-4xl font-semibold leading-[1.08] tracking-tight text-white text-balance md:text-5xl lg:text-[3.25rem] xl:text-6xl">
        Bit-perfect audio<br />Custom Rust engine
      </h1>

      <p class="mb-8 max-w-xl text-base leading-relaxed text-gray-300 md:text-lg">
        Open-source music player for Android. Flick’s Rust engine drives UAC&nbsp;2.0 USB DACs directly without the Android mixer for PCM and DSD playback, with hi-res output on supported DAPs through Oboe/AAudio exclusive mode.
      </p>

      <div data-hero-actions class="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
        <a id="download-btn" href="${RELEASES_URL}" class="inline-flex items-center justify-center gap-3 rounded-xl bg-white px-5 py-3 text-black transition-colors hover:bg-gray-200 sm:px-6 sm:py-3.5">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="shrink-0">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          <span class="flex flex-col items-start leading-tight">
            <span data-btn-label class="text-[15px] font-semibold">Download Flick</span>
            <span id="version-tag" class="mt-1 text-xs font-normal text-black/60 tabular-nums">Latest GitHub release</span>
          </span>
        </a>
        <a href="/downloads#nightly" class="inline-flex items-center justify-center rounded-xl border border-white/15 px-5 py-3.5 text-sm font-medium text-gray-200 transition-colors hover:bg-white/5 hover:text-white">
          Try Nightly builds
        </a>
      </div>

      ${DownloadStats()}
    </div>
  </div>

  <picture class="relative z-0 block h-[52dvh] min-h-[340px] w-full overflow-hidden sm:h-[60dvh] lg:absolute lg:top-0 lg:right-0 lg:h-full lg:min-h-0 lg:w-[60%]">
    <source srcset="${prodsample2Avif}" type="image/avif" />
    <source srcset="${prodsample2Webp}" type="image/webp" />
    <img
      src="${prodsample2}"
      alt="Flick Now Playing and library screens"
      width="1280"
      height="1440"
      fetchpriority="high"
      decoding="async"
      class="h-full w-full object-cover object-[center_20%] lg:object-center"
    />
  </picture>

  <div class="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-32 bg-gradient-to-t from-[#101010] to-transparent lg:hidden"></div>
  <div class="pointer-events-none absolute inset-0 z-[5] hidden bg-gradient-to-r from-[#101010] from-[36%] via-[#101010]/85 via-[52%] to-transparent lg:block"></div>

</div>`;
}
