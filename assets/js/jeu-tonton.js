/* =========================================================
   TONTON BOURSE — « Battez Tonton » (période secrète au hasard)
   Modes : partie libre, défi du jour, Tour de France (10 étapes).
   Audit des 1 000 pigeons : test de hasard sur vos ordres.
   ========================================================= */
(function () {
  "use strict";
  const C = window.Commun;
  const DEPART = 10000, LANCEMENT = "2026-12-01", DUREE_X1 = 55000;

  /* Livret A, taux annuels moyens approximatifs */
  const LIVRET = { 1990: 4.5, 1991: 4.5, 1992: 4.5, 1993: 4.5, 1994: 4.5, 1995: 4.5, 1996: 3.7, 1997: 3.5, 1998: 3.2, 1999: 2.5, 2000: 2.6, 2001: 3, 2002: 3, 2003: 2.7, 2004: 2.25, 2005: 2, 2006: 2.5, 2007: 2.9, 2008: 3.8, 2009: 1.6, 2010: 1.6, 2011: 2.1, 2012: 2.25, 2013: 1.6, 2014: 1.1, 2015: .85, 2016: .75, 2017: .75, 2018: .75, 2019: .75, 2020: .5, 2021: .5, 2022: 1.4, 2023: 2.9, 2024: 3, 2025: 2.1, 2026: 1.7 };
  const livret = (a) => (LIVRET[a] ?? 2) / 100;

  const ACTIFS = [
    { id: "cac40", nom: "CAC 40", jours: 504, div: 0.03, phrase: "Les 40 plus grosses entreprises de la Bourse de Paris." },
    { id: "airliquide", nom: "Air Liquide", jours: 252, phrase: "L'action « de bon père de famille »." },
    { id: "totalenergies", nom: "TotalEnergies", jours: 252, phrase: "Pétrole, gaz… et dividendes." },
    { id: "loreal", nom: "L'Oréal", jours: 252, phrase: "Parce que Tonton le vaut bien." },
    { id: "lvmh", nom: "LVMH", jours: 252, phrase: "Le luxe, version actionnaire." },
    { id: "sanofi", nom: "Sanofi", jours: 252, phrase: "Le grand laboratoire français." },
    { id: "or", nom: "Or (en euros)", jours: 504, phrase: "Les lingots sous le matelas." }
  ];

  /* ---------- Hasard reproductible (défi du jour) ---------- */
  const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const graine = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const auj = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const numJour = () => Math.max(1, Math.floor((new Date(auj()) - new Date(LANCEMENT)) / 864e5) + 1);

  /* ---------- Série de démo si pas de vraies données ---------- */
  const demo = {};
  function serieDe(a) {
    const r = window.DONNEES && window.DONNEES[a.id];
    if (r && r.prix && r.prix.length > a.jours + 10) return r;
    if (demo[a.id]) return demo[a.id];
    const rnd = mulberry(graine(a.id)), g = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const dates = [], prix = []; let p = 100, reg = 0, d = new Date(Date.UTC(1990, 2, 1));
    const R = [[.0004, .01], [.001, .008], [-.002, .025]];
    while (d.getUTCFullYear() < 2026) {
      if (d.getUTCDay() % 6) { const x = rnd(); if (!reg && x < .004) reg = 2; else if (!reg && x > .994) reg = 1; else if (reg && x < .012) reg = 0; p *= Math.exp(R[reg][0] + R[reg][1] * g()); dates.push(d.toISOString().slice(0, 10)); prix.push(p); }
      d = new Date(d.getTime() + 864e5);
    }
    return (demo[a.id] = { dates, prix, demo: true, dividendesInclus: true });
  }

  /* ---------- Calculs ---------- */
  const valeur = (dep, r, c, pos) => { let v = dep; for (let k = 0; k < r.length; k++) v *= 1 + (pos[k] ? r[k] : c[k]); return v; };
  const positions = (n, bascules) => { const s = new Set(bascules), p = []; let inv = true; for (let k = 0; k < n; k++) { if (s.has(k)) inv = !inv; p.push(inv); } return p; };
  function pigeons(dep, r, c, nb, vj) {
    if (!nb) return { pct: null, vals: [] };
    const vals = [], n = r.length;
    for (let p = 0; p < 1000; p++) { const ch = new Set(); while (ch.size < Math.min(nb, n)) ch.add(Math.floor(Math.random() * n)); vals.push(valeur(dep, r, c, positions(n, [...ch]))); }
    return { pct: Math.round((vals.filter((v) => vj > v).length / 10)), vals };
  }
  function verdict(mj, mt, nb, pct) {
    const e = mj / mt - 1;
    if (!nb) return ["SAGESSE DE TONTON", "neutre", "Vous n'avez touché à rien. Tonton est fier de vous : vous êtes devenu lui."];
    if (Math.abs(e) <= 0.02) return ["MATCH NUL", "neutre", "À 2 % près, autant que Tonton. Avec beaucoup plus de stress."];
    if (e < 0) return ["TONTON GAGNE", "", "Tonton n'a pas bougé de son fauteuil. Et il vous a battu."];
    if (pct !== null && pct >= 90) return ["COUP DE MAÎTRE", "bon", "Vous battez Tonton ET plus de 90 % des pigeons. Chapeau bas."];
    return ["COUP DE BOL", "neutre", "Vous battez Tonton… mais des pigeons au hasard ont fait aussi bien."];
  }

  function monter(racine) {
    racine.innerHTML = `
      <p><b>Choisissez votre terrain :</b></p>
      <div class="options" data-r="actifs">${ACTIFS.map((a, i) => `<label><input type="radio" name="actif" value="${a.id}" ${i ? "" : "checked"}> ${a.nom}</label>`).join("")}</div>
      <p class="options"><b>Mode :</b>
        <label><input type="radio" name="mode" value="libre" checked> Partie libre</label>
        <label><input type="radio" name="mode" value="jour"> Défi du jour n°${numJour()}</label>
        <label><input type="radio" name="mode" value="tour"> Tour de France (10 étapes)</label></p>
      <p class="petit" data-r="etat-tour"></p>
      <p class="avert-demo cache" data-r="demo"></p>
      <div class="jeu">
        <div class="jeu-tete"><h2 data-r="titre">Période secrète</h2><span class="jeu-date">Séance <span data-r="k">0</span>/<span data-r="n">—</span></span></div>
        <div class="scores">
          <div class="score"><small>Vous</small><b data-r="vous">10 000 €</b><em data-r="etat">investi</em></div>
          <div class="score"><small>Tonton</small><b data-r="tonton">10 000 €</b><em>ronfle</em></div>
          <div class="score"><small>Écart</small><b data-r="ecart">0,0 %</b><em data-r="ordres">0 ordre</em></div>
        </div>
        <div class="cadre-graph"><canvas data-r="graph" width="900" height="360"></canvas></div>
        <div class="commandes">
          <button class="btn btn-grand btn-marine" data-r="go">C'EST PARTI ▶</button>
          <button class="btn btn-grand btn-vendre cache" data-r="bascule">VENDRE</button>
          <span class="vitesse" data-r="vitesse"><button data-v="1" class="actif">×1</button><button data-v="2">×2</button><button data-v="4">×4</button></span>
          <button class="btn" data-r="pause" disabled>Pause</button>
        </div>
        <div class="cache" data-r="resultat"><hr>
          <div class="verdict"><span class="tampon" data-r="tampon"></span><p class="resultat-texte" data-r="texte"></p></div>
          <p class="centre"><b data-r="periode"></b></p>
          <div class="defile-x"><table class="donnees" data-r="table"></table></div>
          <h3>L'audit des 1 000 pigeons</h3>
          <p class="petit">1 000 pigeons ont passé autant d'ordres que vous, à des jours tirés au hasard. Pour parler de talent, il faut en battre au moins 90 %.</p>
          <p data-r="pigeons"></p>
          <div class="partage" data-r="partage"></div>
          <p><button class="btn btn-marine" data-r="rejouer">Rejouer</button></p>
        </div>
      </div>`;
    const R = (k) => racine.querySelector(`[data-r="${k}"]`);
    const val = (name) => racine.querySelector(`input[name="${name}"]:checked`).value;
    let P = null, raf, vitesse = 1;

    function etatTour() {
      const t = C.lire("tb_tour", null);
      R("etat-tour").textContent = t && t.etape > 0 && t.etape < 10 ? `Tour en cours : étape ${t.etape + 1}/10 — vous ${C.euro(t.j)}, Tonton ${C.euro(t.t)}.` : "";
    }

    function preparer() {
      cancelAnimationFrame(raf);
      const mode = val("mode");
      let tour = C.lire("tb_tour", null);
      let a = ACTIFS.find((x) => x.id === val("actif"));
      if (mode === "tour") {
        if (!tour || tour.etape >= 10) { tour = { actif: a.id, etape: 0, j: DEPART, t: DEPART }; C.ecrire("tb_tour", tour); }
        a = ACTIFS.find((x) => x.id === tour.actif);
      }
      const s = serieDe(a);
      const rnd = mode === "jour" ? mulberry(graine(auj() + "|" + a.id)) : Math.random;
      const L = Math.min(a.jours, s.prix.length - 1), d0 = Math.floor(rnd() * (s.prix.length - L));
      const r = [], c = [], div = s.dividendesInclus ? 0 : (a.div || 0) / 252;
      for (let i = d0 + 1; i <= d0 + L; i++) { r.push(s.prix[i] / s.prix[i - 1] - 1 + div); c.push(livret(+s.dates[i].slice(0, 4)) / 252); }
      const dj = mode === "tour" ? tour.j : DEPART, dt = mode === "tour" ? tour.t : DEPART;
      P = { mode, a, s, d0, L, r, c, n: r.length, k: 0, dj, dt, vj: dj, vt: dt, hj: [100], ht: [100], inv: true, bas: [], pos: [], en: false, pause: false, fini: false, accu: 0 };
      R("titre").textContent = `${a.nom} — ${mode === "jour" ? "Défi du jour n°" + numJour() : mode === "tour" ? `Tour de France, étape ${tour.etape + 1}/10` : "période secrète"}`;
      R("n").textContent = P.n;
      R("demo").classList.toggle("cache", !s.demo);
      R("demo").textContent = "Mode démo : courbe simulée. Lancez outils/recuperer_donnees.py pour les vraies données de la Bourse de Paris.";
      R("go").classList.remove("cache"); R("bascule").classList.add("cache"); R("pause").disabled = true; R("resultat").classList.add("cache");
      maj(); dessiner(false); etatTour();
    }
    function demarrer() { if (!P || P.en) return; P.en = true; R("go").classList.add("cache"); R("bascule").classList.remove("cache"); R("pause").disabled = false; P.last = performance.now(); raf = requestAnimationFrame(boucle); }
    function boucle(t) {
      if (P.fini) return;
      const d = t - P.last; P.last = t;
      if (!P.pause) {
        P.accu += d; const pas = DUREE_X1 / P.n / vitesse; let b = false;
        while (P.accu >= pas && P.k < P.n) { P.accu -= pas; const k = P.k; P.pos.push(P.inv); P.vj *= 1 + (P.inv ? P.r[k] : P.c[k]); P.vt *= 1 + P.r[k]; P.k++; P.hj.push(P.vj / P.dj * 100); P.ht.push(P.vt / P.dt * 100); b = true; }
        if (b) { maj(); dessiner(false); }
        if (P.k >= P.n) return terminer();
      }
      raf = requestAnimationFrame(boucle);
    }
    function basculer() {
      if (!P || !P.en || P.fini || P.pause) return;
      if (P.bas.length && P.bas[P.bas.length - 1] === P.k) P.bas.pop(); else P.bas.push(P.k);
      P.inv = !P.inv; maj();
    }
    function maj() {
      R("k").textContent = P.k; R("vous").textContent = C.euro(P.vj); R("tonton").textContent = C.euro(P.vt);
      const e = (P.vj / P.dj) / (P.vt / P.dt) - 1;
      R("ecart").textContent = C.pct(e, true); R("ecart").style.color = e > .0005 ? "var(--vert)" : e < -.0005 ? "var(--rouge)" : "";
      R("etat").textContent = P.inv ? "investi" : "au Livret A";
      R("ordres").textContent = `${P.bas.length} ordre${P.bas.length > 1 ? "s" : ""}`;
      const b = R("bascule"); b.textContent = P.inv ? "VENDRE" : "ACHETER";
      b.className = "btn btn-grand " + (P.inv ? "btn-vendre" : "btn-acheter") + (P.en ? "" : " cache");
    }
    function dessiner(fin) {
      const cv = R("graph"), x = cv.getContext("2d"), W = cv.width, H = cv.height, g = 44, dd = 10, h = 12, b = fin ? 30 : 14;
      x.clearRect(0, 0, W, H);
      const v = P.ht.concat(P.hj); let mn = Math.min(...v), mx = Math.max(...v); const m = Math.max((mx - mn) * .12, 4); mn -= m; mx += m;
      const X = (i) => g + i / P.n * (W - g - dd), Y = (y) => h + (1 - (y - mn) / (mx - mn)) * (H - h - b);
      x.fillStyle = "rgba(179,38,30,.10)"; P.pos.forEach((p, i) => { if (!p) x.fillRect(X(i), h, X(i + 1) - X(i) + .5, H - h - b); });
      x.font = "13px Georgia, serif"; x.strokeStyle = "#bbb"; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(g, Y(100)); x.lineTo(W - dd, Y(100)); x.stroke(); x.setLineDash([]);
      x.fillStyle = "#666"; x.fillText("100", 6, Y(100) + 4); x.fillText(Math.round(mx), 6, h + 10); x.fillText(Math.round(mn), 6, H - b);
      if (fin) { let an = ""; for (let i = 0; i <= P.n; i++) { const a = P.s.dates[P.d0 + i].slice(0, 4); if (a !== an) { an = a; x.fillStyle = "#666"; x.fillText(a, X(i) + 2, H - 8); } } }
      const tr = (arr, col, ep) => { x.strokeStyle = col; x.lineWidth = ep; x.beginPath(); arr.forEach((y, i) => (i ? x.lineTo(X(i), Y(y)) : x.moveTo(X(i), Y(y)))); x.stroke(); };
      tr(P.ht, "#111", 2); tr(P.hj, "#1f5fd1", 2.5);
      x.fillStyle = "#111"; x.fillRect(g + 8, h + 12, 16, 3); x.fillText("Tonton", g + 28, h + 17); x.fillStyle = "#1f5fd1"; x.fillRect(g + 92, h + 12, 16, 3); x.fillStyle = "#111"; x.fillText("Vous", g + 112, h + 17);
    }
    function terminer() {
      P.fini = true; P.en = false; cancelAnimationFrame(raf); R("bascule").disabled = true; R("pause").disabled = true;
      dessiner(true);
      const nb = P.bas.length, mj = P.vj / P.dj, mt = P.vt / P.dt;
      const au = pigeons(P.dj, P.r, P.c, nb, P.vj);
      const [tp, cl, tx] = verdict(mj, mt, nb, au.pct);
      R("tampon").textContent = tp; R("tampon").className = "tampon " + cl; R("texte").textContent = tx;
      const d0 = P.s.dates[P.d0], d1 = P.s.dates[P.d0 + P.L];
      R("periode").textContent = `La période secrète était : ${P.a.nom}, du ${C.date(d0)} au ${C.date(d1)}${P.s.demo ? " (simulée)" : ""}.`;
      const liv = valeur(P.dj, P.r, P.c, new Array(P.n).fill(false));
      R("table").innerHTML = `<tr><th>Stratégie</th><th class="n">Valeur finale</th><th class="n">Gain/perte</th></tr>
        <tr><td>Vous (${nb} ordre(s))</td><td class="n">${C.euro(P.vj)}</td><td class="n">${C.pct(mj - 1, true)}</td></tr>
        <tr><td>Tonton (achète et dort)</td><td class="n">${C.euro(P.vt)}</td><td class="n">${C.pct(mt - 1, true)}</td></tr>
        <tr><td>Tout au Livret A</td><td class="n">${C.euro(liv)}</td><td class="n">${C.pct(liv / P.dj - 1, true)}</td></tr>`;
      R("pigeons").textContent = au.pct === null ? "Vous n'avez rien touché : pas d'audit, les pigeons sont repartis déçus." : `Vous battez ${au.pct} % des pigeons. ${au.pct >= 90 ? "Talent certifié." : "Pas assez pour parler de talent."}`;
      // registre local
      const reg = C.lire("tb_registre", { parties: 0 }); reg.parties++; reg[tp] = (reg[tp] || 0) + 1; C.ecrire("tb_registre", reg);
      let suite = "";
      if (P.mode === "tour") {
        const t = C.lire("tb_tour", null); t.j = P.vj; t.t = P.vt; t.etape++; C.ecrire("tb_tour", t);
        suite = t.etape >= 10 ? (t.j > t.t ? ` 🟡 Arrivée sur les Champs-Élysées : MAILLOT JAUNE ! ${C.euro(t.j)} contre ${C.euro(t.t)}.` : ` 🏁 Arrivée : Tonton garde le maillot jaune (${C.euro(t.t)} contre ${C.euro(t.j)}).`)
          : ` Classement général après ${t.etape} étape(s) : vous ${C.euro(t.j)}, Tonton ${C.euro(t.t)}.`;
        R("texte").textContent += suite; etatTour();
        R("rejouer").textContent = t.etape >= 10 ? "Nouveau Tour" : "Étape suivante";
      } else R("rejouer").textContent = "Rejouer";
      const titreMode = P.mode === "jour" ? `Défi du jour n°${numJour()} (${P.a.nom})` : P.a.nom;
      const txt = `🇫🇷 ${C.NOM} — ${titreMode} : ${tp}. Moi ${C.pct(mj - 1, true)}, Tonton ${C.pct(mt - 1, true)}, ${nb} ordre(s). Battez Tonton si vous pouvez !`;
      C.partage(R("partage"), { titre: C.NOM, texte: txt, url: C.lienResultat({ t: txt }), libelle: "Partager mon ticket :" });
      R("resultat").classList.remove("cache");
    }

    racine.querySelectorAll('input[name="actif"],input[name="mode"]').forEach((i) => i.addEventListener("change", preparer));
    R("go").addEventListener("click", demarrer);
    R("bascule").addEventListener("click", basculer);
    R("pause").addEventListener("click", () => { P.pause = !P.pause; R("pause").textContent = P.pause ? "Reprendre" : "Pause"; R("bascule").disabled = P.pause; });
    R("rejouer").addEventListener("click", preparer);
    R("vitesse").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { vitesse = +b.dataset.v; R("vitesse").querySelectorAll("button").forEach((y) => y.classList.toggle("actif", y === b)); }));
    document.addEventListener("keydown", (e) => { if (e.code !== "Space" || e.target.closest("input,textarea,button")) return; e.preventDefault(); if (P && !P.en && !P.fini) demarrer(); else basculer(); });
    preparer();
  }
  document.addEventListener("DOMContentLoaded", () => { const j = document.getElementById("jeu-tonton"); if (j) monter(j); });
})();
