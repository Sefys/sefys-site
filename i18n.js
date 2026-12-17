// Langues du site : français / anglais.
// Les éléments portent data-i18n="clé" (texte) ou data-i18n-aria="clé" (aria-label).
(() => {
  const DICT = {
    fr: {
      "meta.title": "sefys studio — MLO, scripts et ressources FiveM",
      "meta.desc": "MLO, scripts et ressources FiveM soignés, compatibles ESX, QBCore, Qbox et standalone.",
      "nav.home": "Accueil",
      "nav.mapping": "Mapping",
      "nav.subs": "Abonnements",
      "nav.help": "Aide",
      "nav.search": "Rechercher",
      "nav.login": "Connexion",
      "nav.logout": "Se déconnecter",
      "nav.menu": "Menu",
      "search.placeholder": "Rechercher une ressource…",
      "search.none": "Aucune ressource ne correspond à votre recherche.",
      "filter.mapping": "Mapping",
      "filter.subs": "Abonnements",
      "filter.mapping.none": "Nos premiers MLO arrivent bientôt.",
      "filter.subs.none": "Aucun abonnement pour le moment.",
      "err.login": "Connexion impossible pour le moment. Réessayez plus tard.",
      "nav.catalogue": "Catalogue",
      "nav.quality": "Qualité",
      "nav.faq": "FAQ",
      "nav.cart": "Panier",
      "lang.switch": "Changer de langue",
      "hero.tagline": "MLO · Scripts · Ressources FiveM",
      "hero.lead": "Des créations pensées dans le détail : optimisées, propres, compatibles avec votre framework. Prêtes à installer, suivies après l'achat.",
      "hero.cta": "Voir le catalogue",
      "hero.how": "Comment ça marche",
      "cat.title": "Catalogue",
      "cat.all": "Tout",
      "cat.preview": "Aperçu",
      "cat.add": "Ajouter",
      "cat.soon": "Les premières ressources arrivent bientôt.",
      "cat.demo": "Mode aperçu : le catalogue s'affichera ici dès que la boutique Tebex sera reliée.",
      "cat.demoName.script": "Exemple de script",
      "cat.demoName.mlo": "Exemple de MLO",
      "cat.demoDesc": "Aperçu du design : les vrais produits viendront de Tebex.",
      "q.title": "Ce qui fait la différence",
      "q.1.t": "Performance mesurée",
      "q.1.p": "Chaque ressource est testée en jeu et sa consommation est mesurée avant la mise en vente.",
      "q.2.t": "Tous les frameworks",
      "q.2.p": "Un pont unique pour ESX, QBCore, Qbox, ox ou sans framework. Rien à réécrire.",
      "q.3.t": "Livraison immédiate",
      "q.3.p": "Vos fichiers arrivent dans votre compte Cfx.re (Keymaster) dès le paiement validé.",
      "q.4.t": "Support humain",
      "q.4.p": "Une question, un souci d'installation : ouvrez un ticket sur le Discord.",
      "faq.title": "Questions fréquentes",
      "faq.1.q": "Comment je reçois mon achat ?",
      "faq.1.a": "Après le paiement, la ressource est ajoutée à votre compte Cfx.re. Téléchargez-la depuis Keymaster, puis déposez-la dans le dossier resources de votre serveur.",
      "faq.2.q": "Quels moyens de paiement sont acceptés ?",
      "faq.2.a": "Le paiement est géré par Tebex, notre revendeur officiel : carte bancaire, PayPal et d'autres moyens selon votre pays.",
      "faq.3.q": "Mon framework est-il compatible ?",
      "faq.3.a": "Sauf mention contraire sur la fiche, nos ressources fonctionnent avec ESX, QBCore, Qbox, ox et en standalone.",
      "faq.4.q": "J'ai un problème, qui contacter ?",
      "faq.4.a": "Rejoignez notre Discord et ouvrez un ticket : nous vous répondons au plus vite.",
      "footer.legal": "Paiements sécurisés par Tebex. sefys studio n'est pas affilié à Rockstar Games ni à Cfx.re.",
      "footer.terms": "CGV",
      "cart.title": "Panier",
      "cart.close": "Fermer",
      "cart.empty": "Votre panier est vide.",
      "cart.remove": "Retirer",
      "cart.total": "Total",
      "cart.checkout": "Passer au paiement",
      "err.add": "Impossible d'ajouter ce produit.",
      "err.remove": "Impossible de retirer ce produit.",
      "thanks": "Merci pour votre achat ! Votre ressource arrive dans votre compte Cfx.re (Keymaster).",
    },
    en: {
      "meta.title": "sefys studio — FiveM MLOs, scripts and resources",
      "meta.desc": "Polished FiveM MLOs, scripts and resources, compatible with ESX, QBCore, Qbox and standalone.",
      "nav.home": "Home",
      "nav.mapping": "Mapping",
      "nav.subs": "Subscriptions",
      "nav.help": "Help",
      "nav.search": "Search",
      "nav.login": "Login",
      "nav.logout": "Log out",
      "nav.menu": "Menu",
      "search.placeholder": "Search for a resource…",
      "search.none": "No resource matches your search.",
      "filter.mapping": "Mapping",
      "filter.subs": "Subscriptions",
      "filter.mapping.none": "Our first MLOs are coming soon.",
      "filter.subs.none": "No subscriptions yet.",
      "err.login": "Login is unavailable right now. Please try again later.",
      "nav.catalogue": "Catalogue",
      "nav.quality": "Quality",
      "nav.faq": "FAQ",
      "nav.cart": "Cart",
      "lang.switch": "Change language",
      "hero.tagline": "MLO · Scripts · FiveM resources",
      "hero.lead": "Carefully crafted creations: optimized, clean and compatible with your framework. Ready to install, supported after purchase.",
      "hero.cta": "Browse the catalogue",
      "hero.how": "How it works",
      "cat.title": "Catalogue",
      "cat.all": "All",
      "cat.preview": "Preview",
      "cat.add": "Add",
      "cat.soon": "Our first resources are coming soon.",
      "cat.demo": "Preview mode: the catalogue will appear here once the Tebex store is connected.",
      "cat.demoName.script": "Sample script",
      "cat.demoName.mlo": "Sample MLO",
      "cat.demoDesc": "Design preview: real products will come from Tebex.",
      "q.title": "What makes the difference",
      "q.1.t": "Measured performance",
      "q.1.p": "Every resource is tested in game and its resource usage is measured before release.",
      "q.2.t": "Every framework",
      "q.2.p": "One bridge for ESX, QBCore, Qbox, ox or no framework at all. Nothing to rewrite.",
      "q.3.t": "Instant delivery",
      "q.3.p": "Your files land in your Cfx.re account (Keymaster) as soon as payment is confirmed.",
      "q.4.t": "Real support",
      "q.4.p": "A question or an install issue? Open a ticket on our Discord.",
      "faq.title": "Frequently asked questions",
      "faq.1.q": "How do I receive my purchase?",
      "faq.1.a": "After payment, the resource is added to your Cfx.re account. Download it from Keymaster, then drop it into your server's resources folder.",
      "faq.2.q": "Which payment methods are accepted?",
      "faq.2.a": "Payment is handled by Tebex, our official reseller: credit card, PayPal and other methods depending on your country.",
      "faq.3.q": "Is my framework compatible?",
      "faq.3.a": "Unless stated otherwise on the product page, our resources work with ESX, QBCore, Qbox, ox and standalone.",
      "faq.4.q": "I have a problem, who do I contact?",
      "faq.4.a": "Join our Discord and open a ticket: we'll get back to you as soon as possible.",
      "footer.legal": "Payments secured by Tebex. sefys studio is not affiliated with Rockstar Games or Cfx.re.",
      "footer.terms": "Terms",
      "cart.title": "Cart",
      "cart.close": "Close",
      "cart.empty": "Your cart is empty.",
      "cart.remove": "Remove",
      "cart.total": "Total",
      "cart.checkout": "Checkout",
      "err.add": "Could not add this product.",
      "err.remove": "Could not remove this product.",
      "thanks": "Thank you for your purchase! Your resource is on its way to your Cfx.re account (Keymaster).",
    },
  };

  const KEY = "sefys_lang";
  const saved = localStorage.getItem(KEY);
  let lang = saved === "fr" || saved === "en" ? saved : (navigator.language || "fr").toLowerCase().startsWith("fr") ? "fr" : "en";

  const t = (k) => DICT[lang][k] ?? DICT.fr[k] ?? k;
  const locale = () => (lang === "fr" ? "fr-FR" : "en-GB");

  function apply() {
    document.documentElement.lang = lang;
    document.title = t("meta.title");
    document.querySelector('meta[name="description"]')?.setAttribute("content", t("meta.desc"));
    document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => el.setAttribute("placeholder", t(el.dataset.i18nPh)));
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
    document.querySelectorAll("[data-lang-btn]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.langBtn === lang)));
    document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
  }

  function set(l) {
    if (l !== "fr" && l !== "en") return;
    lang = l;
    localStorage.setItem(KEY, l);
    apply();
  }

  window.I18N = { t, set, locale, get lang() { return lang; }, chosen: () => !!localStorage.getItem(KEY) };

  // Choix à l'arrivée + bouton FR/EN dans la barre du haut
  document.addEventListener("DOMContentLoaded", () => {
    apply();
    const gate = document.getElementById("lang-gate");
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-lang-btn]");
      if (!b) return;
      set(b.dataset.langBtn);
      if (gate && b.closest("#lang-gate")) { gate.classList.remove("open"); document.body.classList.remove("gated"); }
    });
    if (gate && !window.I18N.chosen()) { gate.classList.add("open"); document.body.classList.add("gated"); gate.querySelector(`[data-lang-btn="${lang}"]`)?.focus(); }
  });
})();
