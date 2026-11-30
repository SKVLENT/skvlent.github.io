(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const sections = Array.from(document.querySelectorAll("main > section"));
  const duration = 760;
  const lockAfter = 400;

  let anim = 0;
  let lockUntil = 0;
  let acc = 0;
  let accTimer = 0;

  function maxTop() {
    return Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
  }

  function topOf(index) {
    const top = sections[index].getBoundingClientRect().top + window.scrollY;
    return Math.max(0, Math.min(maxTop(), top));
  }

  function currentIndex() {
    const y = window.scrollY + 2;
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      if (sections[i].getBoundingClientRect().top + window.scrollY <= y) {
        return i;
      }
    }
    return 0;
  }

  function release() {
    root.classList.remove("smooth-scroll");
  }

  function animateTo(top, ms) {
    const start = window.scrollY;
    const target = Math.max(0, Math.min(maxTop(), top));
    const dist = target - start;

    if (Math.abs(dist) < 1) {
      release();
      return;
    }

    if (anim) cancelAnimationFrame(anim);

    root.classList.add("smooth-scroll");
    const t0 = performance.now();
    const span = ms || duration;

    function frame(now) {
      const p = Math.min(1, (now - t0) / span);
      const eased =
        p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

      window.scrollTo(0, start + dist * eased);

      if (p < 1) {
        anim = requestAnimationFrame(frame);
      } else {
        anim = 0;
        release();
      }
    }

    anim = requestAnimationFrame(frame);
  }

  function goTo(index, ms) {
    const i = Math.max(0, Math.min(sections.length - 1, index));
    acc = 0;
    animateTo(topOf(i), ms);
    lockUntil = performance.now() + (ms || duration) + lockAfter;
  }

  // Smooth anchor links (scroll cues and Back to top).
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const hash = link.getAttribute("href");
    if (!hash || hash.length < 2) return;

    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();

    if (reduce.matches) {
      window.scrollTo(
        0,
        Math.max(0, target.getBoundingClientRect().top + window.scrollY)
      );
      return;
    }

    const index = sections.indexOf(target);
    if (index >= 0) {
      goTo(index, duration);
    } else {
      animateTo(
        target.getBoundingClientRect().top + window.scrollY,
        duration
      );
    }
  });

  // On desktop, turn the wheel into a smooth section-by-section scroll.
  window.addEventListener(
    "wheel",
    (event) => {
      if (
        !fine.matches ||
        reduce.matches ||
        window.innerWidth <= 600 ||
        event.ctrlKey ||
        event.metaKey ||
        event.deltaY === 0 ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ) {
        return;
      }

      const now = performance.now();

      if (anim || now < lockUntil) {
        event.preventDefault();
        return;
      }

      const index = currentIndex();
      const section = sections[index];
      const top = section.getBoundingClientRect().top + window.scrollY;
      const bottom = top + section.offsetHeight;
      const down = event.deltaY > 0;

      // If a section is taller than the viewport, let it scroll natively
      // until its edge, then continue to the next section.
      if (down && window.scrollY < bottom - window.innerHeight - 2) return;
      if (!down && window.scrollY > top + 2) return;

      event.preventDefault();

      let delta = event.deltaY;
      if (event.deltaMode === 1) delta *= 16;
      else if (event.deltaMode === 2) delta *= window.innerHeight;
      acc += delta;

      clearTimeout(accTimer);
      accTimer = setTimeout(() => {
        acc = 0;
      }, 180);

      if (Math.abs(acc) < 32) return;

      const dir = acc > 0 ? 1 : -1;
      acc = 0;

      const next = index + dir;
      if (next < 0 || next >= sections.length) return;

      goTo(next, duration);
    },
    { passive: false }
  );
})();
