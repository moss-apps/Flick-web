export function DownloadStats(): string {
  return `
<div id="download-stats" class="mt-10 max-w-xl border-t border-white/10 pt-6">
  <dl class="grid grid-cols-3 gap-4 sm:gap-8">
    <div>
      <dt class="text-xs leading-snug text-gray-400">GitHub downloads</dt>
      <dd id="github-download-count" class="mt-1.5 text-xl font-semibold tracking-tight text-white tabular-nums sm:text-2xl">--</dd>
    </div>
    <div class="border-l border-white/10 pl-4 sm:pl-6">
      <dt class="text-xs leading-snug text-gray-400">GitHub stars</dt>
      <dd id="repo-star-count" class="mt-1.5 text-xl font-semibold tracking-tight text-white tabular-nums sm:text-2xl">--</dd>
    </div>
    <div class="border-l border-white/10 pl-4 sm:pl-6">
      <dt class="text-xs leading-snug text-gray-400">Contributors</dt>
      <dd id="contributor-count" class="mt-1.5 text-xl font-semibold tracking-tight text-white tabular-nums sm:text-2xl">--</dd>
    </div>
  </dl>
  <p class="mt-3 text-xs text-gray-500">Downloads summed across APK assets on GitHub releases.</p>
</div>`;
}
