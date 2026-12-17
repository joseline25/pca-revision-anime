const K={st:"#c99700",req:"#1a73e8",nf:"#12a4b8",ct:"#d93025",dec:"#188038",kpi:"#8430ce",bal:"#5f6368"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 1",col:"#17181b",title:"De l’objectif à la décision",
idea:"Les parties prenantes expriment des objectifs ; on les transforme en exigences, on fixe des indicateurs, on tient compte des contraintes, puis on arbitre.",
pts:["Cas d’usage et stratégie produit","Exigences fonctionnelles (ce que fait le système) et non fonctionnelles (comment il le fait)","Indicateurs de succès : KPI, ROI, TCO","Contraintes : budget, délai, réglementation, compétences","Compromis et décision"],
exl:"Pour réviser",ex:"Dans chaque étude de cas, la liste « Business requirements » se lit avec cette grille.",
trap:"Une réponse techniquement brillante qui ne sert aucun objectif métier de l’énoncé est une mauvaise réponse."},
{id:"objectifs",nav:"Objectifs",tag:"Cas d’usage",col:K.st,title:"Comprendre le produit et la stratégie",
idea:"Qui sont les clients, quel problème on résout, et ce que l’entreprise veut changer.",
pts:["Clients, marchés, croissance attendue","Objectifs mesurables : délai de mise sur le marché, satisfaction, revenus","La déclaration de la direction révèle souvent la vraie priorité"],
exl:"Exemple EHR Healthcare",ex:"La direction veut une plateforme scalable et résiliente, cohérente entre environnements, qui prépare la croissance.",
trap:"Repérez le mot qui revient : « coût », « fiabilité », « vitesse ». C’est le critère qui départagera deux bonnes réponses."},
{id:"kpi",nav:"Indicateurs",tag:"Mesure",col:K.kpi,title:"Indicateurs de succès",
idea:"Une exigence sans mesure ne se vérifie pas : on fixe un indicateur avant de construire.",
pts:["KPI : par exemple délai d’intégration d’un partenaire, taux de conversion","ROI : gain attendu rapporté à l’investissement","TCO : coût total, exploitation, formation et licences compris","Mesurer avant et après"],
exl:"Exemple Cymbal ColdChain",ex:"Passer de six mois à moins de deux semaines pour ouvrir une région ; réduire de plus de 35 % le coût du calcul inactif.",
trap:"Le TCO ne se limite pas au prix des VM : l’administration et la formation pèsent souvent plus lourd."},
{id:"contraintes",nav:"Contraintes",tag:"Contraintes",col:K.ct,title:"Ce qui ne se négocie pas",
idea:"Budget, délai, réglementation, compétences et systèmes existants bornent les choix possibles.",
pts:["Budget et mode de financement","Délais imposés (fin de bail, lancement)","Réglementation : RGPD, HIPAA, PCI DSS, souveraineté","Compétences de l’équipe","Systèmes existants à garder ou intégrer"],
exl:"Exemple EHR Healthcare",ex:"Un bail qui expire impose le délai ; les interfaces des assureurs restent sur site.",
trap:"Une contrainte réglementaire passe avant une optimisation de coût ou de performance."},
{id:"compromis",nav:"Compromis",tag:"Arbitrage",col:K.bal,title:"Arbitrer et décider",
idea:"Coût, performance, délai et risque tirent dans des sens opposés : on choisit, et on documente pourquoi.",
pts:["Construire, acheter, modifier ou abandonner","Service managé ou solution auto-gérée","Coût contre performance, vitesse contre perfection","Documenter la décision et ses hypothèses"],
exl:"Exemple Altostrat",ex:"La direction place la fiabilité et la maîtrise des coûts en tête.",
trap:"À fonctionnalité égale, l’examen préfère le service managé : moins d’administration, moins de risque. Lancez « Compromis »."},
{id:"couts",nav:"Coûts",tag:"Finances",col:K.dec,title:"Optimiser les coûts",
idea:"Le cloud transforme l’investissement en dépense à l’usage ; encore faut-il ne payer que ce qui sert.",
pts:["CapEx vers OpEx : payer à l’usage","Autoscaling et arrêt des ressources inutiles","Remises sur engagement pour la charge stable, VM Spot pour le batch","Labels et export de facturation pour attribuer les coûts"],
exl:"Exemple Cymbal ColdChain",ex:"Passer de cycles CapEx rigides à un OpEx élastique avec un coût prévisible par expédition.",
trap:"Réduire les coûts ne veut pas dire prendre le moins cher : une VM Spot pour une base de production est une mauvaise réponse."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"La chaîne en marche",idea:"Les objectifs (or) passent dans l’entonnoir, deviennent des exigences (bleu), puis des décisions (vert).",pts:["Chaque paquet est une idée qui se précise"]},
{id:"traduire",nav:"Traduire une exigence",tag:"Méthode",col:K.req,view:"all",title:"« Réduire les coûts » devient une décision",
idea:"Suivez la boule : une phrase floue devient une exigence non fonctionnelle, puis un indicateur chiffré, puis une décision d’architecture.",
pts:["Phrase de la direction","Exigence non fonctionnelle","Indicateur mesurable","Décision : autoscaling et VM Spot pour le batch"],ex:"Cymbal ColdChain : réduire de plus de 35 % le coût du calcul inactif.",trap:"Si vous ne pouvez pas mesurer l’effet de la décision, l’exigence n’est pas encore traduite."},
{id:"balance",nav:"Compromis",tag:"Arbitrage",col:K.bal,view:"compromis",title:"La balance coût / performance",
idea:"La balance penche d’un côté puis de l’autre : plus de performance coûte plus cher, moins de coût accepte plus de latence. La bonne réponse est celle qui respecte l’exigence, pas l’extrême.",
pts:["Exigence de performance minimale","Budget maximal","Choisir le point d’équilibre qui satisfait les deux"],ex:"EHR Healthcare : 99,9 % suffit, inutile de payer un actif-actif multirégion.",trap:"Surdimensionner est aussi une erreur d’architecture."}];
const VIEWS={all:[[0,9,16],[0,1,-0.5],9.5],objectifs:[[-6,5,7],[-7.5,1,0]],kpi:[[8,6,2],[6,1.4,-3.5]],contraintes:[[4,5,7],[2,1,1.5]],compromis:[[1,5,1],[0,1.6,-5]],couts:[[9,5,6],[6.5,1,1]]};
let beam,trT;
function build(){
  const g0=grp(0);
  [[-7.6,-1.6],[-8.4,0],[-7.6,1.6]].forEach(p=>person(g0,p[0],p[1],K.st,"objectifs"));label("Parties prenantes",K.st,[-8,1.6,2.4],"objectifs");
  [["Croissance",-6.6,2.3,-1.2],["Délais",-6.4,2.5,0.6],["Fiabilité",-6.8,2.1,1.9]].forEach(b=>{ball(g0,0.22,[b[1],b[2],b[3]],K.st,"objectifs")});
  const g1=grp(0.4);
  cyl(g1,1.4,0.35,2,[-3,1.4,0],K.req,"objectifs contraintes",{op:0.55});label("Exigences",K.req,[-3,2.7,0],"objectifs");
  [[-6.8,2.2,-1.2],[-6.4,2.4,0.6],[-6.8,2,1.9]].forEach(p=>flow([p,[-4.5,2.6,p[2]*0.5],[-3.4,2.1,p[2]*0.2]],K.st,{step:"objectifs",n:2,sphere:true,speed:0.25}));
  const g2=grp(0.8);
  [["Fonctionnelles",-2.2,K.req],["Non fonctionnelles",0,K.nf],["Contraintes",2.2,K.ct]].forEach(r=>{box(g2,[1.6,0.9,1.4],[2,0.5,r[1]],r[2],r[2]===K.ct?"contraintes":"objectifs");label(r[0],r[2],[2,1.3,r[1]],r[2]===K.ct?"contraintes":"objectifs")});
  [-2.2,0,2.2].forEach(z=>flow([[-2.8,0.6,0],[0,1,z*0.6],[1.2,0.6,z]],K.req,{step:"objectifs contraintes",n:2}));
  const g3=grp(1.2);
  cyl(g3,0.5,0.5,2.6,[6,1.35,-3.6],K.kpi,"kpi",{op:0.25,edge:false});const lv=cyl(g3,0.44,0.44,1.6,[6,0.9,-3.6],K.kpi,"kpi",{edge:false});label("Indicateurs (KPI, ROI, TCO)",K.kpi,[6,2.95,-3.6],"kpi");
  flow([[2.8,0.9,-1.6],[4.6,1.8,-2.8],[5.6,1.4,-3.4]],K.kpi,{step:"kpi",n:2});
  [["Services managés",-1],["Autoscaling",0.8],["Remises",2.6]].forEach(d=>{box(g3,[1.6,0.8,1.2],[7,0.45,d[1]],K.dec,"couts compromis");label(d[0],K.dec,[7,1.2,d[1]],"couts")});
  [-2.2,0,2.2].forEach(z=>flow([[2.9,0.6,z],[5,0.9,z*0.6+0.4],[6.2,0.6,z*0.8+0.8]],K.dec,{step:"couts compromis",n:2}));
  label("Décisions",K.dec,[7,1.9,0.8],"couts compromis","ov couts");
  const g4=grp(1.6);
  cyl(g4,0.12,0.22,1.6,[0,0.8,-5],K.bal,"compromis",{edge:false});
  beam=new THREE.Group();beam.position.set(0,1.7,-5);g4.add(beam);
  box(beam,[4.2,0.12,0.2],[0,0,0],K.bal,"compromis");box(beam,[1,0.15,1],[-2,-0.25,0],K.dec,"compromis");box(beam,[1,0.15,1],[2,-0.25,0],K.ct,"compromis");
  label("Coût",K.dec,[-2,2.4,-5],"compromis");label("Performance",K.ct,[2,2.4,-5],"compromis");
  trT=tracer([[-7.6,2.3,-1.2],[-3,2.3,0],[2,1.2,0],[6,2.4,-3.6],[7,1.2,0.8]],[[0,"1. « Réduire les coûts »",K.st],[0.25,"2. Exigence non fonctionnelle",K.nf],[0.55,"3. Indicateur : −35 % de calcul inactif",K.kpi],[0.82,"4. Décision : autoscaling, Spot pour le batch",K.dec]],8);
}
function onScen(id){if(id==="traduire"){trT.on=true;trT.t0=T}}
function tick(dt,st){beam.rotation.z=scen==="balance"?Math.sin(T*0.8)*0.22:Math.sin(T*0.5)*0.05}

start();
