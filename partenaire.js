// Section partenaire : copie de la commande, liens dans la langue du visiteur, vitrine qui défile toute seule.
(() => {
  const T = (k) => window.I18N.t(k);

  // Son site existe en anglais (/) et en français (/fr/)
  const links = document.querySelectorAll("[data-vasla]");
  const localize = () => links.forEach((a) => (a.href = `https://vasla-studio.com/${window.I18N.lang === "fr" ? "fr/" : ""}${a.dataset.vasla}`));
  document.addEventListener("langchange", localize);
  localize();

  const copy = document.getElementById("pt-copy");
  let timer;
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(copy.previousElementSibling.textContent); }
    catch { getSelection().selectAllChildren(copy.previousElementSibling); return; } // copie refusée : la ligne est sélectionnée, prête pour Ctrl+C
    copy.textContent = T("pt.copied"); copy.classList.add("ok");
    clearTimeout(timer);
    timer = setTimeout(() => { copy.textContent = T("pt.copy"); copy.classList.remove("ok"); }, 2000);
  });

  const show = document.getElementById("pt-show");
  const items = [...show.querySelectorAll("li")];
  const pick = (li) => { if (li) items.forEach((x) => x.classList.toggle("on", x === li)); };
  const pointed = (e) => pick(e.target.closest("li"));
  show.addEventListener("pointerover", pointed);
  show.addEventListener("focusin", pointed);
  // Le trait rouge (style.css) est rempli : à la suivante. Souris ou clavier dans la liste : tout s'arrête.
  show.addEventListener("animationend", (e) => { if (/^pt-(fill|wait)$/.test(e.animationName)) pick(items[(items.indexOf(e.target.closest("li")) + 1) % items.length]); });
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => show.classList.toggle("run", e.isIntersecting), { threshold: 0.35 }).observe(show);
})();
