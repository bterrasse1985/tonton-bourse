/* =========================================================
   TONTON BOURSE — fonctions communes à toutes les pages
   (date du jour, partage, défis reçus, citation du jour)
   ========================================================= */
(function () {
  "use strict";
  // Adresse publique du site, utilisée dans les liens de partage
  // quand on ouvre les fichiers en local. À adapter si le domaine change.
  const SITE_URL = window.SITE_URL || "https://tontonbourse.fr/";

  const Commun = {};
  Commun.NOM = window.SITE_NOM || "Tonton Bourse";
  Commun.$ = (id) => document.getElementById(id);
  Commun.euro = (v, devise) => Math.round(v).toLocaleString("fr-FR") + " " + (devise || "€");
  Commun.pct = (x, signe) => (signe && x > 0 ? "+" : "") + (x * 100).toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " %";
  Commun.date = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  Commun.mois = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  Commun.lire = (cle, def) => { try { return JSON.parse(localStorage.getItem(cle)) ?? def; } catch (e) { return def; } };
  Commun.ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* navigation privée */ } };

  /* ---------- URL de la page (publique) ---------- */
  Commun.urlPage = function () {
    if (location.protocol === "file:") return SITE_URL + location.pathname.split("/").pop();
    return location.origin + location.pathname;
  };

  /* ---------- Encodage d'un résultat dans un lien ---------- */
  const enc = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, "");
  const dec = (s) => JSON.parse(decodeURIComponent(escape(atob(s))));
  Commun.lienResultat = (res) => Commun.urlPage() + "?defi=" + encodeURIComponent(enc(res));

  /* ---------- Boutons de partage ----------
     el : conteneur ; o = { titre, texte, url } */
  Commun.partage = function (el, o) {
    if (!el) return;
    const url = o.url || Commun.urlPage();
    const texte = o.texte || document.title;
    const u = encodeURIComponent(url), t = encodeURIComponent(texte);
    const liens = [
      ["WhatsApp", `https://wa.me/?text=${t}%20${u}`],
      ["X", `https://twitter.com/intent/tweet?text=${t}&url=${u}`],
      ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`],
      ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
      ["E-mail", `mailto:?subject=${encodeURIComponent(o.titre || Commun.NOM)}&body=${t}%0A%0A${u}`]
    ];
    el.innerHTML = `<span>${o.libelle || "Partager :"}</span>` +
      liens.map(([n, h]) => `<a href="${h}" target="_blank" rel="noopener">${n}</a>`).join("") +
      `<button type="button" data-copier>Copier le lien</button>` +
      (navigator.share ? `<button type="button" data-natif>Autres…</button>` : "");
    el.querySelector("[data-copier]").addEventListener("click", async (e) => {
      try { await navigator.clipboard.writeText(texte + "\n" + url); e.target.textContent = "Lien copié ✓"; }
      catch (err) { window.prompt("Copiez ce lien :", url); }
      setTimeout(() => (e.target.textContent = "Copier le lien"), 2000);
    });
    const natif = el.querySelector("[data-natif]");
    if (natif) natif.addEventListener("click", () => navigator.share({ title: o.titre, text: texte, url }).catch(() => {}));
  };

  /* ---------- Affichage d'un défi reçu (?defi=...) ---------- */
  Commun.defiRecu = function () {
    const p = new URLSearchParams(location.search).get("defi");
    const el = Commun.$("defi-recu");
    if (!p || !el) return null;
    try {
      const r = dec(p);
      el.classList.remove("cache");
      el.innerHTML = `<b>On vous lance un défi !</b><br>${r.t}<br><span class="petit">À vous de jouer ci-dessous : ferez-vous mieux ?</span>`;
      return r;
    } catch (e) { return null; }
  };

  /* ---------- Citations (texte original ou traduction) ---------- */
  Commun.CITATIONS = [
    ["Les cours des actions ont atteint ce qui ressemble à un plateau durablement élevé.", "Irving Fisher, économiste, octobre 1929 — quelques jours avant le krach"],
    ["C'est quand la mer se retire qu'on découvre qui se baignait sans maillot.", "Warren Buffett, lettre aux actionnaires de Berkshire Hathaway, 2001 (traduction)"],
    ["Soyez craintif quand les autres sont avides, et avide quand les autres sont craintifs.", "Warren Buffett, lettre aux actionnaires, 1986 (traduction)"],
    ["Achetez des actions, prenez des somnifères et ne regardez plus les cours. Après beaucoup d'années, vous serez riche.", "Attribuée à André Kostolany"],
    ["Tant que la musique joue, il faut se lever et danser. Nous dansons encore.", "Chuck Prince, PDG de Citigroup, juillet 2007 (traduction)"],
    ["Bien plus d'argent a été perdu par des investisseurs qui se préparaient à des corrections que dans les corrections elles-mêmes.", "Attribuée à Peter Lynch (traduction)"],
    ["Il n'y a pas de moyen plus subtil ni plus sûr de renverser les bases d'une société que de corrompre sa monnaie.", "John Maynard Keynes, Les Conséquences économiques de la paix, 1919 (traduction)"],
    ["Exubérance irrationnelle.", "Alan Greenspan, président de la Fed, discours du 5 décembre 1996"],
    ["Les quatre mots les plus dangereux en investissement : « cette fois, c'est différent ».", "Attribuée à Sir John Templeton (traduction)"]
  ];
  Commun.citationDuJour = function (el) {
    if (!el) return;
    const j = Math.floor(Date.now() / 86400000);
    const [txt, auteur] = Commun.CITATIONS[j % Commun.CITATIONS.length];
    el.innerHTML = `« ${txt} »<footer>${auteur}</footer>`;
  };


  /* ---------- Bandeau « marchés » sous les rubriques ----------
     Vrais cours si donnees/live.js est présent, sinon « mémoire des krachs ». */
  Commun.bandeauMarches = function (el) {
    if (!el) return;
    const L = window.LIVE;
    const ok = L && L.actifs && L.actifs.cac40 && L.actifs.cac40.prix.length > 1;
    if (ok) {
      const lignes = [["cac40", "CAC 40"], ["stoxx50", "Euro Stoxx 50"], ["sp500", "S&P 500"], ["or", "Or €/once"], ["lvmh", "LVMH"], ["totalenergies", "TotalEnergies"]];
      el.innerHTML = `<span class="lib">Clôture ${Commun.date(L.actifs.cac40.dates.slice(-1)[0])}</span>` + lignes.filter(([id]) => L.actifs[id]).map(([id, n]) => {
        const p = L.actifs[id].prix, v = p[p.length - 1], r = v / p[p.length - 2] - 1;
        return `<span><b>${n}</b>${v.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} <span class="${r >= 0 ? "hausse" : "baisse"}">${r >= 0 ? "▲" : "▼"} ${Commun.pct(Math.abs(r))}</span></span>`;
      }).join("");
    } else {
      const k = [["1929", "−89 %", "crise-1929.html"], ["Weimar 1923", "×470 Mds", "crise-weimar.html"], ["1973", "−48 %", "crise-chocs-petroliers.html"], ["2000", "−65 %", "crise-bulle-internet.html"], ["2008", "−59 %", "crise-2008.html"], ["2020", "−39 %", "crise-covid.html"]];
      el.innerHTML = `<span class="lib">La mémoire des krachs</span>` + k.map(([a, c, h]) => `<a href="${h}"><b>${a}</b><span class="baisse">▼ ${c}</span></a>`).join("");
    }
  };

  /* ---------- Tableau « Les marchés » de la une ---------- */
  Commun.tableauMarches = function (el) {
    if (!el) return;
    const L = window.LIVE;
    if (L && L.actifs && L.actifs.cac40) {
      const lignes = [["cac40", "CAC 40"], ["stoxx50", "Euro Stoxx 50"], ["sp500", "S&P 500"], ["or", "Or (€/once)"]];
      el.innerHTML = `<tr><td><b>Indice</b></td><td><b>Clôture</b></td><td><b>Jour</b></td><td><b>1 an</b></td></tr>` + lignes.filter(([id]) => L.actifs[id]).map(([id, n]) => {
        const p = L.actifs[id].prix, v = p[p.length - 1], j = v / p[p.length - 2] - 1, a = v / p[Math.max(0, p.length - 253)] - 1;
        const c = (x) => `<span class="${x >= 0 ? "hausse" : "baisse"}">${Commun.pct(x, true)}</span>`;
        return `<tr><td>${n}</td><td>${v.toLocaleString("fr-FR", { maximumFractionDigits: 0 })}</td><td>${c(j)}</td><td>${c(a)}</td></tr>`;
      }).join("");
    } else {
      el.innerHTML = `<tr><td><b>Crise</b></td><td><b>Chute</b></td><td><b>Retour</b></td></tr>
        <tr><td><a href="crise-1929.html">1929</a></td><td class="baisse">−89 %</td><td>25 ans</td></tr>
        <tr><td><a href="crise-chocs-petroliers.html">1973</a></td><td class="baisse">−48 %</td><td>7 ans</td></tr>
        <tr><td><a href="crise-bulle-internet.html">2000</a></td><td class="baisse">−65 %</td><td>+ de 10 ans</td></tr>
        <tr><td><a href="crise-2008.html">2008</a></td><td class="baisse">−59 %</td><td>plusieurs années</td></tr>
        <tr><td><a href="crise-covid.html">2020</a></td><td class="baisse">−39 %</td><td>1 an</td></tr>`;
      const t = document.getElementById("titre-marches"); if (t) t.textContent = "Le tableau noir des krachs";
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    Commun.tableauMarches(Commun.$("tableau-marches"));
    Commun.bandeauMarches(Commun.$("marches"));
    const d = Commun.$("date-jour");
    if (d) d.textContent = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    Commun.citationDuJour(Commun.$("citation-jour"));
    document.querySelectorAll(".partage[data-auto]").forEach((el) => Commun.partage(el, { titre: document.title, texte: el.dataset.texte || document.title }));
    Commun.defiRecu();
  });

  window.Commun = Commun;
})();
