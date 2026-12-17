const K={req:"#c99700",des:"#8430ce",dev:"#1a73e8",tst:"#12a4b8",dep:"#0b8a7d",ops:"#e8710a",red:"#d93025",obs:"#5f6368"};
const ST=[["Exigences",-7.5,K.req,"cycle"],["Conception",-4.5,K.des,"cycle"],["Développement",-1.5,K.dev,"cycle"],["Tests",1.5,K.tst,"tests"],["Déploiement",4.5,K.dep,"cycle"],["Exploitation",7.5,K.ops,"depannage"]];
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 4",col:"#17181b",title:"Le cycle de vie du logiciel",
idea:"Les étapes s’enchaînent des exigences à l’exploitation ; ce qu’on apprend en production revient au début du cycle.",
pts:["Exigences et conception","Développement et intégration continue","Tests à chaque étape","Déploiement continu","Exploitation, dépannage et analyse des causes"],
exl:"Pour réviser",ex:"Sous-section 4.1 : cycle de développement, CI/CD, analyse des causes, tests, catalogue de services, reprise après sinistre.",
trap:"Plus un défaut est trouvé tard, plus il coûte cher : déplacez les tests vers la gauche du cycle."},
{id:"cycle",nav:"Cycle",tag:"SDLC",col:K.dev,title:"Les étapes et leurs outils",
idea:"Chaque étape a ses pratiques et ses outils Google Cloud.",
pts:["Exigences : user stories, critères d’acceptation","Conception : documents d’architecture, revues","Développement : Cloud Code, Cloud Workstations, revue de code","Intégration continue : Cloud Build à chaque commit","Déploiement : Cloud Deploy, infrastructure en code"],
exl:"Exemple Cymbal ColdChain",ex:"Aujourd’hui : scripts sur Jenkins, releases tous les deux mois.",
trap:"Un catalogue de services (modèles prêts à l’emploi) accélère les équipes sans perdre les standards."},
{id:"tests",nav:"Tests",tag:"Qualité",col:K.tst,title:"Tester à chaque étape",
idea:"Une pyramide : beaucoup de tests unitaires rapides, moins de tests d’intégration, peu de tests de bout en bout.",
pts:["Unitaires à chaque commit","Intégration avec émulateurs ou environnement de test","Tests de charge avant les pics","Tests de sécurité (analyse des images, dépendances)","Le pipeline s’arrête si un test échoue"],
exl:"Pour réviser",ex:"Un test qui échoue bloque la promotion vers staging.",
trap:"Tester en production à la place de staging est une mauvaise réponse, sauf canary contrôlé. Lancez « Test en échec »."},
{id:"depannage",nav:"Dépannage",tag:"Analyse des causes",col:K.ops,title:"Dépanner et trouver la cause",
idea:"Des symptômes (alerte, plainte) on remonte aux causes avec les métriques, journaux et traces, puis on corrige et on évite la répétition.",
pts:["Métriques : quoi et quand","Journaux : le détail de l’erreur","Traces : quel service ralentit","Postmortem : chronologie, cause, actions, sans recherche de coupable","Gemini Cloud Assist pour aider au diagnostic"],
exl:"Exemple EHR Healthcare",ex:"Des pannes dues à des systèmes mal configurés et à un monitoring incohérent.",
trap:"Redémarrer ne règle pas la cause : l’analyse doit aboutir à une action préventive. Lancez « Bug en production »."},
{id:"dr",nav:"Reprise",tag:"Continuité",col:K.dep,title:"Reprise après sinistre comme processus",
idea:"Un plan de reprise est un processus vivant : documenté, automatisé et testé régulièrement.",
pts:["Objectifs RTO et RPO par application","Procédures écrites (runbooks) et automatisées","Exercices réguliers","Mise à jour après chaque test ou incident"],
exl:"Exemple EHR Healthcare",ex:"Adapter le plan de reprise à la croissance.",
trap:"Un plan jamais testé ne compte pas."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Le cycle tourne",idea:"Les changements avancent d’étape en étape ; les retours de production repartent vers les exigences.",pts:["Une couleur par étape"]},
{id:"echec",nav:"Test en échec",tag:"Tests",col:K.red,view:"tests",title:"Un test bloque la livraison",idea:"Un changement échoue aux tests : la station passe au rouge, rien ne part vers le déploiement, le développeur corrige.",pts:["Retour rapide au développeur","Aucune version défectueuse déployée"],ex:"Réduire le risque des releases.",trap:"Contourner un test qui échoue pour livrer à l’heure est toujours la mauvaise réponse."},
{id:"bug",nav:"Bug en production",tag:"Analyse des causes",col:K.ops,view:"all",title:"Du symptôme au correctif",idea:"Suivez la boule : l’alerte arrive, on lit métriques, journaux et traces, on trouve la cause, on corrige, on teste et on déploie.",pts:["Alerte","Diagnostic","Correctif et test","Déploiement","Postmortem"],ex:"EHR : sortir des pannes à répétition.",trap:"Le postmortem produit des actions suivies, pas seulement un rapport."}];
const VIEWS={all:[[0,9,14],[0,0.8,-1],10],cycle:[[-3,6,9],[-3,1,0]],tests:[[2,5,7],[1.5,1,0]],depannage:[[8,6,5],[6.5,1,-2]],dr:[[5,6,7],[4.5,1,-1]]};
let tst,trB,fwd=[];
function build(){
  ST.forEach((s,i)=>{const g=grp(0.2+i*0.2);const m=box(g,[2,1,1.6],[s[1],0.55,0],s[2],s[3]+(s[0]==="Déploiement"?" dr":""));if(s[0]==="Tests")tst=m;label(s[0],s[2],[s[1],1.4,0],s[3])});
  ST.slice(0,5).forEach((s,i)=>fwd.push(flow([[s[1]+1,0.6,0],[s[1]+1.5,0.9,0],[s[1]+2,0.6,0]],s[2],{step:"cycle tests",n:2,speed:0.3})));
  flow([[7.5,0.9,-0.9],[4,2.6,-3.4],[-4,2.6,-3.4],[-7.5,0.9,-0.9]],K.ops,{step:"cycle depannage",n:3,speed:0.08,sphere:true});
  label("Retours de production",K.ops,[0,3,-3.4],"cycle depannage");
  const g=grp(1.6);
  [["Métriques",5.5,"#0b8a7d"],["Journaux",7.5,"#5f6368"],["Traces",9.5,"#8430ce"]].forEach(o=>{cyl(g,0.45,0.45,0.9,[o[1],0.5,-2.6],o[2],"depannage");label(o[0],o[2],[o[1],1.2,-2.6],"depannage")});
  [5.5,7.5,9.5].forEach(x=>flow([[7.5,0.7,-0.8],[x,1,-1.8],[x,0.8,-2.2]],K.obs,{step:"depannage",n:2,size:0.12,w:0.02,speed:0.2}));
  box(g,[1.4,0.9,1.2],[4.5,0.5,3],K.dep,"dr");label("Région de secours",K.dep,[4.5,1.3,3],"dr");flow([[4.5,0.6,0.8],[4.5,0.9,1.8],[4.5,0.6,2.4]],K.dep,{step:"dr",n:2,size:0.14});
  trB=tracer([[7.5,1.4,0],[7.5,1.4,-2.6],[-1.5,2.8,-3.4],[-1.5,1.4,0],[1.5,1.4,0],[4.5,1.4,0],[7.5,1.4,0]],[[0,"1. Alerte : latence en hausse",K.red],[0.15,"2. Traces : la requête SQL ralentit",K.ops],[0.45,"3. Correctif : index manquant",K.dev],[0.6,"4. Tests passés",K.tst],[0.75,"5. Déployé, puis postmortem",K.dep]],10);
}
function onScen(id){tst.material.color.set(K.tst);if(id==="bug"){trB.on=true;trB.t0=T}}
function tick(dt,st){if(scen==="echec"){tst.material.color.set(Math.sin(T*6)>0?K.red:K.tst);fwd[3].on=false;fwd[4].on=false}}

start();
