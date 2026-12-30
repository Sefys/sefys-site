(() => {
  const cfg = window.SEFYS || {};
  const $ = (s) => document.querySelector(s);
  const T = (k) => window.I18N.t(k);
  const fmt = (n) => new Intl.NumberFormat(window.I18N.locale(), { style: "currency", currency: cfg.CURRENCY || "EUR" }).format(n);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DEMO = !cfg.TEBEX_TOKEN;

  // Liens configurables
  // Réseaux : lien caché tant qu'il n'est pas renseigné dans config.js
  [["#discord-link", cfg.DISCORD_URL], ["#youtube-link", cfg.YOUTUBE_URL]].forEach(([sel, url]) => {
    const a = $(sel);
    if (url) a.href = url; else a.hidden = true;
  });
  if (!cfg.DISCORD_URL && !cfg.YOUTUBE_URL) document.querySelector(".nav-sep").hidden = true;
  document.querySelectorAll("[data-discord]").forEach((a) => { if (cfg.DISCORD_URL) a.href = cfg.DISCORD_URL; else a.hidden = true; });
  if (cfg.TERMS_URL) $("#terms-link").href = cfg.TERMS_URL;

  // ---------- Données ----------
  // Mode démo : cartes d'aperçu, clairement marquées, uniquement pour juger le design.
  const DEMO_CATEGORIES = () => [
    { id: "scripts", name: "Scripts", packages: [
      { id: 1, name: T("cat.demoName.script"), description: T("cat.demoDesc"), price: 0, demo: true },
      { id: 2, name: T("cat.demoName.script"), description: T("cat.demoDesc"), price: 0, demo: true },
    ]},
    { id: "mlo", name: "MLO", packages: [
      { id: 3, name: T("cat.demoName.mlo"), description: T("cat.demoDesc"), price: 0, demo: true },
    ]},
  ];

  let categories = [];
  let active = "all";     // onglet de catégorie
  let query = "";         // recherche

  async function loadCatalogue() {
    if (DEMO) return DEMO_CATEGORIES();
    return window.Tebex.listCategories();
  }

  // ---------- Rendu ----------
  function renderTabs() {
    const tabs = [{ id: "all", name: T("cat.all") }, ...categories.map((c) => ({ id: c.id, name: c.name }))];
    $("#tabs").innerHTML = tabs
      .map((t) => `<button class="tab" role="tab" aria-selected="${t.id == active}" data-id="${esc(t.id)}">${esc(t.name)}</button>`)
      .join("");
  }

  function renderGrid() {
    const q = query.trim().toLowerCase();
    const items = categories
      .filter((c) => active === "all" || c.id == active)
      .flatMap((c) => c.packages.map((p) => ({ ...p, category: c.name })))
      .filter((p) => !q || `${p.name} ${p.summary ?? p.description ?? ""} ${p.category}`.toLowerCase().includes(q));

    let html = items.map((p) => `
      <article class="card">
        <div class="card-media ${p.image ? "" : "placeholder"}">
          <span class="badge">${esc(p.demo ? T("cat.preview") : p.category)}</span>
          ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">` : ""}
        </div>
        <div class="card-body">
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.summary ?? p.description)}</p>
          <div class="card-foot">
            <span class="price">${p.demo ? "—" : fmt(p.price)}</span>
            <button class="add-btn" data-id="${esc(p.id)}" ${p.demo ? "disabled" : ""}>${esc(T("cat.add"))}</button>
          </div>
        </div>
      </article>`).join("");

    const empty = q ? "search.none" : "cat.soon";
    if (!items.length) html = `<p class="notice">${esc(T(empty))}</p>`;
    if (DEMO) html += `<p class="notice">${esc(T("cat.demo"))}</p>`;
    $("#grid").innerHTML = html;
    window.Motion?.scan();
  }

  $("#tabs").addEventListener("click", (e) => {
    const b = e.target.closest(".tab");
    if (!b) return;
    active = b.dataset.id;
    renderTabs();
    renderGrid();
  });

  // ---------- Panier ----------
  const drawer = $("#drawer"), scrim = $("#scrim");
  const openCart = () => { drawer.classList.add("open"); scrim.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); };
  const closeCart = () => { drawer.classList.remove("open"); scrim.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); };
  $("#cart-btn").addEventListener("click", openCart);
  $("#drawer-close").addEventListener("click", closeCart);
  scrim.addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeCart());

  let lastBasket = null;
  function renderCart(basket) {
    lastBasket = basket;
    const lines = basket?.packages ?? [];
    $("#cart-count").textContent = lines.reduce((n, l) => n + (l.quantity || 1), 0);
    $("#drawer-body").innerHTML = lines.length
      ? lines.map((l) => `
          <div class="line-item">
            <span>${esc(l.name)}</span>
            <span>${fmt(l.price)} <button data-remove="${esc(l.id)}">${esc(T("cart.remove"))}</button></span>
          </div>`).join("")
      : `<p class="drawer-empty">${esc(T("cart.empty"))}</p>`;
    $("#cart-total").textContent = fmt(basket?.total ?? 0);
    $("#checkout-btn").disabled = !lines.length;
  }

  $("#grid").addEventListener("click", async (e) => {
    const b = e.target.closest(".add-btn");
    if (!b || b.disabled || DEMO) return;
    b.disabled = true;
    try { renderCart(await window.Tebex.add(b.dataset.id)); openCart(); }
    catch (err) { alert(err.message || T("err.add")); }
    finally { b.disabled = false; }
  });

  $("#drawer-body").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-remove]");
    if (!b) return;
    try { renderCart(await window.Tebex.remove(b.dataset.remove)); }
    catch (err) { alert(err.message || T("err.remove")); }
  });

  $("#checkout-btn").addEventListener("click", () => window.Tebex.checkout());

  // ---------- Barre du haut ----------
  const setCurrent = (key) => document.querySelectorAll("#menu [data-nav]").forEach((a) =>
    a.dataset.nav === key ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  const closeMenus = () => {
    document.querySelectorAll(".dropdown.open").forEach((d) => d.classList.remove("open"));
    $("#lang-btn").setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
    $("#burger").setAttribute("aria-expanded", "false");
  };

  document.querySelectorAll("[data-nav]").forEach((a) => a.addEventListener("click", (e) => {
    const key = a.dataset.nav;
    closeMenus();
    if (key === "home") { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    setCurrent(key);
  }));

  // Surlignage selon la zone visible
  const spy = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((en) => {
    if (!en.isIntersecting) return;
    const id = en.target.id;
    if (id === "faq") setCurrent("help");
    else if (["mapping", "trailer", "partenaire"].includes(id)) setCurrent(id);
    else setCurrent({ accueil: "home", realisations: "portfolio" }[id] || null);
  }), { rootMargin: "-45% 0px -50% 0px" }) : null;
  ["accueil", "realisations", "mapping", "trailer", "partenaire", "catalogue", "faq"].forEach((id) => { const el = document.getElementById(id); el && spy?.observe(el); });

  // Recherche
  const panel = $("#search-panel"), input = $("#search-input");
  $("#search-btn").addEventListener("click", () => {
    const open = !panel.classList.contains("open");
    closeMenus();
    panel.classList.toggle("open", open);
    if (open) setTimeout(() => input.focus(), 50);
  });
  $("#search-close").addEventListener("click", () => { panel.classList.remove("open"); input.value = ""; query = ""; renderGrid(); });
  input.addEventListener("input", () => {
    query = input.value;
    renderGrid();
    if (query) document.getElementById("catalogue").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Langue (globe)
  $("#lang-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    const d = $("#lang-drop"), open = !d.classList.contains("open");
    closeMenus(); d.classList.toggle("open", open);
    $("#lang-btn").setAttribute("aria-expanded", String(open));
  });
  $("#lang-drop").addEventListener("click", () => closeMenus());

  // Connexion Cfx.re
  let user = null;
  function renderUser() {
    const label = $("#login-label");
    if (user) { label.removeAttribute("data-i18n"); label.textContent = user; $("#login-btn").classList.add("logged"); }
    else { label.setAttribute("data-i18n", "nav.login"); label.textContent = T("nav.login"); $("#login-btn").classList.remove("logged"); }
  }
  $("#login-btn").addEventListener("click", async (e) => {
    e.stopPropagation();
    if (user) { const d = $("#login-drop"), open = !d.classList.contains("open"); closeMenus(); d.classList.toggle("open", open); return; }
    if (DEMO) return;
    $("#login-btn").disabled = true;
    try { await window.Tebex.login(); }
    catch { alert(T("err.login")); $("#login-btn").disabled = false; }
  });
  $("#logout-btn").addEventListener("click", () => { window.Tebex.logout(); user = null; closeMenus(); renderUser(); renderCart(null); });

  // Menu mobile
  $("#burger").addEventListener("click", (e) => {
    e.stopPropagation();
    const open = !document.body.classList.contains("menu-open");
    closeMenus(); document.body.classList.toggle("menu-open", open);
    $("#burger").setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".dropdown, .menu")) closeMenus(); });

  // Disponibilité : réglée dans config.js
  if (cfg.COMMANDES_OUVERTES === false) {
    const o = $("#orders");
    o.dataset.i18n = "orders.full"; o.textContent = T("orders.full"); o.classList.add("full");
  }

  // Petit logo du haut : caché tant que le grand est à l'écran
  const big = document.querySelector(".wordmark");
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => document.body.classList.toggle("at-hero", e.isIntersecting), { rootMargin: "-77px 0px 0px 0px" }).observe(big);
  else document.body.classList.remove("at-hero");

  // Grand écran : un film à la fois, choisi par son nom
  const tabs = [...document.querySelectorAll(".film-tabs [role=tab]")];
  const film = (t) => document.getElementById(t.getAttribute("aria-controls")).querySelector("video");
  const pick = (tab) => {
    const loud = tabs.some((t) => t !== tab && !film(t).paused && !film(t).muted); // on écoutait déjà : on garde le son
    show(tab);
    if (loud) film(tab).play().catch(() => {});
  };
  const show = (tab) => tabs.forEach((t) => {
    const on = t === tab, fig = document.getElementById(t.getAttribute("aria-controls"));
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    fig.hidden = !on;
    if (!on) fig.querySelector("video").pause();
  });
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => pick(t));
    t.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = tabs[(i + d + tabs.length) % tabs.length];
      pick(n); n.focus();
    });
  });

  // ---------- Démarrage ----------
  (async () => {
    try { categories = (await loadCatalogue()).filter((c) => c.packages.length); }
    catch { categories = []; }
    // Boutique (catalogue, recherche, connexion, panier) : cachée tant que Tebex n'a aucun produit
    const shop = categories.length > 0;
    ["#catalogue", "#search-btn", "#login-menu", "#cart-btn"].forEach((s) => ($(s).hidden = !shop));
    $("#nav-cta").hidden = shop;
    renderTabs();
    renderGrid();
    const basket = DEMO ? null : await window.Tebex.current().catch(() => null);
    user = basket?.username || null;
    renderUser();
    renderCart(basket);
  })();

  // Changement de langue : on redessine ce qui est généré par le script
  document.addEventListener("langchange", () => {
    if (DEMO) categories = DEMO_CATEGORIES();
    renderTabs();
    renderGrid();
    renderCart(lastBasket);
    renderUser();
  });
})();
