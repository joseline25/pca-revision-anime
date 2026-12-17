const K={a:"#1a73e8",b:"#0b8a7d",c:"#8430ce",fw:"#d93025",nat:"#e8710a",api:"#188038",red:"#d93025",net:"#80868b"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 1",col:"#17181b",title:"Des réseaux privés mondiaux",
idea:"Un VPC Google est mondial ; ses sous-réseaux sont régionaux. On les relie entre eux, on filtre le trafic, et on accède aux services Google sans passer par Internet.",
pts:["VPC et sous-réseaux, plan d’adressage","Règles de pare-feu","VPC partagé et appairage de VPC","Accès privé : Private Google Access, Private Service Connect, Cloud NAT","Hybride : voir la notion « VPN et Interconnect »"],
exl:"Pour réviser",ex:"Les questions réseau portent souvent sur un détail : transitivité de l’appairage, IP qui se chevauchent, VM sans IP publique.",
trap:"Planifiez les plages IP dès le début : des plages qui se chevauchent empêchent l’appairage et l’hybride."},
{id:"vpc",nav:"VPC",tag:"VPC",col:K.a,title:"VPC et sous-réseaux",
idea:"Un seul VPC peut couvrir toutes les régions ; chaque sous-réseau appartient à une région.",
pts:["Mode personnalisé recommandé en production (plutôt que le mode automatique)","Plages secondaires pour les pods et services GKE","Routes et Cloud Router pour le routage dynamique","Les VM de régions différentes se parlent en IP interne dans le même VPC"],
exl:"Pour réviser",ex:"Une entreprise présente en Europe et aux États-Unis peut garder un seul VPC avec un sous-réseau par région.",
trap:"Le mode automatique crée des plages identiques dans chaque VPC : il pose problème dès qu’on appaire ou qu’on connecte le site."},
{id:"parefeu",nav:"Pare-feu",tag:"Sécurité réseau",col:K.fw,title:"Règles et politiques de pare-feu",
idea:"Chaque paquet est autorisé ou refusé selon des règles, appliquées à des VM ciblées par tags ou comptes de service.",
pts:["Règles d’entrée et de sortie, priorités","Cibler par compte de service plutôt que par tag réseau","Politiques de pare-feu hiérarchiques au niveau organisation ou dossier","Journalisation des règles pour l’audit"],
exl:"Pour réviser",ex:"Interdire tout SSH depuis Internet pour toute l’organisation : politique hiérarchique.",
trap:"Par défaut, le trafic entrant est refusé et le sortant autorisé. Lancez « Pare-feu »."},
{id:"partage",nav:"Partage et appairage",tag:"Interconnexion",col:K.b,title:"VPC partagé et appairage",
idea:"Deux façons de relier des projets : partager un VPC ou appairer deux VPC.",
pts:["VPC partagé : un projet hôte possède le réseau, les projets de service y déploient ; administration centralisée","Appairage de VPC : deux VPC échangent leurs routes, chacun garde son administration","L’appairage n’est pas transitif","Network Connectivity Center pour un modèle en étoile"],
exl:"Pour réviser",ex:"Une équipe réseau centrale qui veut garder la main sur les sous-réseaux et pare-feu : VPC partagé.",
trap:"A appairé à B et B à C ne permet pas à A de joindre C. Lancez « Transitivité »."},
{id:"prive",nav:"Accès privé",tag:"Sans Internet",col:K.api,title:"Atteindre Google et Internet sans IP publique",
idea:"Les VM n’ont pas d’IP publique ; elles joignent quand même les API Google et, si besoin, Internet en sortie.",
pts:["Private Google Access : API Google depuis des VM sans IP externe","Private Service Connect : un service (Google ou tiers) via une IP interne","Cloud NAT : sortie vers Internet sans entrée possible","Accès aux services gérés (Cloud SQL) par IP privée"],
exl:"Exemple Cymbal ColdChain",ex:"Microsegmentation et Private Google Access exigés.",
trap:"Cloud NAT ne permet pas d’atteindre la VM depuis Internet : il ne sert qu’à sortir. Lancez « VM sans IP publique »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Trafic autorisé",idea:"Les VM d’un même VPC se parlent ; les VPC appairés échangent du trafic.",pts:["Bleu, vert, violet : trois VPC"]},
{id:"transitif",nav:"Transitivité",tag:"Appairage",col:K.red,view:"partage",title:"A ne joint pas C",idea:"A est appairé à B, B à C. Le paquet de A vers C (rouge) est refusé : l’appairage n’est pas transitif.",pts:["Appairer A et C directement","Ou passer par Network Connectivity Center"],ex:"Architecture en étoile entre plusieurs équipes.",trap:"La réponse « faire transiter par B » est fausse avec l’appairage simple."},
{id:"pf",nav:"Pare-feu",tag:"Pare-feu",col:K.fw,view:"parefeu",title:"Un paquet refusé",idea:"Un accès SSH depuis Internet (rouge) heurte la règle de refus ; le trafic interne autorisé passe.",pts:["Règle de refus prioritaire","Accès d’administration via IAP à la place"],ex:"Fermer l’accès d’administration direct.",trap:"Pour administrer des VM sans IP publique, utilisez la redirection TCP d’IAP."},
{id:"nat",nav:"VM sans IP publique",tag:"Accès privé",col:K.nat,view:"prive",title:"Sortir sans être exposé",idea:"La VM appelle les API Google par Private Google Access (vert) et télécharge une mise à jour par Cloud NAT (orange). Une tentative d’entrée depuis Internet échoue (rouge).",pts:["Sortie autorisée","Aucune entrée"],ex:"Cymbal ColdChain : Private Google Access.",trap:"Ne donnez pas d’IP publique à une VM juste pour qu’elle télécharge des paquets."}];
const VIEWS={all:[[0.5,11,17],[0.5,0.5,-1],12.5],vpc:[[-5,6,8],[-5,0.6,0]],parefeu:[[-5,6,8],[-5,0.8,0]],partage:[[3,9,10],[3,0.6,0]],prive:[[-5,6,-3],[-5,1,-4]]};
let tr,bad,inF;
function build(){
  const g0=grp(0);
  box(g0,[7,0.1,6],[-5,0.05,0],"#e3edfd","vpc parefeu prive partage",{edge:false});label("VPC A",K.a,[-8.2,0.3,3.2],"vpc partage");
  [["Sous-réseau Europe",-6.8],["Sous-réseau États-Unis",-3.2]].forEach(s=>{box(g0,[3,0.08,4],[s[1],0.14,0.4],"#c9dcfb","vpc",{edge:false});label(s[0],K.a,[s[1],0.35,2.6],"vpc")});
  [[-7.4,0],[-6.2,0],[-3.8,0],[-2.6,0]].forEach(p=>box(g0,[0.7,0.7,0.7],[p[0],0.5,p[1]],K.a,"vpc parefeu prive"));
  flow([[-6.2,0.6,0.2],[-5,1.2,0.4],[-3.8,0.6,0.2]],K.a,{step:"vpc",n:3,size:0.16});
  box(g0,[0.2,1.6,4],[-5,0.85,0.4],K.fw,"parefeu",{op:0.35});label("Pare-feu",K.fw,[-5,1.9,2],"parefeu");
  const g1=grp(0.4);
  box(g1,[4,0.1,4],[3,0.05,0],"#d7efeb","partage",{edge:false});label("VPC B",K.b,[1.6,0.3,2.2],"partage");
  [[2.4,0],[3.6,0]].forEach(p=>box(g1,[0.7,0.7,0.7],[p[0],0.5,p[1]],K.b,"partage"));
  box(g1,[4,0.1,4],[9.5,0.05,0],"#ece2f7","partage",{edge:false});label("VPC C",K.c,[8.1,0.3,2.2],"partage");
  [[8.9,0],[10.1,0]].forEach(p=>box(g1,[0.7,0.7,0.7],[p[0],0.5,p[1]],K.c,"partage"));
  flow([[-2.4,0.6,-0.4],[-0.3,1.2,-0.4],[2.2,0.6,-0.3]],K.b,{step:"partage",n:3,size:0.16});flow([[3.8,0.6,-0.3],[6.2,1.2,-0.4],[8.7,0.6,-0.3]],K.c,{step:"partage",n:3,size:0.16});
  label("Appairage A–B",K.b,[-0.2,1.6,-0.4],"partage","partage transitif");label("Appairage B–C",K.c,[6.2,1.6,-0.4],"partage","partage transitif");
  tr=flow([[-2.6,0.8,0.6],[0,2.6,1.4],[3,3,1.6],[3.2,2.2,1.4],[1,2.8,1.2],[-2.4,1,0.6]],K.red,{step:"partage",n:3,on:false,speed:0.2});
  const g2=grp(0.8);
  box(g2,[1.4,1,1.2],[-10.6,0.55,0.4],K.net,"parefeu prive");label("Internet",K.net,[-10.6,1.4,0.4],"parefeu prive");
  bad=flow([[-10,0.9,0.8],[-8,1.2,0.8],[-5.3,1,0.8],[-7.6,1.6,1.2],[-10,1.2,1.2]],K.red,{step:"parefeu",n:3,on:false,speed:0.25});
  box(g2,[1.2,0.8,1],[-8,0.45,-4.2],K.nat,"prive");label("Cloud NAT",K.nat,[-8,1.2,-4.2],"prive");
  box(g2,[1.4,0.8,1.2],[-2,0.45,-4.2],K.api,"prive");label("API Google (Private Google Access)",K.api,[-2,1.25,-4.2],"prive");
  flow([[-3.8,0.6,-0.4],[-3,1,-2.4],[-2.2,0.6,-3.6]],K.api,{step:"prive",n:3,size:0.16});
  flow([[-6.2,0.6,-0.4],[-7.2,1,-2.4],[-7.9,0.6,-3.6],[-9.6,1,-2],[-10.4,0.8,-0.3]],K.nat,{step:"prive",n:3,size:0.16});
  inF=flow([[-10.2,1.1,-0.2],[-9.2,1.5,-2.6],[-8.4,0.9,-3.8],[-9.5,1.8,-2.4],[-10.4,1.4,-0.6]],K.red,{step:"prive",n:2,on:false,speed:0.25});
}
function onScen(id){if(id==="transitif")tr.on=true;if(id==="pf")bad.on=true;if(id==="nat")inF.on=true}
function tick(){}

start();
