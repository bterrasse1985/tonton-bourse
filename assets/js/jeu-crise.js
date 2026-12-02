/* =========================================================
   TONTON BOURSE — jeu « Auriez-vous survécu à la crise ? »
   Se monte dans <div id="jeu" data-crise="1929"></div>
   ========================================================= */
(function () {
  "use strict";
  const C = window.Commun;
  const DUREE_X1 = 60000; // une partie dure ~1 minute à vitesse ×1
  const SEUIL_MARGE = 0.25; // appel de marge si capital < 25 % de la position
  const SEUIL_PANIQUE = -0.30; // le cousin vend après −30 % et ne revient jamais

  function monter(racine) {
    const id = racine.dataset.crise;
    const cfg = window.CRISES[id];
    const serie = window.serieCrise(id);
    const dev = cfg.devise;

    racine.innerHTML = `
      <div class="jeu-tete"><h2>Auriez-vous survécu ?</h2><span class="jeu-date" data-r="date">—</span></div>
      <p class="petit">${C.euro(cfg.depart, dev)} investis sur le ${serie.indice || cfg.indice}. Un bouton : <b>VENDRE</b> (se mettre à l'abri, l'argent rapporte le taux sans risque) ou <b>ACHETER</b> (revenir sur le marché). Tonton, lui, ne touche à rien.</p>
      ${serie.reel ? "" : `<p class="avert-demo">Courbe ${serie.source.toLowerCase()} : la tendance est juste, les détails au jour près ne le sont pas.</p>`}
      ${cfg.levier ? `<div class="options" data-r="options"><span>Votre style :</span>
        <label><input type="radio" name="mode-${id}" value="comptant" checked> Au comptant</label>
        <label><input type="radio" name="mode-${id}" value="credit"> À crédit ×2 (comme les spéculateurs de 1929)</label></div>` : ""}
      <div class="scores">
        <div class="score"><small>Vous</small><b data-r="vous">—</b><em data-r="etat">investi</em></div>
        <div class="score"><small>Tonton (ne fait rien)</small><b data-r="tonton">—</b><em>ronfle</em></div>
        <div class="score"><small>Écart</small><b data-r="ecart">0,0 %</b><em data-r="ordres">0 ordre</em></div>
      </div>
      <div class="cadre-graph"><canvas data-r="graph" width="900" height="380"></canvas></div>
      <div class="depeche" data-r="depeche"><b>DÉPÊCHE</b> — Appuyez sur « Commencer ». Les nouvelles de l'époque tomberont au fil du temps.</div>
      <div class="commandes">
        <button class="btn btn-grand btn-marine" data-r="go">COMMENCER ▶</button>
        <button class="btn btn-grand btn-vendre cache" data-r="bascule">VENDRE</button>
        <span class="vitesse" data-r="vitesse"><button data-v="1" class="actif">×1</button><button data-v="2">×2</button><button data-v="4">×4</button></span>
        <button class="btn" data-r="pause" disabled>Pause</button>
      </div>
      <p class="petit">Astuce : barre d'espace = acheter / vendre.</p>
      <div class="cache" data-r="resultat">
        <hr>
        <div class="verdict"><span class="tampon" data-r="tampon"></span><p class="resultat-texte" data-r="texte"></p></div>
        <div class="defile-x"><table class="donnees" data-r="table"></table></div>
        <div class="partage" data-r="partage"></div>
        <p><button class="btn" data-r="rejouer">Rejouer cette crise</button></p>
      </div>`;
    const R = (n) => racine.querySelector(`[data-r="${n}"]`);

    /* ---------- Pré-calculs ---------- */
    const n = serie.prix.length - 1;
    const ans = (k) => parseInt(serie.dates[k].slice(0, 4), 10);
    const dt = [], rM = [], rC = [], inf = [];
    for (let k = 1; k <= n; k++) {
      const d = (new Date(serie.dates[k]) - new Date(serie.dates[k - 1])) / (365.25 * 86400000);
      const a = ans(k);
      dt.push(d);
      rM.push(serie.prix[k] / serie.prix[k - 1] - 1 + cfg.dividende * d);
      rC.push(((cfg.cash[a] ?? 2) / 100) * d);
      inf.push(cfg.inflation ? ((cfg.inflation[a] ?? 0) / 100) * d : 0);
    }
    const evts = cfg.evenements.map(([d, t]) => ({ d, t, k: serie.dates.findIndex((x) => x >= d) })).filter((e) => e.k >= 0);

    let S, raf, vitesse = 1;

    function init() {
      S = {
        k: 0, en: false, pause: false, fini: false, accu: 0, last: 0,
        mode: "comptant", investi: true, V: cfg.depart, P: cfg.depart, D: 0,
        T: cfg.depart, X: cfg.depart, xOut: false, L: cfg.depart, I: 1,
        hist: [cfg.depart], histT: [cfg.depart], histX: [cfg.depart], cashK: [],
        pic: cfg.depart, pireBaisse: 0, ordres: 0, marge: false, evt: 0
      };
      R("go").classList.remove("cache"); R("bascule").classList.add("cache");
      R("pause").disabled = true; R("resultat").classList.add("cache");
      const opt = R("options"); if (opt) opt.querySelectorAll("input").forEach((i) => (i.disabled = false));
      R("depeche").innerHTML = `<b>DÉPÊCHE</b> — Nous sommes en ${C.mois(serie.dates[0])}. Appuyez sur « Commencer ».`;
      maj(); dessiner(false);
    }

    function demarrer() {
      const opt = R("options");
      if (opt) { S.mode = opt.querySelector("input:checked").value; opt.querySelectorAll("input").forEach((i) => (i.disabled = true)); }
      if (S.mode === "credit") { S.P = 2 * S.V; S.D = S.V; }
      S.en = true; R("go").classList.add("cache"); R("bascule").classList.remove("cache");
      R("pause").disabled = false; S.last = performance.now();
      raf = requestAnimationFrame(boucle);
    }

    function boucle(t) {
      if (S.fini) return;
      const d = t - S.last; S.last = t;
      if (!S.pause) {
        S.accu += d;
        const pas = DUREE_X1 / n / vitesse;
        let bouge = false;
        while (S.accu >= pas && S.k < n) { S.accu -= pas; avancer(); bouge = true; }
        if (bouge) { maj(); dessiner(false); }
        if (S.k >= n) return terminer();
      }
      raf = requestAnimationFrame(boucle);
    }

    function avancer() {
      const k = S.k;
      // Joueur
      if (S.investi && S.V > 0) {
        if (S.mode === "credit") {
          S.P *= 1 + rM[k];
          S.D *= 1 + rC[k] + 0.02 * dt[k];
          S.V = S.P - S.D;
          if (S.V / S.P < SEUIL_MARGE) {
            S.V = Math.max(0, S.V); S.investi = false; S.marge = true; S.P = 0; S.D = 0;
            depeche(serie.dates[k + 1], S.V > 0 ? "APPEL DE MARGE ! Votre courtier a vendu toutes vos positions de force." : "APPEL DE MARGE. Il ne vous reste plus rien.");
          }
        } else S.V *= 1 + rM[k];
      } else S.V *= 1 + rC[k];
      S.cashK.push(!S.investi);
      // Tonton, cousin paniquard, Livret, inflation
      S.T *= 1 + rM[k];
      if (!S.xOut) { S.X *= 1 + rM[k]; if (S.X / Math.max(...S.histX) - 1 <= SEUIL_PANIQUE) S.xOut = true; }
      else S.X *= 1 + rC[k];
      S.L *= 1 + rC[k];
      S.I *= 1 + inf[k];
      S.k++;
      S.hist.push(S.V); S.histT.push(S.T); S.histX.push(S.X);
      S.pic = Math.max(S.pic, S.V);
      S.pireBaisse = Math.min(S.pireBaisse, S.V / S.pic - 1);
      while (S.evt < evts.length && evts[S.evt].k <= S.k) { depeche(evts[S.evt].d, evts[S.evt].t); S.evt++; }
    }

    function depeche(d, t) { R("depeche").innerHTML = `<b>${C.date(d).toUpperCase()}</b> — ${t}`; }

    function basculer() {
      if (!S.en || S.fini || S.pause || S.V <= 0) return;
      if (S.investi) { S.V = S.mode === "credit" ? S.P - S.D : S.V; S.P = 0; S.D = 0; S.investi = false; }
      else { S.investi = true; if (S.mode === "credit") { S.P = 2 * S.V; S.D = S.V; } }
      S.ordres++; maj();
    }

    function maj() {
      R("date").textContent = C.mois(serie.dates[S.k]);
      R("vous").textContent = C.euro(S.V, dev);
      R("tonton").textContent = C.euro(S.T, dev);
      const e = S.V / S.T - 1;
      R("ecart").textContent = C.pct(e, true);
      R("ecart").style.color = e > 0.005 ? "var(--vert)" : e < -0.005 ? "var(--rouge)" : "";
      R("etat").textContent = S.V <= 0 ? "ruiné" : S.investi ? (S.mode === "credit" ? "investi ×2 à crédit" : "investi") : "à l'abri";
      R("ordres").textContent = `${S.ordres} ordre${S.ordres > 1 ? "s" : ""}`;
      const b = R("bascule");
      b.textContent = S.investi ? "VENDRE" : "ACHETER";
      b.className = "btn btn-grand " + (S.investi ? "btn-vendre" : "btn-acheter") + (S.en ? "" : " cache");
      b.disabled = S.V <= 0;
    }

    /* ---------- Graphique (échelle logarithmique) ---------- */
    function dessiner(fin) {
      const c = R("graph"), x = c.getContext("2d"), W = c.width, H = c.height;
      const g = 64, d = 12, h = 14, b = 28;
      x.clearRect(0, 0, W, H);
      const vals = S.hist.concat(S.histT, fin ? S.histX : []).filter((v) => v > 0);
      let mn = Math.min(...vals, cfg.depart * 0.8), mx = Math.max(...vals, cfg.depart * 1.2);
      mn = Math.log(mn * 0.92); mx = Math.log(mx * 1.08);
      const X = (i) => g + (i / n) * (W - g - d);
      const Y = (v) => h + (1 - (Math.log(Math.max(v, 1)) - mn) / (mx - mn)) * (H - h - b);
      // zones à l'abri
      x.fillStyle = "rgba(179,38,30,.10)";
      S.cashK.forEach((cash, i) => { if (cash) x.fillRect(X(i), h, X(i + 1) - X(i) + .5, H - h - b); });
      // grille
      x.font = "13px Georgia, serif"; x.fillStyle = "#666"; x.strokeStyle = "#e5e5e5"; x.lineWidth = 1;
      [0.1, 0.2, 0.3, 0.5, 0.7, 1, 1.5, 2, 3, 5].forEach((m) => {
        const v = cfg.depart * m, y = Y(v);
        if (y < h || y > H - b) return;
        x.beginPath(); x.moveTo(g, y); x.lineTo(W - d, y); x.stroke();
        x.fillText(C.euro(v, dev), 4, y + 4);
      });
      // années
      let an = "";
      serie.dates.forEach((dd, i) => {
        const a = dd.slice(0, 4);
        if (a !== an) { an = a; x.fillStyle = "#666"; x.fillText(a, X(i) + 2, H - 8); x.strokeStyle = "#eee"; x.beginPath(); x.moveTo(X(i), h); x.lineTo(X(i), H - b); x.stroke(); }
      });
      // repères d'événements passés
      x.fillStyle = "#b3261e";
      evts.forEach((e) => { if (e.k <= S.k) x.fillRect(X(e.k) - 1, h, 2, 8); });
      const trace = (arr, col, ep, tir) => {
        x.strokeStyle = col; x.lineWidth = ep; x.setLineDash(tir || []);
        x.beginPath(); arr.forEach((v, i) => (i ? x.lineTo(X(i), Y(v)) : x.moveTo(X(i), Y(v)))); x.stroke(); x.setLineDash([]);
      };
      if (fin) trace(S.histX, "#b3261e", 1.5, [5, 4]);
      trace(S.histT, "#111", 2);
      trace(S.hist, "#1f5fd1", 2.5);
      // légende
      x.font = "13px Georgia, serif";
      const leg = [["#1f5fd1", "Vous"], ["#111", "Tonton"]].concat(fin ? [["#b3261e", "Cousin Paniquard"]] : []);
      let lx = g + 8;
      leg.forEach(([col, t]) => { x.fillStyle = col; x.fillRect(lx, h + 14, 16, 3); x.fillStyle = "#111"; x.fillText(t, lx + 20, h + 19); lx += x.measureText(t).width + 44; });
    }

    /* ---------- Fin ---------- */
    function terminer() {
      S.fini = true; S.en = false; cancelAnimationFrame(raf);
      R("bascule").disabled = true; R("pause").disabled = true;
      dessiner(true);
      const e = S.V / S.T - 1;
      let tampon, classe, texte;
      if (S.V < cfg.depart * 0.05) { tampon = "TOUT PERDU"; classe = ""; texte = S.marge ? "Le crédit vous a achevé : l'appel de marge a liquidé vos positions au pire moment. C'est exactement ce qui a ruiné des milliers d'épargnants en 1929." : "Il ne reste presque rien."; }
      else if (S.ordres === 0 && S.mode === "comptant") { tampon = "SANG-FROID DE TONTON"; classe = "neutre"; texte = "Vous n'avez touché à rien. Vous avez fait exactement comme Tonton, et vous avez traversé la crise."; }
      else if (e > 0.02) { tampon = "SURVÉCU, ET MIEUX QUE TONTON"; classe = "bon"; texte = "Bravo. Mais vous connaissiez déjà la fin de l'histoire… En vrai, personne ne savait."; }
      else if (Math.abs(e) <= 0.02) { tampon = "SURVÉCU, COMME TONTON"; classe = "neutre"; texte = "Autant d'efforts pour finir au même niveau que Tonton."; }
      else if (S.V < cfg.depart * 0.6) { tampon = "LESSIVÉ"; classe = ""; texte = "Vous avez survécu, mais en laissant une grosse partie de vos économies en route."; }
      else { tampon = "SURVÉCU, MAIS TONTON GAGNE"; classe = ""; texte = "Vous vous en sortez, mais Tonton, qui n'a rien fait, finit devant vous."; }
      R("tampon").textContent = tampon; R("tampon").className = "tampon " + classe;
      R("texte").textContent = texte;
      const ligne = (lib, v, note) => `<tr><td>${lib}</td><td class="n">${C.euro(v, dev)}</td><td class="n">${C.pct(v / cfg.depart - 1, true)}</td><td>${note || ""}</td></tr>`;
      R("table").innerHTML = `<tr><th>Stratégie, du ${C.mois(serie.dates[0])} au ${C.mois(serie.dates[n])}</th><th class="n">Valeur finale</th><th class="n">Gain/perte</th><th></th></tr>` +
        ligne("Vous", S.V, `${S.ordres} ordre(s)${S.mode === "credit" ? ", à crédit ×2" : ""}${S.marge ? ", appel de marge" : ""}`) +
        ligne("Tonton (achète et ne bouge plus)", S.T, "dividendes réinvestis") +
        ligne("Cousin Paniquard (vend après −30 %, ne revient jamais)", S.X, S.xOut ? "a paniqué" : "n'a jamais paniqué") +
        ligne("Tout à l'abri (taux sans risque)", S.L, "") +
        `<tr><td>Votre pire baisse subie en cours de route</td><td class="n rouge">${C.pct(S.pireBaisse)}</td><td></td><td>auriez-vous tenu ?</td></tr>` +
        (cfg.inflation ? `<tr><td>Ce qu'il vous reste en pouvoir d'achat de l'époque</td><td class="n">${C.euro(S.V / S.I, dev)}</td><td class="n">${C.pct(S.V / S.I / cfg.depart - 1, true)}</td><td>après inflation</td></tr>` : "");
      const txt = `🇫🇷 ${C.NOM} — ${cfg.titre} : ${tampon}. Moi ${C.pct(S.V / cfg.depart - 1, true)}, Tonton ${C.pct(S.T / cfg.depart - 1, true)}. Auriez-vous survécu ?`;
      C.partage(R("partage"), { titre: C.NOM + " — " + cfg.titre, texte: txt, url: C.lienResultat({ t: txt }), libelle: "Partager mon résultat :" });
      R("resultat").classList.remove("cache");
      setTimeout(() => R("resultat").scrollIntoView({ behavior: "smooth", block: "start" }), 300);
    }

    R("go").addEventListener("click", demarrer);
    R("bascule").addEventListener("click", basculer);
    R("pause").addEventListener("click", () => { S.pause = !S.pause; R("pause").textContent = S.pause ? "Reprendre" : "Pause"; R("bascule").disabled = S.pause; });
    R("rejouer").addEventListener("click", () => { init(); racine.scrollIntoView({ behavior: "smooth" }); });
    R("vitesse").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      vitesse = +b.dataset.v; R("vitesse").querySelectorAll("button").forEach((y) => y.classList.toggle("actif", y === b));
    }));
    document.addEventListener("keydown", (ev) => {
      if (ev.code !== "Space" || ev.target.closest("input,textarea,button")) return;
      ev.preventDefault();
      if (!S.en && !S.fini) demarrer(); else basculer();
    });
    init();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const j = document.getElementById("jeu");
    if (j && j.dataset.crise) monter(j);
  });
})();
