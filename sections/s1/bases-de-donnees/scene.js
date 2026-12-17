const K={q:"#5f6368",sql:"#1a73e8",al:"#3367d6",sp:"#0b8a7d",fs:"#e8710a",bt:"#d93025",bq:"#f9ab00",mem:"#d01884"};
const L=[["Cloud SQL",-9,K.sql,"relationnel"],["AlloyDB",-6.4,K.al,"relationnel"],["Spanner",-3.8,K.sp,"relationnel"],["Firestore",-1.2,K.fs,"nosql"],["Bigtable",1.4,K.bt,"nosql"],["BigQuery",4.4,K.bq,"analytique"],["Memorystore",7.4,K.mem,"cache"]];
const N={root:[-0.5,5.2,0],rel:[-6.4,3.4,0],nos:[0.1,3.4,0],ana:[4.4,3.4,0],cac:[7.4,3.4,0]};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 1",col:"#17181b",title:"Un arbre de décision pour les bases",
idea:"On descend l’arbre en répondant à quelques questions : transactionnel ou analytique ? relationnel ou non ? échelle régionale ou mondiale ? lectures ultra-rapides ?",
pts:["Relationnel : Cloud SQL, AlloyDB, Spanner","NoSQL : Firestore (documents), Bigtable (colonnes larges)","Analytique : BigQuery","Cache en mémoire : Memorystore"],
exl:"Pour réviser",ex:"Les scénarios montrent quatre cas d’usage classiques qui descendent l’arbre jusqu’à leur base.",
trap:"Le mot « analytique » ou « entrepôt » mène presque toujours à BigQuery, jamais à Cloud SQL."},
{id:"relationnel",nav:"Relationnel",tag:"SQL",col:K.sql,title:"Bases relationnelles",
idea:"Transactions ACID, schéma, jointures. La question suivante est l’échelle.",
pts:["Cloud SQL : MySQL, PostgreSQL, SQL Server managés ; une région, haute disponibilité multizone, réplicas de lecture","AlloyDB : compatible PostgreSQL, hautes performances, analytique mixte","Spanner : relationnel à l’échelle mondiale, cohérence forte, disponibilité jusqu’à 99,999 % en multirégion"],
exl:"Exemple EHR Healthcare",ex:"MySQL et SQL Server existants : Cloud SQL, migrés avec Database Migration Service.",
trap:"Spanner se justifie par l’échelle mondiale ou des besoins d’écriture massifs avec cohérence forte, pas par défaut. Lancez « Panier mondial »."},
{id:"nosql",nav:"NoSQL",tag:"NoSQL",col:K.fs,title:"Bases NoSQL",
idea:"Pas de schéma fixe ou des volumes énormes : on choisit selon le modèle de données.",
pts:["Firestore : documents JSON, applications web et mobiles, synchronisation en temps réel","Bigtable : colonnes larges, pétaoctets, latence de quelques millisecondes, séries temporelles et IoT","Bigtable se conçoit autour de la clé de ligne"],
exl:"Exemple Cymbal ColdChain",ex:"Séries temporelles de dizaines de milliers de capteurs : Bigtable.",
trap:"Bigtable n’est pas fait pour de petits volumes ni pour des requêtes SQL ad hoc. Lancez « Capteurs IoT » et « Appli mobile »."},
{id:"analytique",nav:"Analytique",tag:"Entrepôt",col:K.bq,title:"BigQuery",
idea:"Un entrepôt de données serverless pour analyser des téraoctets en SQL.",
pts:["Requêtes SQL sur d’énormes volumes, sans serveur à gérer","Tables partitionnées et clusterisées pour réduire le coût","BigQuery ML, connecteurs, partage avec Analytics Hub","Pas fait pour des transactions unitaires fréquentes"],
exl:"Exemple EHR Healthcare",ex:"Rapports et prédictions sur les tendances du secteur.",
trap:"Partitionner par date et filtrer sur la partition réduit fortement les octets lus, donc la facture. Lancez « Rapports »."},
{id:"cache",nav:"Cache",tag:"En mémoire",col:K.mem,title:"Memorystore",
idea:"Redis ou Memcached managés : des lectures en moins d’une milliseconde, devant une base.",
pts:["Sessions utilisateur, classements, compteurs","Cache des résultats de requêtes fréquentes","Memorystore for Redis Cluster pour l’échelle","Les données peuvent être perdues : la vérité reste dans la base"],
exl:"Exemple EHR Healthcare",ex:"Redis existant : Memorystore for Redis.",
trap:"Un cache n’est pas un stockage durable : ne mettez pas l’unique copie d’une donnée dans Memorystore."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"L’arbre au repos",idea:"Choisissez un cas d’usage pour le voir descendre l’arbre.",pts:["Gris : questions","Couleurs : bases"]},
{id:"panier",nav:"Panier mondial",tag:"Cas d’usage",col:K.sp,view:"relationnel",title:"Un site marchand mondial",idea:"Des commandes dans le monde entier, des stocks qui doivent rester exacts : relationnel, transactionnel, mondial → Spanner.",pts:["Transactions","Échelle mondiale","Cohérence forte"],ex:"Commandes cohérentes pour un constructeur qui vend partout (KnightMotives).",trap:"Cloud SQL est régional : des réplicas interrégionaux sont en lecture seule."},
{id:"iot",nav:"Capteurs IoT",tag:"Cas d’usage",col:K.bt,view:"nosql",title:"Des millions de mesures par seconde",idea:"Écritures massives, lecture par clé et par plage de temps → Bigtable.",pts:["Débit d’écriture énorme","Accès par clé de ligne","Séries temporelles"],ex:"Cymbal ColdChain : télémétrie de 45 000 véhicules.",trap:"Pour l’analyse de ces données, on les exporte ou on les interroge depuis BigQuery."},
{id:"mobile",nav:"Appli mobile",tag:"Cas d’usage",col:K.fs,view:"nosql",title:"Profils et données d’une application mobile",idea:"Documents souples, synchronisation hors ligne, mise à l’échelle automatique → Firestore.",pts:["Modèle document","SDK mobiles et web","Serverless"],ex:"Applications grand public, profils utilisateur.",trap:"Firestore n’est pas un entrepôt analytique."},
{id:"rapports",nav:"Rapports",tag:"Cas d’usage",col:K.bq,view:"analytique",title:"Des rapports sur des années d’historique",idea:"Requêtes SQL sur des téraoctets, tableaux de bord → BigQuery.",pts:["Analytique","Volumes énormes","SQL"],ex:"EHR Healthcare : tendances du secteur.",trap:"Des rapports lourds sur la base transactionnelle ralentissent la production : séparez l’analytique."}];
const VIEWS={all:[[0,7,17],[-0.5,2.6,0],10.5],relationnel:[[-6,5,8],[-6.4,2,0]],nosql:[[0,5,8],[0.1,2,0]],analytique:[[5,5,7],[4.4,2,0]],cache:[[8,5,7],[7.4,2,0]]};
let trs={};
function build(){
  const g0=grp(0);
  const node=(p,t,st)=>{mesh(g0,new THREE.OctahedronGeometry(0.4),p,K.q,st);label(t,K.q,[p[0],p[1]+0.7,p[2]],st)};
  node(N.root,"Transactionnel, analytique ou cache ?","");
  node(N.rel,"Relationnel : quelle échelle ?","relationnel");node(N.nos,"NoSQL : quel modèle ?","nosql");
  [[N.root,N.rel,"relationnel"],[N.root,N.nos,"nosql"],[N.root,N.ana,"analytique"],[N.root,N.cac,"cache"]].forEach(e=>flow([e[0],e[1]],K.q,{step:e[2],n:1,size:0.12,w:0.03,speed:0.15}));
  L.forEach((l,i)=>{const g=grp(0.3+i*0.15);cyl(g,0.75,0.75,1.1,[l[1],0.6,0],l[2],l[3],{seg:l[0]==="BigQuery"?6:32});label(l[0],l[2],[l[1],1.5,0],l[3]);
    const par=l[3]==="relationnel"?N.rel:l[3]==="nosql"?N.nos:l[3]==="analytique"?N.ana:N.cac;flow([par,[l[1],1.2,0]],l[2],{step:l[3],n:1,size:0.12,w:0.03,speed:0.15})});
  const tr=(id,leaf,lab)=>{const l=L.find(x=>x[0]===leaf),par=l[3]==="relationnel"?N.rel:N.nos;trs[id]=tracer([[-0.5,7,0],N.root,par,[l[1],1.3,0]],[[0,lab[0],K.q],[0.3,lab[1],K.q],[0.62,lab[2],l[2]],[0.95,"→ "+leaf,l[2]]],6)};
  tr("panier","Spanner",["Commandes dans le monde entier","Transactionnel","Relationnel, échelle mondiale"]);
  tr("iot","Bigtable",["Millions de mesures par seconde","Transactionnel, sans schéma fixe","Colonnes larges, très gros volumes"]);
  tr("mobile","Firestore",["Profils d’une appli mobile","Transactionnel, sans schéma fixe","Documents, synchro mobile"]);
  trs.rapports=tracer([[-0.5,7,0],N.root,N.ana,[4.4,1.3,0]],[[0,"Rapports sur des années d’historique",K.q],[0.4,"Analytique",K.bq],[0.95,"→ BigQuery",K.bq]],5);
}
function onScen(id){if(trs[id]){trs[id].on=true;trs[id].t0=T}}
function tick(){}

start();
