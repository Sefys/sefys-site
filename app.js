(() => {
  const cfg = window.SEFYS || {};
  const $ = (s) => document.querySelector(s);
  const fmt = (n) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: cfg.CURRENCY || "EUR" }).format(n);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DEMO = !cfg.TEBEX_TOKEN;

  // Liens configurables
  if (cfg.DISCORD_URL) $("#discord-link").href = cfg.DISCORD_URL;
  if (cfg.TERMS_URL) $("#terms-link").href = cfg.TERMS_URL;

  // ---------- Données ----------
  // Mode démo : cartes d'aperçu, clairement marquées, uniquement pour juger le design.
  const DEMO_CATEGORIES = [
    { id: "scripts", name: "Scripts", packages: [
      { id: 1, name: "Exemple de script", description: "Aperçu du design : les vrais produits viendront de Tebex.", price: 0, demo: true },
      { id: 2, name: "Exemple de script", description: "Aperçu du design : les vrais produits viendront de Tebex.", price: 0, demo: true },
    ]},
    { id: "mlo", name: "MLO", packages: [
      { id: 3, name: "Exemple de MLO", description: "Aperçu du design : les vrais produits viendront de Tebex.", price: 0, demo: true },
    ]},
  ];

  let categories = [];
  let active = "all";

  async function loadCatalogue() {
    if (DEMO) return DEMO_CATEGORIES;
    return window.Tebex.listCategories();
  }

  // ---------- Rendu ----------
  function renderTabs() {
    const tabs = [{ id: "all", name: "Tout" }, ...categories.map((c) => ({ id: c.id, name: c.name }))];
    $("#tabs").innerHTML = tabs
      .map((t) => `<button class="tab" role="tab" aria-selected="${t.id == active}" data-id="${esc(t.id)}">${esc(t.name)}</button>`)
      .join("");
  }

  function renderGrid() {
    const items = categories
      .filter((c) => active === "all" || c.id == active)
      .flatMap((c) => c.packages.map((p) => ({ ...p, category: c.name })));

    let html = items.map((p) => `
      <article class="card reveal">
        <div class="card-media ${p.image ? "" : "placeholder"}">
          <span class="badge">${esc(p.demo ? "Aperçu" : p.category)}</span>
          ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">` : ""}
        </div>
        <div class="card-body">
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.summary ?? p.description)}</p>
          <div class="card-foot">
            <span class="price">${p.demo ? "—" : fmt(p.price)}</span>
            <button class="add-btn" data-id="${esc(p.id)}" ${p.demo ? "disabled" : ""}>Ajouter</button>
          </div>
        </div>
      </article>`).join("");

    if (DEMO) html += `<p class="notice">Mode aperçu : le catalogue s'affichera ici dès que la boutique Tebex sera reliée.</p>`;
    else if (!items.length) html = `<p class="notice">Les premières ressources arrivent bientôt.</p>`;
    $("#grid").innerHTML = html;
    observeReveal();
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

  function renderCart(basket) {
    const lines = basket?.packages ?? [];
    $("#cart-count").textContent = lines.reduce((n, l) => n + (l.quantity || 1), 0);
    $("#drawer-body").innerHTML = lines.length
      ? lines.map((l) => `
          <div class="line-item">
            <span>${esc(l.name)}</span>
            <span>${fmt(l.price)} <button data-remove="${esc(l.id)}">Retirer</button></span>
          </div>`).join("")
      : `<p class="drawer-empty">Votre panier est vide.</p>`;
    $("#cart-total").textContent = fmt(basket?.total ?? 0);
    $("#checkout-btn").disabled = !lines.length;
  }

  $("#grid").addEventListener("click", async (e) => {
    const b = e.target.closest(".add-btn");
    if (!b || b.disabled || DEMO) return;
    b.disabled = true;
    try { renderCart(await window.Tebex.add(b.dataset.id)); openCart(); }
    catch (err) { alert(err.message || "Impossible d'ajouter ce produit."); }
    finally { b.disabled = false; }
  });

  $("#drawer-body").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-remove]");
    if (!b) return;
    try { renderCart(await window.Tebex.remove(b.dataset.remove)); }
    catch (err) { alert(err.message || "Impossible de retirer ce produit."); }
  });

  $("#checkout-btn").addEventListener("click", () => window.Tebex.checkout());

  // ---------- Apparition au défilement ----------
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((es) => es.forEach((en) => en.isIntersecting && (en.target.classList.add("in"), io.unobserve(en.target))), { threshold: 0.12 })
    : null;
  function observeReveal() {
    document.querySelectorAll(".reveal:not(.in)").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));
  }
  document.querySelectorAll(".features article, .faq details, .hero > *").forEach((el) => el.classList.add("reveal"));
  observeReveal();

  // ---------- Démarrage ----------
  (async () => {
    try { categories = (await loadCatalogue()).filter((c) => c.packages.length); }
    catch { categories = []; }
    renderTabs();
    renderGrid();
    renderCart(DEMO ? null : await window.Tebex.current().catch(() => null));
  })();
})();
