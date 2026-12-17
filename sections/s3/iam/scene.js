const K={u:"#1a73e8",g:"#0b8a7d",sa:"#8430ce",deny:"#d93025",allow:"#c99700",res:"#5f6368",ok:"#188038"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 3",col:"#17181b",title:"Qui peut faire quoi, sur quelle ressource",
idea:"Une stratégie IAM lie un principal (qui) à un rôle (quoi) sur une ressource (où). Les stratégies s’héritent le long de la hiérarchie ; les refus passent avant les autorisations.",
pts:["Principaux : utilisateurs, groupes, comptes de service, identités fédérées","Rôles : de base, prédéfinis, personnalisés","Stratégies d’autorisation attachées à la hiérarchie","Stratégies de refus évaluées en premier","Conditions : temps, ressource, attributs"],
exl:"Pour réviser",ex:"Une requête est autorisée si aucune règle de refus ne s’applique et qu’au moins une autorisation, directe ou héritée, la permet.",
trap:"Les permissions s’ajoutent en descendant la hiérarchie : on ne retire pas, plus bas, un droit accordé plus haut (sauf stratégie de refus)."},
{id:"principaux",nav:"Principaux",tag:"Qui",col:K.u,title:"Les principaux",
idea:"Qui fait la demande : une personne, un groupe, une application.",
pts:["Comptes Google et Cloud Identity (utilisateurs)","Groupes Google : accorder aux groupes, pas aux individus","Comptes de service pour les applications","Fédération d’identités de personnel (Workforce) et de charges de travail (Workload)"],
exl:"Exemple EHR Healthcare",ex:"Utilisateurs dans Active Directory : synchronisés vers Cloud Identity, rôles donnés aux groupes.",
trap:"Accorder un rôle à des dizaines d’utilisateurs un par un est la mauvaise réponse : un groupe."},
{id:"roles",nav:"Rôles",tag:"Quoi",col:K.allow,title:"Les rôles",
idea:"Un rôle est un ensemble de permissions (service.ressource.verbe).",
pts:["Rôles de base (Propriétaire, Éditeur, Lecteur) : trop larges en production","Rôles prédéfinis par service : le bon choix par défaut","Rôles personnalisés : quand aucun prédéfini ne convient, à maintenir soi-même","Recommandations IAM pour retirer les permissions inutilisées"],
exl:"Pour réviser",ex:"Un analyste qui lance des requêtes BigQuery : roles/bigquery.jobUser et roles/bigquery.dataViewer sur le jeu de données.",
trap:"« Éditeur » sur le projet pour une seule tâche est presque toujours trop."},
{id:"strategies",nav:"Stratégies",tag:"Où",col:K.res,title:"Stratégies et héritage",
idea:"On attache les liaisons rôle–principal à l’organisation, un dossier, un projet ou une ressource ; elles descendent.",
pts:["Stratégie effective = union de toutes les stratégies héritées","Granularité : le plus bas niveau qui couvre le besoin","Stratégies de refus pour des garde-fous","Règles d’administration : ce qui est permis de configurer, pas qui"],
exl:"Pour réviser",ex:"Équipe responsable de tous les projets d’un dossier : rôle accordé une fois sur le dossier.",
trap:"IAM répond à « qui peut agir » ; les règles d’administration à « quelles configurations sont autorisées ». Lancez « Vérification d’accès »."},
{id:"comptes",nav:"Comptes de service",tag:"Applications",col:K.sa,title:"Comptes de service",
idea:"L’identité d’une application ; ce compte est lui-même une ressource dont on contrôle qui peut l’utiliser.",
pts:["Un compte de service par application, au moindre privilège","Éviter les clés téléchargées : compte attaché, Workload Identity, fédération","Usurpation contrôlée (roles/iam.serviceAccountTokenCreator)","Désactiver les comptes de service par défaut trop permissifs"],
exl:"Exemple Cymbal ColdChain",ex:"Fin des identifiants statiques dans les fichiers de configuration.",
trap:"Qui peut utiliser un compte de service hérite de ses droits : surveillez roles/iam.serviceAccountUser."},
{id:"conditions",nav:"Conditions",tag:"Contexte",col:K.g,title:"Conditions et accès temporaires",
idea:"Une liaison peut ne s’appliquer que sous condition : jusqu’à une date, sur certaines ressources, selon des tags.",
pts:["Conditions IAM : date d’expiration, nom de ressource, tags","Privileged Access Manager : élévation de droits temporaire et justifiée","Contexte d’accès (Access Context Manager) avec IAP","Journaux d’audit pour tracer chaque usage"],
exl:"Pour réviser",ex:"Un prestataire a besoin d’un accès administrateur pendant une semaine.",
trap:"Un accès temporaire se fait par condition ou élévation juste-à-temps, pas en pensant à retirer le rôle plus tard. Lancez « Accès temporaire »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Des requêtes en continu",idea:"Les requêtes des principaux passent les refus, puis les autorisations, avant d’atteindre les ressources.",pts:["Rouge : stratégies de refus","Or : stratégies d’autorisation"]},
{id:"acces",nav:"Vérification d’accès",tag:"Évaluation",col:K.ok,view:"all",title:"Alice lit un objet",idea:"Suivez la boule : aucun refus ne s’applique ; Alice appartient au groupe « data » qui a le rôle Lecteur des objets sur le dossier ; l’objet du projet en hérite : accès accordé.",pts:["Identité","Refus évalués d’abord","Autorisation héritée du dossier","Accès accordé et journalisé"],ex:"Rôle sur un dossier, ressource dans un projet.",trap:"Le chemin d’héritage explique souvent pourquoi quelqu’un a « trop » de droits."},
{id:"refuse",nav:"Accès refusé",tag:"Évaluation",col:K.deny,view:"all",title:"Bob n’a aucun rôle",idea:"La requête de Bob ne trouve aucune autorisation : elle est refusée (403) et journalisée.",pts:["Aucune liaison ne s’applique","Refus par défaut"],ex:"Moindre privilège.",trap:"403 = authentifié mais non autorisé ; 401 = non authentifié."},
{id:"temp",nav:"Accès temporaire",tag:"Conditions",col:K.g,view:"conditions",title:"Un accès qui expire",idea:"Le prestataire accède pendant la période prévue (vert) ; après la date d’expiration, la même requête est refusée (rouge).",pts:["Condition sur la date","Aucune action manuelle de retrait"],ex:"Prestataire externe pour une semaine.",trap:"Les conditions ne s’appliquent pas aux rôles de base : utilisez des rôles prédéfinis."}];
const VIEWS={all:[[0,9,14],[0,1.4,0],9],principaux:[[-6,5,7],[-7,1,0]],roles:[[-1,6,7],[-1.5,2,0]],strategies:[[6,7,7],[6,2,-0.5]],comptes:[[-6,5,5],[-7,1,-2.4]],conditions:[[-3,6,8],[-3,1,2]]};
let trA,trB,trC,refF;
function build(){
  const g0=grp(0);
  person(g0,-7.5,1.6,K.u,"principaux");label("Alice",K.u,[-7.5,1.5,1.6],"principaux");
  [[-7.9,-0.2],[-7.4,0.3],[-7,-0.3]].forEach(p=>person(g0,p[0],p[1],K.g,"principaux"));label("Groupe data",K.g,[-7.4,1.5,-0.1],"principaux");
  box(g0,[0.7,0.7,0.7],[-7.4,0.4,-2.4],K.sa,"principaux comptes");cyl(g0,0.04,0.04,0.5,[-7.4,1,-2.4],K.sa,"comptes",{edge:false});label("Compte de service",K.sa,[-7.4,1.5,-2.4],"principaux comptes");
  person(g0,-6.8,3.4,"#80868b","principaux conditions");label("Prestataire",K.res,[-6.8,1.5,3.4],"conditions");
  const g1=grp(0.4);
  box(g1,[0.25,2.4,6],[-3.6,1.2,0.2],K.deny,"strategies",{op:0.25});label("Stratégies de refus",K.deny,[-3.6,2.7,0.2],"strategies");
  box(g1,[0.25,2.4,6],[-0.6,1.2,0.2],K.allow,"strategies roles",{op:0.35});label("Stratégies d’autorisation",K.allow,[-0.6,2.7,0.2],"strategies roles");
  [["Lecteur des objets",-1.8,2.2],["Éditeur",-1.4,3.4],["Personnalisé",-2.2,1.2]].forEach((r,i)=>{const m=mesh(g1,new THREE.OctahedronGeometry(0.28),[r[1],r[2]+0.6,-2.6+i*0.4],K.allow,"roles");spin.push(m)});
  label("Rôles",K.allow,[-1.8,4.3,-2.2],"roles");
  const g2=grp(0.8);
  cyl(g2,0.7,0.7,0.4,[6,3.6,-0.5],K.res,"strategies");label("Organisation",K.res,[6,4.2,-0.5],"strategies");
  box(g2,[1.2,0.4,0.8],[6,2.4,-0.5],K.allow,"strategies");label("Dossier (rôle accordé ici)",K.allow,[6,2.95,-0.5],"strategies");
  box(g2,[1,0.6,1],[6,1.2,-0.5],"#e8eaed","strategies");label("Projet",K.res,[6,1.75,-0.5],"strategies");
  box(g2,[0.8,0.6,0.7],[6,0.35,1.2],"#f9ab00","strategies");label("Objet Cloud Storage",K.res,[6,0.9,1.7],"strategies");
  flow([[6,3.4,-0.5],[6,2.6,-0.5]],K.allow,{step:"strategies",n:1,size:0.12,w:0.03,speed:0.2});flow([[6,2.2,-0.5],[6,1.5,-0.5]],K.allow,{step:"strategies",n:1,size:0.12,w:0.03,speed:0.2});flow([[6,0.9,-0.1],[6,0.6,0.8]],K.allow,{step:"strategies",n:1,size:0.12,w:0.03,speed:0.2});
  [[-7.5,1,1.6],[-7.4,1,-0.1],[-7.4,0.8,-2.4]].forEach((p,i)=>flow([p,[-3.6,1.2,p[2]*0.5],[-0.6,1.2,p[2]*0.4],[5.4,0.6,1]],[K.u,K.g,K.sa][i],{step:"principaux strategies",n:3,sphere:true,speed:0.12}));
  refF=flow([[-6.8,1,3.4],[-4.6,1.3,3],[-3.75,1.1,2.8],[-5,1.6,3.6],[-6.6,1.3,3.8]],K.deny,{step:"conditions",n:2,on:false,speed:0.25,sphere:true});
  trA=tracer([[-7.5,1.2,1.6],[-3.6,1.4,0.8],[-0.6,1.4,0.6],[3,2.6,0],[6,2.8,-0.5],[6,1.6,-0.5],[6,0.9,1.2]],[[0,"1. Alice demande à lire l’objet",K.u],[0.2,"2. Aucune règle de refus",K.deny],[0.4,"3. Rôle du groupe data sur le dossier",K.allow],[0.8,"4. Hérité par le projet : accès accordé",K.ok]],8);
  trB=tracer([[-7,1.2,2.4],[-3.6,1.4,1.4],[-0.8,1.3,1.2],[-2.4,2,1.8],[-6.8,1.4,2.4]],[[0,"1. Bob demande à lire l’objet",K.u],[0.3,"2. Aucun refus explicite",K.deny],[0.5,"3. Aucune autorisation : 403",K.deny]],6);
  trC=tracer([[-6.8,1.2,3.4],[-3.6,1.4,2.8],[-0.6,1.4,2.4],[5.4,0.9,1.4]],[[0,"Rôle valable jusqu’au 31 décembre",K.g],[0.55,"Condition satisfaite : accès accordé",K.ok]],5);
}
function onScen(id){if(id==="acces"){trA.on=true;trA.t0=T}if(id==="refuse"){trB.on=true;trB.t0=T}if(id==="temp"){trC.on=true;trC.t0=T}}
function tick(dt,st){if(scen==="temp"){const c=st%12;trC.on=c<6;trC.t0=T-c;refF.on=c>=6;if(!trC.on){trC.m.visible=false;trC.el.style.opacity=0}}}

start();
