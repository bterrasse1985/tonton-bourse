/* =========================================================
   TONTON BOURSE — jeu « Weimar : sauvez vos économies »
   Taux de change mark/dollar : moyennes mensuelles approximatives
   (Berlin), interpolées. Ordres de grandeur, pas des cotations exactes.
   ========================================================= */
(function () {
  "use strict";
  const C = window.Commun;
  const DEPART = 100000;      // marks
  const TAUX_LIVRET = 0.05;   // intérêt annuel du livret en marks
  const FRAIS = 0.03;         // coût de change à chaque conversion
  const MS_PAR_MOIS = 700;

  const ANCRES = [
    ["1919-01", 8.9], ["1919-07", 14], ["1919-12", 46.8], ["1920-02", 99.1], ["1920-06", 39.1], ["1920-12", 73],
    ["1921-01", 64.9], ["1921-06", 69.4], ["1921-09", 104.9], ["1921-11", 262.9], ["1921-12", 191.9], ["1922-01", 191.8],
    ["1922-06", 317.1], ["1922-07", 493.2], ["1922-08", 1134.6], ["1922-09", 1465.9], ["1922-10", 3180.9], ["1922-11", 7183.1],
    ["1922-12", 7589.3], ["1923-01", 17972], ["1923-02", 27918], ["1923-03", 21190], ["1923-04", 24457], ["1923-05", 47670],
    ["1923-06", 109996], ["1923-07", 353412], ["1923-08", 4620455], ["1923-09", 98860000], ["1923-10", 25260208000],
    ["1923-11", 4200000000000]
  ];
  const EVTS = {
    "1919-06": "Signature du traité de Versailles.",
    "1920-02": "Le mark s'effondre… puis va se reprendre au printemps. Ceux qui ont paniqué le regrettent.",
    "1920-03": "Putsch de Kapp à Berlin.",
    "1920-06": "Le mark s'est redressé de plus de moitié face au dollar.",
    "1921-05": "Ultimatum de Londres : 132 milliards de marks-or de réparations.",
    "1922-06": "Assassinat du ministre Walther Rathenau : la confiance s'effondre.",
    "1922-11": "Les prix doublent désormais en quelques semaines.",
    "1923-01": "La France et la Belgique occupent la Ruhr. Grève générale payée… en imprimant des billets.",
    "1923-07": "On paie les ouvriers deux fois par jour pour qu'ils dépensent avant la hausse des prix.",
    "1923-09": "Des enfants jouent avec des liasses de billets. Certains les brûlent pour se chauffer.",
    "1923-10": "Un pain coûte des milliards de marks.",
    "1923-11": "Création du Rentenmark : 1 Rentenmark = 1 000 milliards de marks. 1 dollar = 4 200 milliards de marks."
  };
  // fusion des ancres en série mensuelle complète (interpolation géométrique)
  function serie() {
    const m = (s) => { const [a, b] = s.split("-").map(Number); return a * 12 + b - 1; };
    const res = [];
    for (let i = 0; i < ANCRES.length - 1; i++) {
      const [d0, v0] = ANCRES[i], [d1, v1] = ANCRES[i + 1];
      const n = m(d1) - m(d0);
      for (let j = 0; j < n; j++) {
        const t = m(d0) + j;
        res.push([`${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, "0")}`, v0 * Math.pow(v1 / v0, j / n)]);
      }
    }
    res.push(ANCRES[ANCRES.length - 1]);
    return res;
  }
  const fmtGros = (v) => {
    if (v >= 1e12) return (v / 1e12).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " billions";
    if (v >= 1e9) return (v / 1e9).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " milliards";
    if (v >= 1e6) return (v / 1e6).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " millions";
    return Math.round(v).toLocaleString("fr-FR");
  };
  const dol = (v) => v < 0.01 ? "moins d'1 centime" : v.toLocaleString("fr-FR", { maximumFractionDigits: v < 10 ? 2 : 0 }) + " $";

  function monter(racine) {
    const S0 = serie(), n = S0.length - 1;
    racine.innerHTML = `
      <div class="jeu-tete"><h2>Sauverez-vous vos économies ?</h2><span class="jeu-date" data-r="date">—</span></div>
      <p class="petit">Janvier 1919. Vous avez <b>100 000 marks</b> sur votre livret d'épargne (intérêts : 5 % par an). Un bouton : <b>ACHETER DES DOLLARS</b> ou <b>REVENIR AU MARK</b> (le livret). Chaque conversion coûte 3 %. Tonton, fidèle à lui-même, garde son livret. Le score est en dollars, c'est-à-dire en vraie valeur.</p>
      <p class="avert-demo">Taux de change : moyennes mensuelles approximatives, interpolées.</p>
      <div class="scores">
        <div class="score"><small>Vous (en dollars)</small><b data-r="vous">—</b><em data-r="etat">en marks</em></div>
        <div class="score"><small>Tonton (en dollars)</small><b data-r="tonton">—</b><em>garde son livret</em></div>
        <div class="score"><small>1 dollar vaut</small><b data-r="taux">—</b><em>marks</em></div>
      </div>
      <div class="cadre-graph"><canvas data-r="graph" width="900" height="340"></canvas></div>
      <div class="depeche" data-r="depeche"><b>BERLIN</b> — Appuyez sur « Commencer ».</div>
      <div class="commandes">
        <button class="btn btn-grand btn-marine" data-r="go">COMMENCER ▶</button>
        <button class="btn btn-grand btn-acheter cache" data-r="bascule">ACHETER DES DOLLARS</button>
        <button class="btn" data-r="pause" disabled>Pause</button>
      </div>
      <div class="cache" data-r="resultat"><hr>
        <div class="verdict"><span class="tampon" data-r="tampon"></span><p class="resultat-texte" data-r="texte"></p></div>
        <div class="defile-x"><table class="donnees" data-r="table"></table></div>
        <div class="partage" data-r="partage"></div>
        <p><button class="btn" data-r="rejouer">Rejouer</button></p>
      </div>`;
    const R = (k) => racine.querySelector(`[data-r="${k}"]`);
    let S, raf;
    const taux = (k) => S0[k][1];
    const enDollars = () => (S.dollars ? S.solde : S.solde / taux(S.k));

    function init() {
      S = { k: 0, en: false, pause: false, fini: false, accu: 0, last: 0, dollars: false, solde: DEPART, tonton: DEPART, hist: [], histT: [], ordres: 0 };
      S.hist.push(DEPART / taux(0)); S.histT.push(DEPART / taux(0));
      R("go").classList.remove("cache"); R("bascule").classList.add("cache"); R("pause").disabled = true; R("resultat").classList.add("cache");
      R("depeche").innerHTML = "<b>BERLIN</b> — Appuyez sur « Commencer ».";
      maj(); dessiner();
    }
    function demarrer() { S.en = true; R("go").classList.add("cache"); R("bascule").classList.remove("cache"); R("pause").disabled = false; S.last = performance.now(); raf = requestAnimationFrame(boucle); }
    function boucle(t) {
      if (S.fini) return;
      const d = t - S.last; S.last = t;
      if (!S.pause) {
        S.accu += d;
        if (S.accu >= MS_PAR_MOIS) {
          S.accu = 0; S.k++;
          if (!S.dollars) S.solde *= 1 + TAUX_LIVRET / 12;
          S.tonton *= 1 + TAUX_LIVRET / 12;
          S.hist.push(enDollars()); S.histT.push(S.tonton / taux(S.k));
          const e = EVTS[S0[S.k][0]]; if (e) R("depeche").innerHTML = `<b>${C.mois(S0[S.k][0] + "-15").toUpperCase()}</b> — ${e}`;
          maj(); dessiner();
          if (S.k >= n) return terminer();
        }
      }
      raf = requestAnimationFrame(boucle);
    }
    function basculer() {
      if (!S.en || S.fini || S.pause) return;
      if (S.dollars) { S.solde = S.solde * taux(S.k) * (1 - FRAIS); S.dollars = false; }
      else { S.solde = (S.solde / taux(S.k)) * (1 - FRAIS); S.dollars = true; }
      S.ordres++; S.hist[S.hist.length - 1] = enDollars(); maj(); dessiner();
    }
    function maj() {
      R("date").textContent = C.mois(S0[S.k][0] + "-15");
      R("vous").textContent = dol(enDollars());
      R("tonton").textContent = dol(S.tonton / taux(S.k));
      R("taux").textContent = fmtGros(taux(S.k));
      R("etat").textContent = S.dollars ? "en dollars" : `${fmtGros(S.solde)} marks au livret`;
      const b = R("bascule");
      b.textContent = S.dollars ? "REVENIR AU MARK" : "ACHETER DES DOLLARS";
      b.className = "btn btn-grand " + (S.dollars ? "btn-vendre" : "btn-acheter") + (S.en ? "" : " cache");
    }
    function dessiner() {
      const c = R("graph"), x = c.getContext("2d"), W = c.width, H = c.height, g = 118, d = 12, h = 14, b = 28;
      x.clearRect(0, 0, W, H);
      const mn = Math.log(1e-10), mx = Math.log(DEPART / 8.9 * 1.5);
      const X = (i) => g + (i / n) * (W - g - d);
      const Y = (v) => h + (1 - (Math.log(Math.max(v, 1e-9)) - mn) / (mx - mn)) * (H - h - b);
      x.font = "13px Georgia, serif"; x.strokeStyle = "#e5e5e5";
      [1e4, 1e2, 1, 1e-3, 1e-6, 1e-9].forEach((v) => { x.beginPath(); x.moveTo(g, Y(v)); x.lineTo(W - d, Y(v)); x.stroke(); x.fillStyle = "#666"; x.fillText(v >= 1 ? v.toLocaleString("fr-FR") + " $" : "1/" + fmtGros(1 / v).replace(" ", " ") + " $", 2, Y(v) + 4); });
      ["1919", "1920", "1921", "1922", "1923"].forEach((a) => { const i = S0.findIndex((s) => s[0].startsWith(a)); x.fillStyle = "#666"; x.fillText(a, X(i) + 2, H - 8); });
      const tr = (arr, col, ep) => { x.strokeStyle = col; x.lineWidth = ep; x.beginPath(); arr.forEach((v, i) => (i ? x.lineTo(X(i), Y(v)) : x.moveTo(X(i), Y(v)))); x.stroke(); };
      tr(S.histT, "#111", 2); tr(S.hist, "#1f5fd1", 2.5);
      x.fillStyle = "#1f5fd1"; x.fillRect(g + 8, h + 14, 16, 3); x.fillStyle = "#111"; x.fillText("Vous", g + 28, h + 19);
      x.fillRect(g + 80, h + 14, 16, 3); x.fillText("Tonton (échelle logarithmique)", g + 100, h + 19);
    }
    function terminer() {
      S.fini = true; cancelAnimationFrame(raf); R("bascule").disabled = true; R("pause").disabled = true;
      const v = enDollars(), v0 = DEPART / taux(0), r = v / v0;
      let tampon, cl, texte;
      if (r >= 0.8) { tampon = "SURVÉCU"; cl = "bon"; texte = "Vous avez sauvé l'essentiel. Pour une fois, ne rien faire était la pire stratégie : Tonton a tout perdu."; }
      else if (r >= 0.2) { tampon = "ÉCORNÉ"; cl = "neutre"; texte = "Vous avez sauvé une partie de vos économies, souvent en ayant hésité trop longtemps ou en étant revenu au mark au mauvais moment."; }
      else { tampon = "TOUT PERDU"; cl = ""; texte = "Comme Tonton et des millions d'Allemands de la classe moyenne, votre épargne s'est évaporée."; }
      R("tampon").textContent = tampon; R("tampon").className = "tampon " + cl; R("texte").textContent = texte;
      R("table").innerHTML = `<tr><th>Novembre 1923</th><th class="n">En dollars</th><th class="n">Ce qui reste</th></tr>
        <tr><td>Vous (${S.ordres} conversion(s))</td><td class="n">${dol(v)}</td><td class="n">${C.pct(r)}</td></tr>
        <tr><td>Tonton (garde ses marks au livret)</td><td class="n">${dol(S.tonton / taux(n))}</td><td class="n">${C.pct(S.tonton / taux(n) / v0)}</td></tr>
        <tr><td>Les 100 000 marks de Tonton, en Rentenmark</td><td class="n" colspan="2">${(S.tonton / 1e12).toLocaleString("fr-FR", { maximumSignificantDigits: 2 })} Rentenmark (même pas un pfennig)</td></tr>`;
      const txt = `🇫🇷 ${C.NOM} — Weimar 1923 : ${tampon}. J'ai sauvé ${C.pct(r)} de mes économies. Et vous ?`;
      C.partage(R("partage"), { titre: C.NOM + " — Weimar", texte: txt, url: C.lienResultat({ t: txt }), libelle: "Partager mon résultat :" });
      R("resultat").classList.remove("cache");
    }
    R("go").addEventListener("click", demarrer);
    R("bascule").addEventListener("click", basculer);
    R("pause").addEventListener("click", () => { S.pause = !S.pause; R("pause").textContent = S.pause ? "Reprendre" : "Pause"; });
    R("rejouer").addEventListener("click", init);
    init();
  }
  document.addEventListener("DOMContentLoaded", () => { const j = document.getElementById("jeu-weimar"); if (j) monter(j); });
})();
