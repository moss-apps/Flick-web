import { animate, inView, stagger } from "motion";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
let activeCleanups: Array<() => void> = [];

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function parseDuration(el: HTMLElement, fallback = 0.45): number {
  const parsed = parseFloat(el.dataset.animateDuration || "");
  return Number.isFinite(parsed) ? Math.min(parsed, 0.6) : fallback;
}

function parseDelay(el: HTMLElement): number {
  const parsed = parseFloat(el.dataset.animateDelay || "0");
  return Number.isFinite(parsed) ? Math.min(parsed, 0.2) : 0;
}

export function initAnimations(): void {
  activeCleanups.forEach((cleanup) => cleanup());
  activeCleanups = [];
  if (prefersReducedMotion()) return;

  const bindReveal = (
    el: HTMLElement,
    initial: Record<string, number>,
    target: Record<string, number>,
  ) => {
    Object.assign(el.style, initial.opacity !== undefined ? { opacity: "0" } : {});
    if (initial.y) el.style.transform = `translateY(${initial.y}px)`;
    if (initial.x) el.style.transform = `translateX(${initial.x}px)`;

    const cleanup = inView(
      el,
      () => {
        animate(el, target, {
          duration: parseDuration(el),
          delay: parseDelay(el),
          ease: EASE_OUT,
        });
      },
      { amount: 0.08 },
    );
    activeCleanups.push(cleanup);
  };

  document.querySelectorAll<HTMLElement>("[data-animate='fade-up']").forEach((el) => {
    bindReveal(el, { y: 16 }, { opacity: 1, y: 0 });
  });

  document.querySelectorAll<HTMLElement>("[data-animate='fade-in']").forEach((el) => {
    bindReveal(el, {}, { opacity: 1 });
  });

  document.querySelectorAll<HTMLElement>("[data-animate='fade-left']").forEach((el) => {
    bindReveal(el, { x: -16 }, { opacity: 1, x: 0 });
  });

  document.querySelectorAll<HTMLElement>("[data-animate='fade-right']").forEach((el) => {
    bindReveal(el, { x: 16 }, { opacity: 1, x: 0 });
  });

  document.querySelectorAll<HTMLElement>("[data-animate='scale-in']").forEach((el) => {
    bindReveal(el, { y: 12 }, { opacity: 1, y: 0 });
  });

  document
    .querySelectorAll<HTMLElement>("[data-animate-stagger]")
    .forEach((container) => {
      const childSelector = container.dataset.animateStagger || "[data-animate-child]";
      const children = Array.from(container.querySelectorAll<HTMLElement>(childSelector));
      if (!children.length) return;

      children.forEach((child) => {
        child.style.opacity = "0";
        child.style.transform = "translateY(12px)";
      });

      const cleanup = inView(
        container,
        () => {
          animate(
            children,
            { opacity: 1, y: 0 },
            {
              duration: 0.4,
              delay: stagger(
                parseFloat(container.dataset.animateStaggerDelay || "0.05") / 2,
                {
                  startDelay: 0.04,
                },
              ),
              ease: EASE_OUT,
            },
          );
        },
        { amount: 0.05 },
      );
      activeCleanups.push(cleanup);
    });
}

export function initHeroAnimation(): void {
  const hero = document.querySelector<HTMLElement>("#hero-section");
  if (!hero || prefersReducedMotion()) return;

  const image = hero.querySelector<HTMLElement>("picture");
  const heading = hero.querySelector<HTMLElement>("h1");
  const paragraph = hero.querySelector<HTMLElement>("p");
  const actions = hero.querySelector<HTMLElement>("[data-hero-actions]");
  const stats = hero.querySelector<HTMLElement>("#download-stats");
  const textItems = [heading, paragraph, actions, stats].filter(
    (el): el is HTMLElement => el !== null,
  );

  if (textItems.length) {
    animate(
      textItems,
      { opacity: [0, 1], y: [10, 0] },
      { duration: 0.5, delay: stagger(0.05), ease: EASE_OUT },
    );
  }

  if (image) {
    animate(image, { opacity: [0, 1] }, { duration: 0.6, ease: EASE_OUT });
  }
}

export function initNavbarAnimation(): void {
  const nav = document.querySelector<HTMLElement>("#main-nav");
  if (!nav || prefersReducedMotion()) return;

  animate(nav, { opacity: [0, 1], y: [-6, 0] }, { duration: 0.35, ease: EASE_OUT });
}
