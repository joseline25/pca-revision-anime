const K={prem:"#80868b",vpn:"#12a4b8",ded:"#1a73e8",par:"#0b8a7d",cc:"#8430ce",cr:"#e8710a",red:"#d93025"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 2",col:"#17181b",title:"Relier le site au cloud",
idea:"Quatre façons de connecter un réseau extérieur à un VPC, du plus simple au plus performant, toutes pilotées par Cloud Router en BGP.",
pts:["Cloud VPN haute disponibilité : tunnels IPsec chiffrés sur Internet","Interconnect dédié : fibre directe dans un point de colocation Google","Interconnect partenaire : via un fournisseur de services","Cross-Cloud Interconnect : vers un autre cloud","Cloud Router : routage dynamique BGP"],
exl:"D’après vos modules 13 et 14",ex:"Toutes ces options donnent un accès en IP interne entre le site et le VPC ; elles diffèrent par la capacité et les prérequis.",
trap:"Interconnect dédié et partenaire ne chiffrent pas le trafic : chiffrez au niveau applicatif (TLS) ou ajoutez du VPN haute disponibilité par-dessus Interconnect."},
{id:"vpn",nav:"VPN HA",tag:"VPN",col:K.vpn,title:"Cloud VPN haute disponibilité",
idea:"Deux interfaces, au moins deux tunnels IPsec : chiffré, rapide à mettre en place, débit limité.",
pts:["1,5 à 3 Gbit/s par tunnel ; plusieurs tunnels pour plus de débit","SLA de 99,99 % avec la configuration recommandée (deux tunnels, deux interfaces)","Routage dynamique BGP obligatoire","Idéal pour démarrer ou en secours d’Interconnect"],
exl:"Module 14",ex:"Topologies HA VPN vers un site, un autre cloud ou un autre VPC Google.",
trap:"Le VPN classique (un tunnel, routage statique possible) n’offre pas 99,99 %. Lancez « Panne de tunnel »."},
{id:"dedie",nav:"Interconnect dédié",tag:"Dédié",col:K.ded,title:"Interconnect dédié",
idea:"Une liaison physique entre votre routeur et le réseau de Google, dans un point de colocation.",
pts:["Circuits de 10 ou 100 Gbit/s (pas mélangés)","Jusqu’à 8 × 10 Gbit/s ou 2 × 100 Gbit/s par connexion","Pour 99,99 % : 4 connexions, 2 zones métropolitaines, 2 domaines de disponibilité dans chacune","Coûts de sortie réduits par rapport à Internet"],
exl:"Module 13",ex:"Et au moins deux Cloud Routers dans deux régions différentes, même si les VM sont dans une seule région.",
trap:"Pour 99,9 %, deux connexions dans deux domaines de disponibilité d’une même zone métropolitaine suffisent."},
{id:"partenaire",nav:"Interconnect partenaire",tag:"Partenaire",col:K.par,title:"Interconnect partenaire",
idea:"Un fournisseur de services relie votre site à Google, quand vous ne pouvez pas aller dans un point de colocation.",
pts:["De 50 Mbit/s à 50 Gbit/s par connexion","Mise en place rapide, l’infrastructure existe chez le fournisseur","Mêmes fonctions que le dédié","Moins de 50 Mbit/s : préférez Cloud VPN"],
exl:"Module 13",ex:"Datacenter éloigné de tout point de colocation Google.",
trap:"Le choix entre dédié et partenaire tient surtout au lieu d’interconnexion et au débit nécessaire."},
{id:"crosscloud",nav:"Cross-Cloud",tag:"Multicloud",col:K.cc,title:"Cross-Cloud Interconnect",
idea:"Une liaison physique dédiée entre Google et un autre fournisseur de cloud.",
pts:["10 ou 100 Gbit/s par connexion","Ports principal et redondant des deux côtés","Pour 99,99 % : deux paires dans deux zones métropolitaines","Network Connectivity Center pour organiser le tout"],
exl:"Module 13",ex:"Une entreprise qui garde des applications chez un autre fournisseur de cloud.",
trap:"Pour relier deux clouds avec un gros débit stable, c’est Cross-Cloud Interconnect, pas un VPN."},
{id:"routage",nav:"Cloud Router et BGP",tag:"Routage",col:K.cr,title:"Cloud Router et choix du chemin",
idea:"Cloud Router échange les routes avec le site en BGP ; les priorités décident quel chemin est utilisé.",
pts:["Routage dynamique : les routes suivent l’état des liens","Mode de routage du VPC régional ou mondial","MED et AS path pour préférer un chemin (actif/passif)","Bascule automatique quand un lien tombe"],
exl:"Module 14",ex:"Influencer la sélection du meilleur chemin avec les priorités de routes annoncées.",
trap:"En mode de routage régional, les routes apprises ne servent qu’à la région du Cloud Router : passez en mode mondial pour les autres régions."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Plusieurs chemins",idea:"Le site est relié au VPC par Interconnect (principal) et par VPN haute disponibilité (secours).",pts:["Bleu : Interconnect","Turquoise : VPN"]},
{id:"tunnel",nav:"Panne de tunnel",tag:"VPN",col:K.red,view:"vpn",title:"Un tunnel VPN tombe",idea:"Le tunnel 1 est coupé ; BGP retire ses routes et le tunnel 2 porte tout le trafic.",pts:["Détection par BGP","Bascule automatique"],ex:"SLA de 99,99 % du VPN haute disponibilité.",trap:"Les deux tunnels doivent être actifs (ou actif/passif) et dimensionnés pour porter seuls le trafic."},
{id:"lien",nav:"Interconnect coupé",tag:"Routage",col:K.red,view:"all",title:"L’Interconnect tombe, le VPN prend le relais",idea:"Le lien Interconnect est coupé ; les routes apprises par le VPN (moins prioritaires) deviennent actives.",pts:["Priorités BGP","VPN en secours, débit réduit"],ex:"Connexion hybride sécurisée et hautement disponible.",trap:"Le secours VPN ne porte pas le même débit : prévoyez un mode dégradé."}];
const VIEWS={all:[[-0.5,9,15],[-0.5,0.8,-0.5],13],vpn:[[-2,8,12],[-2,1,1.5]],dedie:[[-2,6,7],[-2,1,-1]],partenaire:[[-2,6,4],[-2,1,-3.5]],crosscloud:[[6,6,8],[6,1,3.5]],routage:[[3,6,6],[3,1.4,0]]};
let t1,t2,ded,dedT,vb;
function build(){
  const g0=grp(0);
  box(g0,[2.6,2.4,6],[-8,1.2,0],K.prem,"vpn dedie partenaire");label("Site de l’entreprise",K.prem,[-8,2.8,0],"vpn dedie partenaire");
  box(g0,[5,0.1,9],[4,0.05,-0.5],"#e3edfd","",{edge:false,keep:true,nopick:true});label("VPC Google Cloud",K.ded,[4,0.35,4.2],"");
  const cr=box(g0,[1,1,1],[3,0.6,0],K.cr,"routage");label("Cloud Router",K.cr,[3,1.5,0],"routage");
  const g1=grp(0.3);
  t1=flow([[-6.7,1.4,1.6],[-2,1.8,1.6],[2.6,0.9,0.4]],K.vpn,{step:"vpn routage",n:3,w:0.07});
  t2=flow([[-6.7,1,2.4],[-2,1.3,2.6],[2.6,0.7,0.6]],K.vpn,{step:"vpn routage",n:3,w:0.07});
  label("Tunnel 1",K.vpn,[-2,2.2,1.6],"vpn","vpn tunnel");label("Tunnel 2",K.vpn,[-2,0.8,3],"vpn","vpn tunnel");
  label("VPN HA (1,5 à 3 Gbit/s par tunnel)",K.vpn,[-2,2.7,2.4],"vpn");
  const g2=grp(0.6);
  box(g2,[1.2,1.4,1.2],[-2,0.7,-1],"#e8eaed","dedie");label("Point de colocation Google",K.ded,[-2,1.7,-1],"dedie");
  ded=flow([[-6.7,1.2,-0.8],[-4,1.2,-1],[-2.6,0.8,-1],[0,1,-0.6],[2.6,0.7,-0.2]],K.ded,{step:"dedie routage",n:8,w:0.12,size:0.26});
  label("Interconnect dédié (10 ou 100 Gbit/s)",K.ded,[-4.4,2,-1],"dedie");
  const g3=grp(0.9);
  box(g3,[1.2,1.2,1.2],[-2,0.6,-3.6],K.par,"partenaire");label("Fournisseur partenaire",K.par,[-2,1.5,-3.6],"partenaire");
  flow([[-6.7,1,-2.4],[-4,1,-3.4],[-2.6,0.7,-3.6],[0.5,1,-2],[2.6,0.6,-0.4]],K.par,{step:"partenaire",n:4,w:0.08});
  label("Interconnect partenaire (50 Mbit/s à 50 Gbit/s)",K.par,[-4.4,1.7,-3.6],"partenaire");
  const g4=grp(1.2);
  box(g4,[2,1.6,2],[9.5,0.8,3.6],"#d9c7ef","crosscloud");label("Autre fournisseur de cloud",K.cc,[9.5,1.9,3.6],"crosscloud");
  flow([[8.4,1,3.4],[6,1.2,2.4],[3.4,0.7,0.5]],K.cc,{step:"crosscloud",n:5,w:0.1,size:0.24});
  label("Cross-Cloud Interconnect",K.cc,[6,1.8,2.6],"crosscloud");
  [[5,-2],[6,-2],[5,-3.4],[6,-3.4]].forEach(p=>box(g4,[0.7,0.7,0.7],[p[0],0.45,p[1]],K.ded,""));
}
function onScen(id){t1.tube.material.color.set(K.vpn);ded.tube.material.color.set(K.ded)}
function tick(dt,st){
  if(scen==="tunnel"){t1.on=false;t1.tube.material.color.set(Math.sin(T*6)>0?K.red:"#f4c7c3");t2.burst=2}
  if(scen==="lien"){ded.on=false;ded.tube.material.color.set(Math.sin(T*6)>0?K.red:"#f4c7c3");t1.burst=1.8;t2.burst=1.8}
}

start();
