// Trailers, communs à l'accueil et au portfolio (toute vidéo qui porte data-loop).
// Démarrage tout seul à l'écran : sans le son, les navigateurs l'imposent ; un bouton permet de l'activer.
// Lecture lancée par le visiteur : avec le son, sauf s'il l'a coupé lui-même.
(() => {
  const films = [...document.querySelectorAll("[data-loop]")], seen = new Set();
  let quiet = false; // le visiteur a coupé le son

  const mute = (v, on) => { if (v.muted !== on) { v._ours = true; v.muted = on; } };
  const auto = (v) => { v._auto = true; mute(v, true); v.play().catch(() => { v._auto = false; }); };

  films.forEach((v) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "sound-btn";
    b.hidden = true;
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9.5a3.6 3.6 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span data-i18n="tr.sound"></span>';
    b.lastChild.textContent = window.I18N.t("tr.sound");
    v.after(b);
    const button = () => (b.hidden = v.paused || !v.muted || quiet);
    b.addEventListener("click", () => { quiet = false; mute(v, false); button(); });

    v.addEventListener("play", () => {
      films.forEach((o) => o !== v && o.pause()); // un seul film à la fois
      if (v._auto) v._auto = false;
      else if (!quiet) mute(v, false);
      button();
    });
    v.addEventListener("pause", button);
    v.addEventListener("volumechange", () => {
      if (v._ours) v._ours = false; else quiet = v.muted;
      button();
    });
  });

  // Seulement à l'écran ; ne démarre jamais seul si le visiteur a réduit les animations
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) seen.add(e.target); else { seen.delete(e.target); e.target.pause(); } });
      if (still || films.some((v) => !v.paused)) return;
      const v = films.find((f) => seen.has(f));
      if (v) auto(v);
    }, { threshold: 0.25 });
    films.forEach((v) => io.observe(v));
  }
})();
