(() => {
  const profile = document.querySelector(".profile");
  const frame = document.querySelector(".portrait-frame");
  const glow = document.querySelector(".portrait-glow");
  const copy = document.querySelector(".profile-copy");
  if (!profile || !frame || !glow || !copy) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fine = window.matchMedia("(pointer: fine)");
  const panels = Array.from(document.querySelectorAll("main > section.panel"));

  const state = { x: 0, y: 0, rx: 0, ry: 0, sy: 0, mx: 0, my: 0 };
  const target = { x: 0, y: 0, rx: 0, ry: 0, sy: 0, mx: 0, my: 0 };
  const panelState = panels.map(() => 0);
  const panelTarget = panels.map(() => 0);
  let raf = 0;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function write() {
    frame.style.setProperty("--px", state.x.toFixed(2) + "px");
    frame.style.setProperty("--py", state.y.toFixed(2) + "px");
    frame.style.setProperty("--rx", state.rx.toFixed(2) + "deg");
    frame.style.setProperty("--ry", state.ry.toFixed(2) + "deg");
    frame.style.setProperty("--sy", state.sy.toFixed(2) + "px");
    glow.style.setProperty("--gx", (-state.x * 1.5).toFixed(2) + "px");
    glow.style.setProperty("--gy", (-state.y * 1.5 + state.sy * 0.4).toFixed(2) + "px");
    copy.style.setProperty("--tx", (-state.x * 0.35).toFixed(2) + "px");
    copy.style.setProperty("--ty", (-state.y * 0.35).toFixed(2) + "px");
    copy.style.setProperty("--tsy", (-state.sy * 0.35).toFixed(2) + "px");

    panels.forEach((panel, index) => {
      panel.style.setProperty("--mx", state.mx.toFixed(3));
      panel.style.setProperty("--my", state.my.toFixed(3));
      panel.style.setProperty("--sy", panelState[index].toFixed(2) + "px");
    });
  }

  function settle() {
    state.x = target.x;
    state.y = target.y;
    state.rx = target.rx;
    state.ry = target.ry;
    state.sy = target.sy;
    state.mx = target.mx;
    state.my = target.my;

    panels.forEach((panel, index) => {
      panelState[index] = panelTarget[index];
    });

    write();
    raf = 0;
  }

  function tick() {
    const ease = 0.12;
    state.x += (target.x - state.x) * ease;
    state.y += (target.y - state.y) * ease;
    state.rx += (target.rx - state.rx) * ease;
    state.ry += (target.ry - state.ry) * ease;
    state.sy += (target.sy - state.sy) * ease;
    state.mx += (target.mx - state.mx) * ease;
    state.my += (target.my - state.my) * ease;

    let delta =
      Math.abs(target.x - state.x) +
      Math.abs(target.y - state.y) +
      Math.abs(target.rx - state.rx) +
      Math.abs(target.ry - state.ry) +
      Math.abs(target.sy - state.sy) +
      Math.abs(target.mx - state.mx) +
      Math.abs(target.my - state.my);

    panels.forEach((panel, index) => {
      panelState[index] += (panelTarget[index] - panelState[index]) * ease;
      delta += Math.abs(panelTarget[index] - panelState[index]);
    });

    write();

    if (delta < 0.02) {
      settle();
      return;
    }
    raf = requestAnimationFrame(tick);
  }

  function schedule() {
    if (reduce.matches) {
      target.x = 0;
      target.y = 0;
      target.rx = 0;
      target.ry = 0;
      target.sy = 0;
      target.mx = 0;
      target.my = 0;
      panelTarget.fill(0);
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function onPointer(event) {
    if (reduce.matches || !fine.matches) return;
    const nx = clamp((event.clientX / window.innerWidth - 0.5) * 2, -1, 1);
    const ny = clamp((event.clientY / window.innerHeight - 0.5) * 2, -1, 1);
    target.x = nx * 7;
    target.y = ny * 6;
    target.ry = nx * 1.2;
    target.rx = -ny * 1.2;
    target.mx = nx;
    target.my = ny;
    schedule();
  }

  function onScroll() {
    if (reduce.matches) {
      target.sy = 0;
      panelTarget.fill(0);
      schedule();
      return;
    }

    const vh = window.innerHeight;
    const rect = profile.getBoundingClientRect();
    const progress = clamp(
      (vh / 2 - (rect.top + rect.height / 2)) / vh,
      -1,
      1
    );
    target.sy = progress * 12;

    panels.forEach((panel, index) => {
      const r = panel.getBoundingClientRect();
      const p = clamp((vh / 2 - (r.top + r.height / 2)) / vh, -1, 1);
      panelTarget[index] = p * 18;
    });

    schedule();
  }

  function resetPointer() {
    target.x = 0;
    target.y = 0;
    target.rx = 0;
    target.ry = 0;
    target.mx = 0;
    target.my = 0;
    schedule();
  }

  function resetAll() {
    target.x = 0;
    target.y = 0;
    target.rx = 0;
    target.ry = 0;
    target.sy = 0;
    target.mx = 0;
    target.my = 0;
    panelTarget.fill(0);
    schedule();
  }

  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  window.addEventListener("blur", resetAll);
  document.addEventListener("pointerleave", resetPointer);

  if (reduce.addEventListener) {
    reduce.addEventListener("change", () => {
      if (reduce.matches) resetAll();
    });
  }
  if (fine.addEventListener) {
    fine.addEventListener("change", () => {
      if (!fine.matches) resetPointer();
    });
  }

  onScroll();
})();
