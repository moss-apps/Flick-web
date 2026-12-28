export interface ContentPageOptions {
  eyebrow?: string;
  title: string;
  intro?: string;
  updated?: string;
  width?: "prose" | "wide";
  children: string;
}

export function ContentPage({
  eyebrow,
  title,
  intro,
  updated,
  width = "prose",
  children,
}: ContentPageOptions): string {
  const widthClass = width === "wide" ? "max-w-5xl" : "max-w-3xl";

  return `
<section class="relative z-20 min-h-screen bg-[#101010] pt-28 pb-20 text-white md:pt-32 md:pb-24">
  <div class="${widthClass} mx-auto px-6 lg:px-8">
    ${eyebrow ? `<p class="mb-3 text-xs font-medium text-gray-500">${eyebrow}</p>` : ""}
    <h1 class="mb-5 text-3xl font-semibold tracking-tight text-balance md:text-4xl">${title}</h1>
    ${intro ? `<p class="mb-4 max-w-2xl text-base leading-relaxed text-gray-400 md:text-lg">${intro}</p>` : ""}
    ${updated ? `<p class="mb-10 text-sm text-gray-500">Last updated: ${updated}</p>` : `<div class="mb-10"></div>`}
    <div class="content-prose">${children}</div>
  </div>
</section>`;
}

export function TableWrap(table: string): string {
  return `<div class="content-prose-table overflow-x-auto" tabindex="0">${table}</div>`;
}
