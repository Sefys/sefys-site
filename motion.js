// Animations communes : apparition au défilement et lumière sous le curseur. Le style est dans motion.css.
(() => {
  const RISE = ".hero > *, .section h2, .pf-title, .pf-hero > .lead, .pf-cover, .service-text, .film-tabs, .steps li, .faq details, .pf-intro > *, .pf-facts > div, .pf-shot, .pf-list li, .card, .pt-test, .pt-show";
  const WIPE = ".service-media, .pf-media";
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.08, rootMargin: "0px 0px -6% 0px" })
    : null;

  // Sans argument : prend tout ce qui n'est pas encore suivi (à rappeler après un nouveau rendu).
  function scan() {
    if (!io) return;
    document.querySelectorAll(`main :is(${RISE}, ${WIPE}):not(.reveal)`).forEach((el) => {
      const row = [...el.parentElement.children].filter((c) => c.tagName === el.tagName || el.matches(".hero > *"));
      const n = row.indexOf(el);
      const i = el.matches(".hero > *") ? n : n % 4;
      el.style.setProperty("--d", `${Math.max(0, i) * 90}ms`);
      el.classList.add("reveal");
      if (el.matches(WIPE)) el.classList.add("wipe");
      io.observe(el);
    });
  }

  if (matchMedia("(hover: hover)").matches) {
    document.addEventListener("pointermove", (e) => {
      const c = e.target.closest?.(".card");
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", `${e.clientX - r.left}px`);
      c.style.setProperty("--my", `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  window.Motion = { scan };
  scan();
})();
