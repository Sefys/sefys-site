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
      b.innerHTML = `<img loading="lazy" width="1600" height="900" src="${s.src}-800.webp" srcset="${s.src}-800.webp 800w, ${s.src}-1600.webp 1600w" sizes="${g.matches(".pf-fiches") ? "(max-width: 760px) 92vw, 42vw" : `(max-width: 760px) 45vw, ${i < 2 ? 42 : 28}vw`}" alt=""><span></span>`;
      b.addEventListener("click", () => open(list, i));
      g.append(b);
      shots.push({ ...s, label: b.querySelector("span") });
    });
  });
  const labels = () => shots.forEach((s) => (s.label.textContent = T(s.key)));

  // Visionneuse
  const view = $("#pf-view");
  let list = [], at = 0;
  const img = $("#pf-view-img"), film = $("#pf-view-film");
  const stop = () => { film.pause(); film.removeAttribute("src"); film.load(); }; // coupe aussi le téléchargement
  function show() {
    const s = list[at];
    view.classList.toggle("film", !!s.film);
    img.hidden = !!s.film; film.hidden = !s.film;
    if (s.film) { film.poster = `${s.src}.webp`; film.src = `${s.src}.mp4`; film.play().catch(() => {}); }
    else { img.src = `${s.src}-1600.webp`; img.alt = T(s.key); }
    $("#pf-view-cap").textContent = T(s.key);
  }
  function open(l, i) {
    list = l; at = i;
    if (l[i].film) document.querySelectorAll("[data-loop]").forEach((v) => v.pause());
    view.showModal(); show();
  }
  view.addEventListener("close", () => { if (!view.open && film.hasAttribute("src")) stop(); }); // signal parfois tardif : une autre vidéo est peut-être déjà ouverte

  // Vidéos courtes : ouvertes dans la même visionneuse, avec le son
  const courts = [...document.querySelectorAll("[data-film]")];
  const films = courts.map((b) => ({ film: true, src: `assets/portfolio/court-${b.dataset.film}`, key: `pf.v.${b.dataset.film}` }));
  courts.forEach((b, i) => b.addEventListener("click", () => open(films, i)));
  const step = (d) => { at = (at + d + list.length) % list.length; show(); };
  $("#pf-prev").addEventListener("click", () => step(-1));
  $("#pf-next").addEventListener("click", () => step(1));
  $("#pf-close").addEventListener("click", () => view.close());
  view.addEventListener("click", (e) => e.target === view && view.close());
  view.addEventListener("keydown", (e) => {
    if (e.target === film) return; // les flèches avancent dans la vidéo
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  // Menu mobile
  const burger = $("#burger");
  const menu = (o) => { document.body.classList.toggle("menu-open", o); burger.setAttribute("aria-expanded", String(o)); };
  burger.addEventListener("click", (e) => { e.stopPropagation(); menu(!document.body.classList.contains("menu-open")); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".menu") || e.target.closest(".menu a")) menu(false); });

  document.addEventListener("langchange", labels);
  labels();
})();
