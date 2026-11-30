(() => {
  const el = document.getElementById("age");
  if (!el) return;

  const birth = new Date(2001, 1, 9);

  function update() {
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const month = now.getMonth() - birth.getMonth();
    if (month < 0 || (month === 0 && now.getDate() < birth.getDate())) {
      age -= 1;
    }
    el.textContent = String(age);
  }

  update();
  window.setInterval(update, 60 * 60 * 1000);
})();
