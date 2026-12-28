(() => {
  const cfg = window.SEFYS || {};
  const $ = (s) => document.querySelector(s);
  const T = (k) => window.I18N.t(k);

  // Lien Discord : vient de config.js. S'il manque, on le signale au lieu d'afficher un bouton mort.
  const discord = $("#pf-discord");
  if (cfg.DISCORD_URL) discord.href = cfg.DISCORD_URL;
  else { discord.hidden = true; $("#pf-missing").hidden = false; }

  // Galeries
  const shots = [];
  document.querySelectorAll("[data-gallery]").forEach((g) => {
    const set = g.dataset.gallery;
    const list = g.dataset.shots.split(" ").map((n) => ({ src: `assets/portfolio/${set}-${n}`, key: `pf.${set}.${n}` }));
    list.forEach((s, i) => {
      const b = document.createElement("button");
      b.className = "pf-shot";
      b.innerHTML = `<img loading="lazy" width="1600" height="${set === "bureau" ? 797 : 900}" src="${s.src}-800.webp" srcset="${s.src}-800.webp 800w, ${s.src}-1600.webp 1600w" sizes="${g.matches(".pf-fiches") ? "(max-width: 760px) 92vw, 42vw" : `(max-width: 760px) 45vw, ${i < 2 ? 42 : 28}vw`}" alt=""><span></span>`;
      b.addEventListener("click", () => open(list, i));
      g.append(b);
      shots.push({ ...s, label: b.querySelector("span") });
    });
  });
  const labels = () => shots.forEach((s) => (s.label.textContent = T(s.key)));

  // Visionneuse
  const view = $("#pf-view");
  let list = [], at = 0;
  function show() {
    const s = list[at];
    $("#pf-view-img").src = `${s.src}-1600.webp`;
    $("#pf-view-img").alt = T(s.key);
    $("#pf-view-cap").textContent = T(s.key);
  }
  function open(l, i) { list = l; at = i; show(); view.showModal(); }
  const step = (d) => { at = (at + d + list.length) % list.length; show(); };
  $("#pf-prev").addEventListener("click", () => step(-1));
  $("#pf-next").addEventListener("click", () => step(1));
  $("#pf-close").addEventListener("click", () => view.close());
  view.addEventListener("click", (e) => e.target === view && view.close());
  view.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  // Boucles vidéo : seulement à l'écran, jamais si le visiteur a réduit les animations
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())), { threshold: 0.25 });
    document.querySelectorAll("[data-loop]").forEach((v) => io.observe(v));
  } else document.querySelectorAll("[data-loop]").forEach((v) => (v.controls = true)); // lecture à la demande

  // Menu mobile
  const burger = $("#burger");
  const menu = (o) => { document.body.classList.toggle("menu-open", o); burger.setAttribute("aria-expanded", String(o)); };
  burger.addEventListener("click", (e) => { e.stopPropagation(); menu(!document.body.classList.contains("menu-open")); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".menu") || e.target.closest(".menu a")) menu(false); });

  document.addEventListener("langchange", labels);
  labels();
})();
