const K={car:"#d93025",net:"#12a4b8",plant:"#80868b",ing:"#1a73e8",data:"#f9ab00",ai:"#8430ce",ord:"#0b8a7d",deal:"#e8710a",mon:"#188038",sec:"#3c4043",red:"#d93025"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"KnightMotives",col:"#17181b",title:"Du constructeur à l’expérience automobile",
idea:"KnightMotives veut offrir la même expérience moderne sur tous ses véhicules en cinq ans, avec de l’IA, financer ces investissements en monétisant ses données, et réparer une commande en ligne peu fiable.",
pts:["Véhicules électriques, hybrides et thermiques, connectivité difficile en zone rurale","Usines et siège sur site : mainframe de supply chain, ERP vieillissant","Plateforme de données et d’IA à construire, données en silos","Commande sur mesure et outils des concessionnaires à moderniser","Sécurité critique après des fuites, respect du RGPD"],
exl:"Déclaration de la direction",ex:"Améliorer la sécurité et sauver des vies grâce aux données de conduite, d’état des routes, d’études comportementales et de crash-tests.",
trap:"La stratégie est hybride et progressive : une réponse qui remplace le mainframe d’un coup ou qui met tout dans le cloud immédiatement va contre l’étude de cas."},
{id:"vehicules",nav:"Véhicules",tag:"Embarqué",col:K.car,title:"Des véhicules connectés, même en zone rurale",
idea:"Les véhicules envoient leurs données quand ils le peuvent et reçoivent des mises à jour à distance. En zone rurale, ils stockent en local et envoient plus tard.",
pts:["Expérience homogène sur tous les modèles, y compris les anciens hybrides et thermiques","Données mises en tampon dans le véhicule, envoyées au retour du réseau","Ingestion par Pub/Sub, en rafales tolérées","Mises à jour logicielles à distance (OTA) pour déployer les nouvelles fonctions"],
chips:["Pub/Sub","Cloud Storage","Mises à jour OTA"],exl:"Exigence technique",ex:"Une connectivité fiable, surtout en zone rurale, pour les fonctions d’IA en temps réel et la transmission des données.",
trap:"Une connexion intermittente impose un traitement en périphérie et un tampon local : l’IA critique doit pouvoir fonctionner sans le cloud. Lancez « Zone rurale »."},
{id:"hybride",nav:"Usines et hybride",tag:"Hybride",col:K.plant,title:"Usines, mainframe et ERP : moderniser par étapes",
idea:"La supply chain et l’ERP restent sur site pour l’instant ; on les relie au cloud et on les modernise progressivement.",
pts:["Cloud Interconnect entre usines, siège et Google Cloud","Exposer le mainframe et l’ERP par des API (Apigee) plutôt que les remplacer d’un coup","Données du mainframe répliquées vers BigQuery pour l’analyse","GKE sur site et dans le cloud (Google Distributed Cloud) pour un modèle commun"],
chips:["Cloud Interconnect","Apigee","Google Distributed Cloud","BigQuery"],exl:"Exigences techniques",ex:"Stratégie de cloud hybride ; moderniser ou remplacer progressivement les systèmes historiques ; meilleure connectivité entre usines et siège.",
trap:"Les concessionnaires n’ont pas de budget pour du nouveau matériel : leurs outils doivent être accessibles par le navigateur."},
{id:"donnees",nav:"Données",tag:"Plateforme de données",col:K.data,title:"Casser les silos de données",
idea:"Les données des véhicules, des usines, des ventes et du service après-vente se retrouvent sur une plateforme gouvernée.",
pts:["BigQuery comme entrepôt central","Dataplex pour cataloguer, gouverner et contrôler la qualité","Dataflow pour les transformations en flux et par lots","Contrôles d’accès fins : tags de stratégie, sécurité au niveau des lignes"],
chips:["BigQuery","Dataplex","Dataflow","Tags de stratégie"],exl:"Exigence technique",ex:"Une plateforme de gestion de données robuste, avec sécurité et confidentialité strictes.",
trap:"Gouverner, ce n’est pas copier toutes les données au même endroit : Dataplex gouverne aussi des données restées dans plusieurs stockages."},
{id:"ia",nav:"IA et autonomie",tag:"IA",col:K.ai,title:"IA embarquée et véhicule autonome",
idea:"Une infrastructure d’IA moderne pour entraîner les modèles de conduite, les tester en simulation et déployer des fonctions dans les véhicules.",
pts:["Vertex AI pour entraîner, évaluer et déployer","TPU et GPU (AI Hypercomputer) pour les gros entraînements","Environnement de simulation à grande échelle sur GKE","Gemini pour les assistants de bord et les outils des techniciens","Suivi des réglementations du véhicule autonome par région"],
chips:["Vertex AI","TPU","GKE","Gemini"],exl:"Exigences techniques",ex:"Investir dans l’IA et le ML de pointe, bâtir un environnement de simulation robuste, suivre l’évolution des réglementations.",
trap:"Le lancement autonome vise d’abord des régions à la réglementation favorable : la localisation des données et des modèles fait partie de la conception."},
{id:"commande",nav:"Commande et concessions",tag:"Expérience client",col:K.ord,title:"Commande sur mesure et outils des concessionnaires",
idea:"Le client configure son véhicule en ligne ; la commande arrive de façon fiable à l’usine et au concessionnaire, avec un suivi transparent.",
pts:["Application de commande sur Cloud Run ou GKE, multizone","Spanner pour des commandes cohérentes à l’échelle mondiale","CRM pour suivre les interactions et personnaliser","Outils des concessionnaires en web : ventes, atelier, stock"],
chips:["Cloud Run","Spanner","Apigee","CRM"],exl:"Exigences",ex:"Améliorer la commande sur mesure, réduire le temps de stockage chez le concessionnaire, transparence pour concessionnaires et clients.",
trap:"Le problème décrit est la fiabilité : la réponse parle de haute disponibilité et de cohérence des données, pas seulement d’une nouvelle interface. Lancez « Commande »."},
{id:"monetisation",nav:"Monétisation",tag:"Nouveaux revenus",col:K.mon,title:"Monétiser les données sans les exposer",
idea:"Des jeux de données préparés et anonymisés sont partagés avec des partenaires, sous contrôle.",
pts:["Analytics Hub pour publier et partager des jeux de données BigQuery","Data clean rooms pour analyser ensemble sans échanger les données brutes","Sensitive Data Protection pour retirer les données personnelles","Suivi de l’usage et facturation"],
chips:["Analytics Hub","Data clean rooms","Sensitive Data Protection"],exl:"Exigence métier",ex:"Monétiser les données de l’entreprise pour financer les investissements technologiques.",
trap:"Monétiser sans fuite : on partage des vues contrôlées ou agrégées, jamais des exports bruts. Lancez « Partage »."},
{id:"securite",nav:"Sécurité",tag:"Sécurité et RGPD",col:K.sec,title:"Sécurité et conformité européenne",
idea:"Après des fuites passées, la sécurité devient prioritaire : prévenir, détecter et réagir, en respectant le RGPD.",
pts:["Security Command Center : posture, menaces, réponse","VPC Service Controls autour des données sensibles","Données européennes dans des régions européennes, Assured Workloads si besoin","Plan de réponse aux incidents et formation des employés"],
chips:["Security Command Center","VPC Service Controls","Assured Workloads","Cloud KMS"],exl:"Exigences",ex:"Cadre de sécurité complet, plan de réponse aux incidents, sensibilisation des employés, respect des règles européennes.",
trap:"La sécurité ne se limite pas aux outils : l’étude de cas cite explicitement la formation des employés et le plan de réponse. Lancez « Menace »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Fonctionnement normal",idea:"Les véhicules et les usines alimentent la plateforme ; les clients commandent, les concessionnaires suivent, les partenaires achètent des données préparées.",pts:["Rouge : données véhicules","Vert : partage de données"]},
{id:"rural",nav:"Zone rurale",tag:"Connectivité",col:K.car,view:"vehicules",title:"Un véhicule perd le réseau",
idea:"En zone rurale, le véhicule ne peut plus envoyer : ses données s’empilent dans le tampon local. Au retour du réseau, elles partent en rafale, et Pub/Sub absorbe.",
pts:["Tampon local dans le véhicule","Fonctions critiques en local","Rafale à la reconnexion, absorbée par Pub/Sub"],ex:"Connectivité difficile en zone rurale.",trap:"Ne concevez pas de fonction de sécurité qui dépend d’une réponse du cloud en temps réel."},
{id:"commande",nav:"Commande",tag:"Commande sur mesure",col:K.ord,view:"commande",title:"Une commande sur mesure",
idea:"Suivez la boule verte : le client configure, la commande est enregistrée, l’usine la planifie et le concessionnaire la suit.",
pts:["Configuration en ligne","Commande enregistrée dans Spanner","Planification par l’usine via API","Suivi partagé avec le concessionnaire"],ex:"Un meilleur modèle de commande sur mesure.",trap:"La transparence vient de données partagées en temps réel entre client, usine et concessionnaire."},
{id:"partage",nav:"Partage",tag:"Monétisation",col:K.mon,view:"monetisation",title:"Des données vendues à un partenaire",
idea:"Les données brutes (rouges) passent par l’anonymisation et deviennent un jeu de données partagé (vert) via Analytics Hub.",
pts:["Données personnelles retirées","Jeu de données publié dans Analytics Hub","Le partenaire interroge sans copier"],ex:"Monétiser les données de l’entreprise.",trap:"Le partage via Analytics Hub évite de multiplier les copies et garde le contrôle d’accès."},
{id:"menace",nav:"Menace",tag:"Sécurité",col:K.sec,view:"securite",title:"Une attaque est détectée",
idea:"Une activité suspecte vise les données. Security Command Center la détecte, le périmètre bloque l’exfiltration, et l’équipe applique le plan de réponse.",
pts:["Détection par Security Command Center","Blocage par VPC Service Controls","Réponse à incident documentée"],ex:"Fuites de données passées ; sécurité primordiale.",trap:"Détecter sans plan de réponse ne suffit pas : l’étude de cas l’exige explicitement."}];
const VIEWS={all:[[0,11,21],[0,0.5,-1.5],13],vehicules:[[-6,8,15],[-8,1,3.5]],hybride:[[-9,7,-1],[-9,1,-5]],donnees:[[3,7,7],[1.5,1,0]],ia:[[4,7,-2],[2,1,-5.5]],
commande:[[10,7,9],[7,1,3.5]],monetisation:[[13,7,0],[9,1,-3]],securite:[[3,10,12],[2,1.5,0]]};
let buf,ruralF,carF,trO,rawF,shareF,attF,scc;
function build(){
  const g0=grp(0);
  box(g0,[12,0.12,11],[2,0.06,0],"#e9eef5","",{keep:true,edge:false,nopick:true});label("Google Cloud (régions UE)",K.ing,[-3.4,0.3,5.4],"securite");
  // route et véhicules
  const g1=grp(0.3);
  box(g1,[11,0.06,1.6],[-10,0.06,6.2],"#5f6368","vehicules",{edge:false,keep:true,nopick:true});
  box(g1,[4,0.04,3],[-14,0.05,3.2],"#cfe3c8","vehicules",{edge:false});label("Zone rurale",K.mon,[-14,0.4,2.2],"vehicules");
  const car=(x,c)=>{box(g1,[1.4,0.45,0.8],[x,0.4,6.2],c,"vehicules");box(g1,[0.8,0.35,0.7],[x-0.1,0.8,6.2],c,"vehicules")};
  car(-13.5,"#1a73e8");car(-9.5,"#188038");car(-5.5,"#80868b");label("Électrique, hybride, thermique",K.car,[-9.5,1.5,7],"vehicules");
  cyl(g1,0.08,0.15,3,[-12,1.5,3.6],"#9aa0a6","vehicules",{edge:false});label("Antenne",K.net,[-12,3.2,3.6],"vehicules","vehicules rural");
  buf=box(g1,[0.5,0.1,0.5],[-13.5,1.05,6.2],K.car,"vehicules",{edge:false});buf.scale.y=0.01;
  ruralF=flow([[-13.5,1.2,6],[-9,2.6,4.4],[-3.5,1.2,2.6]],K.car,{step:"vehicules",n:14,k:3,size:0.16});
  [[-9.5],[-5.5]].forEach(x=>flow([[x[0],1.2,6],[(x[0]-3.5)/2,2.2,4.4],[-3.5,1.1,2.8]],K.car,{step:"vehicules",n:3,size:0.16}));
  flow([[-3.5,1.6,2.2],[-7,3.4,4],[-9.5,1.4,6]],K.ing,{step:"vehicules",n:1,speed:0.08,sphere:true,size:0.3});
  label("Mises à jour OTA",K.ing,[-7,3.9,4],"vehicules","vehicules");
  // usines
  const g2=grp(0.6);
  box(g2,[2.6,1.6,2],[-12,0.8,-5],K.plant,"hybride");box(g2,[0.4,1.2,0.4],[-12.8,2.2,-5.4],K.plant,"hybride");label("Usines : mainframe et ERP",K.plant,[-12,2.4,-5],"hybride");
  box(g2,[1.8,2.2,1.6],[-8.4,1.1,-6.4],"#9aa0a6","hybride");label("Siège",K.plant,[-8.4,2.6,-6.4],"hybride");
  box(g2,[0.6,1.2,2],[-5.4,0.65,-4],K.net,"hybride");label("Interconnect",K.net,[-5.4,1.6,-4],"hybride");
  flow([[-10.7,1,-5],[-7.8,1.4,-4.6],[-5.7,0.9,-4]],K.net,{step:"hybride",n:3});flow([[-8.4,1.4,-5.6],[-6.8,1.6,-4.8],[-5.7,1.1,-4.2]],K.net,{step:"hybride",n:2});
  flow([[-5.1,0.9,-4],[-2,1.4,-2],[0.6,0.9,-0.6]],K.plant,{step:"hybride donnees",n:3});
  // ingestion et plateforme de données
  const g3=grp(0.9);
  cyl(g3,0.7,0.7,1.6,[-2.6,0.85,2.6],K.ing,"vehicules donnees",{op:0.6});label("Pub/Sub",K.ing,[-2.6,1.95,2.6],"vehicules donnees");
  box(g3,[3,1.2,2.4],[1.6,0.65,0],K.data,"donnees");label("BigQuery + Dataplex",K.data,[1.6,1.6,0],"donnees");
  flow([[-1.9,0.9,2.3],[-0.6,1.3,1.4],[0.2,0.8,0.8]],K.ing,{step:"donnees vehicules",n:4});
  // IA
  const g4=grp(1.2);
  mesh(g4,new THREE.IcosahedronGeometry(0.7,0),[0.4,1.2,-5],K.ai,"ia");label("Vertex AI (TPU, GPU)",K.ai,[0.4,2.2,-5],"ia");
  box(g4,[2.6,0.1,1.8],[3.6,0.12,-5.2],"#e6d6f5","ia",{edge:false});
  [[2.8,-5.6],[3.6,-4.8],[4.4,-5.6]].forEach(p=>{box(g4,[0.5,0.25,0.3],[p[0],0.3,p[1]],K.ai,"ia")});label("Simulation (GKE)",K.ai,[3.6,0.9,-5.2],"ia");
  flow([[1.4,0.8,-1.2],[1,1.4,-3],[0.6,1,-4.4]],K.data,{step:"donnees ia",n:3});
  flow([[1.1,1.3,-5],[2.2,1.2,-5.1],[2.8,0.6,-5.2]],K.ai,{step:"ia",n:2,speed:0.3});
  // commande et concessionnaires
  const g5=grp(1.5);
  box(g5,[1.6,1,1.4],[6,0.55,3],K.ord,"commande");label("Commande en ligne (Cloud Run + Spanner)",K.ord,[6,1.45,3],"commande");
  [[10.5,1.6],[11.4,2.6]].forEach(p=>person(g5,p[0],p[1],"#80868b","commande"));label("Clients",K.obs||"#5f6368",[11,1.6,1.4],"commande");
  box(g5,[1.8,1.2,1.4],[10.6,0.6,5.6],K.deal,"commande");label("Concessionnaires",K.deal,[10.6,1.5,5.6],"commande");
  flow([[10.2,1,2],[8,1.3,2.6],[6.8,0.8,3]],K.ord,{step:"commande",n:3,sphere:true});
  flow([[6.8,0.7,3.6],[8.6,1.1,5],[9.7,0.7,5.5]],K.ord,{step:"commande",n:3});
  flow([[5.4,0.7,2.4],[4,1.2,1.4],[3.1,0.7,0.6]],K.ord,{step:"commande donnees",n:2});
  trO=tracer([[11,1.2,2],[8,1.4,2.6],[6,1.3,3],[0,2.6,-1],[-5.4,1.8,-4],[-12,1.8,-5],[-5.4,1.6,-4],[3,2.4,2.5],[10.6,1.6,5.6]],[[0,"1. Le client configure son véhicule",K.ord],[0.15,"2. Commande enregistrée",K.ord],[0.42,"3. L’usine la planifie",K.plant],[0.75,"4. Suivi partagé avec le concessionnaire",K.deal]],9);
  // monétisation
  const g6=grp(1.8);
  box(g6,[1.4,0.9,1.2],[6,0.5,-2.6],K.mon,"monetisation");label("Anonymisation",K.mon,[6,1.3,-2.6],"monetisation");
  cyl(g6,0.7,0.7,0.5,[9.2,0.3,-3.6],K.mon,"monetisation",{seg:8});label("Analytics Hub",K.mon,[9.2,1,-3.6],"monetisation");
  [[12,-2.6],[12.6,-4]].forEach(p=>person(g6,p[0],p[1],K.mon,"monetisation"));label("Partenaires",K.mon,[12.3,1.6,-3.3],"monetisation");
  rawF=flow([[3.1,0.8,-0.6],[4.6,1.2,-1.8],[5.3,0.7,-2.4]],K.red,{step:"monetisation donnees",n:3});
  shareF=flow([[6.7,0.6,-2.8],[8,1,-3.2],[8.6,0.5,-3.5]],K.mon,{step:"monetisation",n:3});
  flow([[9.8,0.6,-3.5],[11,1,-3.4],[11.8,0.8,-3.2]],K.mon,{step:"monetisation",n:3});
  // sécurité
  const g7=grp(2.1);
  box(g7,[12,3,11],[2,1.55,0],K.ing,"securite",{op:0.035,nopick:true,eop:0.3});label("Périmètre VPC Service Controls",K.ing,[7.6,3.4,5.4],"securite","securite menace");
  scc=cyl(g7,0.45,0.55,2.4,[-2.4,1.25,-2.6],K.sec,"securite");label("Security Command Center",K.sec,[-2.4,2.8,-2.6],"securite");
  attF=flow([[14,2.2,1],[10,2.4,0.4],[8.1,2,0],[10,2.8,-0.6],[14,3,-1]],K.red,{step:"securite",n:4,on:false,speed:0.25});
}
function onScen(id){buf.scale.y=0.01;scc.material.color.set(K.sec);
  if(id==="commande"){trO.on=true;trO.t0=T}
  if(id==="partage"){rawF.burst=1.6;shareF.burst=1.6}
  if(id==="menace")attF.on=true;}
function tick(dt,st){
  if(scen==="rural"){const c=st%12;const off=c<6;ruralF.on=!off||false;if(off){buf.scale.y=Math.min(c*1.5,8);ruralF.on=false}else{ruralF.on=true;ruralF.k=14;ruralF.burst=2.2;buf.scale.y=Math.max(0.01,8-(c-6)*2.5)}buf.position.y=1.05+buf.scale.y*0.05}
  if(scen==="menace")scc.material.color.set(Math.sin(T*6)>0?K.red:K.sec);
}

start();
