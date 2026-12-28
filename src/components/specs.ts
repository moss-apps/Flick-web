import { REPO_URL } from "../site";

const BENCHMARK_URL = `${REPO_URL}/blob/main/docs/scanning_benchmark05092026.md`;

const CODE_CLASS = "rounded bg-white/8 px-1.5 py-0.5 font-mono text-[11px] text-gray-200";

function specItem(label: string, detail: string): string {
  return `<li><strong class="font-medium text-gray-200">${label}:</strong> ${detail}</li>`;
}

export function Specs(): string {
  return `
<section class="relative z-20 border-t border-white/5 bg-[#101010] py-20 text-white md:py-24">
  <div class="mx-auto max-w-7xl px-6 lg:px-16">

    <div class="mb-12" data-animate="fade-up">
      <h2 class="mb-3 text-2xl font-semibold tracking-tight md:text-3xl">Under the hood</h2>
      <p class="max-w-2xl text-base leading-relaxed text-gray-400 md:text-lg">
        Output paths, DSP, library sources, and platform integrations.
      </p>
    </div>

    <div class="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-4" data-animate-stagger="[data-animate-child]" data-animate-stagger-delay="0.06">

      <div data-animate-child>
        <h3 class="mb-5 border-b border-white/10 pb-3 text-base font-semibold text-white">Audio pipeline &amp; DSP</h3>
        <ul class="space-y-4 text-sm leading-relaxed text-gray-400">
          ${specItem("Direct USB DAC", "UAC 2.0 isochronous output for unaltered 16/24-bit PCM and DSD without software resampling. Clock, payload, and transport status are checked at runtime; source-to-wire byte identity is not measured.")}
          ${specItem("DAP output", "Oboe/AAudio exclusive mode with device qualification, falling back to the Android audio pipeline where exclusive mode is unavailable.")}
          ${specItem("DSP chain", "31-band parametric EQ, compressor/limiter, convolution reverb from impulse response files, and preamp control.")}
          ${specItem("Playback", "Gapless playback, configurable crossfade, and DSD DoP or native transport on supported DACs.")}
        </ul>
      </div>

      <div data-animate-child>
        <h3 class="mb-5 border-b border-white/10 pb-3 text-base font-semibold text-white">Library &amp; metadata</h3>
        <ul class="space-y-4 text-sm leading-relaxed text-gray-400">
          ${specItem("Local library", `Differential MediaStore sync with <a href="${BENCHMARK_URL}" target="_blank" rel="noopener" class="text-gray-200 underline decoration-white/30 underline-offset-4 hover:text-white">~34× faster</a> benchmark result on a HiBy R4, plus SAF access to removable storage.`)}
          ${specItem("Network sources", "Subsonic, Jellyfin/Emby, WebDAV, UPnP/DLNA, and SMB servers.")}
          ${specItem("Tags &amp; artwork", `Tag reading through <code class="${CODE_CLASS}">lofty</code> and DSD metadata parsers; artwork lookup via MusicBrainz, iTunes, and Deezer.`)}
          ${specItem("Metadata tools", "Tag writeback with SAF file access, CUE sheet and EAC rip log support, and duplicate detection.")}
        </ul>
      </div>

      <div data-animate-child>
        <h3 class="mb-5 border-b border-white/10 pb-3 text-base font-semibold text-white">Interface &amp; interaction</h3>
        <ul class="space-y-4 text-sm leading-relaxed text-gray-400">
          ${specItem("Adaptive theming", "Colors derived from album art, with support for high-refresh-rate displays.")}
          ${specItem("Queue &amp; layout", "Drag-to-reorder queue, multi-select actions, reorderable bottom navigation, and configurable player buttons.")}
          ${specItem("Player views", "Waveform seekbar, six-style FFT visualizer, vinyl disc and CD player animations, and full-bleed artwork.")}
          ${specItem("Lyrics &amp; languages", "Synced lyrics with offline romanization and a timestamp editor, plus a searchable interface language picker.")}
        </ul>
      </div>

      <div data-animate-child>
        <h3 class="mb-5 border-b border-white/10 pb-3 text-base font-semibold text-white">Platform &amp; ecosystem</h3>
        <ul class="space-y-4 text-sm leading-relaxed text-gray-400">
          ${specItem("Latch handoff", 'Receives local playback handoffs from <a href="https://github.com/moss-apps/Latch" target="_blank" rel="noopener" class="text-gray-200 underline decoration-white/30 underline-offset-4 hover:text-white">Latch</a>, another open-source Moss app.')}
          ${specItem("Android Auto &amp; App Router", "Available in the GitHub full build and Nightly (experimental). App Router can route other apps to a USB DAC at 48&nbsp;kHz/16-bit.")}
          ${specItem("Home widgets", "Mini, compact, and full-size Android widgets, plus a Replay widget.")}
          ${specItem("Replay &amp; milestones", "Daily-to-yearly listening recaps with image export, milestone badges, and trophy cards.")}
        </ul>
      </div>

    </div>
  </div>
</section>`;
}
