import { REPO_URL } from "../site";

const BENCHMARK_URL = `${REPO_URL}/blob/main/docs/scanning_benchmark05092026.md`;
const CARD_CLASS =
  "flex h-full min-h-[240px] flex-col justify-between rounded-2xl border border-white/10 bg-[#161616] p-6 transition-colors hover:border-white/20 md:p-8";

function cardIcon(paths: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="mb-6 h-5 w-5 shrink-0 text-gray-400" aria-hidden="true">${paths}</svg>`;
}

export function Features(): string {
  return `
<section class="relative z-20 border-t border-white/5 bg-[#101010] py-20 text-white md:py-28">
  <div class="mx-auto max-w-7xl px-6 lg:px-16">

    <div class="mb-12 md:mb-16" data-animate="fade-up">
      <h2 class="mb-4 text-3xl font-semibold tracking-tight text-balance md:text-4xl">
        Built around a Rust audio engine
      </h2>
      <p class="max-w-2xl text-base leading-relaxed text-gray-400 md:text-lg">
        Flick drives external USB DACs directly in Rust and adds the equalizer, library, and listening tools around them.
      </p>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3" data-animate-stagger="[data-animate-child]" data-animate-stagger-delay="0.06">

      <div data-animate-child class="lg:col-span-2 ${CARD_CLASS}">
        ${cardIcon('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>')}
        <div>
          <h3 class="mb-3 text-xl font-semibold tracking-tight md:text-2xl">Rust audio engine &amp; UAC&nbsp;2.0</h3>
          <p class="max-w-xl leading-relaxed text-gray-400">
            Direct USB DAC output in Rust over UAC&nbsp;2.0 isochronous transfers for PCM, native DSD, and DoP without Android’s software mixer, with device-specific byte order and packing quirks handled in code. DAP playback uses Oboe/AAudio exclusive mode where supported.
          </p>
          <a href="/supported-dacs" class="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-gray-200 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white">
            Community-reported USB DACs &amp; DAPs <span aria-hidden="true">&rarr;</span>
          </a>
        </div>
      </div>

      <div data-animate-child class="${CARD_CLASS}">
        ${cardIcon('<path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M1 14h6"/><path d="M9 8h6"/><path d="M17 12h6"/>')}
        <div>
          <h3 class="mb-3 text-xl font-semibold tracking-tight">31-band parametric EQ</h3>
          <p class="text-sm leading-relaxed text-gray-400">
            1/3-octave ISO bands from 20&nbsp;Hz to 20&nbsp;kHz with preamp and band editors, AutoEq preset search, and JSON or TXT import and export.
          </p>
        </div>
      </div>

      <div data-animate-child class="${CARD_CLASS}">
        ${cardIcon('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/>')}
        <div>
          <h3 class="mb-3 text-xl font-semibold tracking-tight">DSD playback</h3>
          <p class="text-sm leading-relaxed text-gray-400">
            Plays DSF, DFF (including DST-compressed files), and WavPack DSD as native DSD, DoP, or PCM, with output modes matched to DAC support.
          </p>
        </div>
      </div>

      <div data-animate-child class="${CARD_CLASS}">
        ${cardIcon('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>')}
        <div>
          <h3 class="mb-3 text-xl font-semibold tracking-tight">Library &amp; metadata</h3>
          <p class="text-sm leading-relaxed text-gray-400">
            Differential MediaStore sync with removable storage support (<a href="${BENCHMARK_URL}" target="_blank" rel="noopener" class="text-gray-200 underline decoration-white/30 underline-offset-4 hover:text-white">benchmark</a> on a HiBy R4). Includes CUE sheets, tag editing, artwork lookup, and duplicate cleanup.
          </p>
        </div>
      </div>

      <div data-animate-child class="${CARD_CLASS}">
        ${cardIcon('<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>')}
        <div>
          <h3 class="mb-3 text-xl font-semibold tracking-tight">Interface &amp; visualizer</h3>
          <p class="text-sm leading-relaxed text-gray-400">
            Album-art color themes, waveform seeking, a six-style FFT visualizer, and vinyl or CD player views on the Now Playing screen.
          </p>
        </div>
      </div>

      <div data-animate-child class="lg:col-span-2 ${CARD_CLASS}">
        ${cardIcon('<path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/>')}
        <div>
          <h3 class="mb-3 text-xl font-semibold tracking-tight md:text-2xl">Flick Replay &amp; home widgets</h3>
          <p class="max-w-xl leading-relaxed text-gray-400">
            Daily, weekly, monthly, and yearly listening recaps you can export as images. Mini, compact, and full-size Android home screen widgets update playback without reopening the app.
          </p>
        </div>
      </div>

      <div data-animate-child class="${CARD_CLASS}">
        ${cardIcon('<path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/>')}
        <div>
          <h3 class="mb-3 text-xl font-semibold tracking-tight">Lyrics &amp; listening tools</h3>
          <p class="text-sm leading-relaxed text-gray-400">
            Synced lyrics from LRCLIB and other sources, a timestamp editor, offline romanization, Last.fm and ListenBrainz scrobbling, star ratings, gapless playback, and crossfade.
          </p>
        </div>
      </div>

    </div>
  </div>
</section>`;
}
