// Liaison avec Tebex Headless API (jeton PUBLIC uniquement).
// Docs : https://docs.tebex.io/developers/headless-api
(() => {
  const cfg = window.SEFYS || {};
  const ACCOUNT = `https://headless.tebex.io/api/accounts/${encodeURIComponent(cfg.TEBEX_TOKEN || "")}`;
  const BASKETS = "https://headless.tebex.io/api/baskets";
  const KEY = "sefys_basket";
  const here = () => location.origin + location.pathname;

  async function call(url, opts = {}) {
    const res = await fetch(url, {
      ...opts,
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.detail || body.message || body.title || `Erreur Tebex (${res.status})`);
    return body.data ?? body;
  }

  const stripHtml = (html) => {
    const d = document.createElement("div");
    d.innerHTML = html || "";
    return (d.textContent || "").replace(/\s+/g, " ").trim();
  };
  const clip = (s, n = 140) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

  // Format interne utilisé par app.js
  function toBasket(b) {
    if (!b) return null;
    return {
      ident: b.ident,
      username: b.username,
      checkout: b.links?.checkout,
      total: Number(b.total_price ?? b.base_price ?? 0),
      packages: (b.packages || []).map((p) => ({
        id: p.id,
        name: p.name,
        quantity: p.in_basket?.quantity ?? 1,
        price: Number(p.in_basket?.price ?? p.total_price ?? p.base_price ?? 0),
      })),
    };
  }

  async function basketIdent() {
    let ident = localStorage.getItem(KEY);
    if (ident) return ident;
    const b = await call(`${ACCOUNT}/baskets`, {
      method: "POST",
      body: JSON.stringify({ complete_url: here() + "?merci=1", cancel_url: here(), complete_auto_redirect: true }),
    });
    localStorage.setItem(KEY, b.ident);
    return b.ident;
  }

  async function current() {
    const ident = localStorage.getItem(KEY);
    if (!ident) return null;
    try {
      const b = await call(`${ACCOUNT}/baskets/${ident}`);
      if (b.complete) { localStorage.removeItem(KEY); return null; } // panier déjà payé
      return toBasket(b);
    } catch {
      localStorage.removeItem(KEY); // panier expiré : on repart de zéro
      return null;
    }
  }

  async function listCategories() {
    const cats = await call(`${ACCOUNT}/categories?includePackages=1`);
    return cats
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((c) => ({
        id: c.id,
        name: c.name,
        packages: (c.packages || [])
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          .map((p) => ({
            id: p.id,
            name: p.name,
            summary: clip(stripHtml(p.description)),
            image: p.image || null,
            price: Number(p.total_price ?? p.base_price ?? 0),
            type: p.type || "single",
          })),
      }));
  }

  async function add(packageId) {
    const ident = await basketIdent();
    return toBasket(await call(`${BASKETS}/${ident}/packages`, {
      method: "POST",
      body: JSON.stringify({ package_id: packageId, quantity: 1 }),
    }));
  }

  async function remove(packageId) {
    const ident = await basketIdent();
    return toBasket(await call(`${BASKETS}/${ident}/packages/remove`, {
      method: "POST",
      body: JSON.stringify({ package_id: packageId }),
    }));
  }

  // Connexion au compte Cfx.re (FiveM) via Tebex : le panier retient le joueur.
  async function login(returnParam = "connexion=1") {
    const ident = await basketIdent();
    const providers = await call(`${ACCOUNT}/baskets/${ident}/auth?returnUrl=${encodeURIComponent(here() + "?" + returnParam)}`);
    const p = providers.find((x) => /cfx|fivem/i.test(x.name)) || providers[0];
    if (p?.url) location.href = p.url;
    else throw new Error("Connexion indisponible");
  }

  // Déconnexion : on oublie le panier (Tebex lie la connexion au panier).
  function logout() { localStorage.removeItem(KEY); }

  // Paiement : connexion Cfx.re d'abord (exigée par Tebex pour FiveM), puis page de paiement Tebex.
  async function checkout() {
    const b = await current();
    if (!b || !b.packages.length) return;
    if (!b.username) { await login("paiement=1"); return; }
    if (b.checkout) location.href = b.checkout;
  }

  window.Tebex = { listCategories, current, add, remove, checkout, login, logout };

  // Retour de la connexion Cfx.re : on enchaîne directement sur le paiement.
  const qs = new URLSearchParams(location.search);
  if (cfg.TEBEX_TOKEN && qs.get("paiement") === "1") {
    history.replaceState(null, "", location.pathname);
    current().then((b) => b?.username && b.checkout && (location.href = b.checkout));
  }
  if (qs.get("connexion") === "1") history.replaceState(null, "", location.pathname);
  if (qs.get("merci") === "1") {
    localStorage.removeItem(KEY);
    history.replaceState(null, "", location.pathname);
    window.addEventListener("DOMContentLoaded", () => alert(window.I18N ? window.I18N.t("thanks") : "Merci pour votre achat !"));
  }
})();
