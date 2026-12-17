const K={alb:"#0b8a7d",nlb:"#1a73e8",ilb:"#8430ce",api:"#e8710a",img:"#f9ab00",eu:"#1a73e8",us:"#188038",red:"#d93025",u:"#80868b"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 2",col:"#17181b",title:"Choisir son load balancer",
idea:"Trois questions suffisent : quelle couche (HTTP ou TCP/UDP) ? exposé à Internet ou interne ? mondial ou régional ?",
pts:["Load balancer d’application (couche 7) : HTTP et HTTPS","Load balancer réseau (couche 4) : TCP, UDP, en proxy ou passthrough","Externe ou interne","Mondial (une IP anycast pour le monde) ou régional","Contrôles d’état pour exclure les backends défaillants"],
exl:"Pour réviser",ex:"Les questions donnent presque toujours le protocole et la portée : la réponse en découle.",
trap:"Le load balancer d’application externe mondial est le seul à combiner IP unique mondiale, routage par URL, Cloud CDN et Cloud Armor."},
{id:"application",nav:"Application (L7)",tag:"Couche 7",col:K.alb,title:"Load balancer d’application",
idea:"Il comprend HTTP : il route selon l’hôte et le chemin, termine le TLS et protège.",
pts:["Carte d’URL : /api vers un service, /images vers un bucket","Certificats gérés par Google","Cloud CDN et Cloud Armor intégrés","Backends : groupes d’instances, NEG (GKE, Cloud Run), buckets"],
exl:"Exemple EHR Healthcare",ex:"Applications web pour des clients du monde entier, latence réduite.",
trap:"Pour servir un site statique depuis Cloud Storage avec HTTPS et un domaine, on place le bucket derrière ce load balancer. Lancez « Routage par URL »."},
{id:"reseau",nav:"Réseau (L4)",tag:"Couche 4",col:K.nlb,title:"Load balancer réseau",
idea:"Il ne regarde que les adresses et les ports : pour tout ce qui n’est pas HTTP.",
pts:["Proxy : termine la connexion TCP (ou SSL), peut être mondial","Passthrough : conserve l’IP du client, régional","Jeux, protocoles propriétaires, bases exposées","UDP : passthrough uniquement"],
exl:"Pour réviser",ex:"Un serveur de jeu en UDP qui doit voir l’IP réelle des joueurs : load balancer réseau passthrough.",
trap:"Si l’application doit voir l’IP source d’origine, choisissez un passthrough, pas un proxy."},
{id:"interne",nav:"Interne",tag:"Interne",col:K.ilb,title:"Load balancers internes",
idea:"Le même principe, mais accessible seulement depuis le VPC (et le site connecté).",
pts:["Application interne : microservices HTTP entre eux","Réseau interne passthrough : TCP/UDP interne","Accessible depuis le site via VPN ou Interconnect","Accès mondial possible depuis d’autres régions du VPC"],
exl:"Pour réviser",ex:"Un frontal web public appelle un backend interne derrière un load balancer interne.",
trap:"Un backend qui ne doit jamais être exposé se place derrière un load balancer interne, sans IP publique."},
{id:"sante",nav:"Contrôles d’état",tag:"Résilience",col:K.red,title:"Contrôles d’état et bascule",
idea:"Le load balancer interroge régulièrement chaque backend et n’envoie du trafic qu’aux sains.",
pts:["Vérification HTTP, HTTPS, TCP","Seuils de bon et de mauvais état","Avec un load balancer mondial : bascule vers une autre région","Autoréparation des groupes d’instances : contrôle distinct"],
exl:"Pour réviser",ex:"Un backend qui répond 500 est retiré du pool en quelques secondes.",
trap:"Pensez au pare-feu : les sondes de contrôle d’état de Google doivent être autorisées. Lancez « Backend en panne »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Au plus près",idea:"Les utilisateurs européens sont servis par la région Europe, les Américains par la région US, avec une seule IP.",pts:["IP anycast mondiale","Réseau Premium de Google"]},
{id:"url",nav:"Routage par URL",tag:"Couche 7",col:K.alb,view:"application",title:"/api et /images",idea:"Les requêtes /api (orange) vont au service applicatif ; /images (jaune) vont au bucket via le CDN.",pts:["Carte d’URL","Backends différents derrière une même IP"],ex:"Un site avec API et contenus statiques.",trap:"Le routage par chemin exige un load balancer d’application."},
{id:"panne",nav:"Backend en panne",tag:"Santé",col:K.red,view:"all",title:"La région Europe tombe",idea:"Les contrôles d’état échouent en Europe : les utilisateurs européens sont servis depuis les États-Unis, avec un peu plus de latence.",pts:["Détection automatique","Aucune action DNS"],ex:"Résister à une panne régionale.",trap:"Prévoyez la capacité dans l’autre région pour absorber tout le trafic."}];
const VIEWS={all:[[0,9,13],[0,0.8,0],8],application:[[0,6,9],[0,1,0]],reseau:[[7,6,6],[6,1,-3]],interne:[[-7,6,6],[-6,1,-3]],sante:[[0,8,10],[0,1,-1]]};
let eu,fEu,fEu2,fApi,fImg;
function build(){
  const g0=grp(0);
  cyl(g0,1,1,0.5,[0,0.35,1.5],K.alb,"application sante",{seg:6});label("Load balancer d’application mondial",K.alb,[0,1.2,1.5],"application");
  eu=box(g0,[3,0.1,2.4],[-3.2,0.06,-2],"#d2e3fc","sante application",{edge:false});box(g0,[3,0.1,2.4],[3.2,0.06,-2],"#d6eadc","sante application",{edge:false});
  label("Région Europe",K.eu,[-3.2,0.35,-0.6],"sante");label("Région US",K.us,[3.2,0.35,-0.6],"sante");
  [[-3.8],[-2.6]].forEach(x=>box(g0,[0.8,0.8,0.8],[x[0],0.5,-2],K.api,"application sante"));[[2.6],[3.8]].forEach(x=>box(g0,[0.8,0.8,0.8],[x[0],0.5,-2],K.api,"application sante"));
  const g1=grp(0.3);
  [-4,-3,-2].forEach(x=>person(g1,x,5,K.eu,"sante"));[2,3,4].forEach(x=>person(g1,x,5,K.us,"sante"));
  label("Utilisateurs européens",K.eu,[-3,1.5,5.4],"sante");label("Utilisateurs américains",K.us,[3,1.5,5.4],"sante");
  fEu=flow([[-3,1,4.6],[-1,1.2,2.4],[-0.5,0.7,1.8],[-2,1,-0.6],[-3.2,0.9,-1.5]],K.eu,{step:"sante application",n:4,sphere:true});
  flow([[3,1,4.6],[1,1.2,2.4],[0.5,0.7,1.8],[2,1,-0.6],[3.2,0.9,-1.5]],K.us,{step:"sante application",n:4,sphere:true});
  fEu2=flow([[-3,1,4.6],[-1,1.2,2.4],[0.4,0.8,1.6],[2.2,1.2,-0.6],[3,0.9,-1.5]],K.eu,{step:"sante",n:4,on:false,sphere:true});
  const g2=grp(0.6);
  box(g2,[1.4,0.9,1.2],[0,0.5,-5],K.img,"application");label("Bucket + Cloud CDN",K.img,[0,1.3,-5],"application");
  fApi=flow([[0,0.8,1],[-1.6,1.2,-0.8],[-2.6,0.9,-1.6]],K.api,{step:"application",n:3,on:false});
  fImg=flow([[0,0.8,1],[0,1.2,-2.4],[0,0.9,-4.4]],K.img,{step:"application",n:3,on:false});
  const g3=grp(0.9);
  cyl(g3,0.7,0.7,0.4,[6,0.3,-4],K.nlb,"reseau",{seg:6});label("Load balancer réseau (TCP/UDP)",K.nlb,[6,1,-4],"reseau");
  [[7.4,-5.2],[7.4,-2.8]].forEach(p=>box(g3,[0.8,0.8,0.8],[p[0],0.5,p[1]],K.nlb,"reseau"));
  flow([[9.5,0.8,-4],[7.6,0.8,-4],[6.4,0.6,-4]],K.nlb,{step:"reseau",n:3,size:0.16});
  cyl(g3,0.7,0.7,0.4,[-6,0.3,-4],K.ilb,"interne",{seg:6});label("Load balancer interne",K.ilb,[-6,1,-4],"interne");
  [[-7.4,-5.2],[-7.4,-2.8]].forEach(p=>box(g3,[0.8,0.8,0.8],[p[0],0.5,p[1]],K.ilb,"interne"));
  flow([[-3.4,0.8,-2],[-4.8,1,-3.4],[-5.6,0.6,-4]],K.ilb,{step:"interne",n:3,size:0.16});
}
function onScen(id){eu.material.color.set("#d2e3fc");if(id==="url"){fApi.on=true;fImg.on=true}if(id==="panne"){fEu.on=false;fEu2.on=true}}
function tick(dt,st){if(scen==="panne")eu.material.color.set(Math.sin(T*7)>0?K.red:"#f4c7c3")}

start();
