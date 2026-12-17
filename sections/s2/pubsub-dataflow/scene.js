const K={p:"#80868b",t:"#1a73e8",s:"#12a4b8",df:"#0b8a7d",bq:"#f9ab00",dl:"#d93025",w:"#8430ce"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 2",col:"#17181b",title:"Un pipeline de données en flux",
idea:"Les producteurs publient des messages dans un sujet ; chaque abonnement en reçoit une copie ; Dataflow transforme le flux et l’écrit dans BigQuery.",
pts:["Pub/Sub : sujets et abonnements, service mondial managé","Abonnements pull, push, ou directs vers BigQuery et Cloud Storage","Dataflow (Apache Beam) : transformations, fenêtres, données en retard","BigQuery : stockage et analyse","Sujet de lettres mortes pour les messages en échec"],
exl:"Exemple Cymbal ColdChain",ex:"Télémétrie de 45 000 véhicules, rafales à l’accostage des navires.",
trap:"Pub/Sub découple : le producteur ne dépend plus de la disponibilité ni de la vitesse du consommateur."},
{id:"sujets",nav:"Sujets",tag:"Pub/Sub",col:K.t,title:"Sujets et éditeurs",
idea:"Un sujet reçoit les messages des producteurs ; il les garde jusqu’à ce que chaque abonnement les ait acquittés.",
pts:["Plusieurs producteurs sur un même sujet","Rétention des messages, relecture avec seek","Clé d’ordre pour garder l’ordre par entité","Schémas pour valider les messages"],
exl:"Pour réviser",ex:"Chaque véhicule publie sa télémétrie avec son identifiant comme clé d’ordre.",
trap:"L’ordre n’est garanti que par clé d’ordre, pas globalement."},
{id:"abonnements",nav:"Abonnements",tag:"Pub/Sub",col:K.s,title:"Abonnements",
idea:"Chaque abonnement reçoit tous les messages : plusieurs traitements indépendants sur le même flux.",
pts:["Pull : le consommateur vient chercher (Dataflow, workers)","Push : Pub/Sub appelle un point de terminaison HTTPS (Cloud Run)","Abonnements BigQuery ou Cloud Storage : écriture directe sans code","Acquittement, délai, nouvelles tentatives, lettres mortes"],
exl:"Pour réviser",ex:"Un abonnement pour l’alerte temps réel, un autre pour l’archivage.",
trap:"Livraison au moins une fois par défaut : les consommateurs doivent tolérer les doublons (ou activer exactement une fois en pull)."},
{id:"dataflow",nav:"Dataflow",tag:"Traitement",col:K.df,title:"Dataflow",
idea:"Un service managé qui exécute des pipelines Apache Beam, en flux comme par lots, avec autoscaling.",
pts:["Même code pour le batch et le streaming","Autoscaling horizontal des workers","Modèles prêts à l’emploi (Pub/Sub vers BigQuery…)","Dataflow Prime et Streaming Engine pour l’efficacité"],
exl:"Exemple Cymbal ColdChain",ex:"Grille, niveau Expert en performance : ETL en temps réel avec Dataflow et Pub/Sub.",
trap:"Pour des traitements Spark ou Hadoop existants, Dataproc est souvent plus simple que de tout réécrire en Beam."},
{id:"fenetres",nav:"Fenêtres",tag:"Temps",col:K.w,title:"Fenêtres et données en retard",
idea:"Un flux n’a pas de fin : on regroupe les messages par tranches de temps pour calculer des agrégats.",
pts:["Fenêtres fixes : toutes les minutes","Fenêtres glissantes : 5 minutes, toutes les minutes","Sessions : regroupées par période d’activité","Filigrane (watermark) et données en retard"],
exl:"Pour réviser",ex:"Température moyenne par conteneur, toutes les minutes.",
trap:"Le temps de l’événement (quand la mesure a eu lieu) diffère du temps de traitement : Beam calcule sur le temps de l’événement."},
{id:"bq",nav:"BigQuery",tag:"Destination",col:K.bq,title:"Écrire dans BigQuery",
idea:"Les résultats arrivent en continu dans BigQuery, interrogeables en quelques secondes.",
pts:["API Storage Write pour l’ingestion en flux","Tables partitionnées par date","Abonnement BigQuery direct si aucune transformation n’est nécessaire","Tableaux de bord Looker en quasi temps réel"],
exl:"Pour réviser",ex:"Pas de transformation nécessaire ? Un abonnement BigQuery évite Dataflow.",
trap:"N’ajoutez pas Dataflow si un abonnement BigQuery suffit : moins de composants, moins de coût."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Le flux régulier",idea:"Les messages traversent le sujet, les abonnements, Dataflow, puis arrivent dans BigQuery.",pts:["Gris : messages bruts","Vert : agrégats"]},
{id:"rafale",nav:"Rafale",tag:"Tampon",col:K.t,view:"sujets",title:"Une rafale de messages",idea:"Le nombre de messages explose ; le retard de l’abonnement grandit (le réservoir monte), puis Dataflow ajoute des workers et le résorbe.",pts:["Pub/Sub absorbe","Dataflow monte en charge","Aucun message perdu"],ex:"Cymbal ColdChain : reconnexion des capteurs à l’accostage.",trap:"Surveillez l’âge du plus ancien message non acquitté : c’est l’indicateur de retard."},
{id:"echec",nav:"Message en échec",tag:"Lettres mortes",col:K.dl,view:"abonnements",title:"Un message impossible à traiter",idea:"Un message mal formé (rouge) échoue plusieurs fois, puis part dans le sujet de lettres mortes au lieu de bloquer le flux.",pts:["Nombre maximal de tentatives","Sujet de lettres mortes","Analyse puis relecture"],ex:"Fiabilité du pipeline.",trap:"Sans lettres mortes, un message empoisonné est redistribué sans fin."}];
const VIEWS={all:[[0,8,14],[-0.5,1,-0.5],10.5],sujets:[[-4,6,8],[-4,1.4,0]],abonnements:[[-1,6,8],[-1,1,0]],dataflow:[[3,6,7],[2.5,1,0]],fenetres:[[3,5,6],[2.5,1.4,0]],bq:[[7,5,6],[6.5,1,0]]};
let liq,wx=[],dl,bad;
function build(){
  const g0=grp(0);
  [-1.4,0,1.4].forEach(z=>{box(g0,[0.8,0.8,0.8],[-8,0.45,z],K.p,"sujets");});label("Producteurs",K.p,[-8,1.3,1.6],"sujets");
  const g1=grp(0.3);
  cyl(g1,0.9,0.9,2.4,[-4,1.3,0],K.t,"sujets",{op:0.22,edge:false});liq=cyl(g1,0.82,0.82,1,[-4,0.6,0],K.t,"sujets",{op:0.85,edge:false,nopick:true});
  label("Sujet Pub/Sub",K.t,[-4,2.9,0],"sujets");
  [-1.4,0,1.4].forEach(z=>flow([[-7.5,0.7,z],[-5.8,1.4,z*0.5],[-4.8,1.2,z*0.2]],K.p,{step:"sujets",n:3,size:0.16,k:2}));
  const g2=grp(0.6);
  [["Abonnement temps réel",-1,-1],["Abonnement archive",-1,1.4]].forEach(s=>{cyl(g2,0.35,0.35,0.6,[s[1],0.35,s[2]],K.s,"abonnements",{seg:8});label(s[0],K.s,[s[1],0.95,s[2]],"abonnements")});
  flow([[-3.2,1,0],[-2,1,-0.8],[-1.3,0.6,-1]],K.s,{step:"sujets abonnements",n:3,size:0.16});flow([[-3.2,1,0.3],[-2,1,1.2],[-1.3,0.6,1.4]],K.s,{step:"abonnements",n:3,size:0.16});
  box(g2,[1.2,0.7,1],[-1,0.4,3.6],"#9fb7d4","abonnements");label("Cloud Storage (archive)",K.s,[-1,1.1,3.6],"abonnements");
  flow([[-1,0.6,1.8],[-1,0.9,2.6],[-1,0.6,3.1]],K.s,{step:"abonnements",n:2,size:0.14});
  dl=box(g2,[1,0.7,1],[-1,0.4,-3.8],K.dl,"abonnements");label("Lettres mortes",K.dl,[-1,1.1,-3.8],"abonnements","abonnements echec");
  bad=flow([[-1,0.7,-1.4],[0.4,1.2,-1.6],[-0.4,1.4,-2.4],[0.4,1.2,-2.8],[-1,0.7,-3.4]],K.dl,{step:"abonnements",n:2,on:false,speed:0.2,sphere:true});
  const g3=grp(0.9);
  box(g3,[3,0.6,0.8],[2.5,1,-1],K.df,"dataflow fenetres",{op:0.35});label("Dataflow",K.df,[2.5,1.7,-1],"dataflow");
  [1.5,2.5,3.5].forEach(x=>box(g3,[0.8,0.3,0.7],[x,1,-1],K.w,"fenetres",{op:0.6}));label("Fenêtres d’une minute",K.w,[2.5,0.4,-0.2],"fenetres","fenetres");
  box(g3,[3,0.1,1.2],[2.5,0.1,-2.6],"#d7efeb","dataflow",{edge:false});
  [1.5,2.5,3.5].forEach(x=>box(g3,[0.4,0.4,0.4],[x,0.35,-2.6],K.df,"dataflow"));
  wx=[2,3].map(x=>{const m=box(g3,[0.4,0.4,0.4],[x,0.35,-3],K.df,"dataflow");m.scale.setScalar(0.001);return m});
  flow([[-0.6,0.6,-1],[0.4,0.9,-1],[1,1,-1]],K.s,{step:"abonnements dataflow",n:2,size:0.16});
  flow([[1,1,-1],[4,1,-1]],K.df,{step:"dataflow fenetres",n:5,size:0.16,speed:0.3});
  const g4=grp(1.2);
  cyl(g4,0.8,0.8,1.2,[6.5,0.65,-1],K.bq,"bq",{seg:6});label("BigQuery",K.bq,[6.5,1.6,-1],"bq");
  flow([[4,1,-1],[5.2,1.1,-1],[5.8,0.8,-1]],"#188038",{step:"bq dataflow",n:3,size:0.2});
}
function onScen(id){dl.material.color.set(K.dl);wx.forEach(m=>m.scale.setScalar(0.001));if(id==="echec")bad.on=true;if(id==="rafale")flows.slice(0,3).forEach(f=>{f.k=3;f.burst=2.2})}
const lerpS=(m,t,dt)=>{const s=m.scale.x+(t-m.scale.x)*Math.min(dt*4,1);m.scale.setScalar(Math.max(s,0.001))};
function tick(dt,st){
  let f=0.2+0.03*Math.sin(T*1.3);
  if(scen==="rafale"){f=st<3?0.2+0.65*(st/3):st<4.5?0.85:st<8?0.85-0.6*((st-4.5)/3.5):0.25;wx.forEach(m=>lerpS(m,st>2.6?1:0.001,dt||1))}
  liq.scale.y=f*2.2;liq.position.y=0.15+f*1.1;
  if(scen==="echec")dl.material.color.set(Math.sin(T*6)>0?"#ff8a80":K.dl);
}

start();
