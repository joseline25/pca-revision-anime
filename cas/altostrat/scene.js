const K={prem:"#80868b",net:"#12a4b8",gcs:"#f9ab00",fn:"#1a73e8",gem:"#8430ce",mod:"#d93025",idx:"#e8710a",bot:"#d01884",bq:"#0b8a7d",ops:"#5f6368",ok:"#188038"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Altostrat Media",col:"#17181b",title:"Une médiathèque augmentée par l’IA générative",
idea:"Altostrat est déjà sur Google Cloud (GKE, Cloud Storage, BigQuery, Cloud Run functions). Elle veut ajouter l’IA générative pour résumer, décrire, modérer et converser, tout en fiabilisant ses opérations et en maîtrisant ses coûts.",
pts:["Ingestion et archivage encore sur site, à moderniser","Médias dans Cloud Storage, analytique dans BigQuery","Résumés et métadonnées générés, contenus inappropriés filtrés","Assistant conversationnel disponible 24 h/24","IA auditable et explicable"],
exl:"Déclaration de la direction",ex:"La fiabilité et la maîtrise des coûts sont les priorités.",
trap:"Altostrat utilise déjà GKE, Cloud Storage et BigQuery : la bonne réponse s’appuie sur l’existant au lieu de tout remplacer."},
{id:"hybride",nav:"Hybride",tag:"Ingestion",col:K.net,title:"Ingestion hybride et Kubernetes partout",
idea:"Les médias arrivent encore par des systèmes sur site ; on les relie au cloud et on unifie la gestion des clusters.",
pts:["Cloud Interconnect ou VPN haute disponibilité pour une ingestion sécurisée et rapide","GKE dans le cloud et Google Distributed Cloud sur site, gérés comme une flotte","Config Sync et règles communes à tous les clusters","Migration progressive de l’ingestion et de l’archive vers le cloud"],
chips:["Cloud Interconnect","Cloud VPN HA","GKE","Google Distributed Cloud","Fleets"],exl:"Exigences techniques",ex:"Connectivité hybride sécurisée et performante pour l’ingestion ; environnements Kubernetes performants sur site et dans le cloud.",
trap:"Un seul plan de gestion pour les clusters sur site et cloud : c’est la notion de flotte (fleet), pas deux outils séparés."},
{id:"stockage",nav:"Stockage",tag:"Coûts",col:K.gcs,title:"Maîtriser le coût d’une médiathèque qui grossit",
idea:"Les nouveaux contenus sont très consultés, les anciens rarement : la classe de stockage doit suivre.",
pts:["Autoclass : Cloud Storage déplace chaque objet selon son usage réel","Ou règles de cycle de vie vers Nearline, Coldline, Archive","Bucket multirégional ou birégional pour la disponibilité","Cloud CDN devant les contenus les plus vus"],
chips:["Cloud Storage","Autoclass","Cycle de vie","Cloud CDN"],exl:"Exigences",ex:"Optimiser les coûts de stockage cloud tout en gardant haute disponibilité et scalabilité, pour des volumes de médias croissants.",
trap:"Pour des accès imprévisibles, Autoclass évite les frais de récupération d’une règle de cycle de vie mal calibrée. Lancez « Autoclass »."},
{id:"ia",nav:"Résumés et métadonnées",tag:"IA générative",col:K.gem,title:"Résumer et décrire chaque média",
idea:"À chaque nouveau média, une fonction déclenche Gemini, qui lit l’audio, la vidéo et le texte pour produire un résumé et des métadonnées riches.",
pts:["Déclenchement par événement : Cloud Storage → Cloud Run functions","Gemini multimodal : résumé, chapitres, mots-clés, personnes, lieux","Speech-to-Text pour les transcriptions","Métadonnées stockées dans BigQuery et l’index de recherche"],
chips:["Cloud Run functions","Gemini","Speech-to-Text","Video Intelligence"],exl:"Exigences métier",ex:"Générer automatiquement des résumés concis ; extraire des métadonnées riches avec le NLP et la vision par ordinateur.",
trap:"Pas besoin d’entraîner un modèle de résumé : un modèle de fondation multimodal sur Vertex AI répond directement. Lancez « Nouvel épisode »."},
{id:"moderation",nav:"Modération",tag:"IA responsable",col:K.mod,title:"Détecter les contenus inappropriés, de façon explicable",
idea:"Chaque contenu passe un contrôle : l’IA signale ce qui pose problème, un humain tranche les cas douteux, et chaque décision est tracée.",
pts:["Filtres de sécurité de Gemini et classification des contenus","Relecture humaine des cas limites","Décisions journalisées pour l’audit","Explications et évaluation des modèles dans Vertex AI"],
chips:["Filtres de sécurité","Gen AI Evaluation Service","Explainable AI","Cloud Audit Logs"],exl:"Exigences",ex:"Détecter et filtrer les contenus inappropriés ; des systèmes d’IA auditables dont les décisions s’expliquent.",
trap:"« Auditable et explicable » exige des journaux et des explications, pas seulement un bon taux de détection. Lancez « Contenu signalé »."},
{id:"assistant",nav:"Assistant",tag:"Conversation",col:K.bot,title:"Un assistant disponible 24 h/24",
idea:"Les utilisateurs posent leurs questions en langage naturel : l’assistant trouve les contenus, les recommande et répond au support.",
pts:["Agent conversationnel basé sur Gemini (Conversational Agents)","Ancrage sur le catalogue de médias (recherche Vertex AI)","Recommandations personnalisées","Transfert vers un humain si nécessaire"],
chips:["Conversational Agents","Vertex AI Search","Recommandations","Gemini"],exl:"Exigences",ex:"Interaction en langage naturel avec support 24 h/24 ; chatbots avancés pour une assistance personnalisée.",
trap:"Ancrer les réponses dans le catalogue réel évite que l’assistant invente des contenus. Lancez « Question »."},
{id:"insights",nav:"Analyses",tag:"Données",col:K.bq,title:"Tendances et décisions éclairées",
idea:"BigQuery réunit consommation, métadonnées et résultats de l’IA pour guider la stratégie de contenus.",
pts:["BigQuery comme entrepôt existant","Looker pour les tableaux de bord","BigQuery ML ou Gemini dans BigQuery pour détecter les tendances","Tarification dynamique et marketing ciblé"],
chips:["BigQuery","Looker","BigQuery ML"],exl:"Exigences",ex:"Analyser les contenus pour repérer les tendances ; éclairer la stratégie de contenus par les données.",
trap:"Les données sont déjà dans BigQuery : analysez sur place plutôt que d’exporter vers un nouvel outil."},
{id:"ops",nav:"Opérations",tag:"Fiabilité",col:K.ops,title:"CI/CD centralisée et alertes utiles",
idea:"Déployer vite et de façon fiable sur tous les environnements, et sortir des alertes par e-mail.",
pts:["Cloud Build et Cloud Deploy pour les conteneurs, sur cloud et sur site","Gestion centralisée de la flotte GKE","Cloud Monitoring et Managed Service for Prometheus","Alertes vers une astreinte, basées sur les SLO"],
chips:["Cloud Build","Cloud Deploy","Fleets","Managed Service for Prometheus"],exl:"Exigences",ex:"Moderniser la CI/CD des déploiements conteneurisés avec une plateforme centralisée ; accélérer et fiabiliser les workflows sur tous les environnements.",
trap:"Prometheus est déjà là : Managed Service for Prometheus le garde sans gérer son stockage."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Fonctionnement normal",idea:"Les médias arrivent, sont enrichis par l’IA, contrôlés, indexés puis servis aux utilisateurs.",pts:["Jaune : médias","Violet : métadonnées générées","Rose : conversations"]},
{id:"upload",nav:"Nouvel épisode",tag:"Bout en bout",col:K.gem,view:"all",title:"Un nouvel épisode de podcast arrive",
idea:"Suivez la boule : ingestion depuis le site, dépôt dans Cloud Storage, fonction déclenchée, résumé par Gemini, contrôle, puis disponible pour les utilisateurs.",
pts:["Ingestion hybride","Événement Cloud Storage","Résumé et métadonnées par Gemini","Modération","Indexé et recommandé"],ex:"Résumés automatiques et métadonnées riches.",trap:"Toute la chaîne est événementielle : rien n’attend un traitement par lots nocturne."},
{id:"signal",nav:"Contenu signalé",tag:"Modération",col:K.mod,view:"moderation",title:"Un contenu inapproprié est arrêté",
idea:"Un contenu (rouge) est signalé par l’IA : il n’atteint pas l’index et part en relecture humaine ; la décision est journalisée.",
pts:["Signalement automatique","Relecture humaine","Journal d’audit de la décision"],ex:"Détecter et filtrer les contenus inappropriés.",trap:"Garder un humain sur les cas limites et tracer chaque décision répond à l’exigence d’auditabilité."},
{id:"autoclass",nav:"Autoclass",tag:"Coûts",col:K.gcs,view:"stockage",title:"Les vieux contenus refroidissent",
idea:"Les objets qui ne sont plus consultés descendent vers des classes moins chères ; ceux qui redeviennent populaires remontent.",
pts:["Descente automatique selon l’accès","Remontée en Standard à la lecture","Pas de frais de récupération avec Autoclass"],ex:"Optimiser les coûts de stockage d’un volume croissant.",trap:"Autoclass se configure au niveau du bucket : pas de règle à maintenir."},
{id:"question",nav:"Question",tag:"Assistant",col:K.bot,view:"assistant",title:"Un utilisateur cherche un documentaire",
idea:"Suivez la boule rose : la question part vers l’assistant, qui interroge l’index de médias et répond avec des recommandations.",
pts:["Question en langage naturel","Recherche dans le catalogue","Recommandations personnalisées"],ex:"Interaction en langage naturel, 24 h/24.",trap:"L’assistant s’appuie sur l’index et les métadonnées générées en amont : sans enrichissement, pas de bonne recherche."}];
const VIEWS={all:[[0,11,20],[0.5,0.5,-2.5],12],hybride:[[-8,7,9],[-9,1,0]],stockage:[[-3,6,8],[-4.5,1.6,0]],ia:[[3,6,4],[1,1,-2.5]],moderation:[[9,7,9],[4,1,0]],
assistant:[[12,6,9],[8,1,3]],insights:[[3,7,-2],[1,1,-6]],ops:[[-6,7,-2],[-6,1,-6]]};
let shelf=[],dnF=[],badF,trU,trQ,modB,okF;
function build(){
  const g0=grp(0);
  box(g0,[17,0.12,12],[1.5,0.06,0],"#e9eef5","",{keep:true,edge:false,nopick:true});label("Google Cloud",K.fn,[-6.4,0.3,5.7],"");
  // site
  const g1=grp(0.3);
  box(g1,[2.4,1.8,2.4],[-12,0.9,0],K.prem,"hybride");label("Ingestion et archives (site)",K.prem,[-12,2.3,0],"hybride");
  box(g1,[2,0.1,1.4],[-12,0.15,2.6],"#c7d6f5","hybride ops",{edge:false});[-12.6,-12,-11.4].forEach(x=>box(g1,[0.36,0.36,0.36],[x,0.4,2.6],"#3367d6","hybride ops"));
  label("GKE sur site",K.fn,[-12,0.95,2.6],"hybride","hybride ops");
  box(g1,[0.6,1.2,2],[-8.6,0.65,0],K.net,"hybride");label("Interconnect / VPN HA",K.net,[-8.6,1.6,0],"hybride");
  flow([[-10.8,1.1,0],[-9.6,1.4,0],[-8.9,1,0]],K.gcs,{step:"hybride",n:3});
  // stockage
  const g2=grp(0.6);
  [["Standard","#f9ab00"],["Nearline","#e8b13e"],["Coldline","#9fb7d4"],["Archive","#7a8696"]].forEach((c,i)=>{const y=0.5+(3-i)*0.9;shelf.push(box(g2,[2.6,0.14,2],[-4.8,y,0],c[1],"stockage"));label(c[0],c[1],[-3.1,y+0.12,0],"stockage","stockage autoclass")});
  box(g2,[0.1,3.6,2],[-6.1,1.9,0],"#9aa0a6","stockage",{edge:false});box(g2,[0.1,3.6,2],[-3.5,1.9,0],"#9aa0a6","stockage",{edge:false});
  label("Cloud Storage (Autoclass)",K.gcs,[-4.8,4,0],"stockage");
  flow([[-8.3,1,0],[-7,3.4,0.2],[-5.6,3.3,0.2]],K.gcs,{step:"hybride stockage",n:3});
  dnF=[0,1,2].map(i=>{const y=0.5+(3-i)*0.9;return flow([[-5.4+i*0.3,y+0.22,0.5],[-5.2+i*0.3,y-0.3,0.7],[-5+i*0.3,y-0.7,0.5]],K.gcs,{step:"stockage",n:2,on:false,speed:0.25})});
  // fonctions et Gemini
  const g3=grp(0.9);
  box(g3,[1.4,0.8,1.2],[-1,0.45,-2.6],K.fn,"ia");label("Cloud Run functions",K.fn,[-1,1.2,-2.6],"ia");
  mesh(g3,new THREE.OctahedronGeometry(0.6),[2.2,1.1,-2.6],K.gem,"ia");label("Gemini (résumé, métadonnées)",K.gem,[2.2,2,-2.6],"ia");
  flow([[-3.6,3.2,-0.4],[-2.2,2,-2],[-1.4,0.9,-2.5]],K.gcs,{step:"stockage ia",n:3});
  flow([[-0.3,0.6,-2.6],[0.8,1.1,-2.7],[1.6,1,-2.6]],K.fn,{step:"ia",n:2,speed:0.3});
  flow([[2.6,1,-2.1],[3.2,1.2,-0.9],[3.6,0.9,0]],K.gem,{step:"ia moderation",n:3,sphere:true});
  // modération
  const g4=grp(1.2);
  modB=box(g4,[0.3,1.8,1.8],[4,0.95,0.5],K.mod,"moderation",{op:0.6});label("Contrôle des contenus",K.mod,[4,2.2,0.5],"moderation");
  person(g4,4.2,-1.8,K.mod,"moderation");label("Relecture humaine",K.mod,[4.2,1.5,-1.8],"moderation","moderation signal");
  okF=flow([[4.2,0.9,0.6],[5.4,1.2,0.9],[6.6,0.9,1.2]],K.ok,{step:"moderation assistant",n:3,sphere:true});
  badF=flow([[2.6,1.1,-2],[3.4,1.4,-0.6],[3.85,1,0.3],[4.1,1.1,-0.8],[4.2,0.9,-1.4]],K.mod,{step:"moderation",n:3,on:false,speed:0.25});
  // index et assistant
  const g5=grp(1.5);
  cyl(g5,0.9,0.25,1.4,[7.4,1,1.4],K.idx,"assistant");label("Recherche et recommandations",K.idx,[7.4,2,1.4],"assistant");
  mesh(g5,new THREE.OctahedronGeometry(0.45),[9.4,1.4,3.8],K.bot,"assistant");box(g5,[1.6,0.8,1.2],[9.4,0.45,3.8],"#f8f9fa","assistant");label("Assistant conversationnel",K.bot,[9.4,2.2,3.8],"assistant");
  [[13,3.2],[13.6,4.4],[13,5.4]].forEach(p=>person(g5,p[0],p[1],"#80868b","assistant"));label("Utilisateurs",K.bot,[13.3,1.6,5.8],"assistant");
  flow([[12.6,1,4.2],[11.2,1.4,4],[10.2,0.9,3.9]],K.bot,{step:"assistant",n:3,sphere:true});
  flow([[8.8,0.9,3.2],[8.2,1.1,2.4],[7.8,0.9,2]],K.bot,{step:"assistant",n:2,sphere:true});
  flow([[10.2,0.6,3.6],[11.4,0.8,3.4],[12.6,0.6,3.6]],K.idx,{step:"assistant",n:3});
  // analyses
  const g6=grp(1.8);
  cyl(g6,0.8,0.8,1.2,[1.2,0.65,-6.2],K.bq,"insights",{seg:6});label("BigQuery + Looker",K.bq,[1.2,1.6,-6.2],"insights");
  flow([[2.2,0.9,-3.1],[1.8,1.3,-4.6],[1.3,0.9,-5.5]],K.gem,{step:"insights ia",n:2,sphere:true});
  flow([[12.8,0.8,3],[8,2.6,-3],[1.9,0.9,-5.9]],K.bq,{step:"insights",n:3,size:0.14,speed:0.1});
  // opérations
  const g7=grp(2.1);
  cyl(g7,0.4,0.5,2.2,[-6.2,1.15,-6],K.ops,"ops");box(g7,[1.4,0.6,1],[-6.2,2.5,-6],K.ops,"ops");label("Cloud Build, Cloud Deploy, Monitoring",K.ops,[-6.2,3.1,-6],"ops");
  flow([[-5.6,2.2,-5.4],[-9,2.4,-1],[-12,0.8,2.2]],K.ops,{step:"ops hybride",n:2,size:0.14,speed:0.12});
  flow([[-5.6,2.2,-5.4],[0,2.8,-3],[-0.9,1,-2.3]],K.ops,{step:"ops",n:2,size:0.14,speed:0.12});
  trU=tracer([[-11,1.4,0],[-8.6,1.6,0],[-6,3.3,0.2],[-4.8,3.3,0],[-2.2,2,-2],[-1,1,-2.6],[2.2,1.4,-2.6],[3.6,1.2,0],[4.5,1.2,0.7],[7.4,1.6,1.4],[9.4,1.6,3.8],[13,1.2,4.2]],
    [[0,"1. Épisode reçu sur site",K.prem],[0.15,"2. Déposé dans Cloud Storage",K.gcs],[0.33,"3. Une fonction se déclenche",K.fn],[0.45,"4. Gemini résume et décrit",K.gem],[0.6,"5. Contrôle des contenus : OK",K.ok],[0.75,"6. Indexé et recommandé",K.idx]],10);
  trQ=tracer([[13,1.2,4.2],[10.6,1.6,4],[9.4,1.8,3.8],[7.4,1.8,1.4],[9.4,1.4,3.6],[12.6,1,3.6]],[[0,"1. « Un documentaire sur les océans ? »",K.bot],[0.3,"2. L’assistant interroge le catalogue",K.bot],[0.55,"3. Contenus pertinents trouvés",K.idx],[0.8,"4. Recommandations personnalisées",K.idx]],7);
}
function onScen(id){modB.material.color.set(K.mod);
  if(id==="upload"){trU.on=true;trU.t0=T}
  if(id==="signal")badF.on=true;
  if(id==="autoclass")dnF.forEach(f=>f.on=true);
  if(id==="question"){trQ.on=true;trQ.t0=T}}
function tick(dt,st){if(scen==="signal")modB.material.color.set(Math.sin(T*7)>0?"#ff8a80":K.mod)}

start();
