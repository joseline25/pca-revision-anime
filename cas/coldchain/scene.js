const K={iot:"#12a4b8",ps:"#1a73e8",df:"#0b8a7d",ai:"#8430ce",al:"#d93025",bt:"#e8710a",bq:"#f9ab00",sql:"#3367d6",gcs:"#5f6368",sec:"#188038",ops:"#5f6368",key:"#c99700"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Cymbal ColdChain",col:"#17181b",title:"Du capteur à l’alerte : le trajet d’une mesure",
idea:"Chaque véhicule, conteneur et entrepôt envoie ses mesures toutes les 5 à 30 secondes. L’architecture cible les absorbe, les analyse en continu, prévient le chauffeur en moins de 60 secondes et en garde une trace inaltérable pendant 7 ans.",
pts:["Capteurs IoT sur le terrain","Pub/Sub absorbe le flux","Dataflow traite en continu","Vertex AI prédit les pannes","GKE régional envoie les alertes","Un stockage par usage","Périmètre de conformité et API d’audit","Exploitation par le code, coûts et carbone mesurés"],
ex:"Le moteur PulseTrack quitte deux datacenters en colocation (Amsterdam et Francfort, 480 serveurs VMware) pour Google Cloud.",
trap:"Une architecture « lift and shift » (VM et RabbitMQ réinstallés à l’identique) reste au niveau Novice de la grille. La cible attendue est découplée, managée et élastique."},
{id:"capteurs",nav:"Capteurs",tag:"Source du flux",col:K.iot,title:"Capteurs IoT : là où naît l’information",
idea:"45 000 véhicules frigorifiques, des conteneurs maritimes et 120 entrepôts automatisés envoient leurs mesures en continu.",
pts:["Mesures : température, humidité, vibrations, GPS, état des joints de porte, télémétrie moteur","Une mesure toutes les 5 à 30 secondes par capteur","Débit irrégulier : à l’accostage d’un navire, des milliers de capteurs se reconnectent d’un coup","Les capteurs publient vers Pub/Sub, directement ou via une passerelle IoT partenaire"],
chips:["Pub/Sub","Passerelle IoT partenaire","MQTT ou HTTPS"],
ex:"Exigence métier : prévoir les pannes des groupes frigorifiques avant que la température ne sorte des limites.",
trap:"Cloud IoT Core a été retiré en août 2023 : une réponse qui le propose est obsolète."},
{id:"ingestion",nav:"Pub/Sub",tag:"Ingestion",col:K.ps,title:"Pub/Sub : le tampon qui absorbe les rafales",
idea:"Pub/Sub découple les capteurs du traitement. Quand le flux explose, les messages attendent au lieu d’être perdus.",
pts:["Service managé qui monte en charge sans provisionnement","Remplace le cluster RabbitMQ et HAProxy qui saturait","Rétention des messages et relecture possible (seek) après un incident","Plusieurs abonnements sur un même flux : temps réel, archivage, analytique"],
chips:["Pub/Sub","Abonnements push et pull","Dead-letter topic"],
ex:"Aujourd’hui : files RabbitMQ en contre-pression et messages perdus lors des rafales de reconnexion à l’accostage.",
trap:"Face à des pics imprévisibles, la réponse attendue est un tampon managé, pas un broker sur des VM plus grosses. Lancez le scénario « Accostage »."},
{id:"traitement",nav:"Dataflow",tag:"Traitement",col:K.df,title:"Dataflow : le traitement en continu",
idea:"Dataflow lit Pub/Sub, nettoie, enrichit et agrège les mesures par fenêtres de temps, puis les envoie vers l’IA et le stockage.",
pts:["ETL en streaming avec Apache Beam : fenêtres, déclencheurs, données en retard","Autoscaling horizontal des workers selon le retard du flux","Traitement exactly-once en mode streaming","Un seul pipeline alimente l’IA, Bigtable, BigQuery et l’archive d’audit"],
chips:["Dataflow","Apache Beam","Streaming Engine"],
ex:"Grille, niveau Expert en performance : ETL temps réel avec Dataflow et Pub/Sub.",
trap:"Faire tourner le streaming et les requêtes analytiques sur une seule base opérationnelle, c’est le niveau Novice de la grille."},
{id:"ia",nav:"Vertex AI",tag:"Prédiction",col:K.ai,title:"Vertex AI : prévoir la panne avant la perte de la cargaison",
idea:"Un modèle entraîné sur l’historique repère les signes avant-coureurs, comme des vibrations ou des cycles anormaux du compresseur.",
pts:["Entraînement sur l’historique stocké dans BigQuery et Bigtable","Prédiction en ligne : le pipeline appelle un endpoint Vertex AI","Surveillance de la dérive du modèle","Premier modèle rapide possible avec BigQuery ML"],
chips:["Vertex AI","Vertex AI Pipelines","BigQuery ML","Model Monitoring"],
ex:"Exigence : prédire les pannes des groupes frigorifiques avant que les limites thermiques ne soient franchies.",
trap:"La prédiction se fait sur le flux en temps réel, l’entraînement sur l’historique en batch : ne confondez pas les deux chemins."},
{id:"alerte",nav:"Alertes",tag:"Action",col:K.al,title:"Alerte en moins de 60 secondes, sur GKE régional",
idea:"Dès qu’une anomalie est détectée, un microservice prévient le répartiteur et le chauffeur. Il tourne sur un cluster GKE régional réparti sur trois zones.",
pts:["Microservices conteneurisés à la place du monolithe Java EE","Cluster régional : nœuds et plan de contrôle répartis sur plusieurs zones","SLO côté utilisateur : part des alertes reçues en moins de 60 s","Déploiements canary ou blue-green avec Cloud Deploy, sans interruption","Workload Identity et Secret Manager : plus de mots de passe dans les fichiers de configuration"],
chips:["GKE régional","Cloud Deploy","Workload Identity","Secret Manager"],
ex:"Exigence : alerter répartiteurs et chauffeurs dans les 60 secondes qui suivent la détection.",
trap:"Un SLO se définit du point de vue de l’utilisateur (alerte reçue en moins de 60 s), pas d’une ressource (CPU à 70 %). Lancez « Panne de zone » et « Anomalie »."},
{id:"stockage",nav:"Stockage",tag:"Données",col:K.bt,title:"Un stockage par usage",
idea:"On sépare les données selon leur usage, au lieu de tout mettre dans une seule base PostgreSQL saturée.",
pts:["Bigtable : séries temporelles des capteurs, écritures massives à faible latence","BigQuery : analytique, tableaux de bord, export de facturation","Cloud SQL ou AlloyDB pour PostgreSQL : données opérationnelles (expéditions, clients)","Memorystore : cache pour les lectures fréquentes","Cloud Storage : archives et journaux d’audit"],
chips:["Bigtable","BigQuery","AlloyDB","Cloud SQL","Memorystore","Cloud Storage"],
ex:"Aujourd’hui : un cluster PostgreSQL primaire-secondaire sur des baies SAN, 2,8 Po, saturé aux heures de pointe.",
trap:"Bigtable pour écrire en masse des séries temporelles, BigQuery pour les analyser. La grille attend des niveaux de stockage découplés."},
{id:"conformite",nav:"Conformité",tag:"Sécurité et conformité",col:K.sec,title:"Une chaîne de traçabilité inviolable",
idea:"FDA 21 CFR Part 11, bonnes pratiques de distribution de l’UE (GDP) et RGPD imposent des journaux d’audit inaltérables, conservés 7 ans, et la maîtrise de l’emplacement des données.",
pts:["Cloud Storage avec règle de rétention verrouillée (Bucket Lock) : objets ni modifiables ni supprimables pendant 7 ans","Clés gérées par le client (CMEK) dans Cloud KMS","VPC Service Controls : périmètre qui bloque l’exfiltration","Règles d’administration sur l’emplacement des ressources pour la souveraineté","API d’audit pour clients et inspecteurs derrière Cloud Armor (WAF, anti-DDoS)","Security Command Center pour auditer la posture en continu"],
chips:["Bucket Lock","Cloud KMS","VPC Service Controls","Cloud Armor","Security Command Center"],
ex:"Exigence : 100 % des enregistrements d’audit immuables, conservés 7 ans, avec contrôle automatique de la souveraineté des données.",
trap:"Une règle de cycle de vie ne suffit pas : seule une règle de rétention verrouillée rend les objets réellement immuables."},
{id:"exploitation",nav:"Exploitation",tag:"Opérations, coûts, carbone",col:K.ops,title:"Piloter par le code et tout mesurer",
idea:"L’architecture se déploie comme du code et se mesure en continu : fiabilité, coût par expédition et émissions.",
pts:["100 % de l’infrastructure en code (Terraform) déployée par CI/CD : une nouvelle région en moins de deux semaines","Cloud Build et Cloud Deploy, canary avec retour arrière automatique","Cloud Logging, Monitoring et Trace : tableaux de bord SLI/SLO à la place de Nagios et ELK","FinOps : labels par unité métier, export de facturation vers BigQuery, remises sur engagement pour la base, VM Spot pour le batch","Carbone : régions à fort taux d’énergie sans carbone (CFE), Carbon Footprint, scale-to-zero"],
chips:["Terraform","Cloud Build","Cloud Deploy","Cloud Monitoring","Cloud Trace","Carbon Footprint"],
ex:"Exigences : ouvrir une région en moins de deux semaines au lieu de six mois, réduire de plus de 35 % le coût du calcul inactif, zéro émission nette en 2030.",
trap:"Pour attribuer 100 % des dépenses, il faut des labels cohérents et l’export de facturation vers BigQuery, pas seulement des budgets."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Fonctionnement normal",idea:"Les mesures circulent du terrain vers Pub/Sub, Dataflow, l’IA et le stockage. Les alertes sont rares.",pts:["Couleur d’un paquet = type de donnée","Plus de paquets = plus de débit"]},
{id:"accostage",nav:"Accostage",tag:"Pic de charge",col:K.ps,view:"accostage",title:"Accostage d’un navire : la rafale de reconnexion",
idea:"Des milliers de capteurs se reconnectent d’un coup. Regardez le réservoir Pub/Sub se remplir, puis Dataflow ajouter des workers et le vider.",
pts:["Le flux venant du navire est multiplié","Pub/Sub garde les messages au lieu de les rejeter","Dataflow voit le retard grandir et ajoute des workers","Le retard se résorbe sans perte de message"],
ex:"Aujourd’hui, RabbitMQ en contre-pression perd des messages à chaque accostage.",trap:"Tampon managé plus traitement élastique : c’est le niveau « Découplé et élastique » de la grille Fiabilité."},
{id:"zone",nav:"Panne de zone",tag:"Fiabilité",col:K.al,view:"alerte",title:"Une zone tombe, les alertes continuent",
idea:"La zone A devient indisponible. Ses nœuds GKE disparaissent, les pods sont replanifiés dans les zones B et C, et le service d’alerte continue.",
pts:["Le plan de contrôle d’un cluster régional est lui aussi réparti sur plusieurs zones","Pub/Sub et Dataflow sont des services régionaux ou mondiaux : rien à faire de votre côté","Prévoir assez de capacité dans les zones restantes"],
ex:"Grille Fiabilité : aucun point de défaillance unique, pas de déploiement dans une seule zone.",trap:"Un cluster zonal ne survit pas à une panne de zone, un cluster régional si. Pour survivre à la perte d’une région entière, il faut du multirégion."},
{id:"anomalie",nav:"Anomalie",tag:"Bout en bout",col:K.al,view:"all",title:"Une anomalie, du compresseur au téléphone du chauffeur",
idea:"Suivez la boule rouge : une mesure anormale traverse toute la chaîne jusqu’à l’alerte.",
pts:["Mesure envoyée par le capteur","Reçue par Pub/Sub","Agrégée par Dataflow","Évaluée par Vertex AI","Alerte envoyée par le service sur GKE"],
ex:"Exigence : alerte en moins de 60 secondes après la détection.",trap:"Chaque étape consomme une part des 60 secondes : streaming et appels en ligne partout, jamais de traitement par lots sur ce chemin."},
{id:"attaque",nav:"Attaque",tag:"Sécurité",col:K.sec,view:"attaque",title:"Des requêtes hostiles visent l’API d’audit",
idea:"Les paquets rouges attaquent l’API publique. Cloud Armor les bloque en bordure, avant qu’ils n’atteignent les données. Les inspecteurs, eux, passent.",
pts:["Cloud Armor applique des règles WAF et absorbe les attaques DDoS","Le trafic légitime continue","Même un appel autorisé ne peut pas sortir les données du périmètre VPC Service Controls"],
ex:"Exigence technique : protection DDoS et WAF sur les points d’accès publics.",trap:"Cloud Armor filtre ce qui entre, VPC Service Controls empêche les données de sortir : deux rôles différents."}];
const VIEWS={all:[[1.5,12,26],[1.5,0.2,-2],18],capteurs:[[-6,6,10],[-11,1,0]],ingestion:[[-1,5,8],[-5.5,1.6,0]],traitement:[[3,5,7],[0,1.2,-0.8]],ia:[[8.5,5,4],[4.2,1.8,-1.2]],
alerte:[[8,5.5,10],[3.5,1.2,2.6]],stockage:[[15,5,5],[9,1,0]],conformite:[[17,9,14],[8,1.5,1]],exploitation:[[4,6,3],[-1,1.8,-3.5]],
accostage:[[-3,7,11],[-6.5,1.5,-1]],attaque:[[19,6,12],[13.5,1.3,1.5]]};
let tank,liquid,wExtra=[],zoneA,nA=[],nExtra=[],attack,trA,trailer1,shield,fShip,fPipe;
function build(){
  // sols
  const g0=grp(0);
  box(g0,[8.6,0.1,11.4],[-11.6,0.05,0],"#dde6ef","capteurs",{keep:true,edge:false,nopick:true});
  box(g0,[17.6,0.12,12],[3.2,0.06,0],"#e9eef5","",{keep:true,edge:false,nopick:true});
  label("Terrain",K.iot,[-14.6,0.3,-5.2],"capteurs","capteurs");label("Région Google Cloud",K.ps,[-4.4,0.3,5.6],"");
  // terrain
  const g1=grp(0.3);
  const truck=(x,z)=>{const t=box(g1,[1.7,0.85,0.75],[x,0.62,z],"#f4f6f8","capteurs");box(g1,[1.66,0.12,0.77],[x,0.4,z],K.iot,"capteurs",{edge:false});box(g1,[0.55,0.62,0.7],[x+1.15,0.5,z],"#1a73e8","capteurs");return t};
  trailer1=truck(-13.2,3.4);truck(-10.3,3.9);truck(-11.8,1.4);
  box(g1,[5,0.05,2.8],[-12.4,0.12,-2],"#8fbbe0","capteurs",{edge:false,op:0.8});
  box(g1,[3.4,0.55,1.3],[-12.4,0.42,-2],"#1f3a5f","capteurs");
  [["#d93025",-13.4],[K.iot,-12.4],["#f9ab00",-11.4]].forEach(c=>box(g1,[0.9,0.45,0.95],[c[1],0.92,-2],c[0],"capteurs"));
  box(g1,[2.4,1.2,1.8],[-9.6,0.7,-4.3],"#f4f6f8","capteurs");box(g1,[2.5,0.12,1.9],[-9.6,1.36,-4.3],"#9aa0a6","capteurs");
  label("Camions frigorifiques",K.iot,[-11.6,1.6,4.6],"capteurs");label("Navire à quai",K.iot,[-12.4,1.6,-3.1],"capteurs");label("Entrepôt frigorifique",K.iot,[-9.6,1.9,-4.3],"capteurs");
  // Pub/Sub
  const g2=grp(0.7);
  cyl(g2,1.05,1.05,0.14,[-4.2,0.19,0],K.ps,"ingestion");
  tank=cyl(g2,0.95,0.95,2.6,[-4.2,1.52,0],K.ps,"ingestion",{op:0.2,edge:false});
  liquid=cyl(g2,0.85,0.85,1,[-4.2,0.8,0],K.ps,"ingestion",{op:0.85,edge:false,nopick:true});
  label("Pub/Sub",K.ps,[-4.2,3.2,0],"ingestion");
  // Dataflow
  const g3=grp(1.1);
  box(g3,[4.4,0.7,0.9],[0,1.5,0],K.df,"traitement",{op:0.35});
  [-1.2,0,1.2].forEach(x=>mesh(g3,new THREE.TorusGeometry(0.55,0.07,10,32),[x,1.5,0],K.df,"traitement",{rot:[0,Math.PI/2,0],edge:false}));
  box(g3,[4.4,0.1,1.5],[0,0.17,-1.75],"#d6ece9","traitement",{edge:false});
  [-1.2,0,1.2].forEach(x=>box(g3,[0.42,0.42,0.42],[x,0.45,-1.45],K.df,"traitement"));
  wExtra=[-1.2,0,1.2].map(x=>{const m=box(g3,[0.42,0.42,0.42],[x,0.45,-2.1],K.df,"traitement");m.scale.setScalar(0.001);return m});
  label("Dataflow",K.df,[0,2.3,0],"traitement");label("Workers",K.df,[0,1.1,-2.4],"traitement","traitement accostage");
  // Vertex AI
  const g4=grp(1.5);
  cyl(g4,0.12,0.3,1.6,[4.4,0.8,-1.8],K.ai,"ia",{op:0.5,edge:false});
  const ico=mesh(g4,new THREE.IcosahedronGeometry(0.75,0),[4.4,2.4,-1.8],K.ai,"ia");spin.push(ico);
  label("Vertex AI",K.ai,[4.4,3.45,-1.8],"ia");
  // GKE régional
  const g5=grp(1.9);
  box(g5,[4.6,1.1,2.1],[4.8,0.62,2.7],K.al,"alerte",{op:0.07,nopick:true});
  zoneA=box(g5,[1.3,0.1,1.7],[3.4,0.17,2.7],"#fbd3cf","alerte",{edge:false});
  box(g5,[1.3,0.1,1.7],[4.8,0.17,2.7],"#fbd3cf","alerte",{edge:false});box(g5,[1.3,0.1,1.7],[6.2,0.17,2.7],"#fbd3cf","alerte",{edge:false});
  [3.4,4.8,6.2].forEach((x,i)=>[-0.3,0.3].forEach(dx=>{const m=box(g5,[0.4,0.4,0.4],[x+dx,0.43,2.35],K.al,"alerte");if(i===0)nA.push(m)}));
  nExtra=[4.8,6.2].map(x=>{const m=box(g5,[0.4,0.4,0.4],[x,0.43,3.1],K.al,"alerte");m.scale.setScalar(0.001);return m});
  label("GKE régional : alertes",K.al,[4.8,1.55,3.9],"alerte");
  [["Zone A",3.4],["Zone B",4.8],["Zone C",6.2]].forEach(z=>label(z[0],K.al,[z[1],0.3,3.75],"alerte","alerte zone"));
  // stockage
  const g6=grp(2.3);
  [0.25,0.5,0.75,1.0].forEach(y=>box(g6,[1.6,0.18,1.3],[9.2,y,-3.6],K.bt,"stockage"));
  cyl(g6,0.8,0.8,1.3,[9.2,0.77,-1.2],K.bq,"stockage",{seg:6});
  cyl(g6,0.7,0.7,1.2,[9.2,0.72,1.2],K.sql,"stockage");
  box(g6,[1.6,1.3,1.4],[9.2,0.77,3.7],K.gcs,"stockage conformite");
  label("Bigtable",K.bt,[9.2,1.5,-3.6],"stockage","stockage");label("BigQuery",K.bq,[9.2,1.75,-1.2],"stockage","stockage");label("Cloud SQL / AlloyDB",K.sql,[9.2,1.65,1.2],"stockage","stockage");label("Cloud Storage + Bucket Lock",K.gcs,[9.2,1.75,3.7],"stockage conformite","stockage conformite attaque");label("Stockages",K.bt,[9.2,2.2,-1.2],"stockage","ov");
  // conformité
  const g7=grp(2.7);
  box(g7,[17.2,4.4,11.6],[3.2,2.25,0],K.ps,"conformite",{op:0.035,nopick:true,eop:0.3});
  mesh(g7,new THREE.TorusGeometry(0.24,0.07,10,24),[9.2,2.2,3.7],K.key,"conformite",{edge:false,metal:0.6});
  box(g7,[0.55,0.1,0.1],[9.65,2.2,3.7],K.key,"conformite",{edge:false,metal:0.6});
  shield=cyl(g7,0.95,0.95,0.2,[13,1.4,2],K.sec,"conformite",{seg:6,rot:[0,0,Math.PI/2]});
  box(g7,[1.8,1.6,1.8],[15.8,0.8,2],"#9aa0a6","conformite");
  label("Cloud Armor",K.sec,[13,2.65,2],"conformite");label("Inspecteurs et clients pharma",K.gcs,[15.8,1.95,2],"conformite","conformite attaque");
  label("Clé CMEK (Cloud KMS)",K.key,[9.9,2.65,3.7],"conformite","conformite");label("Périmètre VPC Service Controls",K.ps,[11.8,4.5,5.8],"conformite","conformite attaque");
  // exploitation
  const g8=grp(3.0);
  cyl(g8,0.4,0.5,2.4,[-1.2,1.25,-4.4],K.ops,"exploitation");box(g8,[1.5,0.65,1.1],[-1.2,2.75,-4.4],K.ops,"exploitation");
  box(g8,[1.52,0.2,1.12],[-1.2,2.8,-4.4],"#9ad0f5","exploitation",{edge:false});
  label("Observabilité et CI/CD",K.ops,[-1.2,3.45,-4.4],"exploitation");
  // flux
  const s1="capteurs ingestion";
  flow([[-12.9,1.1,3.4],[-8.5,2.4,2.6],[-5.1,2.0,0.5]],K.iot,{step:s1,n:4});
  flow([[-10,1.1,3.9],[-7.2,2.2,2.6],[-5.1,1.9,0.6]],K.iot,{step:s1,n:4});
  flow([[-11.5,1.1,1.4],[-8,1.9,1],[-5.1,1.8,0.2]],K.iot,{step:s1,n:4});
  fShip=flow([[-12.4,1.3,-2],[-8.5,2.4,-1.4],[-5.1,1.9,-0.3]],K.iot,{step:s1,n:14,k:3});
  flow([[-9.6,1.5,-4.3],[-7,2.1,-2.4],[-5.1,1.8,-0.5]],K.iot,{step:s1,n:4});
  flow([[-3.2,1.2,0],[-2.3,1.5,0]],K.ps,{step:"ingestion traitement",n:2,speed:0.5});
  fPipe=flow([[-2.2,1.5,0],[2.2,1.5,0]],K.df,{step:"traitement",n:6,speed:0.3,w:0.03});
  flow([[2.2,1.5,0],[3.3,2.2,-1],[3.8,2.4,-1.6]],K.df,{step:"traitement ia",n:3});
  flow([[4.4,1.6,-1.2],[4.6,1.4,0.8],[4.8,1.0,2.0]],K.ai,{step:"ia alerte",n:2,speed:0.12,sphere:true});
  flow([[4.8,1.2,3.4],[0,5.5,5.2],[-8,5,4.8],[-12.9,1.3,3.6]],K.al,{step:"alerte",n:1,speed:0.07,sphere:true,size:0.28});
  flow([[2.2,1.5,0],[5.5,2.8,-3],[8.3,1.1,-3.6]],K.df,{step:"traitement stockage",n:4});
  flow([[2.2,1.5,0],[6,2.4,-1.2],[8.3,1.0,-1.2]],K.df,{step:"traitement stockage",n:4});
  flow([[6.4,0.8,2.4],[7.8,1.3,1.6],[8.5,0.9,1.2]],K.al,{step:"alerte stockage",n:2,speed:0.15});
  flow([[2.2,1.5,0],[6,3,2.2],[8.3,1.2,3.7]],K.gcs,{step:"stockage conformite",n:3});
  flow([[10,1.0,3.6],[12.2,1.3,2.3],[13,1.4,2],[14.8,1.1,2]],K.gcs,{step:"conformite",n:3});
  attack=flow([[19.5,1.6,-0.6],[16.2,1.5,0.6],[13.3,1.4,1.85],[16.2,2.0,0.3],[19.5,2.3,-0.9]],K.al,{step:"conformite",n:6,on:false,speed:0.25});
  [[[0,1.9,-0.4],[-0.6,2.6,-2.4],[-1.2,2.8,-3.8]],[[4.8,1.2,2],[2,3.4,-1.5],[-0.6,2.9,-3.9]],[[-4.2,2.9,0],[-2.8,3.2,-2.4],[-1.6,2.9,-3.9]]]
    .forEach(p=>flow(p,K.ops,{step:"exploitation",n:3,size:0.1,w:0.02,speed:0.1}));
  trA=tracer([[-12.9,1.1,3.4],[-8.5,2.4,2.6],[-5.1,2.0,0.5],[-4.2,1.6,0],[-2.2,1.5,0],[2.2,1.5,0],[3.3,2.2,-1],[4.4,2.4,-1.8],[4.6,1.4,1],[4.8,1.1,2.8],[0,5.5,5.2],[-8,5,4.8],[-12.9,1.3,3.6]],
    [[0,"1. Mesure anormale du compresseur",K.al],[0.2,"2. Pub/Sub reçoit le message",K.al],[0.28,"3. Dataflow agrège et enrichit",K.al],[0.4,"4. Vertex AI prédit une panne",K.al],[0.5,"5. Le service d’alerte sur GKE réagit",K.al],[0.6,"6. Chauffeur et répartiteur prévenus",K.al],[0.98,"Objectif de bout en bout : moins de 60 s",K.al]],11);
}
function onScen(id){
  wExtra.forEach(m=>m.scale.setScalar(0.001));nA.forEach(m=>m.scale.setScalar(1));nExtra.forEach(m=>m.scale.setScalar(0.001));
  zoneA.material.color.set("#fbd3cf");trailer1.material.color.set("#f4f6f8");
  if(id==="attaque")attack.on=true;
  if(id==="anomalie"){trA.on=true;trA.t0=T}
}
const lerpS=(m,t,dt)=>{const s=m.scale.x+(t-m.scale.x)*Math.min(dt*4,1);m.scale.setScalar(Math.max(s,0.001))};
function tick(dt,st){
  let fill=0.25+0.04*Math.sin(T*1.3);
  if(scen==="accostage"){fShip.k=14;fShip.burst=1.7;
    fill=st<3?0.25+0.65*ease(st/3):st<4.5?0.9:st<8?0.9-0.62*((st-4.5)/3.5):0.28;
    const up=st>2.6;wExtra.forEach(m=>lerpS(m,up?1:0.001,dt||1));fPipe.burst=up?2.4:1}
  if(scen==="zone"){zoneA.material.color.set(Math.sin(T*7)>0?K.al:"#fbd3cf");nA.forEach(m=>lerpS(m,0.001,dt||1));nExtra.forEach(m=>lerpS(m,st>1.4?1:0.001,dt||1))}
  if(scen==="anomalie"){const u=(T-trA.t0)/trA.dur;trailer1.material.color.set(u<0.22&&Math.sin(T*9)>0?K.al:"#f4f6f8")}
  if(scen==="attaque"){shield.material.emissive.set(K.sec);shield.material.emissiveIntensity=0.25+0.25*Math.sin(T*8)}
  liquid.scale.y=fill*2.4;liquid.position.y=0.26+fill*1.2;
}

start();
