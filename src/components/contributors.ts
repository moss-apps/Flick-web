export function Contributors(): string {
  return `
<section class="relative z-20 border-t border-white/5 bg-[#101010] py-20 text-white md:py-24">
  <div class="mx-auto max-w-7xl px-6 lg:px-16">

    <div class="mb-12 text-center" data-animate="fade-up">
      <h2 class="mb-4 text-2xl font-semibold tracking-tight text-balance md:text-3xl">
        Contributors
      </h2>
      <p class="mx-auto max-w-xl text-base leading-relaxed text-gray-400 text-balance">
        Flick is built in the open. These are the people who have contributed code to the repository.
      </p>
    </div>

    <div id="contributors-grid" class="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-3 sm:gap-4">
      <p class="py-8 text-sm text-gray-500">Loading contributors…</p>
    </div>

  </div>
</section>
`;
}
