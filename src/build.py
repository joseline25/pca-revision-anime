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

NOTIONS = [
 # Section 1
 dict(id="n-metier", parent="s1", slug="exigences-metier", short="Exigences métier", card="Objectifs, KPI, TCO, compromis : de la phrase du dirigeant à la décision technique.",
      h1="Concevoir pour les exigences métier", lead="On part d’un objectif d’entreprise et on le suit jusqu’à une décision d’architecture mesurable."),
 dict(id="n-technique", parent="s1", slug="exigences-techniques", short="Exigences techniques", card="Disponibilité, scalabilité, fiabilité, performance, RPO et RTO.",
      h1="Concevoir pour les exigences techniques", lead="Zones, régions, instances qui se multiplient : on voit ce que veut dire « haute disponibilité » et « scalabilité »."),
 dict(id="n-calcul", parent="s1", slug="calcul", short="Choisir le calcul", card="Compute Engine, GKE, Cloud Run, fonctions : du plus contrôlé au plus géré.",
      h1="Concevoir les systèmes de calcul", lead="Un escalier du plus contrôlé au plus géré : regardez chaque plateforme réagir à la nuit et au pic."),
 dict(id="n-stockage", parent="s1", slug="stockage", short="Concevoir le stockage", card="Objet, bloc, fichier, bases : choisir selon l’accès, puis gérer le cycle de vie.",
      h1="Concevoir les systèmes de stockage", lead="Trois portes pour ranger les données (objet, bloc, fichier) et un cycle de vie à suivre."),
 dict(id="n-bdd", parent="s1", slug="bases-de-donnees", short="Bases de données", card="Cloud SQL, AlloyDB, Spanner, Firestore, Bigtable, BigQuery, Memorystore.",
      h1="Choisir sa base de données", lead="Un arbre de décision en 3D : chaque cas d’usage descend les branches jusqu’à la bonne base."),
 dict(id="n-reseaux", parent="s1", slug="reseaux", short="Concevoir les réseaux", card="VPC, sous-réseaux, pare-feu, VPC partagé, appairage, accès privé.",
      h1="Concevoir les réseaux", lead="Un VPC, ses sous-réseaux et ses portes : regardez les paquets passer, être bloqués ou contourner Internet."),
 dict(id="n-migration", parent="s1", slug="migration", short="Planifier la migration", card="Évaluer, planifier, déployer, optimiser ; les stratégies de migration.",
      h1="Planifier une migration", lead="Le chemin de migration de Google Cloud en quatre étapes, vague après vague."),
 # Section 2
 dict(id="n-gke", parent="s2", slug="gke", short="GKE", card="Plan de contrôle, nœuds, pods, services, autoscaling, Autopilot.",
      h1="GKE : Kubernetes géré par Google", lead="Un cluster vu de l’intérieur : les pods se multiplient, les nœuds s’ajoutent, les mises à jour roulent."),
 dict(id="n-gcs", parent="s2", slug="cloud-storage", short="Cloud Storage", card="Buckets, classes, emplacements, cycle de vie, URL signées, versionnage.",
      h1="Cloud Storage en détail", lead="Des buckets, des objets et leurs règles : accès, protection, cycle de vie et emplacements."),
 dict(id="n-run", parent="s2", slug="cloud-run", short="Cloud Run et serverless", card="Révisions, instances de 0 à N, concurrence, répartition du trafic, événements.",
      h1="Cloud Run et le serverless", lead="Des conteneurs qui apparaissent à la demande et disparaissent quand il n’y a plus rien à faire."),
 dict(id="n-lb", parent="s2", slug="load-balancing", short="Load balancing", card="Application ou réseau, externe ou interne, mondial ou régional, contrôles d’état.",
      h1="Cloud Load Balancing", lead="Le bon load balancer selon la couche, la portée et l’exposition ; regardez le trafic se réorienter."),
 dict(id="n-hybride", parent="s2", slug="vpn-interconnect", short="VPN et Interconnect", card="VPN HA, Interconnect dédié et partenaire, Cross-Cloud, Cloud Router.",
      h1="Connectivité hybride : VPN et Interconnect", lead="Relier le site au cloud : débit, fiabilité, coût et routage BGP, d’après vos modules 13 et 14."),
 dict(id="n-pubsub", parent="s2", slug="pubsub-dataflow", short="Pub/Sub et Dataflow", card="Sujets, abonnements, traitement en flux, fenêtres, lettres mortes.",
      h1="Pub/Sub et Dataflow : les pipelines de données", lead="Des messages qui s’accumulent, se traitent par fenêtres et finissent dans BigQuery."),
 # Section 3
 dict(id="n-iam", parent="s3", slug="iam", short="IAM", card="Qui, peut faire quoi, sur quelle ressource : principaux, rôles, stratégies.",
      h1="IAM : qui peut faire quoi, et où", lead="Suivez une requête pendant que Google Cloud vérifie l’identité, les refus puis les autorisations."),
 dict(id="n-donnees", parent="s3", slug="donnees-et-conformite", short="Données et conformité", card="Chiffrement, clés, données sensibles, réglementations, journaux d’audit.",
      h1="Sécurité des données et conformité légale", lead="Un coffre en couches : chiffrement, contrôle des clés, masquage et preuve d’audit."),
 # Section 4
 dict(id="n-proctech", parent="s4", slug="processus-techniques", short="Processus techniques", card="Cycle de vie du logiciel, tests, dépannage, analyse des causes.",
      h1="Analyser et définir les processus techniques", lead="Le cycle de vie du logiciel, étape par étape, et ce qui se passe quand un bug arrive en production."),
 dict(id="n-procmetier", parent="s4", slug="processus-metier", short="Processus métier", card="Parties prenantes, gestion du changement, compétences, décisions.",
      h1="Analyser et définir les processus métier", lead="Les personnes autour de l’architecture : qui décide, qui est touché, comment on fait adopter le changement."),
 dict(id="n-couts", parent="s4", slug="couts", short="Facturation et coûts", card="Compte de facturation, budgets, labels, remises, VM Spot.",
      h1="Facturation et optimisation des coûts", lead="Suivez l’argent : des projets au compte de facturation, des budgets aux remises."),
 # Section 5
 dict(id="n-devops", parent="s5", slug="devops", short="DevOps et releases", card="Rolling, blue-green, canary, GitOps et infrastructure en code.",
      h1="Développement et opérations", lead="Trois façons de mettre en production, côte à côte, et la chaîne qui les automatise."),
 # Section 6
 dict(id="n-fiab", parent="s6", slug="fiabilite", short="Concevoir pour la fiabilité", card="Redondance, surcharge, dépendances lentes, dégradation progressive.",
      h1="Concevoir pour la fiabilité", lead="Un service soumis à la surcharge et aux pannes de ses dépendances, et les mécanismes qui le protègent."),
]
SEC = {p["id"]: p for p in PAGES}
for n in NOTIONS:
    n["path"] = f'sections/{n["parent"]}/{n["slug"]}'; n["acc"] = SEC[n["parent"]]["acc"]; n["kind"] = "Notion"

# ---------- parcours « Apprendre pas à pas » (src/learn/*.py) ----------
LEARN = {}
LD = os.path.join(SRC, "learn")
for f in sorted(os.listdir(LD)) if os.path.isdir(LD) else []:
    if f.endswith(".py"):
        g = {}; exec(open(os.path.join(LD, f), encoding="utf-8").read(), g); LEARN.update(g["LEARN"])

esc = lambda t: html.escape(t, quote=True)
def reveal(label, body):
    return f'<details><summary>{label}</summary><div>{body}</div></details>'

import random, hashlib
def mix(opts, seed):
    """Ordre des réponses stable d’une construction à l’autre, mais sans motif."""
    o = list(opts); random.Random(int(hashlib.md5(seed.encode()).hexdigest(), 16)).shuffle(o); return o

def learn_html(p):
    L = LEARN.get(p["id"])
    if not L: return ""
    fig = os.path.exists(os.path.join(ROOT, p["path"], "figure", "index.html"))
    parts, nav = [], []
    def box(anchor, kicker, title, inner):
        nav.append(f'<a href="#{anchor}">{kicker}</a>')
        parts.append(f'<div class="lbox" id="{anchor}"><span class="k">{kicker}</span><h3>{title}</h3>{inner}</div>')
    pre = L["pre"]
    box("l-pre", "1 · Avant de lire", "Faites une prédiction",
        f'<p class="q">{pre["q"]}</p><p>Notez votre réponse en une phrase avant d’ouvrir la suite : se tromper d’abord aide à retenir.</p>'
        + (reveal("Un indice", pre["hint"]) if pre.get("hint") else "") + reveal("La réponse", pre["a"]))
    steps = "".join(f'<li><div><h4>{st["t"]}</h4><p>{st["body"]}</p>'
                    + (f'<p class="q">{st["q"]}</p>' + reveal("Vérifier", st["a"]) if st.get("q") else "") + '</div></li>' for st in L["steps"])
    box("l-steps", "2 · Comprendre", "Le mécanisme, une étape à la fois",
        '<p>Lisez une étape, répondez à sa question de tête, puis vérifiez avant de passer à la suivante.</p>' + f'<ol class="steps">{steps}</ol>')
    if fig and L.get("fig"):
        F = L["fig"]
        box("l-fig", "3 · Manipuler", F.get("title", "La machine qui fait le travail"),
            f'<p>{F["intro"]}</p><p class="q">{F["ask"]}</p>' + reveal("Ce que vous auriez dû voir", F["a"])
            + f'<div class="figwrap"><iframe data-fig="figure/" title="{esc(F.get("label", "Figure interactive"))}" loading="lazy"></iframe></div>')
    n = 4 if (fig and L.get("fig")) else 3
    ex = L["explain"]
    box("l-say", f"{n} · Reformuler", "Expliquez-le avec vos mots",
        f'<p class="q">{ex["q"]}</p><p>Dites-le à voix haute ou écrivez-le, sans relire. Puis comparez.</p>' + reveal("Une explication modèle", ex["a"]))
    qz = "".join(
        f'<div class="qz" data-why="{esc(q["why"])}"><p class="q">{i+1}. {q["q"]}</p><div class="opts">'
        + "".join(f'<button type="button" data-ok="{1 if ok else 0}" data-fb="{esc(fb)}">{t}</button>' for t, ok, fb in mix(q["opts"], p["id"] + str(i)))
        + '</div><p class="fb" aria-live="polite"></p></div>' for i, q in enumerate(L["quiz"]))
    box("l-quiz", f"{n+1} · S’entraîner", "Questions façon examen",
        '<p>Une seule réponse par question ; l’explication s’affiche dès que vous choisissez.</p>'
        + f'<div class="quiz">{qz}</div><p class="score" aria-live="polite"></p>')
    box("l-traps", f"{n+2} · Éviter", "Les pièges classiques",
        '<ul class="traps">' + "".join(f"<li>{t}</li>" for t in L["traps"]) + "</ul>")
    cards = "".join(f'<button type="button" aria-pressed="false"><span class="s">Carte {i+1}</span><span class="f"><b>{r}</b></span><span class="b">{v}</span></button>'
                    for i, (r, v) in enumerate(L["cards"]))
    box("l-cards", f"{n+3} · Retenir", "Cartes mémoire",
        '<p>Cherchez la réponse de tête, puis retournez la carte. Revenez-y demain et dans une semaine.</p>' + f'<div class="cards">{cards}</div>'
        + '<h3 style="margin-top:22px">Vous maîtrisez la notion si vous savez…</h3><ul class="check">' + "".join(f"<li>{c}</li>" for c in L["check"]) + "</ul>")
    return (f'<section class="band sec learn"><div class="wrap"><h2>Apprendre pas à pas</h2>'
            f'<p class="lead">{L.get("intro", "Prédire, comprendre, manipuler, reformuler, s’entraîner, retenir : comptez une vingtaine de minutes.")}</p>'
            f'<nav class="lnav" aria-label="Étapes du parcours">{"".join(nav)}</nav><div class="lp">{"".join(parts)}</div></div></section>'
            f'<script src="../../../assets/learn.js" defer></script>')

def link(p, rel, label):
    return f'<a href="{rel}{p["path"]}/index.html">{label}</a>'

tpl = rd("template.html")
def render(p, R, crumb, prev, nxt, below, notion=""):
    out = tpl.replace("<body>", f'<body data-notion="{notion}">' if notion else "<body>")
    for k, v in dict(TITLE=p["short"], DESC=html.escape(p["card"]), ACC=p["acc"], R=R, CRUMB=crumb,
                     PREV=prev, NXT=nxt, H1=p["h1"], LEAD=p["lead"], BELOW=below).items():
        out = out.replace("{" + ("NEXT" if k == "NXT" else k) + "}", v)
    d = os.path.join(ROOT, p["path"]); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(out)
    open(os.path.join(d, "scene.js"), "w", encoding="utf-8").write(rd(p["id"] + ".js") + "\nstart();\n")
    print("ok", p["path"])

have = lambda p: os.path.exists(os.path.join(SRC, p["id"] + ".js"))
for i, p in enumerate(PAGES):
    R = "../../"
    prev = link(PAGES[i-1], R, "← " + PAGES[i-1]["short"]) if i else ""
    nxt = link(PAGES[i+1], R, PAGES[i+1]["short"] + " →") if i + 1 < len(PAGES) else ""
    below = rd(p["id"] + ".html")
    kids = [n for n in NOTIONS if n["parent"] == p["id"] and have(n)]
    if kids:
        cards = "".join(f'<a href="{n["slug"]}/index.html"><b>{n["short"]}</b><span>{n["card"]}</span></a>' for n in kids)
        below = (f'<section class="band sec"><div class="wrap"><h2>Notions de cette section</h2>'
                 f'<p class="lead">Une scène animée par notion, pour approfondir.</p><div class="nl">{cards}</div></div></section>') + below
    render(p, R, html.escape(p["kind"]), prev, nxt, below)

for p in NOTIONS:
    if not have(p): print("manque", p["id"]); continue
    sib = [n for n in NOTIONS if n["parent"] == p["parent"] and have(n)]; i = sib.index(p); par = SEC[p["parent"]]
    R = "../../../"
    prev = (link(sib[i-1], R, "← " + sib[i-1]["short"]) if i else link(par, R, "← " + par["kind"]))
    nxt = link(sib[i+1], R, sib[i+1]["short"] + " →") if i + 1 < len(sib) else link(par, R, "Retour à la " + par["kind"].lower() + " →")
    crumb = f'<a href="../index.html">{par["kind"]} · {par["short"]}</a> › Notion'
    render(p, R, crumb, prev, nxt, learn_html(p) + rd(p["id"] + ".html"), notion=p["id"])

# accueil
sec = [p for p in PAGES if p["kind"].startswith("Section")]
cas = [p for p in PAGES if not p["kind"].startswith("Section")]
card = lambda p: (f'<a class="card" href="{p["path"]}/index.html" style="--c:{p["acc"]}"><span class="k">{p["kind"]}'
                  + (f' · ~{p["w"]} %' if p.get("w") else "") + f'</span><b>{p["short"]}</b><span class="d">{p["card"]}</span>'
                  + (f'<span class="wt"><i style="width:{p["w"]*4}%"></i></span>' if p.get("w") else "") + '</a>')
idx = "".join(f'<div><span class="h">{s["kind"]} · {s["short"]}</span>' + "".join(
        f'<a href="{n["path"]}/index.html" style="border-left:4px solid {s["acc"]}">{n["short"]}</a>' for n in NOTIONS if n["parent"] == s["id"] and have(n)) + '</div>' for s in sec)
home = rd("home.html").replace("{SECTIONS}", "".join(map(card, sec))).replace("{CASES}", "".join(map(card, cas))).replace("{NOTIONS}", idx)
open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(home)
print("ok index")
