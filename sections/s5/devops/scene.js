const K={v1:"#1a73e8",v2:"#188038",git:"#5f6368",cb:"#0b8a7d",ar:"#3367d6",cd:"#8430ce",u:"#80868b",red:"#d93025"};
const LANES=[["Rolling","rolling",-4.5],["Blue-green","bluegreen",0],["Canary","canary",4.5]];
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 5",col:"#17181b",title:"Trois façons de mettre en production",
idea:"Au fond, une chaîne automatisée construit et publie la nouvelle version ; devant, trois stratégies la mettent en production, chacune avec ses compromis.",
pts:["Chaîne : Git, Cloud Build, Artifact Registry, Cloud Deploy","Rolling : instances remplacées une par une","Blue-green : deux environnements, bascule d’un coup","Canary : une petite part du trafic d’abord","Infrastructure en code et GitOps"],
exl:"Exemple Cymbal ColdChain",ex:"Exigence : microservices conteneurisés avec déploiements canary et blue-green sans interruption.",
trap:"Le bon choix dépend du risque et du coût : blue-green double l’infrastructure pendant la bascule, canary demande de bonnes métriques."},
{id:"chaine",nav:"Chaîne CI/CD",tag:"Automatisation",col:K.cb,title:"La chaîne de livraison",
idea:"Chaque commit déclenche un build, des tests, une image versionnée, puis une promotion contrôlée.",
pts:["Dépôt Git : source unique de vérité","Cloud Build : build et tests","Artifact Registry : images versionnées et analysées","Cloud Deploy : promotion entre environnements avec approbations","GitOps : Config Sync applique l’état décrit dans Git"],
exl:"Exemple Altostrat",ex:"CI/CD modernisée pour les conteneurs, avec une plateforme centralisée.",
trap:"Les modifications manuelles en production créent une dérive : tout passe par Git."},
{id:"rolling",nav:"Rolling",tag:"Stratégie",col:K.v1,title:"Rolling update",
idea:"Les instances passent à la nouvelle version une par une ; les deux versions cohabitent un moment.",
pts:["Pas d’infrastructure en plus","Mise à jour progressive par défaut (groupes d’instances, Kubernetes)","Retour arrière lent : il faut tout refaire dans l’autre sens","Les versions doivent être compatibles entre elles"],
exl:"Pour réviser",ex:"Mise à jour courante d’un service sans état.",
trap:"Si les deux versions ne peuvent pas cohabiter (schéma de base incompatible), évitez le rolling."},
{id:"bluegreen",nav:"Blue-green",tag:"Stratégie",col:K.v2,title:"Blue-green",
idea:"La nouvelle version (verte) est déployée à côté de l’ancienne (bleue), puis tout le trafic bascule d’un coup.",
pts:["Bascule instantanée","Retour arrière instantané : rebasculer vers le bleu","Double infrastructure pendant la transition","Tests complets sur le vert avant la bascule"],
exl:"Pour réviser",ex:"Release critique où un retour arrière immédiat est exigé.",
trap:"Les données partagées (base) doivent rester compatibles avec les deux versions. Lancez « Blue-green »."},
{id:"canary",nav:"Canary",tag:"Stratégie",col:K.cd,title:"Canary",
idea:"Une petite part du trafic va vers la nouvelle version ; on compare les indicateurs, puis on augmente.",
pts:["Risque limité à une part des utilisateurs","Décision fondée sur les métriques (erreurs, latence)","Cloud Deploy, Gateway GKE, Cloud Run pour répartir le trafic","Retour arrière automatique si les indicateurs se dégradent"],
exl:"Grille Cymbal ColdChain",ex:"Niveau Expert : retour arrière canary déclenché par la consommation du budget d’erreur.",
trap:"Un canary sans métriques comparées n’est qu’un déploiement lent. Lancez « Canary »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Trois couloirs",idea:"Chaque couloir sert ses utilisateurs avec la version 1 (bleu). La chaîne au fond prépare la version 2 (vert).",pts:["Bleu : version 1","Vert : version 2"]},
{id:"roll",nav:"Rolling",tag:"Stratégie",col:K.v1,view:"rolling",title:"Une instance après l’autre",idea:"Les instances du couloir de gauche passent en vert une par une.",pts:["Cohabitation temporaire","Aucune instance en plus"],ex:"Mise à jour courante.",trap:"Retour arrière = un nouveau rolling."},
{id:"bg",nav:"Blue-green",tag:"Stratégie",col:K.v2,view:"bluegreen",title:"Bascule d’un coup",idea:"L’environnement vert est prêt ; tout le trafic passe du bleu au vert en une fois.",pts:["Bascule instantanée","Bleu gardé pour le retour arrière"],ex:"Release critique.",trap:"Pensez au coût du double environnement."},
{id:"can",nav:"Canary",tag:"Stratégie",col:K.cd,view:"canary",title:"10 %, puis 100 %",idea:"Une instance verte reçoit une petite part du trafic ; les indicateurs restent bons ; toutes les instances passent en vert.",pts:["Petite part du trafic","Comparaison des métriques","Promotion"],ex:"Cymbal ColdChain.",trap:"Définissez à l’avance les seuils de retour arrière."}];
const VIEWS={all:[[0,9,14],[0,1,-1],8.5],chaine:[[0,6,4],[0,1,-5]],rolling:[[-4.5,6,7],[-4.5,1,1]],bluegreen:[[0,6,7],[0,1,1]],canary:[[4.5,6,7],[4.5,1,1]]};
let L={},F={};
function build(){
  const g0=grp(0);
  [["Git",-4.5,K.git],["Cloud Build",-1.5,K.cb],["Artifact Registry",1.5,K.ar],["Cloud Deploy",4.5,K.cd]].forEach(s=>{box(g0,[1.6,0.8,1.2],[s[1],0.45,-5],s[2],"chaine");label(s[0],s[2],[s[1],1.25,-5],"chaine")});
  [-4.5,-1.5,1.5].forEach(x=>flow([[x+0.8,0.6,-5],[x+1.5,0.9,-5],[x+2.2,0.6,-5]],K.v2,{step:"chaine",n:2,speed:0.3}));
  LANES.forEach((l,li)=>{const g=grp(0.3+li*0.3);const x=l[2];
    box(g,[3.6,0.1,4],[x,0.05,1],"#eef1f5",l[1],{edge:false});label(l[0],K.u,[x,0.35,3.3],l[1]);
    L[l[1]]=[-0.9,0,0.9].map(dx=>box(g,[0.7,0.7,0.7],[x+dx,0.45,0],K.v1,l[1]));
    if(l[1]==="bluegreen")L.green=[-0.9,0,0.9].map(dx=>box(g,[0.7,0.7,0.7],[x+dx,0.45,-1.4],K.v2,l[1]));
    [-0.8,0.8].forEach(dx=>person(g,x+dx,4.6,K.u,l[1]));
    F[l[1]]=flow([[x,1,4.2],[x,0.9,2.2],[x,0.7,0.5]],K.v1,{step:l[1],n:4,sphere:true,speed:0.3});
    flow([[4.5,0.8,-4.4],[x*0.6+1.8,1.6,-2.6],[x,0.9,-0.7]],K.cd,{step:"chaine "+l[1],n:1,size:0.16,speed:0.12})});
  F.green=flow([[0,1,4.2],[0.6,1,1.4],[0,0.7,-0.9]],K.v2,{step:"bluegreen",n:4,on:false,sphere:true,speed:0.3});
  F.can=flow([[4.5,1,4.2],[5.6,1,2],[5.4,0.7,0.5]],K.v2,{step:"canary",n:4,k:1,on:false,sphere:true,speed:0.3});
}
function onScen(id){Object.values(L).flat().forEach(m=>m.material.color.set(K.v1));L.green.forEach(m=>m.material.color.set(K.v2));
  if(id==="bg")F.green.on=true;if(id==="can")F.can.on=true}
function tick(dt,st){
  if(scen==="roll"){const c=st%10;L.rolling.forEach((m,i)=>m.material.color.set(c>1.5+i*1.5?K.v2:K.v1))}
  if(scen==="bg"){const c=st%10;const sw=c>3;F.bluegreen.on=!sw;F.green.on=sw;L.bluegreen.forEach(m=>m.material.color.set(sw?"#9fb7d4":K.v1))}
  if(scen==="can"){const c=st%12;L.canary[2].material.color.set(c>1?K.v2:K.v1);F.can.k=c>7?4:1;F.canary.on=c<=7;L.canary.slice(0,2).forEach(m=>m.material.color.set(c>7?K.v2:K.v1))}
}

start();
