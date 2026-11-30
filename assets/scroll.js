(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let timer = 0;

  function release() {
    root.classList.remove("smooth-scroll");
    if (timer) {
      clearTimeout(timer);
      timer = 0;
    }
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const hash = link.getAttribute("href");
    if (!hash || hash.length < 2) return;

    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();
    release();

    const top = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY
    );

    if (reduce.matches) {
      window.scrollTo(0, top);
      return;
    }

    root.classList.add("smooth-scroll");
    window.scrollTo({ top, behavior: "smooth" });

    window.addEventListener("scrollend", release, { once: true });
    timer = setTimeout(release, 1500);
  });

  ["wheel", "touchstart"].forEach((type) => {
    window.addEventListener(type, release, { passive: true });
  });
})();
