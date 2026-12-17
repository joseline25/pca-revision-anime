const K={r1:"#8430ce",r2:"#188038",u:"#80868b",ev:"#f9ab00",red:"#d93025",cold:"#9fb7d4"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 2",col:"#17181b",title:"Des conteneurs à la demande",
idea:"Cloud Run fait tourner des conteneurs sans serveur à gérer : il crée des instances quand des requêtes arrivent et les supprime quand il n’y en a plus.",
pts:["Services (HTTP) et jobs (tâches qui se terminent)","Révisions immuables à chaque déploiement","Mise à l’échelle de 0 à N, concurrence par instance","Répartition du trafic entre révisions","Déclenchement par événements (Eventarc, Pub/Sub)"],
exl:"Pour réviser",ex:"Altostrat utilise déjà des fonctions serverless pour le transcodage et l’extraction de métadonnées.",
trap:"Cloud Run demande des conteneurs sans état : l’état va dans une base ou Cloud Storage."},
{id:"revisions",nav:"Révisions",tag:"Déploiement",col:K.r1,title:"Services et révisions",
idea:"Chaque déploiement crée une révision immuable ; le service choisit quelle révision reçoit le trafic.",
pts:["Image de conteneur depuis Artifact Registry","Variables, secrets (Secret Manager), compte de service par service","Retour à une révision précédente en un clic","Tags pour tester une révision sans trafic"],
exl:"Pour réviser",ex:"Déployer une nouvelle version et la tester sur une URL dédiée avant de lui donner du trafic.",
trap:"Donnez à chaque service son propre compte de service au moindre privilège, pas le compte par défaut."},
{id:"echelle",nav:"Mise à l’échelle",tag:"Échelle",col:K.r1,title:"De zéro à des milliers",
idea:"Le nombre d’instances suit le nombre de requêtes et la concurrence autorisée par instance.",
pts:["Concurrence : plusieurs requêtes par instance","Instances maximales pour protéger une base","Instances minimales pour éviter les démarrages à froid","Mise à l’échelle jusqu’à zéro : rien à payer sans trafic"],
exl:"Pour réviser",ex:"Une API utilisée surtout en journée : zéro instance la nuit.",
trap:"Le premier appel après une période sans trafic subit un démarrage à froid : instances minimales si la latence compte. Lancez « Démarrage à froid »."},
{id:"trafic",nav:"Trafic",tag:"Releases",col:K.r2,title:"Répartir le trafic",
idea:"On envoie un pourcentage du trafic vers la nouvelle révision, puis on augmente.",
pts:["Canary : 5 %, 25 %, puis 100 %","Retour arrière immédiat en remettant 100 % sur l’ancienne","Cloud Deploy pour automatiser la progression"],
exl:"Pour réviser",ex:"Réduire le risque d’une mise en production.",
trap:"La répartition par pourcentage ne garantit pas qu’un même utilisateur reste sur la même révision. Lancez « Canary »."},
{id:"evenements",nav:"Événements",tag:"Événements",col:K.ev,title:"Réagir aux événements",
idea:"Un dépôt de fichier, un message ou une planification déclenche le code.",
pts:["Eventarc : événements de nombreux services Google Cloud","Pub/Sub en push vers un service","Cloud Scheduler pour les tâches planifiées","Cloud Run functions pour du code court"],
exl:"Exemple Altostrat",ex:"Chaque nouveau média déposé déclenche le transcodage.",
trap:"Pour un traitement long par lots, utilisez un job Cloud Run plutôt qu’un service HTTP. Lancez « Fichier déposé »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Trafic régulier",idea:"Deux instances servent les requêtes de la révision 1.",pts:["Violet : révision 1"]},
{id:"froid",nav:"Démarrage à froid",tag:"Échelle",col:K.cold,view:"echelle",title:"Après une nuit sans trafic",idea:"Il n’y a plus d’instance. La première requête attend qu’une instance démarre (bleu pâle) ; les suivantes sont servies tout de suite.",pts:["Zéro instance : zéro coût","Premier appel plus lent","Instances minimales pour l’éviter"],ex:"API sensible à la latence.",trap:"Instances minimales = coût permanent : c’est un compromis."},
{id:"canary",nav:"Canary",tag:"Trafic",col:K.r2,view:"trafic",title:"10 % vers la révision 2",idea:"La révision 2 (vert) reçoit une petite part du trafic, puis tout le trafic si les indicateurs restent bons.",pts:["Répartition par pourcentage","Promotion progressive"],ex:"Déploiement sans risque.",trap:"Surveillez les erreurs de la nouvelle révision avant d’augmenter."},
{id:"fichier",nav:"Fichier déposé",tag:"Événements",col:K.ev,view:"evenements",title:"Un fichier arrive dans un bucket",idea:"Suivez la boule : l’événement Cloud Storage passe par Eventarc et réveille un service qui traite le fichier.",pts:["Événement","Déclenchement","Traitement","Résultat écrit"],ex:"Altostrat : transcodage à l’arrivée.",trap:"Rendez le traitement idempotent : un événement peut être livré plus d’une fois."}];
const VIEWS={all:[[0,8,13],[0,1,0],7],revisions:[[0,6,8],[0,1,0]],echelle:[[0,6,8],[0,1,0]],trafic:[[3,6,8],[1.5,1,0]],evenements:[[-6,6,6],[-4.5,1,-2]]};
let i1=[],i2=[],f1,f2,trF,uF;
function build(){
  const g0=grp(0);
  box(g0,[8,0.1,4],[0,0.05,0],"#efe6f8","revisions echelle trafic",{edge:false,keep:true,nopick:true});label("Service Cloud Run",K.r1,[-3.4,0.3,2.2],"revisions echelle");
  i1=[[-2.4,-0.6],[-1.2,-0.6],[-2.4,0.6],[-1.2,0.6]].map((p,j)=>{const m=box(g0,[0.8,0.8,0.8],[p[0],0.5,p[1]],K.r1,"revisions echelle trafic");if(j>1)m.scale.setScalar(0.001);return m});
  label("Révision 1",K.r1,[-1.8,1.4,0],"revisions trafic");
  i2=[[1.6,-0.6],[2.8,-0.6],[1.6,0.6],[2.8,0.6]].map(p=>{const m=box(g0,[0.8,0.8,0.8],[p[0],0.5,p[1]],K.r2,"revisions trafic");m.scale.setScalar(0.001);return m});
  label("Révision 2",K.r2,[2.2,1.4,0],"revisions trafic","revisions trafic canary");
  const g1=grp(0.4);
  [-1,0,1].forEach(x=>person(g1,x*1.5,5,K.u,"echelle trafic"));label("Utilisateurs",K.u,[0,1.5,5.4],"echelle");
  uF=flow([[0,1,4.6],[0,1,3]],K.u,{step:"echelle trafic",n:10,k:3,sphere:true,speed:0.35});
  f1=flow([[0,0.9,2.8],[-1,1.1,1.6],[-1.8,0.9,1]],K.r1,{step:"echelle trafic",n:4,sphere:true,speed:0.35});
  f2=flow([[0,0.9,2.8],[1.2,1.1,1.6],[2.2,0.9,1]],K.r2,{step:"trafic",n:4,k:1,on:false,sphere:true,speed:0.35});
  const g2=grp(0.7);
  box(g2,[1.4,0.9,1.2],[-6,0.5,-2.6],"#f9ab00","evenements");label("Bucket",K.ev,[-6,1.3,-2.6],"evenements");
  cyl(g2,0.5,0.5,0.6,[-3.6,0.35,-2.6],K.ev,"evenements",{seg:8});label("Eventarc",K.ev,[-3.6,1,-2.6],"evenements");
  trF=tracer([[-6,1.2,-2.6],[-4.8,1.4,-2.8],[-3.6,1.1,-2.6],[-2.6,1.2,-1.4],[-2.4,1,-0.6],[-4,1.6,-1.2],[-6,1.2,-2.2]],[[0,"1. Un fichier est déposé",K.ev],[0.3,"2. Eventarc transmet l’événement",K.ev],[0.55,"3. Le service traite le fichier",K.r1],[0.85,"4. Résultat écrit dans le bucket",K.r2]],7);
}
function onScen(id){i1.forEach((m,j)=>m.scale.setScalar(j>1?0.001:1));i2.forEach(m=>m.scale.setScalar(0.001));
  if(id==="canary"){f2.on=true;f2.k=1}if(id==="fichier"){trF.on=true;trF.t0=T}}
const lerpS=(m,t,dt)=>{const s=m.scale.x+(t-m.scale.x)*Math.min(dt*4,1);m.scale.setScalar(Math.max(s,0.001))};
function tick(dt,st){
  const D=dt||0.016;
  if(scen==="froid"){const c=st%10;const on=c>3;uF.on=on;f1.on=c>4.2;i1.forEach((m,j)=>{lerpS(m,(j===0&&c>3.2)||(j===1&&c>5)?1:0.001,D);m.material.color.set(j===0&&c<4.2?K.cold:K.r1)})}
  if(scen==="canary"){const c=st%14;i2.forEach((m,j)=>lerpS(m,c>1&&(j===0||c>7)?1:0.001,D));f2.k=c>7?4:1;f1.on=c<=7||c>13;if(c>7)i1.forEach(m=>lerpS(m,0.001,D))}
}

start();
