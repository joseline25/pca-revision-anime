const K={b:"#f9ab00",u:"#80868b",ok:"#188038",red:"#d93025",v:"#8430ce",r1:"#1a73e8",r2:"#0b8a7d",lock:"#c99700"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 2",col:"#17181b",title:"Buckets, objets et règles",
idea:"Un bucket a un nom unique au monde, un emplacement et une classe par défaut ; il contient des objets, protégés et gérés par des règles.",
pts:["Emplacement : région, birégion, multirégion","Classes : Standard, Nearline, Coldline, Archive","Cycle de vie et Autoclass","Accès : IAM, accès uniforme, URL signées","Protection : versionnage, suppression réversible, rétention"],
exl:"Pour réviser",ex:"Cloud Storage revient dans presque toutes les études de cas : médias, archives, journaux, lac de données.",
trap:"Le nom d’un bucket est public et unique au monde : n’y mettez pas d’information sensible."},
{id:"emplacement",nav:"Emplacements",tag:"Emplacement",col:K.r1,title:"Région, birégion ou multirégion",
idea:"L’emplacement fixe la disponibilité, la latence et le prix, et ne change plus après création.",
pts:["Région : données dans une région, le moins cher, proche du calcul","Birégion : deux régions précises, résiste à la perte d’une région","Multirégion : grande zone (UE, US, Asie), pour servir largement","Réplication turbo en birégion pour un RPO de 15 minutes"],
exl:"Exemple Altostrat",ex:"Médias à servir avec une haute disponibilité.",
trap:"Pour des données qui doivent rester dans un pays ou une zone, choisissez un emplacement compatible avec la réglementation. Lancez « Panne de région »."},
{id:"classes",nav:"Classes",tag:"Classes",col:K.b,title:"Classes de stockage",
idea:"Même durabilité, même latence d’accès ; ce qui change, c’est le prix de stockage et le coût de lecture.",
pts:["Standard : données consultées souvent","Nearline : environ une fois par mois (30 jours minimum)","Coldline : environ une fois par trimestre (90 jours minimum)","Archive : moins d’une fois par an (365 jours minimum)","Autoclass : la classe suit l’usage réel"],
exl:"Pour réviser",ex:"Des sauvegardes conservées pour la conformité et presque jamais lues : Archive.",
trap:"Archive n’est pas « lent » : les objets se lisent en millisecondes, mais la lecture coûte plus cher."},
{id:"acces",nav:"Accès",tag:"Accès",col:K.ok,title:"Contrôler l’accès",
idea:"IAM au niveau du bucket, et des URL signées pour un accès temporaire sans compte Google.",
pts:["Accès uniforme au niveau du bucket : IAM seul, plus de listes ACL","URL signées : accès limité dans le temps à un objet","Prévention de l’accès public au niveau organisation","VPC Service Controls pour empêcher l’exfiltration"],
exl:"Pour réviser",ex:"Un client externe doit télécharger un fichier pendant 24 heures : URL signée.",
trap:"Rendre un bucket public pour partager un fichier avec un partenaire est une mauvaise réponse. Lancez « URL signée »."},
{id:"protection",nav:"Protection",tag:"Protection",col:K.v,title:"Protéger les objets",
idea:"On se protège des suppressions accidentelles et on garantit les durées de conservation.",
pts:["Versionnage : chaque écrasement garde l’ancienne version","Suppression réversible (soft delete) pendant une durée définie","Règle de rétention, verrouillable (Bucket Lock) : immuable","Conservation légale (holds) sur des objets précis"],
exl:"Exemple Cymbal ColdChain",ex:"Enregistrements d’audit immuables pendant 7 ans.",
trap:"Une règle de rétention verrouillée ne peut plus être raccourcie ni retirée, même par un administrateur. Lancez « Suppression accidentelle »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Lecture et écriture",idea:"Les applications écrivent des objets ; les utilisateurs les lisent via le load balancer et le CDN.",pts:["Jaune : objets"]},
{id:"signee",nav:"URL signée",tag:"Accès",col:K.ok,view:"acces",title:"Un partenaire télécharge un fichier",idea:"Suivez la boule : l’application génère une URL signée valable une durée limitée ; le partenaire télécharge sans compte Google.",pts:["Signature par un compte de service","Expiration automatique"],ex:"Partage ponctuel avec un tiers.",trap:"L’URL signée se transmet : limitez sa durée au strict nécessaire."},
{id:"suppr",nav:"Suppression accidentelle",tag:"Protection",col:K.v,view:"protection",title:"Un objet est écrasé par erreur",idea:"La version courante (rouge) est remplacée par erreur ; l’ancienne version (violet) est restaurée grâce au versionnage.",pts:["Versions non courantes conservées","Règle de cycle de vie pour limiter leur nombre"],ex:"Sauvegardes et fichiers critiques.",trap:"Sans versionnage ni suppression réversible, un écrasement est définitif."},
{id:"region",nav:"Panne de région",tag:"Emplacement",col:K.red,view:"emplacement",title:"Une des deux régions tombe",idea:"Le bucket birégional continue de servir les objets depuis la seconde région.",pts:["Même nom de bucket","Basculement transparent"],ex:"Haute disponibilité des médias.",trap:"Un bucket régional ne survit pas à la perte de sa région."}];
const VIEWS={all:[[0,9,14],[0,1,-0.5],8],emplacement:[[0,7,-3],[0,1,-5]],classes:[[0,6,7],[0,1.8,0]],acces:[[6,7,11],[4.5,1,1.5]],protection:[[-6,6,7],[-5,1.2,0.5]]};
let r1,cur0,trS,wr;
function build(){
  const g0=grp(0);
  const C=[["Standard","#f9ab00"],["Nearline","#e8b13e"],["Coldline","#9fb7d4"],["Archive","#7a8696"]];
  C.forEach((c,i)=>{box(g0,[1.4,1,1.4],[-2.4+i*1.6,0.55,0],c[1],"classes");label(c[0],c[1],[-2.4+i*1.6,1.35,0],"classes")});
  label("Bucket",K.b,[0,2.1,0],"",'ov');
  const g1=grp(0.4);
  r1=box(g1,[3,0.1,2],[-2,0.06,-5],"#d2e3fc","emplacement",{edge:false});box(g1,[3,0.1,2],[2,0.06,-5],"#d7efeb","emplacement",{edge:false});
  label("Région 1",K.r1,[-2,0.35,-3.8],"emplacement");label("Région 2",K.r2,[2,0.35,-3.8],"emplacement");
  box(g1,[1.2,0.8,1],[-2,0.5,-5],K.b,"emplacement");box(g1,[1.2,0.8,1],[2,0.5,-5],K.b,"emplacement");label("Bucket birégional",K.b,[0,1.5,-5],"emplacement");
  flow([[-1.4,0.6,-5],[0,1,-5.2],[1.4,0.6,-5]],K.b,{step:"emplacement",n:3,size:0.16});
  const g2=grp(0.7);
  box(g2,[1.4,0.9,1.2],[3.6,0.5,3],"#e8eaed","acces");label("Application",K.u,[3.6,1.3,3],"acces");
  person(g2,7.4,2.4,K.ok,"acces");label("Partenaire externe",K.ok,[7.4,1.5,2.4],"acces");
  flow([[3,0.7,2.4],[1.4,1.2,1.4],[0,0.9,0.8]],K.b,{step:"acces",n:3});
  wr=flow([[-7,0.9,2.6],[-4.5,1.4,1.6],[-2.6,0.9,0.8]],K.b,{step:"protection",n:3});
  trS=tracer([[3.6,1.2,3],[5.5,1.6,2.8],[7.2,1.2,2.4],[4,1.6,1],[0.8,1.2,0.6],[4,1.6,1.4],[7.2,1.2,2.4]],[[0,"1. L’application signe une URL (15 min)",K.ok],[0.3,"2. Le partenaire reçoit le lien",K.ok],[0.55,"3. Il lit l’objet sans compte Google",K.b],[0.9,"Après expiration : accès refusé",K.red]],8);
  const g3=grp(1);
  box(g3,[1.4,1,1],[-6.4,0.55,0],"#e8eaed","protection");label("Objet : facture.pdf",K.v,[-6.4,1.4,0],"protection");
  cur0=box(g3,[0.8,0.6,0.1],[-6.4,0.7,0.55],K.b,"protection");
  [0.8,1.2].forEach((dz,i)=>box(g3,[0.8,0.6,0.1],[-6.4,0.7,-0.2-i*0.3],K.v,"protection",{op:0.6}));label("Versions précédentes",K.v,[-6.4,0.4,-1.6],"protection","protection suppr");
  mesh(g3,new THREE.TorusGeometry(0.25,0.07,10,24),[-4.8,1.6,0],K.lock,"protection",{edge:false,metal:0.6});label("Rétention verrouillée",K.lock,[-4.8,2.2,0],"protection","protection");
}
function onScen(id){r1.material.color.set("#d2e3fc");cur0.material.color.set(K.b);if(id==="signee"){trS.on=true;trS.t0=T}}
function tick(dt,st){
  if(scen==="region")r1.material.color.set(Math.sin(T*7)>0?K.red:"#f4c7c3");
  if(scen==="suppr"){const c=st%8;cur0.material.color.set(c<2?K.b:c<4?K.red:K.v)}
}

start();
