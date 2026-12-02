/* =========================================================
   TONTON BOURSE — Portefeuille live & crash-test
   Données : donnees/live.js (créé par outils/recuperer_donnees.py,
   à relancer chaque jour, par exemple via la tâche GitHub fournie).
   Le portefeuille est fictif et stocké dans le navigateur.
   ========================================================= */
(function () {
  "use strict";
  const C = window.Commun;
  const CAPITAL = 100000;
  const TAUX_LIVRET_A = 1.7; // % annuel — À METTRE À JOUR quand le taux change

  const ACTIFS = [
    { id: "cac40", nom: "CAC 40 (indice)", type: "actions" },
    { id: "stoxx50", nom: "Euro Stoxx 50 (indice)", type: "actions" },
    { id: "sp500", nom: "S&P 500 (indice, en dollars)", type: "actions" },
    { id: "lvmh", nom: "LVMH", type: "actions" },
    { id: "totalenergies", nom: "TotalEnergies", type: "actions" },
    { id: "airliquide", nom: "Air Liquide", type: "actions" },
    { id: "sanofi", nom: "Sanofi", type: "actions" },
    { id: "bnp", nom: "BNP Paribas", type: "actions" },
    { id: "airbus", nom: "Airbus", type: "actions" },
    { id: "or", nom: "Or (en euros)", type: "or" },
    { id: "livret", nom: `Livret A (${TAUX_LIVRET_A.toLocaleString("fr-FR")} %)`, type: "livret" }
  ];

  /* Ordres de grandeur, du sommet au creux de la Bourse, pour chaque crise. */
  const SCENARIOS = [
    { nom: "Krach de 1929 (1929-1932)", lien: "crise-1929.html", actions: -0.86, or: 0, recup: "Environ 25 ans pour retrouver le sommet hors dividendes" },
    { nom: "Choc pétrolier (1973-1974)", lien: "crise-chocs-petroliers.html", actions: -0.48, or: 1.4, recup: "Environ 7 ans, et une inflation à deux chiffres" },
    { nom: "Bulle Internet (2000-2003)", lien: "crise-bulle-internet.html", actions: -0.65, or: 0, recup: "Le CAC 40 a mis bien plus de dix ans à revoir son record hors dividendes" },
    { nom: "Crise de 2008 (2007-2009)", lien: "crise-2008.html", actions: -0.59, or: 0.4, recup: "Plusieurs années ; l'or a servi d'amortisseur" },
    { nom: "Krach du Covid (février-mars 2020)", lien: "crise-covid.html", actions: -0.39, or: -0.05, recup: "Environ un an" }
  ];

  /* ---------- Données ---------- */
  function donnees() {
    const L = window.LIVE;
    if (L && L.actifs && L.actifs.cac40) return { ...L, demo: false };
    // démo : marches aléatoires sur ~3 ans, clairement signalées
    const act = {}; let seed = 11;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const g = () => Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd());
    const dates = []; let d = new Date(); d.setUTCDate(d.getUTCDate() - 1100);
    while (d < new Date()) { if (d.getUTCDay() % 6) dates.push(d.toISOString().slice(0, 10)); d = new Date(d.getTime() + 864e5); }
    ACTIFS.filter((a) => a.type !== "livret").forEach((a, i) => { let p = 100; act[a.id] = { dates, prix: dates.map(() => (p *= Math.exp(.0003 + .012 * g()))) }; });
    return { maj: dates[dates.length - 1], actifs: act, demo: true };
  }
  const D = donnees();
  const dernier = (id) => { const s = D.actifs[id]; return s ? s.prix[s.prix.length - 1] : null; };
  const prixAu = (id, date) => { const s = D.actifs[id]; if (!s) return null; let i = s.dates.length - 1; while (i > 0 && s.dates[i] > date) i--; return s.prix[i]; };
  const dateFin = D.actifs.cac40.dates[D.actifs.cac40.dates.length - 1];

  /* ---------- Portefeuille : liste de segments (un par rééquilibrage) ---------- */
  const lirePf = () => C.lire("tb_live", null);
  function valeurSegment(seg, date) {
    let v = 0;
    for (const [id, l] of Object.entries(seg.lots)) {
      if (id === "livret") { const j = (new Date(date) - new Date(seg.date)) / 864e5; v += l.montant * (1 + TAUX_LIVRET_A / 100 * Math.max(0, j) / 365); }
      else { const p = prixAu(id, date); v += p ? l.montant * p / l.prix : l.montant; }
    }
    return v;
  }
  const valeurPf = (pf, date) => { const seg = [...pf.segments].reverse().find((s) => s.date <= date) || pf.segments[0]; return valeurSegment(seg, date); };
  const tonton = (pf, date) => CAPITAL * prixAu("cac40", date) / prixAu("cac40", pf.debut);

  function nouveauSegment(montant, poids, date) {
    const lots = {};
    for (const [id, w] of Object.entries(poids)) if (w > 0) lots[id] = { montant: montant * w / 100, prix: id === "livret" ? 1 : prixAu(id, date) };
    return { date, lots, poids };
  }

  /* ---------- Interface ---------- */
  function monter(rac) {
    const $ = (k) => rac.querySelector(`[data-r="${k}"]`);
    rac.innerHTML = `
      ${D.demo ? `<p class="avert-demo">MODE DÉMO : cours simulés. Lancez <code>outils/recuperer_donnees.py</code> (ou activez la mise à jour automatique) pour les vrais cours de clôture.</p>` : `<p class="petit">Derniers cours : clôture du ${C.date(dateFin)}.</p>`}
      <div class="jeu" data-r="bloc-alloc">
        <div class="jeu-tete"><h2 data-r="titre-alloc">1. Composez votre portefeuille</h2><span class="jeu-date">${C.euro(CAPITAL)} fictifs</span></div>
        <p class="petit">Répartissez 100 % entre les placements. Les achats se font au dernier cours de clôture. Tonton, lui, met tout sur le CAC 40 le même jour et n'y touche plus.</p>
        <div class="alloc" data-r="alloc"></div>
        <p class="commandes"><button class="btn btn-marine" data-r="valider">Valider mon portefeuille</button><span data-r="msg" class="petit"></span></p>
      </div>
      <div class="jeu cache" data-r="bloc-suivi">
        <div class="jeu-tete"><h2>2. Votre portefeuille contre Tonton</h2><span class="jeu-date" data-r="depuis"></span></div>
        <div class="scores">
          <div class="score"><small>Vous</small><b data-r="v">—</b><em data-r="vp"></em></div>
          <div class="score"><small>Tonton (100 % CAC 40)</small><b data-r="t">—</b><em data-r="tp"></em></div>
          <div class="score"><small>Écart</small><b data-r="e">—</b><em data-r="nb"></em></div>
        </div>
        <div class="cadre-graph"><canvas data-r="graph" width="900" height="300"></canvas></div>
        <div class="defile-x"><table class="donnees" data-r="detail"></table></div>
        <p class="commandes"><button class="btn" data-r="modifier">Rééquilibrer</button><button class="btn" data-r="raz">Tout recommencer</button></p>
        <div class="partage" data-r="partage"></div>
      </div>
      <h2>3. Crash-test : et si une grande crise recommençait demain ?</h2>
      <p>On applique à <b data-r="quoi">votre répartition</b> la chute des actions et le comportement de l'or observés pendant chaque crise historique (du sommet au creux de la Bourse). C'est un ordre de grandeur pour se préparer, <b>pas une prévision</b>.</p>
      <div class="defile-x"><table class="donnees" data-r="crash"></table></div>
      <p class="petit">Hypothèses simplifiées : toutes les actions chutent comme l'indice principal de l'époque ; le Livret A ne bouge pas ; l'inflation, les dividendes et les écarts entre actions ne sont pas pris en compte. Une hyperinflation (type Weimar) détruirait au contraire l'épargne en monnaie : voir la page dédiée.</p>`;

    // grille d'allocation
    const pf0 = lirePf();
    const poids0 = pf0 ? pf0.segments[pf0.segments.length - 1].poids : { cac40: 60, or: 10, livret: 30 };
    $("alloc").innerHTML = ACTIFS.map((a) => {
      const p = a.type === "livret" ? null : dernier(a.id);
      return `<label for="w-${a.id}">${a.nom}</label><input id="w-${a.id}" type="number" min="0" max="100" step="5" value="${poids0[a.id] || 0}" data-id="${a.id}"><span class="petit mono">${p ? p.toLocaleString("fr-FR", { maximumFractionDigits: 2 }) : "—"}</span>`;
    }).join("") + `<span class="tot">Total</span><span class="tot mono" data-r="total"></span><span></span>`;
    const poids = () => Object.fromEntries([...rac.querySelectorAll("[data-id]")].map((i) => [i.dataset.id, Math.max(0, +i.value || 0)]));
    const total = () => Object.values(poids()).reduce((a, b) => a + b, 0);
    const majTotal = () => { const t = total(); $("total").textContent = t + " %"; $("total").style.color = t === 100 ? "var(--vert)" : "var(--rouge)"; crash(); };
    rac.querySelectorAll("[data-id]").forEach((i) => i.addEventListener("input", majTotal));

    $("valider").addEventListener("click", () => {
      if (total() !== 100) { $("msg").textContent = "Le total doit faire exactement 100 %."; return; }
      let pf = lirePf();
      if (!pf) pf = { debut: dateFin, segments: [nouveauSegment(CAPITAL, poids(), dateFin)], ordres: 0 };
      else {
        const v = valeurPf(pf, dateFin);
        const seg = nouveauSegment(v, poids(), dateFin);
        pf.segments = pf.segments.filter((s) => s.date < dateFin).concat(seg); pf.ordres++;
      }
      C.ecrire("tb_live", pf); $("msg").textContent = "Enregistré ✓"; afficher();
    });
    $("modifier").addEventListener("click", () => { $("bloc-alloc").scrollIntoView({ behavior: "smooth" }); });
    $("raz").addEventListener("click", () => { if (confirm("Effacer votre portefeuille fictif ?")) { localStorage.removeItem("tb_live"); afficher(); } });

    function crash() {
      const w = poids(), t = total() || 1;
      const part = { actions: 0, or: 0, livret: 0 };
      ACTIFS.forEach((a) => (part[a.type] += (w[a.id] || 0) / t));
      $("crash").innerHTML = `<tr><th>Scénario</th><th class="n">Votre répartition</th><th class="n">Tonton (100 % actions)</th><th>Retour à la normale (historique)</th></tr>` +
        SCENARIOS.map((s) => {
          const v = part.actions * s.actions + part.or * s.or;
          return `<tr><td><a href="${s.lien}">${s.nom}</a></td><td class="n ${v < 0 ? "rouge" : "vert"}">${C.pct(v, true)}<br><span class="petit">${C.euro(CAPITAL * (1 + v))}</span></td><td class="n rouge">${C.pct(s.actions)}<br><span class="petit">${C.euro(CAPITAL * (1 + s.actions))}</span></td><td>${s.recup}</td></tr>`;
        }).join("");
    }

    function afficher() {
      const pf = lirePf();
      $("bloc-suivi").classList.toggle("cache", !pf);
      $("titre-alloc").textContent = pf ? "1. Modifier votre répartition" : "1. Composez votre portefeuille";
      majTotal();
      if (!pf) return;
      const v = valeurPf(pf, dateFin), t = tonton(pf, dateFin);
      $("depuis").textContent = "depuis le " + C.date(pf.debut);
      $("v").textContent = C.euro(v); $("vp").textContent = C.pct(v / CAPITAL - 1, true);
      $("t").textContent = C.euro(t); $("tp").textContent = C.pct(t / CAPITAL - 1, true);
      const e = v / t - 1; $("e").textContent = C.pct(e, true); $("e").style.color = e >= 0 ? "var(--vert)" : "var(--rouge)";
      $("nb").textContent = `${pf.ordres} rééquilibrage(s)`;
      const seg = pf.segments[pf.segments.length - 1];
      $("detail").innerHTML = `<tr><th>Ligne (depuis le ${C.date(seg.date)})</th><th class="n">Investi</th><th class="n">Aujourd'hui</th><th class="n">Évolution</th></tr>` +
        Object.entries(seg.lots).map(([id, l]) => {
          const a = ACTIFS.find((x) => x.id === id); const now = valeurSegment({ date: seg.date, lots: { [id]: l } }, dateFin);
          return `<tr><td>${a ? a.nom : id}</td><td class="n">${C.euro(l.montant)}</td><td class="n">${C.euro(now)}</td><td class="n">${C.pct(now / l.montant - 1, true)}</td></tr>`;
        }).join("");
      // graphique depuis le début
      const ds = D.actifs.cac40.dates.filter((d) => d >= pf.debut);
      const cv = $("graph"), x = cv.getContext("2d"), W = cv.width, H = cv.height; x.clearRect(0, 0, W, H);
      x.font = "14px Georgia, serif";
      if (ds.length < 2) { x.fillStyle = "#666"; x.textAlign = "center"; x.fillText("Revenez après la prochaine séance de Bourse pour voir l'évolution.", W / 2, H / 2); x.textAlign = "left"; }
      else {
        const vs = ds.map((d) => valeurPf(pf, d)), ts = ds.map((d) => tonton(pf, d));
        let mn = Math.min(...vs, ...ts) * .98, mx = Math.max(...vs, ...ts) * 1.02;
        const X = (i) => 70 + i / (ds.length - 1) * (W - 80), Y = (y) => 10 + (1 - (y - mn) / (mx - mn)) * (H - 36);
        x.fillStyle = "#666"; x.fillText(C.euro(mx), 2, 22); x.fillText(C.euro(mn), 2, H - 28); x.fillText(C.date(ds[0]), 70, H - 6);
        const tr = (a, c, e) => { x.strokeStyle = c; x.lineWidth = e; x.beginPath(); a.forEach((y, i) => (i ? x.lineTo(X(i), Y(y)) : x.moveTo(X(i), Y(y)))); x.stroke(); };
        tr(ts, "#111", 2); tr(vs, "#1f5fd1", 2.5);
      }
      const txt = `🇫🇷 ${C.NOM} — Mon portefeuille fictif : ${C.pct(v / CAPITAL - 1, true)} depuis le ${C.date(pf.debut)}, contre ${C.pct(t / CAPITAL - 1, true)} pour Tonton. Préparez-vous à la prochaine crise !`;
      C.partage($("partage"), { titre: C.NOM + " — Portefeuille live", texte: txt, url: C.lienResultat({ t: txt }), libelle: "Partager :" });
    }
    afficher();
  }
  document.addEventListener("DOMContentLoaded", () => { const r = document.getElementById("live"); if (r) monter(r); });
})();
