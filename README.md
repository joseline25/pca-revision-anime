# PCA animé

Site de révision de la certification **Google Cloud Professional Cloud Architect** : chaque section de l’examen et chaque étude de cas est expliquée par une scène 3D animée (three.js) où l’on voit circuler les données, avec des scénarios (panne, pic de charge, attaque, migration) et un tableau « exigence → décision ».

Site en ligne : https://joseline25.github.io/pca-revision-anime/

## Contenu

| Page | Dossier |
|---|---|
| Accueil | `index.html` |
| Sections 1 à 6 du guide d’examen v6.1 | `sections/s1` … `sections/s6` |
| Études de cas : EHR Healthcare, KnightMotives, Altostrat Media, Cymbal Retail | `cas/ehr`, `cas/knightmotives`, `cas/altostrat`, `cas/retail` |
| Bonus formation : Cymbal ColdChain | `cas/coldchain` |
| 20 notions (GKE, Cloud Storage, IAM, bases de données, réseaux…), rangées dans leur section | `sections/sN/<notion>` |

Chaque page notion a aussi un parcours **Apprendre pas à pas** sous la scène 3D : une prédiction avant de lire, quatre étapes avec une question à vérifier, une reformulation, un quiz de quatre questions façon examen avec explication immédiate, les pièges classiques et des cartes mémoire. Six notions (GKE, Cloud Storage, Load balancing, VPN HA, IAM, Pub/Sub) ont en plus une **figure interactive** : une machine isométrique dont le mécanisme explique la notion.

Chaque page a un curseur **Vitesse** (0,25× à 2×) qui règle les animations et la visite guidée ; le réglage est mémorisé dans le navigateur.

## Organisation du code

- `assets/engine.js` : moteur partagé (scène, flux de paquets, étiquettes, visite guidée, scénarios).
- `assets/site.css` : styles communs ; `assets/vendor/` : three.js r128 et OrbitControls (licence MIT).
- `src/<page>.js` : la scène d’une page (`STEPS`, `SCEN`, `VIEWS`, `build`, `onScen`, `tick`).
- `src/<page>.html` : le contenu sous la scène (tableaux, chiffres).
- `src/template.html`, `src/home.html` : gabarits.
- `src/learn/*.py` : le contenu des parcours « Apprendre pas à pas » (dictionnaire `LEARN`, une entrée par notion).
- `src/fig/<notion>/build.mjs` : les figures interactives, générées dans `sections/…/<notion>/figure/` (thèmes clair et sombre). `src/fig/build-all.sh` les reconstruit ; il faut Node et le kit du skill Anatomy (variable `ANATOMY_SKILL`).
- `assets/learn.js` : quiz, cartes mémoire et intégration des figures.
- `src/build.py` : génère toutes les pages.

## Modifier ou ajouter une page

1. Créez `src/<id>.js` et `src/<id>.html` en copiant une page existante.
2. Ajoutez l’entrée dans la liste `PAGES` (section, étude de cas) ou `NOTIONS` (avec sa section `parent`) de `src/build.py`.
3. Lancez `python3 src/build.py` depuis la racine, puis ouvrez `index.html` dans un navigateur.
4. Commitez et poussez : GitHub Pages publie la branche `main`.

Projet personnel de révision, non affilié à Google. Les contenus résument le guide d’examen et les études de cas : vérifiez toujours dans les documents officiels.
