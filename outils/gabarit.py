"""Gabarit commun (barre, manchette, rubriques, bandeau marchés, pied de page)."""

# ======== IDENTITÉ DU SITE : changer ici pour renommer tout le site ========
NOM = "Tonton Bourse"
DEVISE = "Le quotidien de ceux qui veulent survivre aux krachs"
URL = "https://bterrasse1985.github.io/tonton-bourse/"
# ===========================================================================

MENU = [
    ("index.html", "À la une"),
    ("crise-1929.html", "1929"),
    ("crise-weimar.html", "Weimar"),
    ("crise-chocs-petroliers.html", "Chocs pétroliers"),
    ("crise-bulle-internet.html", "Bulle Internet"),
    ("crise-2008.html", "2008"),
    ("crise-covid.html", "Covid"),
    ("portefeuille-live.html", "Marchés live"),
    ("jeu-tonton.html", "Battez Tonton"),
]

PIED = [
    ("qui-sommes-nous.html", "Qui sommes-nous ?"),
    ("contact.html", "Contact"),
    ("mentions-legales.html", "Mentions légales"),
    ("confidentialite.html", "Confidentialité et cookies"),
    ("avertissement.html", "Avertissement"),
    ("plan-du-site.html", "Plan du site"),
]

COLONNE_DEFAUT = """      <p class="titre-section" style="margin-top:0">Les plus lus</p>
      <ol class="plus-lus">
        <li><a href="crise-1929.html">1929 : comment le crédit a ruiné les spéculateurs</a></li>
        <li><a href="crise-weimar.html">Weimar : quand ne rien faire était la pire stratégie</a></li>
        <li><a href="crise-2008.html">2008 : la meilleure séance du CAC 40 en pleine panique</a></li>
        <li><a href="crise-covid.html">Covid : le krach le plus rapide de l'histoire</a></li>
        <li><a href="portefeuille-live.html">Votre épargne passerait-elle le crash-test ?</a></li>
      </ol>
      <div class="pub pub-carre" data-emplacement="colonne"></div>
      <p class="titre-section">La citation du jour</p>
      <blockquote class="citation" id="citation-jour"></blockquote>
      <p class="titre-section">Le jeu</p>
      <p><a href="jeu-tonton.html"><b>Battez Tonton</b></a> — Deux années secrètes de Bourse de Paris, un seul bouton. Tonton ne vend jamais. Et vous ?</p>"""


def page(fichier, titre, description, corps, scripts=(), colonne=None, partage_texte=None, pleine_largeur=False):
    menu = "\n    ".join(
        f'<a href="{h}"{" aria-current=\"page\"" if h == fichier else ""}>{t}</a>' for h, t in MENU
    )
    pied = "\n        ".join(f'<a href="{h}">{t}</a>' for h, t in PIED)
    js = "\n".join(f'<script src="{s}"></script>' for s in scripts)
    colonne = COLONNE_DEFAUT if colonne is None else colonne
    partage = partage_texte or titre
    if pleine_largeur:
        contenu = f"""  <main>
{corps}
    <div class="partage" data-auto data-texte="{partage}"></div>
  </main>"""
    else:
        contenu = f"""  <div class="grille">
    <main>
{corps}
      <div class="partage" data-auto data-texte="{partage}"></div>
    </main>
    <aside>
{colonne}
    </aside>
  </div>"""
    return f"""<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{titre}</title>
  <meta name="description" content="{description}">
  <meta name="theme-color" content="#fff1e5">
  <link rel="icon" type="image/png" href="assets/img/favicon.png">
  <link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
  <meta property="og:site_name" content="{NOM}">
  <meta property="og:title" content="{titre}">
  <meta property="og:description" content="{description}">
  <meta property="og:image" content="{URL}assets/img/og-image.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="assets/css/site.css">
  <script>window.SITE_NOM = {NOM!r}; window.SITE_URL = {URL!r};</script>
</head>
<body>
<div class="page">
  <div class="barre-haut"><span id="date-jour"></span><span>Édition France</span></div>
  <header class="manchette">
    <a class="titre-journal" href="index.html"><span>{NOM}</span></a>
    <p class="devise">{DEVISE}</p>
  </header>
  <div class="filets"></div>
  <nav class="menu" aria-label="Rubriques">
    {menu}
  </nav>
  <div class="marches" id="marches" aria-label="Marchés"></div>

  <div class="pub pub-banniere" data-emplacement="haut"></div>

{contenu}
</div>

<footer class="pied">
  <div class="interieur">
    <div class="nom-pied">{NOM}</div>
    <div class="liens">
        {pied}
    </div>
    <p>Site pédagogique sur l'histoire des crises financières. Les jeux et contenus ne constituent pas un conseil en investissement. Les performances passées ne préjugent pas des performances futures.</p>
    <p>© 2026 {NOM}</p>
  </div>
</footer>
<script src="donnees/live.js" onerror="void 0"></script>
<script src="assets/js/commun.js"></script>
{js}
</body>
</html>
"""
