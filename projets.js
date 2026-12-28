// Réalisations montrées sur l'accueil : un projet = un bloc.
// Pour en ajouter une, copier une entrée. Les textes "pf.…" et "work.…" sont dans i18n.js (FR et EN) ;
// tout autre texte est affiché tel quel.
// Images : assets/portfolio/<image>-800.webp et <image>-1600.webp ; légende : "pf.<projet>.<vue>".
window.PROJETS = [
  {
    id: "hacienda",
    nom: "Hacienda Island",
    type: "pf.h.type",
    texte: "work.h",
    couverture: "villa",
    infos: [["pf.f.size", "pf.h.size"], ["pf.f.fw", "pf.h.fw"], ["pf.f.lang", "pf.h.lang"], ["pf.f.ed", "Classic, Premium"]],
    vues: ["hall", "casino", "lac", "plage"],
  },
  {
    id: "bureau",
    nom: "pf.b.name",
    type: "pf.b.type",
    texte: "work.b",
    mention: "pf.b.server",
    couverture: "dragon",
    infos: [["pf.f.size", "pf.b.size"], ["pf.f.seats", "pf.b.seats"], ["pf.f.ctrl", "pf.b.ctrl"], ["pf.f.fw", "pf.b.fw"]],
    vues: ["jardin", "dojo", "torii", "coffre"],
  },
];
