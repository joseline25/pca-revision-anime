const K={dc:"#80868b",net:"#12a4b8",gke:"#3367d6",sql:"#1a73e8",redis:"#d93025",nosql:"#188038",lb:"#0b8a7d",bq:"#f9ab00",ai:"#8430ce",obs:"#5f6368",apg:"#d01884",ins:"#c99700",red:"#d93025"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"EHR Healthcare",col:"#17181b",title:"Quitter la colocation sans couper les assureurs",
idea:"EHR fournit des logiciels de dossiers médicaux en SaaS et grandit très vite. Google Cloud remplace ses datacenters en colocation, mais les intégrations historiques avec les assureurs restent sur site pour l’instant.",
pts:["Plusieurs datacenters en colocation, dont un bail qui expire","Applications web déjà conteneurisées sur Kubernetes","MySQL, SQL Server, Redis et MongoDB","Intégrations fichiers et API avec les assureurs, sur site","Active Directory, outils de monitoring open source, alertes par e-mail"],
exl:"Déclaration de la direction",ex:"Beaucoup de pannes venaient de systèmes mal configurés, d’une capacité insuffisante face aux pics et de pratiques de monitoring incohérentes.",
trap:"Les intégrations des assureurs ne bougent pas : une réponse qui propose de les migrer ou de les réécrire maintenant contredit l’étude de cas."},
{id:"existant",nav:"Existant",tag:"Situation actuelle",col:K.dc,title:"Des datacenters en colocation",
idea:"Plusieurs sites similaires mais séparés, qui coûtent cher en formation et en exploitation. L’un d’eux doit être libéré rapidement.",
pts:["Le bail d’un datacenter arrive à échéance : il part en premier","Des environnements semblables mais gérés séparément","Utilisateurs gérés dans Microsoft Active Directory"],
chips:["Migration Center","Cloud Identity","Google Cloud Directory Sync"],exl:"Exigence métier",ex:"Réduire les coûts d’administration de l’infrastructure.",
trap:"Pour l’identité, on fédère Active Directory (synchronisation et authentification unique), on ne recrée pas les comptes. Lancez « Fin de bail »."},
{id:"hybride",nav:"Hybride",tag:"Connectivité",col:K.net,title:"Une connexion sécurisée et performante",
idea:"Le cloud et les sites restants doivent communiquer en permanence : les assureurs passent encore par le site.",
pts:["Cloud Interconnect dédié ou partenaire, redondant","Cloud VPN haute disponibilité en secours ou pour démarrer","Cloud Router pour le routage dynamique","Interfaces assureurs joignables depuis le site et depuis le cloud"],
chips:["Cloud Interconnect","Cloud VPN HA","Cloud Router"],exl:"Exigences techniques",ex:"Connexion sécurisée et performante entre le site et Google Cloud ; maintenir les interfaces historiques des assureurs.",
trap:"« Haute performance » et « sécurisé » ensemble orientent vers Interconnect ; le VPN seul est limité en débit par tunnel."},
{id:"conteneurs",nav:"Conteneurs",tag:"Plateforme",col:K.gke,title:"Des environnements de conteneurs cohérents",
idea:"Les applications sont déjà conteneurisées : on les regroupe sur GKE, avec plusieurs environnements gérés de la même façon.",
pts:["Clusters GKE régionaux pour la disponibilité","Gestion en flotte (fleets) : config et règles communes à tous les clusters","Cloud Deploy pour promouvoir de dev à staging puis prod","Autoscaling des pods et des nœuds pour les pics","Création d’environnements par infrastructure en code"],
chips:["GKE","Fleets","Config Sync","Cloud Deploy","Terraform"],exl:"Exigences techniques",ex:"Gérer de façon cohérente plusieurs environnements de conteneurs, les faire monter en charge et en provisionner de nouveaux dynamiquement.",
trap:"Les applications sont déjà en conteneurs : pas besoin de les réécrire pour Cloud Run ou de revenir à des VM. Lancez « Panne de zone » et « Pic »."},
{id:"donnees",nav:"Données",tag:"Bases",col:K.sql,title:"Des bases managées",
idea:"Chaque base existante a son équivalent managé, ce qui réduit l’administration.",
pts:["MySQL et SQL Server vers Cloud SQL (haute disponibilité régionale)","Redis vers Memorystore","MongoDB vers MongoDB Atlas sur Google Cloud, ou Firestore","Migration avec Database Migration Service"],
chips:["Cloud SQL","Memorystore","Firestore","Database Migration Service"],exl:"Exigence métier",ex:"Réduire les coûts d’administration et assurer 99,9 % de disponibilité.",
trap:"Spanner n’est pas la réponse par défaut : rien dans l’étude de cas n’exige un relationnel mondial à cohérence forte."},
{id:"acces",nav:"Accès clients",tag:"99,9 %",col:K.lb,title:"Disponibilité et faible latence pour tous",
idea:"Les cabinets, hôpitaux et assureurs du monde entier accèdent aux applications par un point d’entrée mondial.",
pts:["Load balancer d’application externe mondial","Cloud CDN pour les contenus statiques","Cloud Armor pour la protection","Backends dans plusieurs zones (et régions si besoin)"],
chips:["Cloud Load Balancing","Cloud CDN","Cloud Armor"],exl:"Exigences métier",ex:"Disponibilité minimale de 99,9 % pour tous les systèmes clients ; réduire la latence pour tous les clients.",
trap:"99,9 % autorise environ 43 minutes d’indisponibilité par mois : un déploiement régional multizone suffit généralement."},
{id:"observ",nav:"Supervision",tag:"Exploitation",col:K.obs,title:"Une supervision centralisée et proactive",
idea:"Un seul endroit pour les journaux, les métriques et les alertes, au lieu d’outils dispersés et d’e-mails ignorés.",
pts:["Cloud Logging avec rétention définie","Cloud Monitoring, tableaux de bord et SLO","Alertes vers une astreinte, pas vers des boîtes mail","Managed Service for Prometheus si l’existant l’utilise"],
chips:["Cloud Logging","Cloud Monitoring","Managed Service for Prometheus"],exl:"Exigences",ex:"Visibilité centralisée et action proactive ; journalisation, rétention, monitoring et alertes cohérents.",
trap:"« Proactif » signifie alerter avant l’impact client : alertes sur les SLO et la consommation du budget d’erreur."},
{id:"insights",nav:"Analyses",tag:"Données et IA",col:K.bq,title:"Tendances de santé et nouveaux fournisseurs",
idea:"Les données des fournisseurs alimentent l’analytique et les prédictions ; les nouveaux assureurs se branchent par API.",
pts:["Apigee pour exposer des API aux nouveaux assureurs et fournisseurs","Pub/Sub et Dataflow pour ingérer et transformer","BigQuery pour les rapports sur les tendances","Vertex AI ou BigQuery ML pour les prédictions","Protection des données de santé : IAM, chiffrement, journaux d’audit"],
chips:["Apigee","Pub/Sub","Dataflow","BigQuery","Vertex AI"],exl:"Exigences",ex:"Intégrer les nouveaux assureurs au plus vite ; prédictions et rapports sur les tendances à partir des données des fournisseurs.",
trap:"Intégrer vite de nouveaux partenaires = API gérées et ingestion standardisée, pas un nouveau connecteur fichier à chaque fois. Lancez « Nouvel assureur »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Fonctionnement normal",idea:"Les clients passent par le load balancer mondial, les applications tournent sur GKE, les assureurs restent reliés au site.",pts:["Vert : trafic clients","Turquoise : liaison hybride","Or : échanges avec les assureurs"]},
{id:"bail",nav:"Fin de bail",tag:"Migration",col:K.red,view:"migration",title:"Le datacenter dont le bail expire se vide",
idea:"Les charges du site 1 partent en vagues vers Google Cloud par Interconnect. Le site s’éteint ; les deux autres continuent.",
pts:["Vague 1 : applications conteneurisées vers GKE","Vague 2 : bases via Database Migration Service","Le site 1 est libéré avant la fin du bail"],ex:"Le bail d’un des datacenters est sur le point d’expirer.",trap:"Contrainte de délai = on migre tel quel ce qui peut l’être (rehost, conteneurs existants) et on modernise ensuite."},
{id:"zone",nav:"Panne de zone",tag:"99,9 %",col:K.red,view:"conteneurs",title:"Une zone tombe",
idea:"Les nœuds d’une zone disparaissent ; le cluster régional replanifie les pods dans les deux autres zones.",
pts:["Cluster régional : trois zones","Load balancer qui suit l’état des backends","Cloud SQL haute disponibilité : bascule automatique"],ex:"Disponibilité minimale de 99,9 %.",trap:"Un cluster zonal ne tient pas une panne de zone : pour 99,9 %, choisissez un cluster régional."},
{id:"assureur",nav:"Nouvel assureur",tag:"Intégration",col:K.apg,view:"insights",title:"Un nouvel assureur se branche",
idea:"Suivez la boule rose : l’assureur appelle une API publiée sur Apigee, ses données sont ingérées, puis disponibles pour l’analyse.",
pts:["Clé d’API et quotas sur Apigee","Ingestion par Pub/Sub et Dataflow","Données dans BigQuery pour les rapports"],ex:"Intégrer les nouveaux assureurs le plus vite possible.",trap:"Les anciens assureurs restent sur leurs interfaces historiques ; seuls les nouveaux passent par l’API."},
{id:"pic",nav:"Pic",tag:"Capacité",col:K.gke,view:"conteneurs",title:"Un pic de trafic",
idea:"Le trafic client double. Les pods se multiplient puis de nouveaux nœuds s’ajoutent automatiquement.",
pts:["Autoscaling horizontal des pods","Autoscaling des nœuds du cluster","Retour à la normale après le pic"],ex:"Des pannes passées dues à une capacité insuffisante face aux pics.",trap:"L’autoscaling remplace le surdimensionnement permanent : on paie le pic seulement pendant le pic."}];
const VIEWS={all:[[0,11,20],[-1,0.5,-1],12.5],existant:[[-8,7,9],[-13,1,0]],migration:[[-6,8,8],[-9,1,-1.5]],hybride:[[-9,7,10],[-9,1,1.5]],conteneurs:[[2,7,9],[0.5,0.8,0.8]],
donnees:[[9,6,4],[5,1,-1]],acces:[[2,6,13],[1,1,5.5]],observ:[[-2,6,-1],[-4,1.4,-5]],insights:[[13,8,7],[5,1,0]]};
let dc1,dc1w=[],migF,zoneA,nA=[],extraN=[],usrF,trI;
function build(){
  const g0=grp(0);
  box(g0,[15,0.12,12.4],[1.4,0.06,0.3],"#e9eef5","",{keep:true,edge:false,nopick:true});label("Google Cloud",K.sql,[-5.6,0.3,6.3],"");
  // datacenters
  const g1=grp(0.3);
  [[-4,"Site 1 (bail qui expire)"],[0,"Site 2"],[4,"Site 3"]].forEach((d,i)=>{const m=box(g1,[2.2,2.2,2],[-13,1.1,d[0]],K.dc,"existant");if(i===0)dc1=m;
    for(let k=0;k<3;k++){const w=box(g1,[0.05,0.2,1.5],[-11.88,0.55+k*0.6,d[0]],"#ffe08a","existant",{edge:false});if(i===0)dc1w.push(w)}
    label(d[1],i===0?K.red:K.dc,[-13,2.55,d[0]],"existant")});
  [[7.4],[8.6]].forEach(z=>{box(g1,[1.4,1,1.2],[-16.6,0.5,z[0]-1.2],K.ins,"hybride existant")});label("Assureurs (interfaces historiques)",K.ins,[-16.6,1.4,6.8],"hybride existant");
  flow([[-16,0.8,6.2],[-14.5,1.4,5.4],[-13.4,1,4.8]],K.ins,{step:"hybride existant",n:3,size:0.16});
  // hybride
  const g2=grp(0.6);
  box(g2,[0.8,1.4,2.4],[-7.6,0.75,0],K.net,"hybride");label("Interconnect + Cloud Router",K.net,[-7.6,1.8,0],"hybride");
  [-4,0,4].forEach(z=>flow([[-11.8,1.3,z],[-9.5,1.6,z*0.5],[-8,1,z*0.2]],K.net,{step:"hybride",n:2,size:0.16}));
  migF=flow([[-11.8,1.6,-4],[-9.4,2.4,-3],[-7.2,1.7,-0.6],[-3,1.8,-0.5],[-1.2,1,0.2]],K.red,{step:"existant hybride",n:8,on:false,speed:0.18});
  flow([[-7.2,1,0.4],[-5,1.3,0.8],[-3.4,0.9,1]],K.net,{step:"hybride conteneurs",n:2});
  // GKE : prod sur 3 zones, staging, dev
  const g3=grp(0.9);
  zoneA=box(g3,[1.3,0.1,1.8],[-2.2,0.17,1],"#d2e3fc","conteneurs",{edge:false});box(g3,[1.3,0.1,1.8],[-0.8,0.17,1],"#d2e3fc","conteneurs",{edge:false});box(g3,[1.3,0.1,1.8],[0.6,0.17,1],"#d2e3fc","conteneurs",{edge:false});
  [-2.2,-0.8,0.6].forEach((x,i)=>[-0.3,0.3].forEach(dx=>{const m=box(g3,[0.42,0.42,0.42],[x+dx,0.43,0.7],K.gke,"conteneurs");if(i===0)nA.push(m)}));
  extraN=[[-0.8,1.4],[0.6,1.4],[-0.8,0.1],[0.6,0.1]].map(p=>{const m=box(g3,[0.42,0.42,0.42],[p[0],0.43,p[1]],K.gke,"conteneurs");m.scale.setScalar(0.001);return m});
  label("GKE prod (3 zones)",K.gke,[-0.8,1.1,1],"conteneurs");
  [["Staging",-2.8],["Dév",-0.4]].forEach(e=>{box(g3,[2,0.1,1.4],[e[1],0.17,-1.8],"#e3e9f7","conteneurs",{edge:false});box(g3,[0.42,0.42,0.42],[e[1]-0.4,0.43,-1.8],K.gke,"conteneurs");box(g3,[0.42,0.42,0.42],[e[1]+0.4,0.43,-1.8],K.gke,"conteneurs");label(e[0],K.gke,[e[1],0.95,-1.8],"conteneurs","conteneurs")});
  label("Flotte GKE",K.gke,[-1.6,0.6,-3],"conteneurs","conteneurs");
  // données
  const g4=grp(1.2);
  [["Cloud SQL (MySQL, SQL Server)",-3.2,K.sql],["Memorystore (Redis)",-0.8,K.redis],["Firestore ou MongoDB Atlas",1.6,K.nosql]].forEach(d=>{cyl(g4,0.6,0.6,1,[5,0.55,d[1]],d[2],"donnees");label(d[0],d[2],[5,1.35,d[1]],"donnees")});
  [-3.2,-0.8,1.6].forEach(z=>flow([[1.2,0.8,0.8],[3,1.2,(0.8+z)/2],[4.3,0.7,z]],K.sql,{step:"donnees conteneurs",n:2,size:0.16}));
  // accès clients
  const g5=grp(1.5);
  cyl(g5,0.8,0.8,0.4,[-0.8,0.45,5.4],K.lb,"acces",{seg:6});label("Load balancer mondial + Cloud CDN",K.lb,[-0.8,1.15,5.4],"acces");
  [-3,-1.6,-0.2,1.2].forEach(x=>person(g5,x,9,"#80868b","acces"));label("Cabinets, hôpitaux, assureurs",K.obs,[-0.9,1.6,9.4],"acces");
  usrF=flow([[-0.8,1,8.6],[-0.8,0.9,5.8]],K.lb,{step:"acces",n:10,k:4,sphere:true,speed:0.4});
  flow([[-0.8,0.7,5],[-0.8,1,3.2],[-0.8,0.8,1.9]],K.lb,{step:"acces conteneurs",n:3});
  // supervision
  const g6=grp(1.8);
  cyl(g6,0.4,0.5,2.2,[-4.4,1.15,-5],K.obs,"observ");box(g6,[1.4,0.6,1],[-4.4,2.5,-5],K.obs,"observ");label("Cloud Logging et Monitoring",K.obs,[-4.4,3.1,-5],"observ");
  [[-0.8,0.8,0.6],[5,1,-3.2],[-7.6,1.4,0]].forEach(p=>flow([p,[(p[0]-4.4)/2,2.6,(p[2]-5)/2],[-4,2.4,-4.6]],K.obs,{step:"observ",n:2,size:0.12,w:0.02,speed:0.12}));
  // analyses
  const g7=grp(2.1);
  cyl(g7,0.7,0.7,1.1,[1.8,0.6,-5.2],K.bq,"insights",{seg:6});label("BigQuery",K.bq,[1.8,1.5,-5.2],"insights");
  mesh(g7,new THREE.IcosahedronGeometry(0.55,0),[4.4,1.2,-5.4],K.ai,"insights");label("Vertex AI",K.ai,[4.4,2.1,-5.4],"insights");
  flow([[2.5,0.7,-5.2],[3.4,1,-5.3],[3.9,1.1,-5.4]],K.bq,{step:"insights",n:2,speed:0.3});
  flow([[0.2,0.7,0.4],[1,1.4,-2.4],[1.8,0.8,-4.6]],K.bq,{step:"insights conteneurs",n:2});
  cyl(g7,0.7,0.7,0.5,[7.4,0.3,4.6],K.apg,"insights",{seg:8});label("Apigee",K.apg,[7.4,1,4.6],"insights");
  [[11,5.2],[11.8,4.2]].forEach(p=>person(g7,p[0],p[1],K.apg,"insights"));label("Nouveaux assureurs",K.apg,[11.4,1.6,5.4],"insights");
  flow([[10.6,1,5],[9,1.4,4.9],[7.9,0.8,4.7]],K.apg,{step:"insights",n:3,sphere:true});
  flow([[7.2,0.8,4],[5.2,2,-1],[2.4,0.9,-4.8]],K.apg,{step:"insights",n:3});
  trI=tracer([[11,1.1,5.2],[9,1.4,4.9],[7.4,1.1,4.6],[5.2,2,-1],[2.4,1.1,-4.8],[1.8,1.6,-5.2]],[[0,"1. L’assureur appelle l’API","#d01884"],[0.3,"2. Apigee contrôle la clé et le quota","#d01884"],[0.6,"3. Ingestion et transformation","#1a73e8"],[0.92,"4. Données disponibles dans BigQuery","#f9ab00"]],7);
}
function onScen(id){dc1.material.color.set(K.dc);dc1.userData.base=1;dc1w.forEach(w=>w.userData.base=1);nA.forEach(m=>m.scale.setScalar(1));extraN.forEach(m=>m.scale.setScalar(0.001));zoneA.material.color.set("#d2e3fc");
  if(id==="bail")migF.on=true;
  if(id==="assureur"){trI.on=true;trI.t0=T}
  if(id==="pic"){usrF.k=10;usrF.burst=1.8}}
const lerpS=(m,t,dt)=>{const s=m.scale.x+(t-m.scale.x)*Math.min(dt*4,1);m.scale.setScalar(Math.max(s,0.001))};
function tick(dt,st){
  if(scen==="bail"){dc1w.forEach((w,i)=>{if(st>2+i*1.6)w.userData.base=0.1});if(st>7){dc1.userData.base=0.3;migF.on=false}}
  if(scen==="zone"){zoneA.material.color.set(Math.sin(T*7)>0?K.red:"#f4c7c3");nA.forEach(m=>lerpS(m,0.001,dt||1));extraN.slice(0,2).forEach(m=>lerpS(m,st>1.4?1:0.001,dt||1))}
  if(scen==="pic")extraN.forEach((m,i)=>lerpS(m,st>1.2+i*0.7?1:0.001,dt||1));
}

start();
