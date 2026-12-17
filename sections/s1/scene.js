const K={b:"#1a73e8",g:"#1e8e3e",y:"#f9ab00",c:"#12a4b8",o:"#e8710a",r:"#d93025",grey:"#8a9099",conc:"#b9bec6",ink:"#5b5f66"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Section 1 · ~25 %",col:"#17181b",title:"Une architecture se construit du besoin vers la technique",
idea:"C’est la plus grosse section de l’examen. On part du besoin métier, on le traduit en exigences techniques, on choisit réseau, stockage et calcul, puis on planifie la migration et l’évolution. Le tout repose sur le Well-Architected Framework.",
pts:["1.1 Concevoir une infrastructure qui répond aux exigences métier","1.2 Concevoir une infrastructure qui répond aux exigences techniques","1.3 Concevoir les ressources réseau, stockage et calcul","1.4 Créer un plan de migration (documents et schémas)","1.5 Anticiper les améliorations futures"],
exl:"Dans les études de cas",ex:"La plupart des questions sur EHR Healthcare, KnightMotives, Altostrat et Cymbal Retail relèvent de cette section.",
trap:"Lisez d’abord les exigences de l’énoncé, puis choisissez. Une réponse techniquement juste qui ignore une exigence est fausse."},
{id:"waf",nav:"Fondations",tag:"Fondations",col:K.ink,title:"Les 6 piliers du Well-Architected Framework",
idea:"C’est la grille de lecture de toutes les décisions. Le guide d’examen précise que ces piliers sont présents, explicitement ou non, dans tous les objectifs.",
pts:["Excellence opérationnelle","Sécurité, confidentialité et conformité","Fiabilité","Optimisation des coûts","Optimisation des performances","Durabilité"],
chips:["Architecture Center","Gemini Cloud Assist","Active Assist"],exl:"Pour réviser",ex:"La grille d’évaluation de Cymbal ColdChain note chaque pilier de Novice à Expert : c’est exactement cette grille de lecture.",
trap:"Quand deux réponses fonctionnent, celle qui respecte le mieux les piliers (managée, sécurisée, moins chère à exploiter) l’emporte souvent."},
{id:"11",nav:"1.1",tag:"1.1",col:K.b,title:"Exigences métier : comprendre le pourquoi",
idea:"Avant de choisir un produit, on identifie ce que l’entreprise veut obtenir et comment on mesurera le succès.",
pts:["Cas d’usage métier et stratégie produit","Exigences fonctionnelles et non fonctionnelles","Plan de continuité d’activité","Optimisation des coûts (TCO, CapEx vers OpEx)","Intégration avec des systèmes externes et mouvement des données","Compromis entre coût, performance et délai","Construire, acheter, modifier ou abandonner","Indicateurs de succès (KPI, ROI)","Sécurité, conformité et observabilité dès la conception"],
chips:["Cloud Billing et budgets","Remises sur engagement","BigQuery","Looker"],exl:"Exemple EHR Healthcare",
ex:"« Intégrer les nouveaux assureurs au plus vite », « réduire la latence pour tous les clients », « baisser les coûts d’administration » : autant d’exigences métier à traduire en choix mesurables.",
trap:"Une exigence floue comme « réduire les coûts » doit mener à une décision concrète : services managés, autoscaling, remises sur engagement."},
{id:"12",nav:"1.2",tag:"1.2",col:K.g,title:"Exigences techniques : mettre des chiffres",
idea:"On traduit le besoin en objectifs mesurables : disponibilité, latence, capacité, RPO et RTO.",
pts:["Haute disponibilité et basculement : zone, région, multirégion","Élasticité et scalabilité (autoscaling, groupes d’instances gérés)","Performance et latence (load balancer global, Cloud CDN)","RPO = données qu’on accepte de perdre, RTO = durée d’interruption acceptable","Aide à la conception avec Gemini Cloud Assist"],
chips:["Cloud Load Balancing","Cloud CDN","Groupes d’instances gérés","Backup and DR Service"],exl:"Exemple EHR Healthcare",
ex:"99,9 % de disponibilité minimum pour les systèmes clients : clusters GKE régionaux, base en haute disponibilité régionale, load balancer global.",
trap:"Ne surdimensionnez pas : si 99,9 % suffit, un actif-actif multirégion coûte trop cher. On choisit le niveau qui satisfait l’exigence, pas plus."},
{id:"13",nav:"1.3",tag:"1.3",col:K.y,title:"Réseau, stockage et calcul : choisir les briques",
idea:"Comment on se connecte, où vivent les données, où tourne le code.",
pts:["Réseau : VPC global, VPC partagé, Private Service Connect, Cloud VPN haute disponibilité, Cloud Interconnect, Cross-Cloud Interconnect, Network Connectivity Center","Stockage : objet (Cloud Storage), fichiers (Filestore), relationnel (Cloud SQL, AlloyDB, Spanner), NoSQL (Firestore, Bigtable), cache (Memorystore), analytique (BigQuery)","Calcul : Compute Engine, GKE, Cloud Run, Cloud Run functions ; VM Spot et types de machines personnalisés","IA/ML : Vertex AI et API pré-entraînées"],
chips:["Cloud Interconnect","Cloud VPN HA","Spanner","Bigtable","BigQuery","GKE","Cloud Run"],exl:"Exemple EHR Healthcare",
ex:"MySQL et SQL Server vers Cloud SQL, Redis vers Memorystore, Kubernetes vers GKE, et Cloud Interconnect vers les systèmes sur site.",
trap:"Spanner pour du relationnel mondial à cohérence forte, Bigtable pour de gros volumes NoSQL à faible latence, BigQuery pour l’analytique : les confondre est un piège classique."},
{id:"14",nav:"1.4",tag:"1.4",col:K.r,title:"Plan de migration : passer de l’existant au cible",
idea:"On déplace systèmes et données sans casser la production, dans un ordre qui tient compte des dépendances.",
pts:["Évaluer l’existant et ses dépendances (Migration Center)","Choisir la méthode : rehost, replatform, refactor, ou garder sur site","Planifier le réseau et l’ordre des vagues","Tester avant de basculer : preuve de concept, migration pilote","Licences et impact financier (BYOL, nœuds à locataire unique)"],
chips:["Migration Center","Migrate to Virtual Machines","Database Migration Service","Storage Transfer Service","Transfer Appliance"],exl:"Exemple EHR Healthcare",
ex:"Le bail d’un datacenter expire : ce site part en priorité, souvent en rehost pour tenir le délai. Les intégrations historiques avec les assureurs restent sur site, reliées en hybride.",
trap:"Avec un délai court, la bonne réponse est rarement « tout réécrire » : on déplace d’abord, on modernise ensuite. Lancez le scénario « Migration »."},
{id:"15",nav:"1.5",tag:"1.5",col:K.ink,title:"Améliorations futures : garder de la place pour la suite",
idea:"Une bonne architecture peut évoluer sans tout reconstruire.",
pts:["Suivre les évolutions du cloud et des technologies","Anticiper l’évolution des besoins métier","Approche cloud-first : services managés, API, automatisation"],
chips:["Apigee","Vertex AI","BigQuery","Terraform"],exl:"Exemple KnightMotives",
ex:"Moderniser tous les véhicules en cinq ans, monétiser les données, investir dans l’IA : plateforme de données, API et ML doivent être prévus dès le départ.",
trap:"Une réponse qui enferme dans une solution figée ou propriétaire sur site va rarement dans le sens d’une exigence d’évolution."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"L’immeuble en fonctionnement",idea:"Les paquets rouges traversent la passerelle : ce sont les données qui migrent du datacenter vers le cloud.",pts:["Chaque étage repose sur le précédent","Les fondations portent tout l’édifice"]},
{id:"migration",nav:"Migration",tag:"1.4",col:K.r,view:"14",title:"Les vagues de migration",
idea:"Le datacenter se vide vague après vague : les fenêtres s’éteignent à mesure que les charges passent dans le cloud.",
pts:["Vague 1 : ce qui est simple et peu dépendant (rehost)","Vague 2 : les bases, avec Database Migration Service","Vague 3 : ce qui doit être modernisé","Ce qui ne bouge pas reste relié en hybride"],
ex:"EHR Healthcare : un bail de datacenter expire, les intégrations des assureurs restent sur site.",trap:"L’ordre des vagues suit les dépendances : on ne migre pas une application avant la base dont elle dépend sans connexion hybride."},
{id:"evolution",nav:"Évolution",tag:"1.5",col:K.ink,view:"15",title:"Ajouter un étage sans tout reconstruire",
idea:"La grue pose un nouvel étage : une nouvelle capacité (IA, nouvelles API) s’ajoute sur des fondations prévues pour ça.",
pts:["Services managés et API stables","Infrastructure en code pour reproduire","Plateforme de données réutilisable"],
ex:"KnightMotives veut ajouter des fonctions d’IA à tous ses véhicules en cinq ans.",trap:"Une architecture évolutive se reconnaît à ses interfaces (API) et à son automatisation, pas à sa taille initiale."}];
const VIEWS={all:[[13,10,16],[-2.6,3,0],10.5],waf:[[8,3.5,10],[0,1,0]],11:[[9,5,10],[0,2.1,0]],12:[[9,6,10],[0,3,0]],13:[[8,7,11],[0,3.9,0]],
14:[[0,10,20],[-4.6,3.6,0]],15:[[10,10,11],[0,6.4,-0.5]]};
let jib,ghost,newFloor,winOn=[];
function build(){
  const gw=grp(0);
  box(gw,[7.6,0.4,5.8],[0,0.2,0],K.conc,"waf");
  const PIL=[["Excellence op.",-2.6,1.9],["Sécurité",0,1.9],["Fiabilité",2.6,1.9],["Coûts",-2.6,-1.9],["Performance",0,-1.9],["Durabilité",2.6,-1.9]];
  PIL.forEach(p=>{cyl(gw,0.24,0.24,1.2,[p[1],1.0,p[2]],"#9aa0a6","waf",{edge:false});label(p[0],"#9aa0a6",[p[1],1.7,p[2]],"waf","waf")});
  label("Fondations · 6 piliers",K.grey,[3.9,0.6,2.9],"waf");
  const floor=(g,y,col,id)=>{box(g,[6,0.86,4.5],[0,y,0],col,id);box(g,[5.4,0.32,0.04],[0,y,2.27],"#0e1013",id,{edge:false,op:0.55})};
  floor(grp(0.5),2.03,K.b,"11");floor(grp(0.9),2.93,K.g,"12");
  const g13=grp(1.3);[[-2.05,K.y],[0,K.c],[2.05,K.o]].forEach(b=>box(g13,[1.9,0.86,4.5],[b[0],3.83,0],b[1],"13"));
  const g14=grp(1.7);floor(g14,4.73,K.r,"14");
  box(g14,[2.6,4.6,3],[-9.2,2.3,0],K.grey,"14");
  for(let i=0;i<4;i++)winOn.push(box(g14,[2.0,0.22,0.04],[-9.2,0.9+i*1.05,1.52],"#ffe08a","14",{edge:false}));
  box(g14,[4.9,0.12,0.9],[-5.45,4.66,0],"#d5d8dd","14");
  const g15=grp(2.1);
  ghost=box(g15,[6,0.86,4.5],[0,5.63,0],K.ink,"15",{op:0.05,eop:0.7});
  box(g15,[0.26,3.2,0.26],[2.5,6.76,-1.7],K.y,"15");
  jib=new THREE.Group();jib.position.set(2.5,8.36,-1.7);g15.add(jib);
  box(jib,[4.6,0.2,0.22],[-1.3,0,0],K.y,"15");box(jib,[0.6,0.4,0.5],[0.85,-0.25,0],K.ink,"15");
  newFloor=box(jib,[1.4,0.5,1.4],[-3,-1.6,0],K.b,"15");
  label("1.1 Exigences métier",K.b,[3.9,2.03,2.3],"11");label("1.2 Exigences techniques",K.g,[4.1,2.93,2.3],"12");
  label("1.3 Réseau, stockage, calcul",K.y,[4.3,3.83,2.3],"13");
  [["Réseau",-2.05,K.y],["Stockage",0,K.c],["Calcul",2.05,K.o]].forEach(l=>label(l[0],l[2],[l[1],4.3,2.3],"13","13"));
  label("1.4 Migration",K.r,[3.7,4.73,2.3],"14");label("Datacenter sur site",K.grey,[-9.2,4.9,1.6],"14");
  label("1.5 Évolutions futures",K.ink,[4.1,5.9,2.3],"15");
  flow([[-7.8,4.9,0],[-5.4,5.15,0],[-3.1,4.9,0]],K.r,{step:"14",n:10,k:3,speed:0.35});
}
function onScen(id){winOn.forEach(w=>w.userData.base=1);newFloor.position.set(-3,-1.6,0);newFloor.scale.setScalar(1);ghost.userData.base=0.05;
  if(id==="migration")flows[0].k=10;}
function tick(dt,st){
  jib.rotation.y=scen==="evolution"?Math.max(-0.75,Math.sin(Math.min(st,2)*0.8)*-0.75):Math.sin(T*0.4)*0.6;
  if(scen==="migration")winOn.forEach((w,i)=>{if(st>2+i*1.6)w.userData.base=0.12});
  if(scen==="evolution"&&st>2){const u=Math.min((st-2)/3,1);newFloor.position.y=-1.6-u*1.9;if(u>=1)ghost.userData.base=0.3}
}

start();
