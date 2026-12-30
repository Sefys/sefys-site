// Compteur de visites maison : aucun cookie, aucun identifiant gardé sur l'appareil, rien envoyé à une régie.
// Ce qui est compté est écrit dans confidentialite.html. Les chiffres arrivent sur la page privée du studio.
(() => {
  const REFUS = "sefys-pas-compter";
  const lire = () => { try { return localStorage.getItem(REFUS) === "1"; } catch { return false; } };
  const impose = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1"; // réglage du navigateur
  let refuse = lire();
  window.Compteur = {
    get refuse() { return refuse || impose; }, impose,
    choisir(non) { refuse = non; try { non ? localStorage.setItem(REFUS, "1") : localStorage.removeItem(REFUS); } catch { /* stockage bloqué */ } },
  };
  if (refuse || impose || navigator.webdriver) return;

  const pf = document.body.dataset.page === "pf";
  const ZONES = pf
    ? { videos: "courts", hacienda: "hacienda", bureau: "ryu", contact: "contact" }
    : { accueil: "accueil", realisations: "realisations", mapping: "mapping", trailer: "trailers", partenaire: "partenaire", faq: "aide" };
  const boites = Object.entries(ZONES).map(([id, nom]) => [document.getElementById(id), nom]).filter(([el]) => el);
  const zone = () => {
    const y = innerHeight / 2;
    return boites.find(([el]) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; })?.[1] ?? (pf ? "portfolio" : null);
  };

  const de = new URLSearchParams(location.search).get("de");
  let ref = "";
  try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch { /* adresse illisible */ }

  let temps = {}, actions = [], nouvelle = true, derniereZone = null, vu = Date.now(), lu = 0, hate = 0;
  const deja = new Set();
  let film = null, ecran = null; // vidéo vraiment écoutée ou lancée en ce moment, et le lecteur qui la montre

  function envoyer(fini) {
    if (refuse) return;
    clearTimeout(hate); hate = 0; lu = 0;
    const corps = JSON.stringify({ nouvelle, de, ref, langue: window.I18N?.lang, zone: fini ? null : derniereZone, film: fini ? null : film, temps, actions });
    nouvelle = false; temps = {}; actions = [];
    if (!navigator.sendBeacon?.("/_c", corps)) fetch("/_c", { method: "POST", body: corps, keepalive: true }).catch(() => {});
  }
  function agir(genre, nom) {
    const c = `${genre}:${nom}`;
    if (deja.has(c)) return;
    deja.add(c); actions.push([genre, nom]);
    hate ||= setTimeout(() => envoyer(false), 800);
  }

  // Temps passé : seulement page à l'écran, et quelqu'un devant (geste depuis moins d'une minute, ou trailer en lecture)
  const present = () => document.visibilityState === "visible" && (film || Date.now() - vu < 60000);
  ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"].forEach((e) => addEventListener(e, () => (vu = Date.now()), { passive: true, capture: true }));
  setInterval(() => {
    if (!present()) { if (lu) envoyer(true); return; }
    derniereZone = zone() ?? derniereZone;
    if (derniereZone) temps[derniereZone] = (temps[derniereZone] || 0) + 1;
    if (++lu >= 15) envoyer(false);
  }, 1000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") envoyer(true); else { vu = Date.now(); derniereZone = zone(); envoyer(false); } });
  addEventListener("pagehide", () => { if (lu || actions.length) envoyer(true); });

  // Trailers. Un film qui démarre tout seul sans le son ne compte pas : il faut l'avoir lancé, ou avoir mis le son.
  // Écoute en capture : on passe avant films.js, qui efface sa marque « _auto ».
  // Suivi par nom de vidéo : les vidéos courtes passent toutes dans le même lecteur.
  const films = new Map();
  const nomFilm = (v) => /\/(court-[a-z]+|ryu|hacienda)[^/]*\.mp4/.exec(v.src || v.currentSrc || v.querySelector("source")?.src || "")?.[1];
  const etat = (v) => { const n = nomFilm(v); return films.get(n) ?? films.set(n, { vues: new Set(), lance: false }).get(n); };
  function suivre(v) {
    const e = etat(v), n = nomFilm(v);
    if (!e.lance) return;
    film = v.paused ? null : n; ecran = v;
    agir("film-lance", n);
    const part = e.vues.size / 20;
    if (n.startsWith("court-")) { if (part >= 0.95) agir("film-fin", n); return; } // si courtes qu'on note seulement : lancée, vue en entier
    if (part >= 0.25) agir("film-25", n);
    if (part >= 0.5) agir("film-50", n);
    if (part >= 0.75) agir("film-75", n);
    if (part >= 0.95) agir("film-fin", n);
  }
  const sur = (type, f) => document.addEventListener(type, (e) => e.target instanceof HTMLVideoElement && f(e.target), true);
  sur("play", (v) => { if (!v._auto && nomFilm(v)) { etat(v).lance = true; suivre(v); } });
  sur("volumechange", (v) => { if (nomFilm(v) && !v.muted && v.volume > 0 && !v.paused) { etat(v).lance = true; suivre(v); } });
  ["pause", "emptied"].forEach((t) => sur(t, (v) => { if (v === ecran) film = null; })); // emptied : vidéo fermée ou remplacée
  sur("timeupdate", (v) => {
    if (v.paused || !v.duration || !nomFilm(v)) return;
    etat(v).vues.add(Math.min(19, Math.floor((v.currentTime / v.duration) * 20)));
    if (etat(v).lance && !v.muted && v.volume > 0 && !nomFilm(v).startsWith("court-")) agir("film-son", nomFilm(v)); // les courtes démarrent toujours avec le son
    suivre(v);
  });

  // Clics utiles : images en grand, « Faire une demande », départs vers le Discord
  const ou = (el) => (el.closest("header") ? "haut" : el.closest("#mapping") ? "mapping" : el.closest("#trailer") ? "trailer" : "contact");
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("a, .pf-shot");
    if (!a) return;
    if (a.matches(".pf-shot")) { const m = /portfolio\/((?:hacienda|bureau)-fiche-[a-z]+)-/.exec(a.querySelector("img")?.src || ""); if (m) agir("image", m[1]); return; }
    // Le Discord du partenaire n'est pas le nôtre : il ne compte pas comme un départ vers le nôtre
    if (/^https:\/\/discord\.(gg|com)\//.test(a.href) && !a.closest("#partenaire")) agir("discord", ou(a));
    if (a.matches(".btn") && (/#contact$/.test(a.getAttribute("href") || "") || a.matches("[data-discord]"))) agir("demande", ou(a));
  }, true);

  const demarrer = () => { derniereZone = zone(); envoyer(false); };
  if (document.prerendering) document.addEventListener("prerenderingchange", demarrer, { once: true }); else demarrer();
})();
