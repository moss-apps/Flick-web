export function Contributors(): string {
  return `
<section class="relative z-20 border-t border-white/5 bg-[#101010] py-20 text-white md:py-24">
  <div class="mx-auto max-w-7xl px-6 lg:px-16">

    <div class="mb-10 text-center" data-animate="fade-up">
      <h2 class="text-2xl font-semibold tracking-tight text-balance md:text-3xl">
        Contributors
      </h2>
    </div>

    <div id="contributors-grid" class="contributors-collage" aria-busy="true">
      <p class="contributors-collage__status" role="status">Loading contributors…</p>
    </div>

  </div>
</section>
`;
}
