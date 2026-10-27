type LenisLike = {
  scrollTo: (
    target: HTMLElement | number,
    opts?: { offset?: number; duration?: number; immediate?: boolean },
  ) => void;
};

/**
 * Scrolls an element into view.
 *
 * When a Lenis instance is registered on `window` it is used, so the jump
 * matches the rest of the page's smooth scrolling. Without Lenis — a
 * reduced-motion session, or a browser where it never initialised — the
 * native scroll is used instead.
 */
export function scrollToElement(
  el: HTMLElement | null,
  options?: { smooth?: boolean; offset?: number },
): void {
  if (!el) return;
  const smooth = options?.smooth ?? true;
  const offset = options?.offset ?? -80;
  const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
  if (lenis) {
    lenis.scrollTo(el, { offset, duration: smooth ? 1.0 : 0 });
    return;
  }
  el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
}
