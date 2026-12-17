const K={p:"#1a73e8",ba:"#188038",coin:"#f9ab00",bud:"#e8710a",bq:"#0b8a7d",red:"#d93025",sp:"#8430ce",u:"#80868b"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 4",col:"#17181b",title:"Suivre l’argent",
idea:"Chaque projet consomme des ressources ; les coûts remontent vers un compte de facturation, où on fixe des budgets, attribue les dépenses et applique des remises.",
pts:["Compte de facturation lié aux projets","Budgets et alertes","Labels et export de facturation vers BigQuery","Remises sur engagement, VM Spot","Recommandations d’optimisation"],
exl:"Exemple Cymbal ColdChain",ex:"Attribuer 100 % des dépenses aux unités métier, réduire de plus de 35 % le calcul inactif.",
trap:"Un budget alerte, il ne bloque pas : pour plafonner, il faut automatiser une action (par exemple via Pub/Sub et une fonction)."},
{id:"facturation",nav:"Facturation",tag:"Structure",col:K.ba,title:"Compte de facturation et projets",
idea:"Un compte de facturation paie pour un ou plusieurs projets ; les rôles de facturation sont séparés des rôles techniques.",
pts:["Compte de facturation en libre-service ou sur facture","Un projet est lié à un seul compte de facturation à la fois","Rôles : administrateur, utilisateur, lecteur de facturation","Sous-comptes pour les revendeurs"],
exl:"Pour réviser",ex:"Une équipe finance qui doit voir les coûts sans pouvoir créer de ressources : lecteur de facturation.",
trap:"Lier un projet à un compte de facturation exige un rôle sur le compte et sur le projet."},
{id:"budgets",nav:"Budgets",tag:"Alertes",col:K.bud,title:"Budgets et alertes",
idea:"On fixe un montant et des seuils ; on est prévenu quand la dépense réelle ou prévue les franchit.",
pts:["Seuils par exemple à 50 %, 90 %, 100 %","Sur la dépense réelle ou prévisionnelle","Notifications par e-mail ou Pub/Sub","Action automatique possible (désactiver la facturation d’un projet de test)"],
exl:"Pour réviser",ex:"Prévenir quand un projet de développement dépasse son budget mensuel.",
trap:"Les alertes de budget ne coupent rien par elles-mêmes. Lancez « Budget dépassé »."},
{id:"attribution",nav:"Attribution",tag:"FinOps",col:K.bq,title:"Attribuer les coûts",
idea:"On étiquette les ressources et on analyse le détail de facturation dans BigQuery.",
pts:["Labels : équipe, environnement, application, centre de coût","Export de facturation détaillé vers BigQuery","Tableaux de bord Looker Studio","Coût unitaire : par client, par transaction, par expédition"],
exl:"Exemple Cymbal ColdChain",ex:"Coût par expédition prévisible, 100 % des dépenses attribuées.",
trap:"Sans labels cohérents dès le départ, l’attribution a posteriori est presque impossible."},
{id:"remises",nav:"Remises",tag:"Optimisation",col:K.sp,title:"Payer moins pour la même chose",
idea:"Les remises récompensent l’engagement ou la tolérance aux interruptions ; les recommandations éliminent le gaspillage.",
pts:["Remises sur engagement (1 ou 3 ans) pour la charge stable","Remises automatiques pour usage prolongé sur certaines VM","VM Spot : très réduites, interrompables, pour le batch","Recommandations de redimensionnement et de ressources inactives","Autoscaling et arrêt des environnements hors usage"],
exl:"Pour réviser",ex:"Base de production toujours allumée : remise sur engagement. Rendu vidéo tolérant : VM Spot.",
trap:"Ne prenez pas d’engagement sur une charge qui va disparaître ou migrer bientôt. Lancez « Optimiser »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Les coûts remontent",idea:"Chaque projet envoie ses coûts (pièces) au compte de facturation ; le détail part vers BigQuery.",pts:["Or : dépenses"]},
{id:"budget",nav:"Budget dépassé",tag:"Alertes",col:K.red,view:"budgets",title:"La jauge monte",idea:"La dépense du mois monte ; aux seuils de 50 %, 90 % et 100 %, une alerte part (le voyant change de couleur).",pts:["Alerte à 50 %","Alerte à 90 %","Alerte à 100 %"],ex:"Projet de développement qui dérape.",trap:"Pour couper automatiquement, branchez une action sur la notification Pub/Sub."},
{id:"optim",nav:"Optimiser",tag:"Remises",col:K.sp,view:"remises",title:"Le flux de dépenses se réduit",idea:"Remise sur engagement pour la base, VM Spot pour le batch, arrêt des VM inactives : moins de pièces remontent.",pts:["Engagement","Spot","Redimensionnement"],ex:"Cymbal ColdChain : −35 % de calcul inactif.",trap:"Commencez par supprimer le gaspillage avant de vous engager sur 3 ans."}];
const VIEWS={all:[[0,9,13],[0,1,-0.5],8],facturation:[[0,6,8],[0,1,0]],budgets:[[6,6,6],[5,1.4,-1.5]],attribution:[[-6,6,6],[-5,1,-1.5]],remises:[[0,6,8],[0,1,2]]};
let gauge,lamp,cf=[];
function build(){
  const g0=grp(0);
  box(g0,[2,1.4,1.6],[0,0.75,-1.5],K.ba,"facturation");label("Compte de facturation",K.ba,[0,1.8,-1.5],"facturation");
  [["Projet prod",-4],["Projet dév",0],["Projet data",4]].forEach((p,i)=>{box(g0,[1.6,0.9,1.2],[p[1],0.5,3],K.p,"facturation remises");label(p[0],K.p,[p[1],1.3,3],"facturation");
    cf.push(flow([[p[1],1,2.4],[p[1]*0.5,1.6,0.6],[0,1.2,-0.8]],K.coin,{step:"facturation remises budgets",n:6,k:4,size:0.22,speed:0.18}))});
  const g1=grp(0.4);
  cyl(g1,0.5,0.5,2.6,[5,1.35,-1.5],K.bud,"budgets",{op:0.2,edge:false});gauge=cyl(g1,0.44,0.44,1,[5,0.6,-1.5],K.bud,"budgets",{edge:false,nopick:true});
  [0.5,0.9,1].forEach(f=>box(g1,[1.2,0.03,0.03],[5,0.1+f*2.5,-1.5],"#17181b","budgets",{edge:false}));
  label("Budget mensuel",K.bud,[5,3,-1.5],"budgets");lamp=ball(g1,0.25,[6,2.6,-1.5],"#9aa0a6","budgets");label("Alerte",K.red,[6.6,2.9,-1.5],"budgets","budgets budget");
  flow([[1,1,-1.5],[3,1.4,-1.5],[4.5,1,-1.5]],K.coin,{step:"budgets",n:3,size:0.18});
  const g2=grp(0.8);
  cyl(g2,0.7,0.7,1.1,[-5,0.6,-1.5],K.bq,"attribution",{seg:6});label("Export vers BigQuery",K.bq,[-5,1.5,-1.5],"attribution");
  flow([[-1,1,-1.5],[-3,1.4,-1.5],[-4.4,1,-1.5]],K.bq,{step:"attribution",n:3,size:0.16});
  [["équipe:data",-4,3.9],["env:prod",-4,2.1]].forEach(l=>label(l[0],K.bq,[l[1],0.4,l[2]],"attribution","attribution"));
}
function onScen(id){lamp.material.color.set("#9aa0a6")}
function tick(dt,st){
  let f=0.4+0.05*Math.sin(T*0.6);
  if(scen==="budget"){f=Math.min(1.05,0.2+st*0.1);lamp.material.color.set(f>=1?K.red:f>=0.9?K.bud:f>=0.5?K.coin:"#9aa0a6");cf.forEach(c=>c.burst=1.5)}
  if(scen==="optim"){const c=Math.min(st/4,1);cf.forEach((x,i)=>{x.k=Math.max(1,Math.round(4-c*2.5));x.packets.forEach(m=>m.scale.setScalar(1-c*0.4))});f=0.4-0.15*c}
  else cf.forEach(x=>x.packets.forEach(m=>m.scale.setScalar(1)));
  gauge.scale.y=f*2.5;gauge.position.y=0.1+f*1.25;gauge.material.color.set(f>=1?K.red:K.bud);
}

start();
