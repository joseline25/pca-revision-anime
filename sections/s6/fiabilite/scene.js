const K={u:"#80868b",svc:"#1a73e8",q:"#12a4b8",dep:"#0b8a7d",cache:"#d01884",red:"#d93025",ok:"#188038",rec:"#8430ce"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 6",col:"#17181b",title:"Un service qui tient le choc",
idea:"Un service fiable prévoit la surcharge, se protège des dépendances lentes et continue de rendre l’essentiel quand une partie tombe.",
pts:["Redondance et absence de point de défaillance unique","Gestion de la surcharge : files, limitation, délestage","Dépendances : délais, nouvelles tentatives avec attente, disjoncteur","Dégradation progressive","SLO et budget d’erreur pour piloter"],
exl:"Pour réviser",ex:"La notion couvre le chapitre « Designing for Reliability » : concevoir pour que la panne d’un élément ne devienne pas une panne du service.",
trap:"La fiabilité ne vient pas seulement de la redondance : une dépendance lente sans délai d’expiration peut bloquer tout le service."},
{id:"redondance",nav:"Redondance",tag:"Redondance",col:K.svc,title:"Redondance",
idea:"Au moins deux exemplaires de chaque élément critique, dans des domaines de panne différents.",
pts:["Instances dans plusieurs zones","Bases en haute disponibilité","Liaisons doublées","Capacité N+1 : on peut perdre un élément sans saturer"],
exl:"Exemple Cymbal ColdChain",ex:"Éliminer les points de défaillance uniques.",
trap:"Deux copies dans le même domaine de panne n’en font qu’une."},
{id:"surcharge",nav:"Surcharge",tag:"Surcharge",col:K.q,title:"Gérer la surcharge",
idea:"Quand la demande dépasse la capacité, on absorbe, on limite ou on refuse proprement plutôt que de tout faire tomber.",
pts:["Files (Pub/Sub, Cloud Tasks) pour lisser","Limitation de débit (Cloud Armor, Apigee)","Délestage : refuser vite les requêtes en trop (429)","Autoscaling, avec des limites pour protéger les bases"],
exl:"Exemple Cymbal ColdChain",ex:"Rafales de reconnexion à l’accostage.",
trap:"Un autoscaling sans limite peut saturer la base en aval : fixez un maximum. Lancez « Surcharge »."},
{id:"dependances",nav:"Dépendances",tag:"Dépendances",col:K.dep,title:"Se protéger des dépendances",
idea:"Une dépendance lente est plus dangereuse qu’une dépendance en panne : elle immobilise les ressources de l’appelant.",
pts:["Délai d’expiration sur chaque appel","Nouvelles tentatives avec attente exponentielle et aléa","Disjoncteur : couper les appels vers une dépendance défaillante","Cache comme solution de repli"],
exl:"Pour réviser",ex:"Un service de recommandations lent ne doit pas ralentir la page produit.",
trap:"Des nouvelles tentatives immédiates et sans limite aggravent la panne. Lancez « Dépendance lente »."},
{id:"degradation",nav:"Dégradation",tag:"Dégradation progressive",col:K.rec,title:"Dégrader plutôt que tomber",
idea:"Quand une fonction secondaire tombe, on sert la page sans elle plutôt que de renvoyer une erreur.",
pts:["Distinguer l’essentiel du secondaire","Contenu par défaut ou en cache","Mode lecture seule si l’écriture est indisponible","Communiquer l’état aux utilisateurs"],
exl:"Pour réviser",ex:"Site marchand : le panier et le paiement d’abord, les recommandations ensuite.",
trap:"Un service qui échoue entièrement parce qu’une fonction secondaire est tombée est mal conçu. Lancez « Recommandations en panne »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Tout répond",idea:"Les requêtes passent par la file et le service, qui appelle ses dépendances.",pts:["Vert : réponses"]},
{id:"surch",nav:"Surcharge",tag:"Surcharge",col:K.q,view:"surcharge",title:"Trop de requêtes",idea:"Le trafic triple : la file se remplit, l’autoscaling ajoute une instance, et l’excédent est refusé proprement (rouge) au lieu de faire tomber le service.",pts:["File","Autoscaling borné","Délestage"],ex:"Pics à l’accostage.",trap:"Refuser vite (429) vaut mieux que répondre très lentement à tout le monde."},
{id:"lente",nav:"Dépendance lente",tag:"Dépendances",col:K.dep,view:"dependances",title:"La base répond lentement",idea:"La dépendance ralentit (rouge) ; le disjoncteur s’ouvre et le service répond depuis le cache (rose).",pts:["Délai d’expiration","Disjoncteur ouvert","Repli sur le cache"],ex:"Protéger le service des lenteurs en aval.",trap:"Le disjoncteur se referme à l’essai quand la dépendance va mieux."},
{id:"reco",nav:"Recommandations en panne",tag:"Dégradation",col:K.rec,view:"degradation",title:"Une fonction secondaire tombe",idea:"Le service de recommandations est en panne ; la page est servie sans elles, les utilisateurs peuvent toujours acheter.",pts:["Essentiel préservé","Secondaire masqué"],ex:"Site marchand.",trap:"Identifiez les dépendances critiques et non critiques dès la conception."}];
const VIEWS={all:[[-0.5,8,13],[-0.5,1,0.5],9],redondance:[[0,6,7],[0,1,0]],surcharge:[[-3,6,8],[-3,1,1]],dependances:[[5,6,5],[4.5,1,-1]],degradation:[[5,6,6],[5,1,1.5]]};
let qL,ex,inF,rej,dbF,ch,db,rec,recF;
function build(){
  const g0=grp(0);
  [-2,-1,0].forEach(x=>person(g0,x-3,5,K.u,"surcharge"));
  inF=flow([[-4,1,4.6],[-4,1,2.8]],K.u,{step:"surcharge",n:12,k:4,sphere:true,speed:0.35});
  cyl(g0,0.6,0.6,1.8,[-4,1,1.6],K.q,"surcharge",{op:0.2,edge:false});qL=cyl(g0,0.54,0.54,1,[-4,0.4,1.6],K.q,"surcharge",{op:0.85,edge:false,nopick:true});label("File",K.q,[-4,2.2,1.6],"surcharge");
  rej=flow([[-4,1.2,2.6],[-5.6,1.6,3.4],[-6.4,1,4.4]],K.red,{step:"surcharge",n:4,on:false,sphere:true,speed:0.35});
  const g1=grp(0.3);
  [-0.6,0.6].forEach((z,i)=>box(g1,[0.9,0.9,0.9],[0,0.55,z+0.6],K.svc,"redondance surcharge"));label("Service (2 zones)",K.svc,[0,1.4,1.2],"redondance");
  ex=box(g1,[0.9,0.9,0.9],[0,0.55,2.4],K.svc,"surcharge");ex.scale.setScalar(0.001);
  flow([[-3.4,0.8,1.6],[-1.6,1,1.4],[-0.5,0.7,1.2]],K.q,{step:"surcharge",n:4,sphere:true});
  const g2=grp(0.6);
  db=cyl(g2,0.7,0.7,1.1,[4.5,0.6,-1.6],K.dep,"dependances");label("Base de données",K.dep,[4.5,1.5,-1.6],"dependances");
  ch=box(g2,[0.2,0.8,0.8],[2.4,0.8,-0.6],"#9aa0a6","dependances");label("Disjoncteur",K.u,[2.4,1.5,-0.6],"dependances");
  box(g2,[0.9,0.7,0.9],[2.4,0.4,-2.6],K.cache,"dependances");label("Cache",K.cache,[2.4,1.1,-2.6],"dependances");
  dbF=flow([[0.5,0.7,0.6],[2.4,1,-0.6],[3.9,0.7,-1.4]],K.ok,{step:"dependances",n:3});
  const cF=flow([[0.5,0.7,0.4],[1.6,0.9,-1.4],[2,0.6,-2.4]],K.cache,{step:"dependances",n:3,on:false});cF.k0=3;ch.userData.cf=cF;
  rec=box(g2,[1,0.7,0.9],[5,0.4,2],K.rec,"degradation");label("Recommandations",K.rec,[5,1.1,2],"degradation");
  recF=flow([[0.5,0.7,1.6],[3,1,2],[4.4,0.6,2]],K.rec,{step:"degradation",n:3});
  flow([[0.5,0.9,1.2],[-1.6,1.4,3],[-3,1.1,4.6]],K.ok,{step:"degradation surcharge",n:3,sphere:true});
}
function onScen(id){ex.scale.setScalar(0.001);db.material.color.set(K.dep);ch.material.color.set("#9aa0a6");rec.material.color.set(K.rec);
  if(id==="surch"){inF.k=12;inF.burst=1.8;rej.on=true}if(id==="lente"){ch.userData.cf.on=true}}
const lerpS=(m,t,dt)=>{const s=m.scale.x+(t-m.scale.x)*Math.min(dt*4,1);m.scale.setScalar(Math.max(s,0.001))};
function tick(dt,st){
  let f=0.25;
  if(scen==="surch"){f=Math.min(0.9,0.25+st*0.15);lerpS(ex,st>2?1:0.001,dt||1)}
  qL.scale.y=f*1.6;qL.position.y=0.15+f*0.8;
  if(scen==="lente"){const open=st>2;db.material.color.set(K.red);ch.material.color.set(open?K.red:"#9aa0a6");dbF.speed=open?0.18:0.05;dbF.on=!open}
  if(scen==="reco"){rec.material.color.set(Math.sin(T*6)>0?K.red:"#f4c7c3");recF.on=false}
}

start();
