// Réglages du site Sefys.
// TEBEX_TOKEN : le jeton PUBLIC de la boutique (Tebex > Integrations > Headless API).
// Ne jamais mettre ici une clé privée : ce fichier est visible par tous les visiteurs.
window.SEFYS = {
  // Barre du haut : true = « Commandes ouvertes » (vert), false = « Complet pour le moment » (rouge)
  COMMANDES_OUVERTES: true,
  TEBEX_TOKEN: "15krh-fd6f5a01210c8d7f76c002aa3eb1eac4644638f7", // jeton public (vide = mode démo)
  DISCORD_URL: "https://discord.gg/7bcbFhtcYS", // lien d'invitation Discord (icône cachée si vide)
  // Giveaway de l'accueil : le bloc apparaît à DEBUT et disparaît tout seul à FIN. null = pas de giveaway.
  // LIEN : invitation vers le salon giveaways (vide = DISCORD_URL). MESSAGE : lien du message, pour ceux qui sont déjà membres.
  GIVEAWAY: { DEBUT: "2026-12-31T19:30:00+01:00", FIN: "2027-01-14T19:30:00+01:00", LIEN: "", MESSAGE: "https://discord.com/channels/1582515549253140572/1585716882181333152/1588263002128523537" },
  YOUTUBE_URL: "",            // lien de la chaîne YouTube (icône cachée si vide)
  TERMS_URL: "conditions.html", // page CGV
  CURRENCY: "EUR",
};
