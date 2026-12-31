// Giveaway de l'accueil : chrono jusqu'au tirage. Dates et liens dans config.js.
(() => {
  const g = window.SEFYS?.GIVEAWAY, box = document.getElementById("giveaway");
  if (!g || !box) return;
  const start = Date.parse(g.DEBUT), end = Date.parse(g.FIN);
  const link = document.getElementById("gw-link"), member = document.getElementById("gw-member"), date = document.getElementById("gw-date");
  const cells = Object.fromEntries([...box.querySelectorAll("[data-u]")].map((el) => [el.dataset.u, el]));
  link.href = g.LIEN || window.SEFYS.DISCORD_URL;
  if (g.MESSAGE) { member.href = g.MESSAGE; member.hidden = false; }

  // Date dite dans la langue et à l'heure du visiteur
  const label = () => {
    const f = new Intl.DateTimeFormat(window.I18N.locale(), { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
    date.textContent = `${window.I18N.t("gw.date")} ${f.format(end)}`;
  };
  document.addEventListener("langchange", label);
  label();

  let timer = 0;
  function tick() {
    const now = Date.now(), left = Math.max(0, Math.ceil((end - now) / 1000));
    box.hidden = now < start || left === 0;
    document.body.classList.toggle("has-gw", !box.hidden);
    const v = { d: Math.floor(left / 86400), h: Math.floor(left / 3600) % 24, m: Math.floor(left / 60) % 60, s: left % 60 };
    for (const u in v) {
      const txt = String(v[u]).padStart(2, "0"), el = cells[u];
      if (el.textContent === txt) continue;
      el.textContent = txt;
      el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip");
    }
    clearTimeout(timer);
    if (left) timer = setTimeout(tick, 1000 - (now % 1000) + 5);
  }
  tick();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });
})();
