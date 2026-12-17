"""Génère le site statique : une page par section ou étude de cas, plus l'accueil.
Usage : python3 src/build.py   (depuis la racine du dépôt)"""
import os, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src")
rd = lambda f: open(os.path.join(SRC, f), encoding="utf-8").read()

PAGES = [
 dict(id="s1", path="sections/s1", kind="Section 1", w=25, acc="#1a73e8", short="Concevoir et planifier",
      h1="Section 1 : concevoir et planifier une architecture cloud",
      lead="On construit l’architecture comme un immeuble : du besoin métier vers la technique, sur les fondations du Well-Architected Framework.",
      card="Exigences métier et techniques, réseau, stockage, calcul, migration, évolutions futures."),
 dict(id="s2", path="sections/s2", kind="Section 2", w=18, acc="#0b8a7d", short="Gérer et provisionner l’infrastructure",
      h1="Section 2 : gérer et provisionner l’infrastructure",
      lead="Réseaux, stockage, calcul et ML : on voit les paquets traverser le VPC, les objets changer de classe et les instances apparaître sous la charge.",
      card="Topologies réseau, systèmes de stockage, calcul, Vertex AI et API d’IA prêtes à l’emploi."),
 dict(id="s3", path="sections/s3", kind="Section 3", w=19, acc="#188038", short="Sécurité et conformité",
      h1="Section 3 : concevoir pour la sécurité et la conformité",
      lead="Une forteresse en couches : hiérarchie des ressources, identités, clés, périmètres et journaux d’audit. Regardez les droits descendre et les attaques rebondir.",
      card="IAM, hiérarchie, chiffrement, périmètres, accès distant, chaîne d’approvisionnement, conformité."),
 dict(id="s4", path="sections/s4", kind="Section 4", w=15, acc="#e8710a", short="Processus techniques et métier",
      h1="Section 4 : analyser et optimiser les processus",
      lead="La boucle d’amélioration continue : du commit à la production, de l’incident au postmortem, et les processus métier qui l’entourent.",
      card="Cycle de développement, CI/CD, analyse des causes, reprise après sinistre, gestion du changement."),
 dict(id="s5", path="sections/s5", kind="Section 5", w=11, acc="#8430ce", short="Gérer la mise en œuvre",
      h1="Section 5 : gérer la mise en œuvre",
      lead="Du poste du développeur jusqu’aux API Google Cloud : outils, authentification, infrastructure en code et migration des données.",
      card="Conseiller les équipes, API, tests, outils de migration, SDK, émulateurs, infrastructure en code."),
 dict(id="s6", path="sections/s6", kind="Section 6", w=12, acc="#d93025", short="Excellence opérationnelle",
      h1="Section 6 : garantir l’excellence de la solution et des opérations",
      lead="Un service, ses indicateurs et son budget d’erreur : regardez le réservoir se vider quand les erreurs montent, puis l’équipe réagir.",
      card="Observabilité, SLI et SLO, mises en production, support, qualité, tests de fiabilité."),
 dict(id="ehr", path="cas/ehr", kind="Étude de cas", acc="#1a73e8", short="EHR Healthcare",
      h1="EHR Healthcare en 3D : quitter les datacenters sans couper les assureurs",
      lead="Des logiciels de santé en SaaS qui grandissent vite : migration hybride, conteneurs, disponibilité de 99,9 % et intégrations historiques qui restent sur site.",
      card="Santé en SaaS : migration hybride, GKE, bases managées, 99,9 % de disponibilité."),
 dict(id="knightmotives", path="cas/knightmotives", kind="Étude de cas", acc="#d93025", short="KnightMotives Automotive",
      h1="KnightMotives en 3D : du constructeur à l’expérience automobile",
      lead="Véhicules connectés, usines, concessionnaires et plateforme de données : suivez les données depuis la route jusqu’aux modèles d’IA et à la monétisation.",
      card="Automobile : véhicules connectés, hybride, monétisation des données, véhicule autonome."),
 dict(id="altostrat", path="cas/altostrat", kind="Étude de cas", acc="#e8710a", short="Altostrat Media",
      h1="Altostrat Media en 3D : une médiathèque augmentée par l’IA",
      lead="Podcasts, vidéos et documentaires : ingestion hybride, résumés et métadonnées générés, modération, assistant conversationnel et coûts de stockage maîtrisés.",
      card="Médias : IA générative pour résumer, décrire et modérer, assistant conversationnel."),
 dict(id="retail", path="cas/retail", kind="Étude de cas", acc="#8430ce", short="Cymbal Retail",
      h1="Cymbal Retail en 3D : de la fiche fournisseur à la vente conversationnelle",
      lead="Suivez une fiche produit à travers l’atelier d’IA générative, puis une question client jusqu’à la bonne sélection de produits.",
      card="Commerce : enrichissement du catalogue par l’IA, agent conversationnel, centre de contact."),
 dict(id="coldchain", path="cas/coldchain", kind="Étude de cas (formation)", acc="#12a4b8", short="Cymbal ColdChain",
      h1="Cymbal ColdChain en 3D : une mesure, du camion à l’alerte",
      lead="Suivez le flux des données de la chaîne du froid, étape par étape, puis déclenchez des scénarios pour voir l’architecture réagir.",
      card="Bonus formation : IoT de la chaîne du froid, alertes en moins de 60 s, conformité pharma."),
]

def link(p, rel, label):
    return f'<a href="{rel}{p["path"]}/index.html">{label}</a>'

tpl = rd("template.html")
for i, p in enumerate(PAGES):
    if not os.path.exists(os.path.join(SRC, p["id"] + ".js")):
        print("manque", p["id"]); continue
    R = "../../"
    prev = link(PAGES[i-1], R, "← " + PAGES[i-1]["short"]) if i else ""
    nxt = link(PAGES[i+1], R, PAGES[i+1]["short"] + " →") if i + 1 < len(PAGES) else ""
    out = tpl
    for k, v in dict(TITLE=p["short"], DESC=html.escape(p["card"]), ACC=p["acc"], R=R, CRUMB=html.escape(p["kind"]),
                     PREV=prev, NEXT=nxt, H1=p["h1"], LEAD=p["lead"], BELOW=rd(p["id"] + ".html")).items():
        out = out.replace("{" + k + "}", v)
    d = os.path.join(ROOT, p["path"]); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(out)
    open(os.path.join(d, "scene.js"), "w", encoding="utf-8").write(rd(p["id"] + ".js") + "\nstart();\n")
    print("ok", p["path"])

# accueil
sec = [p for p in PAGES if p["kind"].startswith("Section")]
cas = [p for p in PAGES if not p["kind"].startswith("Section")]
card = lambda p: (f'<a class="card" href="{p["path"]}/index.html" style="--c:{p["acc"]}"><span class="k">{p["kind"]}'
                  + (f' · ~{p["w"]} %' if p.get("w") else "") + f'</span><b>{p["short"]}</b><span class="d">{p["card"]}</span>'
                  + (f'<span class="wt"><i style="width:{p["w"]*4}%"></i></span>' if p.get("w") else "") + '</a>')
home = rd("home.html").replace("{SECTIONS}", "".join(map(card, sec))).replace("{CASES}", "".join(map(card, cas)))
open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(home)
print("ok index")
