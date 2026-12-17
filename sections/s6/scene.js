const K={usr:"#80868b",svc:"#1a73e8",met:"#0b8a7d",log:"#5f6368",tr:"#8430ce",bud:"#188038",red:"#d93025",rel:"#e8710a",sup:"#c99700",qa:"#12a4b8"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Section 6 · ~12 %",col:"#17181b",title:"Un service, ses indicateurs et son budget d’erreur",
idea:"Le service reçoit des requêtes ; sa télémétrie part vers l’observabilité ; le SLO fixe la part d’erreurs tolérée, et ce qu’il en reste forme le budget d’erreur, représenté ici comme un réservoir.",
pts:["6.1 Pilier excellence opérationnelle du Well-Architected Framework","6.2 Solutions d’observabilité","6.3 Déploiement et gestion des releases","6.4 Support des solutions déployées","6.5 Contrôle qualité","6.6 Fiabilité en production : chaos engineering, tests d’intrusion et de charge"],
exl:"Dans les études de cas",ex:"Cymbal ColdChain veut des tableaux de bord SLI/SLO et du traçage distribué ; Altostrat et EHR Healthcare veulent sortir des alertes par e-mail.",
trap:"Un SLO doit refléter ce que vit l’utilisateur. « 99,99 % partout » n’est pas une bonne réponse : chaque neuf supplémentaire coûte cher."},
{id:"pilier",nav:"6.1 Pilier",tag:"6.1",col:K.svc,title:"Le pilier excellence opérationnelle",
idea:"Exploiter efficacement : préparer, automatiser, observer, s’améliorer en continu.",
pts:["Préparer la mise en production : SLO, runbooks, revues de lancement","Automatiser les tâches répétitives (réduire le toil)","Gérer les incidents et les problèmes de façon structurée","Gérer et optimiser les ressources cloud","Améliorer en continu à partir des postmortems"],
chips:["Well-Architected Framework","SRE","Runbooks"],
exl:"Grille Cymbal ColdChain",ex:"Niveau Expert : infrastructure en code, traçage distribué, retour arrière canary déclenché par la consommation du budget d’erreur.",
trap:"L’excellence opérationnelle se prouve par l’automatisation et la mesure, pas par une équipe plus nombreuse."},
{id:"obs",nav:"6.2 Observabilité",tag:"6.2",col:K.met,title:"Observabilité : métriques, journaux, traces",
idea:"Trois signaux pour comprendre ce qui se passe : les métriques disent quoi, les journaux disent pourquoi, les traces disent où.",
pts:["Cloud Monitoring : métriques, tableaux de bord, SLO, règles d’alerte","Cloud Logging : journaux centralisés, routeur de journaux, buckets et rétention","Cloud Trace : latence de bout en bout entre microservices","Cloud Profiler : où le code consomme CPU et mémoire","Managed Service for Prometheus pour reprendre l’existant"],
chips:["Cloud Monitoring","Cloud Logging","Cloud Trace","Cloud Profiler","Managed Service for Prometheus"],
exl:"Exemple Altostrat",ex:"Aujourd’hui : un mélange de Cloud Monitoring et de Prometheus, avec des alertes surtout par e-mail.",
trap:"Pour garder Prometheus sans gérer son stockage, la réponse est Google Cloud Managed Service for Prometheus."},
{id:"release",nav:"6.3 Releases",tag:"6.3",col:K.rel,title:"Déploiement et gestion des releases",
idea:"On livre souvent et petit, de façon progressive, avec un retour arrière prêt.",
pts:["Cloud Deploy : promotion entre environnements, approbations","Canary, blue-green, rolling : choisir selon le risque","Feature flags pour séparer déploiement et activation","Budget d’erreur épuisé : on gèle les nouvelles fonctionnalités"],
chips:["Cloud Deploy","Canary","Blue-green"],
exl:"Exemple EHR Healthcare",ex:"Déployer en continu pour mettre à jour le logiciel rapidement.",
trap:"Le budget d’erreur arbitre entre vitesse et stabilité : quand il est épuisé, la priorité devient la fiabilité. Lancez « Budget épuisé »."},
{id:"support",nav:"6.4 Support",tag:"6.4",col:K.sup,title:"Supporter les solutions déployées",
idea:"Quand ça casse, chacun sait quoi faire et qui appeler.",
pts:["Astreinte et escalade claires, runbooks à jour","Cloud Customer Care : niveaux de support selon la criticité","Personalized Service Health pour les incidents Google qui vous concernent","Revues régulières de capacité et de coûts"],
chips:["Cloud Customer Care","Personalized Service Health","Runbooks"],
exl:"Exemple EHR Healthcare",ex:"Des alertes envoyées par e-mail et souvent ignorées.",
trap:"Une alerte doit être actionnable et aller vers la bonne personne : trop d’alertes, c’est aucune alerte."},
{id:"qualite",nav:"6.5 Qualité",tag:"6.5",col:K.qa,title:"Contrôle qualité",
idea:"On vérifie à chaque étape que ce qui part en production respecte les standards.",
pts:["Tests automatisés dans le pipeline (unitaires, intégration, sécurité)","Revue de code et analyse statique","Critères de sortie : SLO respectés en staging, vulnérabilités traitées","Mesurer la qualité : taux d’échec des changements, délai de restauration (DORA)"],
chips:["Cloud Build","Artifact Analysis","Métriques DORA"],
exl:"Pour réviser",ex:"Les quatre métriques DORA : fréquence de déploiement, délai de mise en production, taux d’échec des changements, délai de restauration.",
trap:"Ajouter des validations manuelles ralentit sans forcément améliorer la qualité : la réponse attendue automatise les contrôles."},
{id:"fiab",nav:"6.6 Fiabilité",tag:"6.6",col:K.red,title:"Éprouver la fiabilité",
idea:"Tests de charge, chaos engineering et tests d’intrusion révèlent les faiblesses avant les utilisateurs.",
pts:["Test de charge : vérifier l’autoscaling et les quotas avant un pic","Chaos engineering : couper une instance ou une zone, observer la reprise","Tests d’intrusion sur ses propres ressources, en respectant les conditions d’utilisation","Corriger, puis rejouer le test"],
chips:["Tests de charge","Chaos engineering","Tests d’intrusion"],
exl:"Exemple Cymbal ColdChain",ex:"Les rafales de reconnexion à l’accostage des navires : un cas idéal de test de charge.",
trap:"Un test de charge se fait dans un environnement représentatif, avec les quotas vérifiés avant. Lancez « Test de charge » et « Chaos »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Fonctionnement normal",idea:"Les requêtes réussissent presque toutes : le budget d’erreur reste plein.",pts:["Vert : métriques","Gris : journaux","Violet : traces"]},
{id:"budget",nav:"Budget épuisé",tag:"6.3",col:K.red,view:"budget",title:"Les erreurs consomment le budget",
idea:"Les requêtes en erreur (rouge) se multiplient. Le réservoir du budget d’erreur se vide, l’alerte de consommation rapide prévient l’astreinte, et les releases sont gelées.",
pts:["Alerte sur le taux de consommation du budget","Astreinte prévenue, incident ouvert","Gel des nouvelles fonctionnalités jusqu’au retour du budget"],
ex:"Cymbal ColdChain : retour arrière canary déclenché par la consommation du budget d’erreur.",trap:"On alerte sur la vitesse de consommation du budget, pas sur chaque erreur isolée."},
{id:"charge",nav:"Test de charge",tag:"6.6",col:K.svc,view:"svc",title:"Un test de charge avant le pic",
idea:"Le générateur envoie beaucoup plus de requêtes. Les instances se multiplient ; on vérifie que la latence et les erreurs restent dans le SLO.",
pts:["Monter progressivement la charge","Observer latence, erreurs, saturation","Vérifier les quotas et l’autoscaling"],
ex:"Exigence typique : absorber les pics saisonniers.",trap:"Un test de charge qui échoue sur un quota est une réussite : il l’a trouvé avant les utilisateurs."},
{id:"chaos",nav:"Chaos",tag:"6.6",col:K.red,view:"svc",title:"On coupe une instance volontairement",
idea:"Une instance disparaît. Le load balancer cesse de lui envoyer du trafic, l’autoréparation en recrée une, et les utilisateurs ne voient rien.",
pts:["Hypothèse : la perte d’une instance n’affecte pas le SLO","Expérience limitée et réversible","Mesure, puis amélioration"],
ex:"Grille Cymbal ColdChain : chaos engineering et reprise automatique au niveau Expert.",trap:"Commencez hors des heures de pointe et avec un bouton d’arrêt : le chaos engineering est contrôlé."}];
const VIEWS={all:[[0,10,15],[0,1,0.5],8.5],pilier:[[0,8,13],[0,1,0]],obs:[[0,7,3],[0,1.6,-4.5]],release:[[-7,6,7],[-6,1,0]],support:[[7,6,-1],[6,1.2,-4.5]],qualite:[[-7,6,-1],[-6,1,-4]],fiab:[[6,6,8],[4,1,2.5]],
budget:[[7,6,6],[5,1.6,0]],svc:[[0,7,10],[0,1,0.5]]};
let insts=[],extra=[],reqF,errF,liquid,lamp,gel,genF,deadI;
function build(){
  const g0=grp(0);
  box(g0,[6,0.12,5],[0,0.06,0.5],"#e9eef5","",{keep:true,edge:false,nopick:true});
  // utilisateurs et service
  const g1=grp(0.3);
  [-2,-0.7,0.6,1.9].forEach(x=>person(g1,x,6.6,K.usr,"pilier obs"));label("Utilisateurs",K.usr,[0,1.6,6.9],"pilier");
  cyl(g1,0.7,0.7,0.4,[0,0.32,3.6],"#0b8a7d","pilier",{seg:6});label("Load balancer",K.met,[0,1,3.6],"pilier");
  [-1.6,0,1.6].forEach(x=>insts.push(box(g1,[1,1,1],[x,0.62,0.8],K.svc,"pilier fiab")));
  extra=[-2.4,2.4].map(x=>{const m=box(g1,[1,1,1],[x,0.62,-0.6],K.svc,"pilier fiab");m.scale.setScalar(0.001);return m});
  label("Service (groupe d’instances)",K.svc,[0,1.6,0.4],"pilier");
  reqF=flow([[0,1,6.2],[0,0.9,4]],K.bud,{step:"pilier",n:10,k:4,sphere:true,speed:0.35});
  [-1.6,0,1.6].forEach(x=>flow([[0,0.6,3.3],[x*0.6,0.9,2],[x,0.9,1.3]],K.bud,{step:"pilier",n:2,speed:0.35}));
  errF=flow([[0,1.1,6.1],[0.4,1.1,4.6],[0.2,1,3.9]],K.red,{step:"pilier release",n:10,k:1,sphere:true,speed:0.35});
  // observabilité
  const g2=grp(0.7);
  [["Cloud Monitoring",-2.2,K.met],["Cloud Logging",0,K.log],["Cloud Trace",2.2,K.tr]].forEach(o=>{box(g2,[1.6,1.2,1.2],[o[1],0.65,-4.5],o[2],"obs");label(o[0],o[2],[o[1],1.6,-4.5],"obs")});
  [[-2.2,K.met],[0,K.log],[2.2,K.tr]].forEach(o=>flow([[0,1.2,0.3],[o[0]*0.6,1.8,-2],[o[0],1.3,-3.9]],o[1],{step:"obs",n:3,size:0.13,w:0.025,speed:0.2}));
  // budget d’erreur
  const g3=grp(1.0);
  cyl(g3,0.9,0.9,2.6,[5,1.4,0],K.bud,"release pilier",{op:0.2,edge:false});
  liquid=cyl(g3,0.82,0.82,1,[5,0.8,0],K.bud,"release pilier",{op:0.85,edge:false,nopick:true});
  label("Budget d’erreur",K.bud,[5,3,0],"release pilier");
  lamp=ball(g3,0.3,[5,3.6,1.2],"#9aa0a6","support");label("Alerte",K.red,[5,4.2,1.2],"support","budget support");
  // releases et qualité
  const g4=grp(1.3);
  box(g4,[1.6,1,1.3],[-6,0.55,0.6],K.rel,"release");label("Cloud Deploy",K.rel,[-6,1.45,0.6],"release");
  gel=box(g4,[1.8,0.12,1.5],[-6,1.15,0.6],"#9ad0f5","release",{op:0.001});
  box(g4,[1.6,1,1.3],[-6,0.55,-3.2],K.qa,"qualite");label("Tests et contrôle qualité",K.qa,[-6,1.45,-3.2],"qualite");
  flow([[-6,0.6,-2.5],[-6,0.7,-0.1]],K.qa,{step:"qualite release",n:2,speed:0.3});
  const rel=flow([[-5.2,0.8,0.6],[-3.4,1.4,0.8],[-2.1,0.9,0.8]],K.rel,{step:"release",n:2,speed:0.15});
  // support
  const g5=grp(1.6);
  person(g5,6.6,-4.4,K.sup,"support");box(g5,[1.4,0.7,0.8],[6.6,0.4,-3.6],"#e8eaed","support");label("Astreinte et support",K.sup,[6.6,1.6,-4.2],"support");
  flow([[5.3,3.4,1],[6.2,2.6,-2],[6.6,1.2,-3.9]],K.red,{step:"support",n:2,sphere:true,speed:0.2});
  // générateur de charge et chaos
  const g6=grp(1.9);
  box(g6,[1.2,0.8,1],[4.2,0.45,5.2],K.svc,"fiab");label("Générateur de charge",K.svc,[4.2,1.2,5.2],"fiab","fiab charge");
  genF=flow([[3.6,0.9,5],[1.6,1.3,4.6],[0.5,0.8,3.8]],K.svc,{step:"fiab",n:12,k:2,on:false,speed:0.4});
  deadI=insts[2];
}
function onScen(id){extra.forEach(m=>m.scale.setScalar(0.001));insts.forEach(m=>{m.scale.setScalar(1);m.material.color.set(K.svc)});lamp.material.color.set("#9aa0a6");gel.userData.base=0.001;
  if(id==="charge"){genF.on=true;genF.k=12;reqF.k=10}}
const lerpS=(m,t,dt)=>{const s=m.scale.x+(t-m.scale.x)*Math.min(dt*4,1);m.scale.setScalar(Math.max(s,0.001))};
function tick(dt,st){
  let lvl=0.92;
  if(scen==="budget"){errF.k=10;errF.burst=1.4;lvl=Math.max(0.08,0.92-st*0.12);if(lvl<0.5){lamp.material.color.set(Math.sin(T*8)>0?K.red:"#f4c7c3");gel.userData.base=0.6}}
  if(scen==="charge")extra.forEach((m,i)=>lerpS(m,st>1.5+i*0.8?1:0.001,dt||1));
  if(scen==="chaos"){const c=st%9;deadI.material.color.set(c<1.5?K.red:K.svc);lerpS(deadI,c>1.5&&c<4?0.001:1,dt||1)}
  liquid.scale.y=lvl*2.4;liquid.position.y=0.15+lvl*1.2;liquid.material.color.set(lvl<0.35?K.red:K.bud);
}

start();
