"""
TONTON BOURSE — génère toutes les pages HTML du site.
Modifiez les textes dans contenu_crises.py ou ici, puis lancez :
    python outils/construire.py
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gabarit import page, NOM  # noqa: E402
from contenu_crises import CRISES  # noqa: E402

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS_CRISE = ["donnees/crises.js", "assets/js/crises-donnees.js", "assets/js/jeu-crise.js"]


def ecrire(nom, html):
    with open(os.path.join(RACINE, nom), "w", encoding="utf-8") as f:
        f.write(html)
    print("  ✔", nom)


# =========================================================
# ACCUEIL
# =========================================================
def accueil():
    def carte(c):
        deck = c["chapo"].split(". ")[0].rstrip(".") + "."
        return f"""      <div>
        <a href="{c['fichier']}" style="border:0"><figure class="illus"><img src="assets/img/crise-{c['id']}.jpg" alt="" loading="lazy" width="1000" height="667"></figure></a>
        <p class="rubrique">{c['annee']}</p>
        <h3 class="titre-art"><a href="{c['fichier']}">{c['titre']}</a></h3>
        <p class="chiffre-cle">{c['choc']}</p>
        <p class="chiffre-legende">{c['choc_legende']}</p>
        <p class="chapeau">{deck}</p>
        <a class="lien-jeu" href="{c['fichier']}#jouer">Auriez-vous survécu ? Jouer →</a>
      </div>"""
    cartes = "\n".join(carte(c) for c in CRISES)
    corps = f"""    <div id="defi-recu" class="defi-recu cache"></div>
    <div class="une">
      <div>
        <p class="rubrique">Dossier · Survivre à la crise</p>
        <h1 class="titre-une"><a href="crise-1929.html">Auriez-vous survécu aux six plus grands krachs de l'histoire ?</a></h1>
        <p class="chapeau">De 1929 au Covid, en passant par l'hyperinflation allemande : revivez chaque crise avec les données de l'époque, un seul bouton, et un adversaire redoutable qui ne fait rien.</p>
        <figure class="illus"><img src="assets/img/crise-1929.jpg" alt="Foule inquiète devant la Bourse de New York en 1929" width="1000" height="667"><figcaption>Wall Street, octobre 1929. Illustration : {NOM}.</figcaption></figure>
        <p class="lettrine">Chaque génération croit que « cette fois, c'est différent ». Chaque génération finit par découvrir son krach. Ceux de 1929 achetaient à crédit, ceux de 2000 achetaient des promesses, ceux de 2008 achetaient sans savoir. Tous ont dû choisir, au pire moment, entre vendre et tenir.</p>
        <p>Ici, c'est à vous de choisir. <b>Vendez</b> pour vous mettre à l'abri, <b>rachetez</b> pour revenir. En face, Tonton Gérard a tout investi le premier jour et n'y touche plus. Qui finit devant ? La réponse n'est pas toujours celle qu'on croit : à Weimar, ne rien faire était la pire des stratégies.</p>
        <p class="lien-jeu"><a href="crise-1929.html#jouer">Commencer par 1929 →</a></p>
      </div>
      <div>
        <div class="encadre" style="margin-top:0">
          <p class="rubrique" id="titre-marches">Les marchés</p>
          <table class="donnees-marche" id="tableau-marches"></table>
          <p class="petit" style="margin:8px 0 0"><a href="portefeuille-live.html">Crash-test de votre portefeuille →</a></p>
        </div>
        <p class="titre-section">L'éditorial de Tonton</p>
        <div class="opinion">
          <img src="assets/img/embleme.png" alt="Tonton Gérard dans son fauteuil" width="74" height="74">
          <div><p class="auteur">Tonton Gérard</p>
          <h3 class="titre-art" style="margin-top:2px">« J'ai traversé tous les krachs dans mon fauteuil »</h3></div>
        </div>
        <p style="font-size:.95rem">Tout le monde me demande quand vendre. Je réponds toujours la même chose : je ne sais pas, et vous non plus. Ce que je sais, c'est que je n'ai jamais emprunté pour acheter, que j'ai toujours gardé de quoi voir venir, et que les plus belles journées de Bourse arrivent quand tout le monde a déjà fui. Alors je reste assis.</p>
        <p class="titre-section">Se préparer</p>
        <ul class="liste-titres">
          <li><a href="portefeuille-live.html">Votre épargne passerait-elle le crash-test des grandes crises ?</a></li>
          <li><a href="jeu-tonton.html">Battez Tonton : deux années secrètes de Bourse de Paris</a></li>
          <li><a href="crise-weimar.html">Inflation : pourquoi le livret ne protège pas de tout</a></li>
        </ul>
      </div>
    </div>

    <p class="titre-section">Les grandes crises</p>
    <div class="cols-3">
{cartes}
    </div>

    <div class="pub pub-banniere" data-emplacement="milieu"></div>

    <p class="titre-section">Se préparer à la prochaine crise</p>
    <div class="cols-2">
      <div>
        <p class="rubrique">Marchés live</p>
        <h3 class="titre-art"><a href="portefeuille-live.html">Composez votre portefeuille avec les cours du jour, et faites-le passer au crash-test</a></h3>
        <p class="chapeau">100 000 € fictifs à répartir entre le CAC 40, les grandes valeurs françaises, l'or et le Livret A. Suivez-le face à Tonton, et voyez ce qu'il deviendrait si 1929, 2000 ou 2008 recommençaient demain.</p>
      </div>
      <div>
        <p class="rubrique">Le jeu</p>
        <h3 class="titre-art"><a href="jeu-tonton.html">Battez Tonton : savez-vous vraiment « timer » le marché ?</a></h3>
        <p class="chapeau">Deux années secrètes de vraie Bourse de Paris, tirées au hasard. Défi du jour, Tour de France en dix étapes et audit des 1 000 pigeons pour départager le talent de la chance.</p>
      </div>
    </div>

    <p class="titre-section">Ce que disent les chiffres</p>
    <div class="cols-4">
      <div class="anecdote"><b>Le pari à un million</b>En 2008, Warren Buffett parie qu'un simple fonds indiciel battra, sur dix ans et après frais, des fonds spéculatifs choisis par des professionnels. Résultat : environ +126 % pour l'indice, autour de +36 % en moyenne pour les fonds.</div>
      <div class="anecdote"><b>Les pros battus</b>Depuis plus de vingt ans, les études SPIVA de S&amp;P montrent que, sur quinze ans, une très large majorité des fonds gérés activement fait moins bien que son indice.</div>
      <div class="anecdote"><b>Trop de clics</b>Barber et Odean (2000) ont étudié plus de 66 000 foyers américains : les investisseurs les plus actifs obtiennent les moins bons résultats.</div>
      <div class="anecdote"><b>Le piège du retour</b>La plus forte hausse de l'histoire du CAC 40, environ +11 %, date du 13 octobre 2008, en pleine panique. Pour en profiter, il fallait être resté.</div>
    </div>

    <blockquote class="exergue">« Achetez des actions, prenez des somnifères et ne regardez plus les cours. Après beaucoup d'années, vous serez riche. »<footer>Attribuée à André Kostolany</footer></blockquote>
    <div class="cols-3">
      <blockquote class="citation">« C'est quand la mer se retire qu'on découvre qui se baignait sans maillot. »<footer>Warren Buffett, 2001 (traduction)</footer></blockquote>
      <blockquote class="citation">« Les quatre mots les plus dangereux en investissement : cette fois, c'est différent. »<footer>Attribuée à Sir John Templeton</footer></blockquote>
      <blockquote class="citation">« Tant que la musique joue, il faut se lever et danser. »<footer>Chuck Prince, Citigroup, juillet 2007 (traduction)</footer></blockquote>
    </div>
"""
    ecrire("index.html", page("index.html", f"{NOM} — Survivre à la crise",
                              "Revivez les grandes crises financières (1929, Weimar, chocs pétroliers, bulle Internet, 2008, Covid) et testez-vous : auriez-vous survécu ?",
                              corps, partage_texte=f"{NOM} — Auriez-vous survécu aux grandes crises financières ?", pleine_largeur=True))


# =========================================================
# PAGES DE CRISES
# =========================================================
def crise(c, i):
    prec = CRISES[i - 1] if i > 0 else None
    suiv = CRISES[i + 1] if i < len(CRISES) - 1 else None
    paras = c["contexte"]
    contexte = f'      <p class="lettrine">{paras[0]}</p>\n' + "\n".join(f"      <p>{p}</p>" for p in paras[1:])
    t0, a0 = c["citations"][0]
    exergue = f'      <blockquote class="exergue">« {t0} »<footer>{a0}</footer></blockquote>'
    chrono = "\n".join(f"        <tr><td style=\"white-space:nowrap\"><b>{d}</b></td><td>{t}</td></tr>" for d, t in c["chronologie"])
    chiffres = "\n".join(f"        <tr><td>{a}</td><td class=\"n\"><b>{b}</b></td></tr>" for a, b in c["chiffres"])
    lecons = "\n".join(f"        <li>{l}</li>" for l in c["lecons"])
    anecd = "\n".join(f'      <div class="anecdote"><b>{t}</b>{x}</div>' for t, x in c["anecdotes"])
    cit = "\n".join(f'      <blockquote class="citation">« {t} »<footer>{a}</footer></blockquote>' for t, a in c["citations"][1:])
    if c["jeu"] == "weimar":
        jeu, scripts = '<div class="jeu" id="jeu-weimar"></div>', ["assets/js/jeu-weimar.js"]
    else:
        jeu, scripts = f'<div class="jeu" id="jeu" data-crise="{c["id"]}"></div>', JS_CRISE
    mots = sum(len(p.split()) for p in paras + c["lecons"]) + 200
    nav = '      <p class="petit">' + (f'← <a href="{prec["fichier"]}">{prec["titre"]}</a>' if prec else "") + \
          (" &nbsp;·&nbsp; " if prec and suiv else "") + (f'<a href="{suiv["fichier"]}">{suiv["titre"]}</a> →' if suiv else "") + "</p>"
    corps = f"""      <article class="texte">
      <p class="surtitre">Les grandes crises · {c['annee']}</p>
      <h1>{c['titre']}</h1>
      <p class="chapo">{c['chapo']}</p>
      <div class="signature"><span>Par <b>la rédaction</b></span><span>Lecture : {max(4, round(mots / 220))} min · <a href="#jouer">Aller au jeu ↓</a></span></div>
      </article>
      <figure class="illus"><img src="assets/img/crise-{c['id']}.jpg" alt="" width="1000" height="667"><figcaption>Illustration : {NOM}.</figcaption></figure>
      <div id="defi-recu" class="defi-recu cache"></div>
      <article class="texte">
      <h2>Ce qui s'est passé</h2>
{contexte}
{exergue}

      <h2>Les dates clés</h2>
      <div class="defile-x"><table class="donnees">
        <tr><th>Date</th><th>Événement</th></tr>
{chrono}
      </table></div>

      <h2>En chiffres</h2>
      <table class="donnees">
{chiffres}
      </table>
      </article>

      <div class="pub pub-banniere" data-emplacement="article"></div>

      <p class="titre-section" id="jouer">Le jeu</p>
      {jeu}

      <article class="texte">
      <h2>Les leçons pour votre épargne</h2>
      <ul>
{lecons}
      </ul>

      <h2>Anecdotes</h2>
{anecd}
{('      <h2>Ils l' + "'" + 'ont dit</h2>' + chr(10) + cit) if cit else ''}

      <p class="petit"><b>Sources et repères :</b> {c['sources']} Chiffres arrondis.</p>
{nav}
      </article>"""
    ecrire(c["fichier"], page(c["fichier"], f"{c['titre']} — {NOM}", c["chapo"][:155], corps,
                              scripts=scripts, partage_texte=f"{c['titre']} : auriez-vous survécu ? — {NOM}"))


# =========================================================
# JEUX
# =========================================================
def jeu_tonton():
    donnees = [f"donnees/{x}.js" for x in ["cac40", "airliquide", "totalenergies", "loreal", "lvmh", "sanofi", "or"]]
    corps = """      <p class="surtitre">Jeu</p>
      <h1>Battez Tonton</h1>
      <p class="chapo">10 000 €, une période secrète de vraie Bourse de Paris, un seul bouton. Tonton achète le premier jour, enfile ses charentaises et ne vend jamais. Pouvez-vous faire mieux ?</p>
      <div id="defi-recu" class="defi-recu cache"></div>
      <div id="jeu-tonton"></div>
      <h2>Les règles</h2>
      <ul>
        <li><b>Partie libre</b> : une période tirée au hasard à chaque partie.</li>
        <li><b>Défi du jour</b> : la même période pour tous les joueurs ce jour-là. Partagez votre ticket et comparez avec vos amis (attention : la date est celle de votre appareil, et il faut choisir le même placement).</li>
        <li><b>Tour de France</b> : dix étapes, votre cagnotte passe d'une étape à l'autre. Battez Tonton au classement général pour décrocher le maillot jaune.</li>
        <li>Quand vous vendez, votre argent rapporte le taux du Livret A. Le CAC 40 étant publié hors dividendes, on lui ajoute environ 3 % par an. Pas de frais, pas d'impôts.</li>
        <li><b>Tampons</b> : Tonton gagne · Match nul (±2 %) · Coup de bol (vous gagnez, mais des pigeons au hasard aussi) · Coup de maître (vous battez 90 % des pigeons) · Sagesse de Tonton (vous n'avez touché à rien).</li>
      </ul>"""
    ecrire("jeu-tonton.html", page("jeu-tonton.html", "Battez Tonton — le jeu de market timing — " + NOM,
                                   "Deux années secrètes de vraie Bourse de Paris, un seul bouton. Battez Tonton, qui achète et ne vend jamais.",
                                   corps, scripts=donnees + ["assets/js/jeu-tonton.js"],
                                   partage_texte="Battez Tonton si vous pouvez ! — " + NOM))


def live():
    corps = """      <p class="surtitre">Se préparer à la prochaine crise</p>
      <h1>Portefeuille live et crash-test</h1>
      <p class="chapo">Composez un portefeuille fictif de 100 000 € avec les cours actuels, suivez-le jour après jour face à Tonton, et découvrez ce qu'il deviendrait si une grande crise du passé recommençait demain.</p>
      <div id="defi-recu" class="defi-recu cache"></div>
      <div id="live"></div>
      <h2>Se préparer, concrètement</h2>
      <p>Les crises passées ne disent pas quand viendra la prochaine, mais elles montrent ce qui aide à la traverser :</p>
      <ul>
        <li><b>Une épargne de précaution</b> disponible, pour ne jamais être obligé de vendre au plus bas.</li>
        <li><b>Pas de crédit pour investir en Bourse</b> : c'est l'effet de levier qui a ruiné les spéculateurs de 1929.</li>
        <li><b>Un horizon long</b> pour l'argent placé en actions : plusieurs années, parfois plus de dix, ont été nécessaires pour se remettre.</li>
        <li><b>De la diversification</b> : actions de plusieurs pays et secteurs, épargne sûre, éventuellement un peu d'or. Krach et inflation n'appellent pas les mêmes protections.</li>
        <li><b>Une règle écrite à l'avance</b> (par exemple rééquilibrer une fois par an) plutôt que des décisions prises dans la panique.</li>
      </ul>
      <p class="petit">Ce portefeuille est entièrement fictif et enregistré uniquement dans votre navigateur. Il ne constitue pas un conseil en investissement.</p>"""
    ecrire("portefeuille-live.html", page("portefeuille-live.html", "Portefeuille live et crash-test — " + NOM,
                                          "Portefeuille fictif avec les cours actuels et crash-test face aux grandes crises historiques.",
                                          corps, scripts=["assets/js/live.js"],
                                          partage_texte="Votre épargne survivrait-elle à la prochaine crise ? — " + NOM))


# =========================================================
# PAGES INSTITUTIONNELLES
# =========================================================
A_COMPLETER = '<span class="rouge">[À COMPLÉTER]</span>'


def institution():
    pages = {
        "qui-sommes-nous.html": ("Qui sommes-nous ?", f"""      <h1>Qui sommes-nous ?</h1>
      <p class="chapo">{NOM} est un site pédagogique, indépendant et gratuit, consacré à l'histoire des crises financières.</p>
      <p>Nous sommes partis d'une idée simple : on comprend mieux une crise quand on la vit. Lire que la Bourse a perdu 89 % entre 1929 et 1932 est une chose ; voir son épargne fondre semaine après semaine, en se demandant s'il faut vendre, en est une autre.</p>
      <p>Chaque page raconte une grande crise et propose un jeu fondé sur les données de l'époque. Votre adversaire, Tonton Gérard, incarne l'investisseur patient qui ne touche à rien. Il ne gagne pas toujours, mais il gagne souvent.</p>
      <h2>Nos principes</h2>
      <ul>
        <li><b>Des faits sourcés</b> : chiffres arrondis, sources indiquées sur chaque page, données de marché publiques.</li>
        <li><b>De la pédagogie, pas de conseil</b> : nous ne vendons aucun produit financier et ne recommandons aucun placement.</li>
        <li><b>Pas de compte, pas de collecte</b> : vos parties restent dans votre navigateur.</li>
      </ul>
      <h2>L'équipe</h2>
      <p>{A_COMPLETER} : présentez ici l'équipe ou l'auteur du site.</p>
      <p>Une erreur, une idée de crise à ajouter ? <a href="contact.html">Écrivez-nous</a>.</p>"""),
        "contact.html": ("Contact", f"""      <h1>Contact</h1>
      <p>Une question, une erreur à signaler, une proposition de partenariat ou de publicité ? Écrivez-nous.</p>
      <p>Adresse électronique : {A_COMPLETER} (par exemple contact@tontonbourse.fr)</p>
      <form class="contact" id="form-contact">
        <label for="c-nom">Votre nom</label><input id="c-nom" required>
        <label for="c-objet">Objet</label>
        <select id="c-objet"><option>Question</option><option>Signaler une erreur</option><option>Publicité / partenariat</option><option>Presse</option><option>Autre</option></select>
        <label for="c-msg">Message</label><textarea id="c-msg" required></textarea>
        <p><button class="btn btn-marine" type="submit">Envoyer</button></p>
        <p class="petit">Le formulaire ouvre votre messagerie : aucune donnée n'est enregistrée sur le site.</p>
      </form>
      <script>
        document.getElementById("form-contact").addEventListener("submit", function (e) {{
          e.preventDefault();
          var a = "contact@tontonbourse.fr"; // À REMPLACER par votre adresse
          var s = "[{NOM}] " + document.getElementById("c-objet").value;
          var b = document.getElementById("c-msg").value + "\\n\\n— " + document.getElementById("c-nom").value;
          location.href = "mailto:" + a + "?subject=" + encodeURIComponent(s) + "&body=" + encodeURIComponent(b);
        }});
      </script>"""),
        "mentions-legales.html": ("Mentions légales", f"""      <h1>Mentions légales</h1>
      <p class="petit">Informations prévues par la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie numérique (LCEN).</p>
      <h2>Éditeur du site</h2>
      <p>Nom ou raison sociale : {A_COMPLETER}<br>Forme juridique et capital (le cas échéant) : {A_COMPLETER}<br>Adresse : {A_COMPLETER}<br>SIREN / RCS (le cas échéant) : {A_COMPLETER}<br>Adresse électronique : {A_COMPLETER}<br>Directeur de la publication : {A_COMPLETER}</p>
      <h2>Hébergeur</h2>
      <p>Nom : {A_COMPLETER}<br>Adresse : {A_COMPLETER}<br>Téléphone : {A_COMPLETER}</p>
      <h2>Propriété intellectuelle</h2>
      <p>Les textes, jeux, logo et éléments graphiques de ce site sont la propriété de l'éditeur, sauf mention contraire. Toute reproduction sans autorisation est interdite. Les citations courtes sont reproduites à des fins d'illustration, avec mention de leur auteur.</p>
      <h2>Données de marché</h2>
      <p>Les cours proviennent de sources publiques (indiquées sur chaque page) et peuvent comporter des retards, des approximations ou des erreurs. Ils sont fournis à titre pédagogique.</p>
      <h2>Responsabilité</h2>
      <p>Les contenus de ce site sont fournis à titre informatif et pédagogique et ne constituent ni un conseil en investissement, ni une recommandation, ni une sollicitation d'achat ou de vente. Voir l'<a href="avertissement.html">avertissement</a>.</p>
      <h2>Liens externes</h2>
      <p>Le site peut contenir des liens vers d'autres sites, dont l'éditeur ne contrôle pas le contenu.</p>"""),
        "confidentialite.html": ("Confidentialité et cookies", f"""      <h1>Confidentialité et cookies</h1>
      <h2>Ce que nous collectons</h2>
      <p>Aucun compte, aucune inscription. Le site ne collecte pas de données personnelles sur ses serveurs.</p>
      <h2>Stockage dans votre navigateur</h2>
      <p>Vos parties (registre, Tour de France, portefeuille fictif) sont enregistrées uniquement dans votre navigateur, grâce au « stockage local ». Elles ne nous sont pas transmises. Vous pouvez les effacer à tout moment depuis les réglages de votre navigateur.</p>
      <h2>Cookies</h2>
      <p>À ce jour, le site ne dépose aucun cookie publicitaire ni de mesure d'audience. Il n'utilise pas de polices ou de scripts hébergés par des tiers.</p>
      <p><b>Publicité à venir :</b> si des publicités ou un outil de mesure d'audience sont ajoutés, cette page sera mise à jour et un bandeau vous demandera votre consentement avant tout dépôt de cookie non essentiel, conformément aux recommandations de la CNIL.</p>
      <h2>Partage</h2>
      <p>Les boutons de partage sont de simples liens : aucun réseau social n'est contacté tant que vous ne cliquez pas dessus.</p>
      <h2>Vos droits</h2>
      <p>Pour toute question : {A_COMPLETER} (adresse de contact). Vous pouvez aussi adresser une réclamation à la CNIL (cnil.fr).</p>"""),
        "avertissement.html": ("Avertissement", f"""      <h1>Avertissement</h1>
      <p><b>{NOM} est un site pédagogique et ludique.</b> Rien sur ce site ne constitue un conseil en investissement, une recommandation personnalisée ou une incitation à acheter ou vendre un instrument financier.</p>
      <ul>
        <li>Les jeux reposent sur des données historiques, parfois reconstituées ou arrondies, et sur des hypothèses simplifiées (taux, dividendes, absence de frais et d'impôts).</li>
        <li>Les performances passées ne préjugent pas des performances futures. Un placement en actions peut entraîner une perte en capital.</li>
        <li>Le « crash-test » donne des ordres de grandeur, pas des prévisions.</li>
        <li>Le portefeuille live est fictif.</li>
      </ul>
      <p>Avant toute décision, informez-vous auprès de sources officielles (par exemple le site de l'AMF) et, si besoin, d'un conseiller habilité.</p>"""),
    }
    for f, (t, corps) in pages.items():
        ecrire(f, page(f, f"{t} — " + NOM, f"{t} — {NOM}, le site pédagogique sur les crises financières.", corps))

    plan = "\n".join(f'        <li><a href="{c["fichier"]}">{c["titre"]}</a></li>' for c in CRISES)
    corps = f"""      <h1>Plan du site</h1>
      <h2>Accueil</h2><ul><li><a href="index.html">Survivre à la crise</a></li></ul>
      <h2>Les grandes crises</h2>
      <ul>
{plan}
      </ul>
      <h2>Jeux</h2>
      <ul><li><a href="jeu-tonton.html">Battez Tonton</a></li><li><a href="portefeuille-live.html">Portefeuille live et crash-test</a></li></ul>
      <h2>Informations</h2>
      <ul><li><a href="qui-sommes-nous.html">Qui sommes-nous ?</a></li><li><a href="contact.html">Contact</a></li><li><a href="mentions-legales.html">Mentions légales</a></li><li><a href="confidentialite.html">Confidentialité et cookies</a></li><li><a href="avertissement.html">Avertissement</a></li></ul>"""
    ecrire("plan-du-site.html", page("plan-du-site.html", "Plan du site — " + NOM, "Plan du site " + NOM + ".", corps))


if __name__ == "__main__":
    print("Construction des pages…")
    accueil()
    for i, c in enumerate(CRISES):
        crise(c, i)
    jeu_tonton()
    live()
    institution()
    print("Terminé.")
