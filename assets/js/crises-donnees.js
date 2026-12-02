/* =========================================================
   TONTON BOURSE — paramètres des crises historiques
   ---------------------------------------------------------
   Les séries « ancres » ci-dessous sont des RECONSTITUTIONS APPROXIMATIVES
   (clôtures mensuelles ou hebdomadaires arrondies, interpolées entre les
   points). Elles permettent au site de fonctionner tout de suite.
   Pour des données quotidiennes réelles, lancez :
       python outils/recuperer_donnees.py
   qui crée donnees/crises.js et remplace automatiquement ces ancres.
   Taux, dividendes et inflation : ordres de grandeur annuels, à affiner.
   ========================================================= */
window.CRISES = {

  "1929": {
    titre: "Le krach de 1929", indice: "Dow Jones (New York)", devise: "$", depart: 10000,
    dividende: 0.05, levier: true, pas: "mois",
    cash: { 1928: 4, 1929: 4.5, 1930: 2.3, 1931: 1.4, 1932: 0.9, 1933: 0.5, 1934: 0.3, 1935: 0.2, 1936: 0.2, 1937: 0.3 },
    inflation: { 1928: -1.7, 1929: 0, 1930: -2.3, 1931: -9, 1932: -9.9, 1933: -5.1, 1934: 3.1, 1935: 2.2, 1936: 1.5, 1937: 3.6 },
    ancres: [
      ["1928-01", 200], ["1928-06", 210], ["1928-12", 300], ["1929-03", 308], ["1929-06", 333], ["1929-08", 380],
      ["1929-09", 343], ["1929-10", 273], ["1929-11", 238], ["1929-12", 248], ["1930-04", 279], ["1930-06", 226],
      ["1930-12", 165], ["1931-03", 172], ["1931-06", 150], ["1931-09", 97], ["1931-12", 78], ["1932-03", 73],
      ["1932-06", 43], ["1932-07", 54], ["1932-08", 73], ["1932-12", 60], ["1933-02", 51], ["1933-07", 104],
      ["1933-12", 100], ["1934-12", 104], ["1935-06", 119], ["1935-12", 144], ["1936-12", 180], ["1937-02", 187],
      ["1937-06", 169], ["1937-10", 125], ["1937-12", 121]
    ],
    evenements: [
      ["1928-11-06", "Élection de Herbert Hoover : Wall Street s'envole, on achète à crédit avec 10 % d'apport."],
      ["1929-09-03", "Le Dow Jones atteint son record : 381 points."],
      ["1929-10-24", "JEUDI NOIR. Panique à l'ouverture, les banquiers tentent de soutenir le marché."],
      ["1929-10-28", "LUNDI NOIR : environ −13 % en une séance."],
      ["1929-10-29", "MARDI NOIR : nouvelle chute d'environ −12 %. Les appels de marge pleuvent."],
      ["1930-04-17", "Rebond : le marché a regagné une bonne partie des pertes. Tout le monde croit la crise finie."],
      ["1930-12-11", "Faillite de la Bank of United States, symbole des paniques bancaires."],
      ["1931-09-21", "Le Royaume-Uni abandonne l'étalon-or."],
      ["1932-07-08", "Plancher : le Dow Jones tombe à 41 points, −89 % depuis le sommet."],
      ["1933-03-06", "Roosevelt ferme toutes les banques (« bank holiday »)."],
      ["1933-07-18", "Le Dow a plus que doublé depuis le plancher."],
      ["1937-10-19", "Rechute : nouvelle récession et nouveau « lundi noir »."]
    ]
  },

  "chocs-petroliers": {
    titre: "Les chocs pétroliers", indice: "S&P 500 (New York)", devise: "$", depart: 10000,
    dividende: 0.04, levier: true, pas: "mois",
    cash: { 1973: 7, 1974: 7.9, 1975: 5.8, 1976: 5, 1977: 5.3, 1978: 7.2, 1979: 10, 1980: 11.5 },
    inflation: { 1973: 6.2, 1974: 11, 1975: 9.1, 1976: 5.8, 1977: 6.5, 1978: 7.6, 1979: 11.3, 1980: 13.5 },
    ancres: [
      ["1973-01", 116], ["1973-06", 104], ["1973-10", 108], ["1973-11", 96], ["1973-12", 97.5], ["1974-03", 94],
      ["1974-06", 86], ["1974-08", 72], ["1974-09", 63.5], ["1974-10", 73.9], ["1974-12", 68.6], ["1975-03", 83],
      ["1975-06", 95], ["1975-12", 90], ["1976-12", 107.5], ["1977-12", 95], ["1978-12", 96], ["1979-12", 108],
      ["1980-03", 102], ["1980-07", 122], ["1980-12", 136]
    ],
    evenements: [
      ["1973-01-11", "Le S&P 500 atteint un record. Les « Nifty Fifty » semblent invincibles."],
      ["1973-10-06", "Guerre du Kippour."],
      ["1973-10-17", "Les pays arabes de l'OPEP décrètent un embargo : le baril va être multiplié par quatre."],
      ["1974-03-06", "Plan Messmer : la France lance son programme nucléaire."],
      ["1974-08-09", "Démission de Richard Nixon."],
      ["1974-10-03", "Plancher : le S&P 500 a perdu près de la moitié de sa valeur."],
      ["1975-01-31", "Rebond violent : le marché prend plus de 12 % en janvier."],
      ["1979-01-16", "Révolution iranienne : deuxième choc pétrolier."],
      ["1979-10-06", "Paul Volcker (Fed) fait flamber les taux pour casser l'inflation."],
      ["1980-07-17", "Le S&P 500 retrouve enfin son niveau de janvier 1973… mais l'inflation a tout mangé."]
    ]
  },

  "bulle-internet": {
    titre: "La bulle Internet", indice: "CAC 40 (Paris)", devise: "€", depart: 10000,
    dividende: 0.03, levier: true, pas: "mois",
    cash: { 1999: 2.5, 2000: 2.6, 2001: 3, 2002: 3, 2003: 2.7, 2004: 2.25, 2005: 2, 2006: 2.5 },
    ancres: [
      ["1999-01", 4200], ["1999-06", 4536], ["1999-10", 4900], ["1999-12", 5958], ["2000-03", 6286], ["2000-06", 6446],
      ["2000-08", 6800], ["2000-09", 6266], ["2000-12", 5926], ["2001-03", 5180], ["2001-06", 5225], ["2001-08", 4800],
      ["2001-09", 4100], ["2001-12", 4625], ["2002-03", 4688], ["2002-06", 3898], ["2002-07", 3517], ["2002-09", 2777],
      ["2002-12", 3063], ["2003-03", 2618], ["2003-06", 3084], ["2003-12", 3557], ["2004-06", 3732], ["2004-12", 3821],
      ["2005-06", 4229], ["2005-12", 4715], ["2006-06", 4966], ["2006-12", 5541]
    ],
    evenements: [
      ["1999-11-20", "Introduction en Bourse de Wanadoo : les Français se ruent sur les valeurs Internet."],
      ["2000-01-10", "Fusion AOL–Time Warner, la plus grosse de l'histoire."],
      ["2000-03-10", "Le Nasdaq atteint son sommet : 5 048 points."],
      ["2000-09-04", "Record historique du CAC 40 : 6 922 points."],
      ["2000-11-07", "Pets.com ferme, neuf mois après son entrée en Bourse."],
      ["2001-09-11", "Attentats du 11 septembre. Wall Street reste fermée quatre jours."],
      ["2001-12-02", "Faillite d'Enron."],
      ["2002-07-01", "Jean-Marie Messier quitte Vivendi Universal."],
      ["2002-09-13", "France Télécom : l'action a perdu plus de 95 % depuis son sommet."],
      ["2003-03-12", "Plancher : le CAC 40 tombe à 2 403 points, −65 % depuis le sommet."],
      ["2003-03-20", "Début de la guerre en Irak : la Bourse… remonte."]
    ]
  },

  "2008": {
    titre: "La crise financière de 2008", indice: "CAC 40 (Paris)", devise: "€", depart: 10000,
    dividende: 0.035, levier: true, pas: "mois",
    cash: { 2007: 2.9, 2008: 3.8, 2009: 1.6, 2010: 1.6, 2011: 2.1, 2012: 2.25, 2013: 1.6 },
    ancres: [
      ["2007-01", 5608], ["2007-05", 6104], ["2007-06", 6054], ["2007-08", 5662], ["2007-12", 5614], ["2008-01", 4870],
      ["2008-03", 4707], ["2008-05", 5014], ["2008-06", 4434], ["2008-08", 4483], ["2008-09", 4032], ["2008-10", 3487],
      ["2008-11", 3263], ["2008-12", 3218], ["2009-02", 2808], ["2009-03", 2807], ["2009-06", 3140], ["2009-09", 3795],
      ["2009-12", 3936], ["2010-06", 3443], ["2010-12", 3805], ["2011-02", 4110], ["2011-07", 3672], ["2011-09", 2981],
      ["2011-12", 3160], ["2012-05", 3017], ["2012-12", 3641], ["2013-06", 3739], ["2013-12", 4296]
    ],
    evenements: [
      ["2007-06-01", "Le CAC 40 culmine au-dessus de 6 100 points."],
      ["2007-08-09", "BNP Paribas gèle trois fonds exposés aux subprimes."],
      ["2007-09-14", "Ruée sur la banque britannique Northern Rock."],
      ["2008-01-24", "Société Générale révèle l'affaire Kerviel : 4,9 milliards d'euros de pertes."],
      ["2008-03-16", "Bear Stearns est racheté en catastrophe."],
      ["2008-09-15", "FAILLITE DE LEHMAN BROTHERS."],
      ["2008-10-06", "Le CAC 40 perd plus de 9 % en une séance."],
      ["2008-10-13", "Plan de sauvetage européen : le CAC 40 bondit de plus de 11 %, sa meilleure séance."],
      ["2009-03-09", "Plancher : 2 519 points, −59 % depuis le sommet."],
      ["2010-05-02", "Premier plan d'aide à la Grèce : la crise de la dette européenne commence."],
      ["2011-08-05", "Les États-Unis perdent leur note AAA."],
      ["2012-07-26", "Mario Draghi : la BCE fera « tout ce qu'il faut » pour sauver l'euro."]
    ]
  },

  "covid": {
    titre: "Le krach du Covid", indice: "CAC 40 (Paris)", devise: "€", depart: 10000,
    dividende: 0.025, levier: true, pas: "semaine",
    cash: { 2020: 0.5, 2021: 0.5 },
    ancres: [
      ["2020-01-03", 6044], ["2020-01-17", 6100], ["2020-01-31", 5806], ["2020-02-14", 6069], ["2020-02-21", 6029],
      ["2020-02-28", 5309], ["2020-03-06", 5139], ["2020-03-13", 4118], ["2020-03-20", 4048], ["2020-03-27", 4351],
      ["2020-04-03", 4154], ["2020-04-09", 4507], ["2020-04-17", 4499], ["2020-04-24", 4393], ["2020-05-01", 4378],
      ["2020-05-15", 4277], ["2020-05-29", 4695], ["2020-06-05", 5197], ["2020-06-12", 4839], ["2020-06-26", 4910],
      ["2020-07-31", 4784], ["2020-08-28", 5002], ["2020-09-25", 4729], ["2020-10-30", 4594], ["2020-11-13", 5380],
      ["2020-11-27", 5598], ["2020-12-31", 5551], ["2021-02-26", 5703], ["2021-03-31", 6067], ["2021-04-30", 6269],
      ["2021-06-30", 6508], ["2021-09-30", 6520], ["2021-12-31", 7153]
    ],
    evenements: [
      ["2020-01-23", "La Chine confine Wuhan."],
      ["2020-02-19", "Le CAC 40 au plus haut : 6 111 points."],
      ["2020-02-24", "Le virus se répand en Italie : premier gros décrochage."],
      ["2020-03-12", "Le CAC 40 perd plus de 12 % : la pire séance de son histoire. Le soir, « quoi qu'il en coûte »."],
      ["2020-03-17", "Début du premier confinement en France."],
      ["2020-03-18", "Plancher : 3 755 points, −39 % en un mois."],
      ["2020-03-24", "Rebond de plus de 8 % en une séance. Ceux qui ont vendu le ratent."],
      ["2020-05-11", "Fin du premier confinement."],
      ["2020-11-09", "Annonce du vaccin Pfizer-BioNTech : le CAC 40 bondit de plus de 7 %."],
      ["2021-04-01", "Le CAC 40 retrouve son niveau d'avant-crise."]
    ]
  }
};

/* ---------- Construction de la série jouable ----------
   Données réelles (donnees/crises.js) si présentes, sinon interpolation
   géométrique entre les ancres (points mensuels ou hebdomadaires). */
window.serieCrise = function (id) {
  const c = window.CRISES[id];
  const reel = window.DONNEES_CRISES && window.DONNEES_CRISES[id];
  if (reel && reel.dates && reel.dates.length > 20) return { dates: reel.dates, prix: reel.prix, reel: true, source: reel.source, indice: reel.indice };

  const normal = (d) => (d.length === 7 ? d + "-28" : d);
  const pts = c.ancres.map(([d, v]) => [new Date(normal(d) + "T12:00:00Z"), v]);
  const dates = [], prix = [];
  const pasJours = c.pas === "semaine" ? 7 : null;
  let t = new Date(pts[0][0]);
  const fin = pts[pts.length - 1][0];
  let i = 0;
  while (t <= fin) {
    while (i < pts.length - 2 && t > pts[i + 1][0]) i++;
    const [t0, v0] = pts[i], [t1, v1] = pts[i + 1];
    const f = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    prix.push(v0 * Math.pow(v1 / v0, f));
    dates.push(t.toISOString().slice(0, 10));
    if (pasJours) t = new Date(t.getTime() + pasJours * 86400000);
    else { t = new Date(t); t.setUTCMonth(t.getUTCMonth() + 1); }
  }
  return { dates, prix, reel: false, source: "Reconstitution approximative (points " + (pasJours ? "hebdomadaires" : "mensuels") + ")" };
};
