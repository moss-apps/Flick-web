export function NotFoundPage(): string {
  return `
<section class="bg-[#101010] text-white min-h-screen flex items-center justify-center px-6 relative z-20 pt-24 pb-16">
  <div class="max-w-xl text-center">
    <p class="text-sm font-mono text-gray-500 mb-4">404</p>
    <h1 class="text-4xl md:text-6xl font-semibold tracking-tight mb-5">Track not found</h1>
    <p class="text-gray-400 text-base md:text-lg leading-relaxed mb-10">
      The page you requested doesn't exist or has moved.
    </p>
    <div class="flex flex-col sm:flex-row gap-3 justify-center">
      <a
        href="/"
        class="inline-flex justify-center items-center bg-white text-black px-6 py-3 rounded-xl font-medium hover:bg-gray-200 transition-colors"
      >
        Back home
      </a>
      <a
        href="/downloads"
        class="inline-flex justify-center items-center border border-white/15 text-white px-6 py-3 rounded-xl font-medium hover:bg-white/5 transition-colors"
      >
        Downloads
      </a>
    </div>
  </div>
</section>`;
}
