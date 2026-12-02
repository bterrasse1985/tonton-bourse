# Tonton Bourse — Survivre à la crise

Site statique (HTML/CSS/JS, sans serveur ni base de données), responsive mobile.

## Mise en route
1. `pip install yfinance pandas`
2. `python outils/recuperer_donnees.py` → crée `donnees/` (vraies séries : crises, jeu Battez Tonton, cours live)
3. Ouvrir `index.html`, ou déposer le dossier chez un hébergeur (OVH, Netlify, GitHub Pages…)

Sans l'étape 2 : les crises utilisent des courbes reconstituées (approximatives, signalées),
le jeu « Battez Tonton » et le portefeuille live tournent en mode démo (signalé).

## Mise à jour quotidienne des cours (portefeuille live)
- Sur GitHub : la tâche `.github/workflows/maj-donnees.yml` lance `--live` chaque soir de semaine.
- Ailleurs : programmer `python outils/recuperer_donnees.py --live` (cron) puis republier `donnees/live.js`.

## Renommer le site
Tout le nom est centralisé : modifier `NOM`, `DEVISE` et `URL` en haut de `outils/gabarit.py`, puis `python outils/construire.py`.
(Penser à remplacer aussi `assets/img/og-image.jpg` et le favicon si le logo change.)

## Modifier les textes
Textes des crises : `outils/contenu_crises.py` · autres pages : `outils/construire.py` · en-tête/pied : `outils/gabarit.py`
Puis : `python outils/construire.py` (régénère toutes les pages .html).

## À compléter avant publication
- Mentions légales, Qui sommes-nous, Contact, Confidentialité : rechercher « [À COMPLÉTER] »
- Adresse e-mail dans le script du formulaire de contact (outils/construire.py)
- Taux du Livret A dans `assets/js/live.js` (TAUX_LIVRET_A) quand il change

## Publicité
Emplacements réservés : `<div class="pub ...">` (bannière haut, milieu d'article, carré colonne).
Avant d'activer des pubs : bandeau de consentement cookies (CNIL) + mise à jour de confidentialite.html.
