const K={dc:"#80868b",ev:"#1a73e8",pl:"#0b8a7d",de:"#e8710a",op:"#188038",red:"#d93025",tr:"#8430ce"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 1",col:"#17181b",title:"Le chemin de migration",
idea:"Google Cloud décrit la migration en quatre étapes : évaluer, planifier, déployer, optimiser. Les charges de travail traversent ces portes vague après vague.",
pts:["Évaluer : inventaire, dépendances, coûts","Planifier : zone d’atterrissage, réseau, identités, ordre des vagues","Déployer : déplacer les charges avec le bon outil","Optimiser : ajuster, moderniser, réduire les coûts"],
exl:"Pour réviser",ex:"Ces étapes correspondent à la sous-section 1.4 du guide (plan de migration).",
trap:"Déployer avant d’avoir une zone d’atterrissage (réseau, IAM, facturation) prête est une erreur classique."},
{id:"evaluer",nav:"Évaluer",tag:"Étape 1",col:K.ev,title:"Évaluer",
idea:"On découvre ce qui existe, ce qui dépend de quoi, et combien ça coûterait sur Google Cloud.",
pts:["Migration Center : découverte automatique, inventaire, estimation du TCO","Cartographie des dépendances entre applications","Classer chaque application : la déplacer, la moderniser, la remplacer, la garder ou la retirer","Repérer les contraintes : licences, réglementation, délais"],
exl:"Exemple EHR Healthcare",ex:"Plusieurs datacenters, des intégrations d’assureurs qui ne bougeront pas.",
trap:"Sans carte des dépendances, une vague peut casser une application restée sur site."},
{id:"planifier",nav:"Planifier",tag:"Étape 2",col:K.pl,title:"Planifier",
idea:"On construit les fondations dans le cloud et on décide de l’ordre de passage.",
pts:["Zone d’atterrissage : hiérarchie de ressources, IAM, réseau, facturation","Connectivité hybride pendant la transition","Vagues : d’abord le simple et le peu dépendant","Plan de bascule et de retour arrière"],
exl:"Exemple EHR Healthcare",ex:"Le site dont le bail expire passe dans les premières vagues.",
trap:"Une première vague « pilote » à faible risque permet de valider outils et processus."},
{id:"deployer",nav:"Déployer",tag:"Étape 3",col:K.de,title:"Déployer",
idea:"Chaque type de charge a son outil.",
pts:["VM : Migrate to Virtual Machines ; VMware : Google Cloud VMware Engine","Bases : Database Migration Service, avec réplication continue","Fichiers et objets : Storage Transfer Service, Transfer Appliance pour les très gros volumes","Conteneurs : déployer sur GKE à partir des images existantes"],
exl:"Exemple Cymbal ColdChain",ex:"480 serveurs VMware et 2,8 Po de données.",
trap:"Calculez le temps de transfert : 1 Po sur 1 Gbit/s prend environ trois mois. Lancez « Gros volume »."},
{id:"optimiser",nav:"Optimiser",tag:"Étape 4",col:K.op,title:"Optimiser",
idea:"Une fois en place, on ajuste la taille, on automatise et on modernise.",
pts:["Recommandations de redimensionnement (Active Assist)","Remises sur engagement pour la charge stable","Moderniser : conteneurs, services managés, serverless","Mesurer par rapport aux indicateurs fixés au départ"],
exl:"Exemple Cymbal ColdChain",ex:"Réduire de plus de 35 % le coût du calcul inactif.",
trap:"Le lift and shift n’est qu’un début : la valeur vient de l’optimisation qui suit."},
{id:"strategies",nav:"Stratégies",tag:"Méthodes",col:K.tr,title:"Les stratégies de migration",
idea:"Pour chaque application, on choisit une façon de migrer.",
pts:["Rehost (lift and shift) : telle quelle, le plus rapide","Replatform (lift and optimize) : petits ajustements, par exemple base managée","Refactor : réécrire pour le cloud natif","Repurchase : remplacer par un SaaS","Retain ou retire : garder sur site ou arrêter"],
exl:"Exemple EHR Healthcare",ex:"Rehost pour le site dont le bail expire, retain pour les interfaces des assureurs.",
trap:"Délai court = rehost d’abord. Lancez « Vagues »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Le chemin",idea:"Les charges sortent du datacenter et passent les quatre portes.",pts:["Une couleur par étape"]},
{id:"vagues",nav:"Vagues",tag:"Planification",col:K.de,view:"all",title:"Vague après vague",idea:"Les applications quittent le datacenter par groupes ; ses fenêtres s’éteignent à mesure qu’il se vide.",pts:["Vague pilote","Vagues suivantes par dépendances","Extinction du site"],ex:"EHR Healthcare : fin de bail.",trap:"Gardez la connectivité hybride tant que des dépendances restent sur site."},
{id:"volume",nav:"Gros volume",tag:"Données",col:K.tr,view:"deployer",title:"Trop de données pour le réseau",idea:"Le réseau mettrait des mois : on remplit un Transfer Appliance, expédié physiquement vers Google.",pts:["Calcul du temps de transfert","Transfer Appliance chargé sur site","Données importées dans Cloud Storage"],ex:"Cymbal ColdChain : 2,8 Po.",trap:"Pour des volumes modestes avec un bon débit, Storage Transfer Service suffit."},
{id:"bascule",nav:"Bascule de base",tag:"Bases",col:K.de,view:"deployer",title:"Migrer une base avec un arrêt minimal",idea:"Database Migration Service copie la base puis réplique les changements en continu ; la bascule ne dure que quelques minutes.",pts:["Chargement initial","Réplication continue","Bascule courte"],ex:"EHR Healthcare : MySQL et SQL Server vers Cloud SQL.",trap:"Un export puis import impose un arrêt pendant toute la copie."}];
const VIEWS={all:[[0,9,16],[0,1,-1],12],evaluer:[[-5,5,7],[-5.5,1,0]],planifier:[[-1,5,7],[-1.8,1,0]],deployer:[[2,6,8],[2,1,-1.5]],optimiser:[[6,5,7],[5.5,1,0]],strategies:[[0,8,12],[0,1,0]]};
let dc,win=[],main,truck,dms;
function build(){
  const g0=grp(0);
  dc=box(g0,[2.6,2.4,3],[-10,1.2,0],K.dc,"evaluer strategies");label("Datacenter",K.dc,[-10,2.8,0],"evaluer");
  for(let i=0;i<6;i++)win.push(box(g0,[0.05,0.3,0.6],[-8.68,0.6+(i%3)*0.7,i<3?-0.6:0.6],"#ffe08a","evaluer",{edge:false}));
  const G=[["Évaluer",-5.5,K.ev,"evaluer"],["Planifier",-1.8,K.pl,"planifier"],["Déployer",2,K.de,"deployer"],["Optimiser",5.5,K.op,"optimiser"]];
  G.forEach((g,i)=>{const gg=grp(0.3+i*0.3);box(gg,[0.3,2.4,0.3],[g[1],1.2,-1.4],g[2],g[3]);box(gg,[0.3,2.4,0.3],[g[1],1.2,1.4],g[2],g[3]);box(gg,[0.4,0.3,3.1],[g[1],2.5,0],g[2],g[3]);label(g[0],g[2],[g[1],3,0],g[3])});
  const g1=grp(1.6);
  box(g1,[3,0.1,3.4],[9.5,0.06,0],"#e3edfd","optimiser",{edge:false});label("Google Cloud",K.ev,[9.5,0.3,2],"optimiser");
  [[8.8,-0.8],[10.2,-0.8],[8.8,0.6],[10.2,0.6]].forEach(p=>box(g1,[0.7,0.7,0.7],[p[0],0.45,p[1]],K.op,"optimiser"));
  main=flow([[-8.6,0.8,0],[-5.5,1,0],[-1.8,1,0],[2,1,0],[5.5,1,0],[8.6,0.8,0]],K.de,{step:"evaluer planifier deployer optimiser",n:12,k:4,speed:0.06,size:0.35});
  [["Rehost",-3.5],["Replatform",-1.2],["Refactor",1.2],["Repurchase",3.5]].forEach((s,i)=>{box(g1,[1.8,0.1,0.9],[s[1]-1.5,0.08,4],"#ece2f7","strategies",{edge:false});label(s[0],K.tr,[s[1]-1.5,0.4,4],"strategies")});
  [["Retain",-9.9,3],["Retire",-9.9,4.4]].forEach(s=>label(s[0],K.dc,[s[1],0.4,s[2]],"strategies"));
  const g2=grp(1.9);
  truck=box(g2,[1.6,0.8,0.8],[-8,0.45,-4],"#e8eaed","deployer");box(g2,[0.5,0.6,0.75],[-6.95,0.35,-4],K.tr,"deployer");label("Transfer Appliance",K.tr,[-7.6,1.3,-4],"deployer");
  cyl(g2,0.6,0.6,0.9,[2,0.5,-4],K.de,"deployer");label("Database Migration Service",K.de,[2,1.3,-4],"deployer");
  dms=flow([[-8.6,0.6,-1.2],[-3,1.2,-3.4],[1.4,0.6,-3.9]],K.de,{step:"deployer",n:3,size:0.16});
  flow([[2.6,0.6,-3.8],[6,1.2,-2.6],[8.8,0.6,-1.2]],K.de,{step:"deployer",n:3,size:0.16});
}
function onScen(id){win.forEach(w=>w.userData.base=1);truck.position.x=-8;if(id==="vagues"){main.k=12;main.burst=1.6}if(id==="bascule")dms.burst=2.2}
function tick(dt,st){
  if(scen==="vagues")win.forEach((w,i)=>{if(st>1.5+i*1.2)w.userData.base=0.1});
  if(scen==="volume"){const c=st%10;truck.position.x=-8+Math.max(0,Math.min(c-2,6))*2.6}
}

start();
