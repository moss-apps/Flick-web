function PeriodButton(period: string, label: string, active = false): string {
  return `
  <button
    type="button"
    data-release-period="${period}"
    aria-pressed="${active}"
    class="release-period-button inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-white aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-black"
  >
    ${label}
  </button>`;
}

export function ReleaseNotesPage(): string {
  return `
<section id="release-notes-view" class="relative min-h-screen bg-[#101010] pt-28 pb-20 text-white md:pt-32 md:pb-24">
  <div class="mx-auto max-w-7xl px-6 lg:px-16">
    <div class="max-w-3xl" data-animate="fade-up">
      <p class="text-xs font-medium text-gray-500">Release notes</p>
      <h1 class="mt-3 text-3xl font-semibold tracking-tight leading-tight text-balance md:text-5xl">
        Changelogs and download history
      </h1>
      <p class="mt-5 max-w-2xl text-base leading-relaxed text-gray-400 md:text-lg">
        Notes for every published release on GitHub, including Nightly builds, with APK downloads and release totals over time.
      </p>
    </div>

    <div
      class="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
      data-animate-stagger="[data-animate-child]"
      data-animate-stagger-delay="0.06"
    >
      <div data-animate-child class="rounded-2xl border border-white/10 bg-[#161616] p-5">
        <p class="text-xs text-gray-400">APK downloads</p>
        <p id="release-total-downloads" class="mt-3 text-2xl font-semibold tracking-tight text-white tabular-nums">--</p>
        <p class="mt-2 text-xs leading-relaxed text-gray-500">All GitHub APK assets combined.</p>
      </div>

      <div data-animate-child class="rounded-2xl border border-white/10 bg-[#161616] p-5">
        <p class="text-xs text-gray-400">Repository stars</p>
        <p id="release-repo-star-count" class="mt-3 text-2xl font-semibold tracking-tight text-white tabular-nums">--</p>
        <p class="mt-2 text-xs leading-relaxed text-gray-500">Stargazers on the Flick repository.</p>
      </div>

      <div data-animate-child class="rounded-2xl border border-white/10 bg-[#161616] p-5">
        <p class="text-xs text-gray-400">Selected window</p>
        <p id="release-period-downloads" class="mt-3 text-2xl font-semibold tracking-tight text-white tabular-nums">--</p>
        <p id="release-period-downloads-label" class="mt-2 text-xs leading-relaxed text-gray-500">Loading release window…</p>
      </div>

      <div data-animate-child class="rounded-2xl border border-white/10 bg-[#161616] p-5">
        <p class="text-xs text-gray-400">Contributors</p>
        <p id="release-contributor-total" class="mt-3 text-2xl font-semibold tracking-tight text-white tabular-nums">--</p>
        <p class="mt-2 text-xs leading-relaxed text-gray-500">Total from the GitHub repository.</p>
      </div>

      <div data-animate-child class="rounded-2xl border border-white/10 bg-[#161616] p-5">
        <p class="text-xs text-gray-400">Releases in range</p>
        <p id="release-period-release-count" class="mt-3 text-2xl font-semibold tracking-tight text-white tabular-nums">--</p>
        <p id="release-period-release-count-label" class="mt-2 text-xs leading-relaxed text-gray-500">Loading release history…</p>
      </div>
    </div>

    <section class="mt-10 rounded-2xl border border-white/10 bg-[#141414] p-5 sm:p-6 md:p-8" aria-labelledby="trend-heading" data-animate="fade-up">
      <div class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div class="max-w-2xl">
          <h2 id="trend-heading" class="text-xl font-semibold tracking-tight md:text-2xl">Downloads and contributors</h2>
          <p class="mt-2 text-sm leading-relaxed text-gray-400">
            Compare GitHub APK download totals of releases published in each window with contributor growth.
          </p>
        </div>

        <div id="release-period-controls" class="flex flex-wrap gap-2" role="group" aria-label="Chart time window">
          ${PeriodButton("30d", "30 days")}
          ${PeriodButton("90d", "90 days", true)}
          ${PeriodButton("180d", "180 days")}
          ${PeriodButton("365d", "1 year")}
          ${PeriodButton("all", "All")}
        </div>
      </div>

      <div class="mt-8 grid grid-cols-1 gap-6 2xl:grid-cols-2">
        <article class="rounded-xl border border-white/8 bg-[#101010] p-4 sm:p-6">
          <h3 class="text-base font-semibold text-white">Release APK downloads</h3>
          <p id="release-downloads-caption" class="mt-1 text-xs leading-relaxed text-gray-400">Loading published releases…</p>
          <div id="release-downloads-chart" class="mt-5 min-h-[260px] text-sm text-gray-500">
            Preparing chart…
          </div>
          <div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4 text-xs text-gray-400">
            <span>In view: <strong id="release-downloads-total" class="font-medium text-gray-200 tabular-nums">--</strong></span>
            <span>Range: <span id="release-downloads-range" class="text-gray-200">--</span></span>
          </div>
        </article>

        <article class="rounded-xl border border-white/8 bg-[#101010] p-4 sm:p-6">
          <h3 class="text-base font-semibold text-white">Contributor growth</h3>
          <p id="contributors-caption" class="mt-1 text-xs leading-relaxed text-gray-400">Loading contributor history…</p>
          <div id="contributors-chart" class="mt-5 min-h-[260px] text-sm text-gray-500">
            Preparing chart…
          </div>
          <div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4 text-xs text-gray-400">
            <span>In view: <strong id="contributors-total" class="font-medium text-gray-200 tabular-nums">--</strong></span>
            <span>Range: <span id="contributors-range" class="text-gray-200">--</span></span>
          </div>
        </article>
      </div>

      <p class="mt-6 text-xs leading-relaxed text-gray-500">
        Charts plot current GitHub asset download counts and publish dates from the GitHub API. They describe totals for releases in a time window, not day-by-day download events. On narrow screens, swipe charts horizontally if a wider timeline is shown.
      </p>
    </section>

    <div class="mt-14">
      <div class="max-w-3xl" data-animate="fade-up">
        <h2 class="text-2xl font-semibold tracking-tight text-balance md:text-3xl">All releases</h2>
        <p class="mt-3 text-sm leading-relaxed text-gray-400 md:text-base">
          Expand a release for its full notes. Beta-tagged GitHub releases and Nightly test builds are labeled separately.
        </p>
      </div>

      <div id="release-notes-list" class="mt-8 space-y-4">
        <p class="py-8 text-sm text-gray-500">Loading releases…</p>
      </div>
    </div>
  </div>

  <dialog id="image-modal" aria-label="Release image preview" class="fixed inset-0 z-50 m-auto h-full max-h-screen w-full max-w-6xl overflow-hidden bg-transparent p-0 outline-none backdrop:bg-black/90">
    <div class="pointer-events-none relative flex h-full w-full items-center justify-center p-4 md:p-12">
      <img id="image-modal-img" alt="Release image preview" class="pointer-events-auto max-h-full max-w-full cursor-zoom-out rounded-xl object-contain" />
      <button id="image-modal-close" type="button" aria-label="Close image preview" class="pointer-events-auto absolute top-4 right-4 rounded-lg border border-white/15 bg-[#171717] p-2.5 text-gray-200 transition-colors hover:bg-white/10 hover:text-white md:top-6 md:right-6">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
      </button>
    </div>
  </dialog>
</section>`;
}
