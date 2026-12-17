const K={z:"#d2e3fc",vm:"#1a73e8",lb:"#0b8a7d",red:"#d93025",r2:"#188038",cdn:"#f9ab00",bk:"#8430ce"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 1",col:"#17181b",title:"Mettre des chiffres sur la qualité de service",
idea:"Les exigences techniques disent comment le système doit se comporter : rester disponible, absorber la charge, tenir face aux pannes, répondre vite et repartir après un sinistre.",
pts:["Disponibilité : zones, régions, SLA","Scalabilité : verticale ou horizontale","Fiabilité : supprimer les points de défaillance uniques","Performance : latence et débit","Reprise : RPO et RTO"],
exl:"Pour réviser",ex:"La liste « Technical requirements » des études de cas se lit avec ces cinq mots.",
trap:"Chaque exigence se traduit en chiffre : « hautement disponible » ne suffit pas, il faut savoir combien de neuf."},
{id:"dispo",nav:"Disponibilité",tag:"Disponibilité",col:K.vm,title:"Zone, région, multirégion",
idea:"Une zone peut tomber, une région beaucoup plus rarement. On répartit selon le niveau de disponibilité demandé.",
pts:["Zonal : une seule zone, la moins chère, la plus fragile","Régional : plusieurs zones d’une région (groupes d’instances régionaux, GKE régional, Cloud SQL HA)","Multirégional : plusieurs régions, pour les besoins les plus élevés","Le SLA d’un service dépend souvent de ce choix"],
exl:"Exemple EHR Healthcare",ex:"99,9 % de disponibilité : un déploiement régional multizone suffit généralement.",
trap:"Les SLA des services ne s’additionnent pas, ils se multiplient : deux services à 99,9 % en série donnent environ 99,8 %. Lancez « Panne de zone »."},
{id:"scal",nav:"Scalabilité",tag:"Scalabilité",col:K.lb,title:"Monter en charge",
idea:"Verticalement on grossit une machine ; horizontalement on en ajoute. Le cloud favorise l’horizontal.",
pts:["Vertical : plus de CPU et de mémoire, limité et souvent avec redémarrage","Horizontal : plus d’instances, sans limite pratique","Prérequis : applications sans état, sessions stockées à part (Memorystore, Firestore)","Autoscaling sur CPU, requêtes ou longueur de file"],
exl:"Exemple EHR Healthcare",ex:"Des pannes passées venaient d’une capacité insuffisante face aux pics.",
trap:"Une application qui garde la session en mémoire locale ne se met pas à l’échelle horizontalement sans changement. Lancez « Vertical ou horizontal »."},
{id:"fiab",nav:"Fiabilité",tag:"Fiabilité",col:K.red,title:"Aucun point de défaillance unique",
idea:"Chaque composant critique existe au moins en double, et le système détecte et remplace ce qui tombe.",
pts:["Redondance des instances, des zones, des liaisons","Contrôles d’état et autoréparation","Découplage par files (Pub/Sub) pour absorber les à-coups","Tests de panne réguliers"],
exl:"Exemple Cymbal ColdChain",ex:"Éliminer les points de défaillance uniques ; une seule liaison MPLS entre deux sites aujourd’hui.",
trap:"Deux instances dans la même zone ne protègent pas d’une panne de zone."},
{id:"perf",nav:"Performance",tag:"Performance",col:K.cdn,title:"Latence et débit",
idea:"Servir au plus près de l’utilisateur et éviter de refaire le même travail.",
pts:["Load balancer mondial et réseau Premium de Google","Cloud CDN pour les contenus statiques","Caches applicatifs (Memorystore)","Choisir la région proche des utilisateurs"],
exl:"Exemple EHR Healthcare",ex:"Réduire la latence pour tous les clients.",
trap:"Ajouter des instances ne réduit pas la latence réseau d’un utilisateur lointain : rapprochez le contenu (CDN, régions)."},
{id:"reprise",nav:"RPO et RTO",tag:"Reprise",col:K.bk,title:"RPO et RTO",
idea:"RPO : combien de données on accepte de perdre. RTO : combien de temps on accepte d’être arrêté.",
pts:["RPO faible : réplication continue","RTO faible : bascule automatisée, capacité prête","Sauvegardes : snapshots, Backup and DR Service","Plus les deux sont courts, plus c’est cher"],
exl:"Pour réviser",ex:"RPO de 15 minutes = au plus 15 minutes de données perdues ; RTO de 1 heure = service rétabli en 1 heure.",
trap:"Une sauvegarde quotidienne donne un RPO pouvant aller jusqu’à 24 heures. Lancez « Panne de région »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Fonctionnement normal",idea:"Le load balancer répartit les requêtes sur trois zones de la région principale. Les données sont répliquées vers la région de secours.",pts:["Vert : requêtes","Violet : réplication"]},
{id:"zone",nav:"Panne de zone",tag:"Disponibilité",col:K.red,view:"dispo",title:"Une zone tombe",idea:"La zone A disparaît. Le load balancer l’exclut ; les zones B et C absorbent le trafic.",pts:["Contrôles d’état","Capacité de réserve dans les autres zones"],ex:"Disponibilité de 99,9 % ou plus.",trap:"Prévoyez assez de capacité pour perdre une zone : N+1 zones."},
{id:"echelle",nav:"Vertical ou horizontal",tag:"Scalabilité",col:K.lb,view:"scal",title:"Grossir ou se multiplier",idea:"À gauche, une seule machine grossit jusqu’à sa limite. À droite, les instances se multiplient selon la charge.",pts:["Vertical : simple mais plafonné","Horizontal : sans plafond pratique, demande une application sans état"],ex:"Absorber des pics saisonniers.",trap:"L’examen privilégie l’horizontal avec autoscaling."},
{id:"region",nav:"Panne de région",tag:"Reprise",col:K.bk,view:"reprise",title:"La région principale tombe",idea:"Tout le trafic part vers la région de secours, qui avait reçu les données répliquées.",pts:["RPO = retard de réplication","RTO = temps de bascule"],ex:"Plan de reprise après sinistre.",trap:"Sans réplication interrégionale, une panne de région impose une restauration depuis sauvegarde : RTO long."}];
const VIEWS={all:[[0,10,16],[0,0.8,-1.5],9],dispo:[[0,7,10],[0,0.8,0]],scal:[[12,7,10],[7.5,1,1.6]],fiab:[[0,7,10],[0,0.8,0]],perf:[[-6,6,9],[-5,1,3]],reprise:[[0,8,4],[0,0.8,-4.5]]};
let zA,zAv=[],reg1,toR1=[],toR2,big,small=[],rep;
function build(){
  const g0=grp(0);
  box(g0,[11,0.12,4],[0,0.06,0],"#e9eef5","dispo fiab",{edge:false,keep:true,nopick:true});label("Région principale",K.vm,[-4.6,0.3,2.2],"dispo");
  const g1=grp(0.3);
  [["Zone A",-3.4],["Zone B",0],["Zone C",3.4]].forEach((z,i)=>{const s=box(g1,[3,0.1,3],[z[1],0.17,0],K.z,"dispo fiab",{edge:false});if(i===0)zA=s;label(z[0],K.vm,[z[1],0.4,1.7],"dispo","dispo zone");
    [-0.6,0.6].forEach(dx=>{const m=box(g1,[0.8,0.8,0.8],[z[1]+dx,0.62,0],K.vm,"dispo fiab");if(i===0)zAv.push(m)})});
  const g2=grp(0.6);
  cyl(g2,0.8,0.8,0.4,[0,0.3,4.2],K.lb,"dispo fiab perf",{seg:6});label("Load balancer",K.lb,[0,1,4.2],"dispo perf");
  [-3,-1,1,3].forEach(x=>person(g2,x,7,"#80868b","perf"));
  flow([[0,1,6.6],[0,0.7,4.6]],K.lb,{step:"dispo perf",n:4,sphere:true,speed:0.4});
  toR1=[-3.4,0,3.4].map(x=>flow([[0,0.6,3.8],[x*0.6,1.1,2],[x,1,0.5]],K.lb,{step:"dispo fiab",n:3}));
  const g3=grp(0.9);
  box(g3,[1.6,0.9,1.2],[-5.6,0.5,4.2],K.cdn,"perf");label("Cloud CDN",K.cdn,[-5.6,1.3,4.2],"perf");
  flow([[-3,1,6.6],[-4.6,1.2,5.2],[-5.2,0.9,4.6]],K.cdn,{step:"perf",n:3,sphere:true,speed:0.4});
  const g4=grp(1.2);
  reg1=box(g4,[6,0.12,3],[0,0.06,-5],"#d6eadc","reprise",{edge:false});label("Région de secours",K.r2,[-3.2,0.3,-6.6],"reprise");
  [-1.2,0,1.2].forEach(x=>box(g4,[0.8,0.8,0.8],[x,0.5,-5],K.r2,"reprise"));
  rep=flow([[0,0.8,-0.6],[0,1.8,-2.6],[0,0.9,-4.4]],K.bk,{step:"reprise",n:3});label("Réplication",K.bk,[0.8,2,-2.6],"reprise","reprise region");
  toR2=flow([[0.4,0.6,3.8],[5.8,1.6,0],[1.2,1,-4.6]],K.r2,{step:"reprise",n:4,on:false});
  const g5=grp(1.5);
  box(g5,[3,0.1,3],[7.5,0.17,-0.2],"#e0f0ee","scal",{edge:false});box(g5,[3,0.1,3],[7.5,0.17,3.4],"#e0f0ee","scal",{edge:false});
  big=box(g5,[0.8,0.8,0.8],[7.5,0.62,-0.2],K.lb,"scal");label("Vertical",K.lb,[7.5,0.5,-1.9],"scal","scal echelle");
  small=[[6.8,2.8],[8.2,2.8],[6.8,4],[8.2,4],[7.5,3.4]].map((p,i)=>{const m=box(g5,[0.6,0.6,0.6],[p[0],0.5,p[1]],K.lb,"scal");if(i)m.scale.setScalar(0.001);return m});
  label("Horizontal",K.lb,[7.5,0.5,5.2],"scal","scal echelle");
}
function onScen(id){zA.material.color.set(K.z);zAv.forEach(m=>m.scale.setScalar(1));reg1.material.color.set("#d6eadc");big.scale.setScalar(1);big.position.y=0.62;small.forEach((m,i)=>m.scale.setScalar(i?0.001:1));
  if(id==="region"){toR2.on=true;toR1.forEach(f=>f.on=false)}}
const lerpS=(m,t,dt)=>{const s=m.scale.x+(t-m.scale.x)*Math.min(dt*4,1);m.scale.setScalar(Math.max(s,0.001))};
function tick(dt,st){
  if(scen==="zone"){zA.material.color.set(Math.sin(T*7)>0?K.red:"#f4c7c3");zAv.forEach(m=>lerpS(m,0.001,dt||1));toR1[0].on=false;toR1[1].burst=1.5;toR1[2].burst=1.5}
  if(scen==="echelle"){const c=st%10;const s=1+Math.min(c,4)*0.35;big.scale.setScalar(s);big.position.y=0.22+0.4*s;big.material.color.set(c>4?K.red:K.lb);small.forEach((m,i)=>lerpS(m,c>i*1.2?1:0.001,dt||1))}
  if(scen==="region")[...zAv].forEach(()=>{});
}

start();
