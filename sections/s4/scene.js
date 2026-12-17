const K={dev:"#1a73e8",build:"#0b8a7d",test:"#12a4b8",reg:"#3367d6",dep:"#8430ce",prod:"#e8710a",obs:"#5f6368",inc:"#d93025",biz:"#c99700",dr:"#188038"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Section 4 · ~15 %",col:"#17181b",title:"La boucle d’amélioration continue",
idea:"Le code tourne en boucle : écrit, construit, testé, déployé, observé ; chaque incident nourrit l’amélioration suivante. Au centre, les décisions métier ; à côté, la reprise après sinistre.",
pts:["4.1 Processus techniques : cycle de développement, CI/CD, analyse des causes, tests, catalogue de services, reprise après sinistre","4.2 Processus métier : parties prenantes, gestion du changement, compétences, décisions, réussite client, CapEx/OpEx, continuité","4.3 Fiabilité en production : chaos engineering, tests d’intrusion"],
exl:"Dans les études de cas",ex:"EHR Healthcare veut déployer en continu ; Cymbal ColdChain veut passer de releases bimestrielles risquées à des déploiements canary.",
trap:"Les questions de cette section parlent souvent d’humains : former une équipe, convaincre un sponsor, réduire le risque d’un changement. La réponse n’est pas toujours un produit."},
{id:"sdlc",nav:"CI/CD",tag:"4.1",col:K.build,title:"Cycle de développement et CI/CD",
idea:"Chaque changement suit le même chemin automatisé, avec des tests à chaque étape.",
pts:["Cloud Build construit et teste à chaque commit","Artifact Registry stocke les images versionnées","Cloud Deploy promeut de staging à production, en canary ou blue-green","Tests unitaires, d’intégration, de charge et de sécurité dans le pipeline","Catalogue de services : modèles et environnements standardisés pour les équipes"],
chips:["Cloud Build","Artifact Registry","Cloud Deploy","Terraform"],
exl:"Exemple Cymbal ColdChain",ex:"Aujourd’hui : scripts shell sur Jenkins, releases bimestrielles et retours arrière manuels.",
trap:"Quand une question parle de « réduire le risque des mises en production », pensez déploiement progressif (canary) et retour arrière automatisé. Lancez « Canary »."},
{id:"rca",nav:"Analyse des causes",tag:"4.1",col:K.inc,title:"Incidents, analyse des causes et postmortem",
idea:"Un incident n’est clos qu’une fois sa cause comprise et une action d’amélioration planifiée.",
pts:["Détecter : alertes sur les SLO plutôt que sur chaque métrique","Diagnostiquer : journaux, traces, profils, Gemini Cloud Assist","Postmortem sans recherche de coupable : chronologie, cause, actions","Les actions retournent dans le backlog, avec un responsable"],
chips:["Cloud Monitoring","Cloud Logging","Cloud Trace","Gemini Cloud Assist"],
exl:"Exemple EHR Healthcare",ex:"Beaucoup de pannes venaient de systèmes mal configurés et d’un monitoring incohérent.",
trap:"Le postmortem cherche des causes systémiques, pas un coupable : une réponse qui sanctionne une personne est mauvaise. Lancez « Incident »."},
{id:"dr",nav:"Reprise",tag:"4.1",col:K.dr,title:"Reprise après sinistre",
idea:"On choisit le modèle de reprise selon le RTO et le RPO exigés, puis on le teste régulièrement.",
pts:["Sauvegarde et restauration : RTO et RPO de plusieurs heures, peu coûteux","Pilot light ou warm standby : une copie réduite prête à monter en charge","Actif-actif multirégion : RTO et RPO proches de zéro, le plus cher","Réplication : Cloud SQL avec réplica interrégional, Spanner multirégional, buckets birégionaux","Exercices réguliers : une reprise non testée ne compte pas"],
chips:["Backup and DR Service","Réplicas interrégionaux","Spanner","Buckets birégionaux"],
exl:"Exemple EHR Healthcare",ex:"La croissance oblige à adapter le plan de reprise après sinistre.",
trap:"Le modèle se choisit sur les chiffres demandés : un RPO de 0 exclut la sauvegarde quotidienne. Lancez « Sinistre »."},
{id:"metier",nav:"4.2 Métier",tag:"4.2",col:K.biz,title:"Processus métier",
idea:"Une architecture réussit si les personnes suivent : sponsors, équipes, budget et clients.",
pts:["Parties prenantes : identifier, informer, impliquer tôt","Gestion du changement : communiquer, former, avancer par étapes","Compétences : évaluer, former, recruter (Google Cloud Skills Boost)","Décisions : critères explicites, compromis documentés","CapEx vers OpEx : payer à l’usage, remises sur engagement","Continuité d’activité : processus, pas seulement technique"],
chips:["Cloud Billing","Remises sur engagement","Google Cloud Skills Boost"],
exl:"Exemple KnightMotives",ex:"Montée en compétences des employés, recrutement de talents et meilleure communication entre métier et technique.",
trap:"Face à une équipe qui ne connaît pas le cloud, la bonne réponse inclut presque toujours de la formation, pas seulement un outil."},
{id:"fiabilite",nav:"4.3 Fiabilité",tag:"4.3",col:K.inc,title:"Éprouver la fiabilité en production",
idea:"On provoque les pannes avant qu’elles n’arrivent seules, dans un cadre maîtrisé.",
pts:["Chaos engineering : couper une instance, une zone, injecter de la latence","Tests d’intrusion : prévenir Google n’est pas nécessaire, mais respecter les conditions d’utilisation","Commencer petit, mesurer, pouvoir arrêter à tout moment","Automatiser la reprise (autoréparation, redémarrage des pods)"],
chips:["Tests de charge","Chaos engineering","Tests d’intrusion"],
exl:"Grille Cymbal ColdChain",ex:"Niveau Expert en fiabilité : principes de chaos engineering et workflows de reprise automatiques.",
trap:"Le chaos engineering se fait avec une hypothèse et un périmètre limité, pas en éteignant la production au hasard."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"La boucle tourne",idea:"Les changements font le tour de la boucle en continu. Les données de production sont répliquées vers la région de secours.",pts:["Chaque station est une étape du cycle","Vert : réplication de reprise"]},
{id:"canary",nav:"Canary",tag:"4.1",col:K.dep,view:"sdlc",title:"Une nouvelle version part en canary",
idea:"La version passe tous les tests, puis Cloud Deploy l’envoie d’abord à une petite part du trafic. Les indicateurs sont bons : elle est promue à 100 %.",
pts:["Build et tests automatiques","Déploiement en staging","Canary : une petite part du trafic","Promotion si les SLO tiennent"],
ex:"Cymbal ColdChain : déploiements canary et blue-green sans interruption.",trap:"Le canary n’a de sens que si on mesure : sans SLI comparés, ce n’est qu’un déploiement lent."},
{id:"rollback",nav:"Retour arrière",tag:"4.1",col:K.inc,view:"sdlc",title:"Le canary dégrade les indicateurs",
idea:"Le canary fait monter les erreurs. Le déploiement est annulé automatiquement et la version précédente revient en production.",
pts:["Erreurs détectées sur le canary","Arrêt de la promotion","Retour à la version précédente depuis Artifact Registry"],
ex:"Cymbal ColdChain : passer des retours arrière manuels à des retours arrière automatiques.",trap:"Un retour arrière rapide suppose des artefacts immuables et versionnés : on redéploie l’image précédente, on ne reconstruit pas."},
{id:"incident",nav:"Incident",tag:"4.1",col:K.inc,view:"rca",title:"De l’alerte au backlog",
idea:"Suivez la boule rouge : l’alerte déclenche la gestion d’incident, puis le postmortem, dont les actions reviennent dans le backlog.",
pts:["Alerte sur un SLO","Gestion de l’incident","Postmortem sans recherche de coupable","Actions planifiées dans le backlog"],
ex:"EHR Healthcare : des alertes par e-mail souvent ignorées.",trap:"Remplacer les e-mails par des alertes vers une astreinte, avec des seuils basés sur les SLO."},
{id:"sinistre",nav:"Sinistre",tag:"4.1",col:K.dr,view:"dr",title:"La région principale tombe",
idea:"La production devient indisponible. Le trafic bascule vers la région de secours, qui avait reçu les données répliquées.",
pts:["Données déjà répliquées : RPO faible","Bascule du trafic : RTO selon l’automatisation","Retour à la normale planifié ensuite"],
ex:"EHR Healthcare : adapter le plan de reprise après sinistre.",trap:"RTO = combien de temps on est arrêté ; RPO = combien de données on perd. Ne les inversez pas."}];
const R6=6.2,NS=9,ANG=i=>Math.PI*(0.75+i*2/NS);
const PT=(i,y=0.9,r=R6)=>[r*Math.cos(ANG(i)),y,r*Math.sin(ANG(i))];
const VIEWS={all:[[0,15,19],[1.5,0.5,0],11],sdlc:[[-2,9,13],[-1.5,0.8,1]],rca:[[6,8,-6],[2.5,0.8,-3.5]],dr:[[13,8,9],[8,0.8,1]],metier:[[0,6,8],[0,0.8,0]],fiabilite:[[10,7,7],[4,0.8,2.5]]};
let canary,prodB,drB,usersP,usersD,trC,trR,trI,ring;
function build(){
  const g0=grp(0);
  mesh(g0,new THREE.TorusGeometry(R6,0.12,10,90),[0,0.25,0],"#c9ccd1","",{rot:[Math.PI/2,0,0],edge:false,keep:true,nopick:true});
  const ST=[["Code (Git)",K.dev,"sdlc"],["Cloud Build",K.build,"sdlc"],["Tests",K.test,"sdlc fiabilite"],["Artifact Registry",K.reg,"sdlc"],["Cloud Deploy : staging",K.dep,"sdlc"],["Production",K.prod,"sdlc dr fiabilite"],["Observabilité",K.obs,"rca"],["Incident et postmortem",K.inc,"rca"],["Backlog",K.biz,"rca metier"]];
  ST.forEach((s,i)=>{const g=grp(0.25+i*0.2);const p=PT(i,0.6);
    const m=i===5?box(g,[2,1.2,1.6],p,s[1],s[2]):box(g,[1.2,0.9,1.2],[p[0],0.5,p[2]],s[1],s[2]);if(i===5)prodB=m;
    label(s[0],s[1],[p[0],i===5?1.6:1.3,p[2]],s[2])});
  const g1=grp(2);
  const pp=PT(5,0.6);canary=box(g1,[0.6,0.6,0.6],[pp[0]-1.4,0.35,pp[2]+0.4],K.dep,"sdlc");canary.scale.setScalar(0.001);
  label("Canary",K.dep,[pp[0]-1.4,0.95,pp[2]+0.4],"sdlc","canary rollback");
  ring=flow([...Array(NS)].map((_,i)=>PT(i,0.95)),K.dev,{step:"sdlc rca",n:9,closed:true,speed:0.05,size:0.22});
  // métier au centre
  const g2=grp(2.3);
  [[-0.9,0.4],[0,-0.6],[0.9,0.4]].forEach(p=>person(g2,p[0],p[1],K.biz,"metier"));label("Parties prenantes",K.biz,[0,1.5,-0.1],"metier");
  box(g2,[2.4,0.08,0.18],[0,1.25,1.8],K.biz,"metier",{rot:[0,0,-0.18]});cyl(g2,0.1,0.18,1.2,[0,0.6,1.8],K.biz,"metier",{edge:false});
  box(g2,[0.6,0.12,0.6],[-1.1,1.48,1.8],"#9aa0a6","metier");box(g2,[0.6,0.12,0.6],[1.1,1.05,1.8],K.biz,"metier");
  label("CapEx",K.obs,[-1.1,1.9,1.8],"metier","metier");label("OpEx",K.biz,[1.1,1.45,1.8],"metier","metier");
  // utilisateurs et reprise
  const g3=grp(2.6);
  [[9,4],[10.2,4.6],[11.4,4]].forEach(p=>person(g3,p[0],p[1],"#80868b","dr"));label("Utilisateurs",K.obs,[10.2,1.6,4.6],"dr");
  drB=box(g3,[2,1.2,1.6],[11.5,0.6,-1.6],"#d6eadc","dr");label("Région de secours",K.dr,[11.5,1.6,-1.6],"dr");
  usersP=flow([[9.6,1,3.8],[7,1.4,3.4],[pp[0]+0.9,0.9,pp[2]+0.4]],K.prod,{step:"dr sdlc",n:4});
  usersD=flow([[10.6,1,3.8],[11.2,1.4,1.6],[11.5,0.9,-0.8]],K.dr,{step:"dr",n:4,on:false});
  flow([[pp[0]+1,0.7,pp[2]-0.5],[8.5,1.4,-1.8],[10.5,0.7,-1.6]],K.dr,{step:"dr",n:3,size:0.14});
  label("Réplication",K.dr,[8.3,1.9,-1.8],"dr","dr");
  const chaos=ball(g3,0.35,[pp[0]+2.4,1.8,pp[2]+2.2],K.inc,"fiabilite");label("Chaos et tests d’intrusion",K.inc,[pp[0]+2.4,2.5,pp[2]+2.2],"fiabilite");
  flow([[pp[0]+2.2,1.6,pp[2]+2],[pp[0]+1.2,1.4,pp[2]+1.2],[pp[0]+0.6,1,pp[2]+0.6]],K.inc,{step:"fiabilite",n:2,speed:0.15,sphere:true});
  const path=i=>PT(i,1.3);
  trC=tracer([0,1,2,3,4,5].map(i=>path(i)),[[0,"1. Commit",K.dev],[0.2,"2. Build et tests",K.build],[0.55,"3. Staging",K.dep],[0.85,"4. Canary puis 100 %",K.prod]],7);
  trR=tracer([path(3),path(4),path(5),[pp[0]-1.4,1.4,pp[2]+0.4],path(5),path(4),path(3)],[[0,"1. Nouvelle version",K.dep],[0.4,"2. Canary : les erreurs montent",K.inc],[0.6,"3. Retour automatique à la version précédente",K.reg]],7);
  trI=tracer([path(5),path(6),path(7),path(8),path(0)],[[0,"1. Le SLO se dégrade",K.inc],[0.25,"2. Alerte vers l’astreinte",K.inc],[0.5,"3. Incident géré puis postmortem",K.inc],[0.75,"4. Actions dans le backlog",K.biz]],7);
}
function onScen(id){canary.scale.setScalar(0.001);canary.material.color.set(K.dep);prodB.material.color.set(K.prod);
  if(id==="canary"){trC.on=true;trC.t0=T}
  if(id==="rollback"){trR.on=true;trR.t0=T}
  if(id==="incident"){trI.on=true;trI.t0=T}
  if(id==="sinistre"){usersD.on=true}}
function tick(dt,st){
  if(scen==="canary"){const u=((T-trC.t0)%10)/7;canary.scale.setScalar(u>0.8?1:0.001)}
  if(scen==="rollback"){const u=((T-trR.t0)%10)/7;canary.scale.setScalar(u>0.3&&u<0.65?1:0.001);canary.material.color.set(u>0.4?K.inc:K.dep)}
  if(scen==="sinistre"){usersP.on=false;prodB.material.color.set(Math.sin(T*6)>0?K.inc:"#f4c7c3")}
}

start();
