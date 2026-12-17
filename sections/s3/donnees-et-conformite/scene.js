const K={d:"#f9ab00",enc:"#1a73e8",key:"#c99700",dlp:"#8430ce",log:"#5f6368",red:"#d93025",ok:"#188038",app:"#0b8a7d"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 3",col:"#17181b",title:"Un coffre en couches",
idea:"Les données sont chiffrées par défaut ; on choisit qui contrôle les clés, on repère et masque les données sensibles, on respecte la réglementation et on garde la preuve de chaque accès.",
pts:["Chiffrement au repos et en transit, par défaut","Contrôle des clés : CMEK, Cloud HSM, Cloud EKM","Sensitive Data Protection : découvrir, classer, masquer","Réglementations : RGPD, HIPAA, PCI DSS, souveraineté","Journaux d’audit et conservation"],
exl:"Pour réviser",ex:"Cymbal ColdChain : FDA 21 CFR Part 11, GDP et RGPD ; EHR Healthcare : conformité réglementaire de données de santé.",
trap:"Le chiffrement par défaut existe toujours : une réponse qui propose de « chiffrer les données » sans parler des clés n’apporte rien."},
{id:"chiffrement",nav:"Chiffrement",tag:"Chiffrement",col:K.enc,title:"Chiffrement au repos et en transit",
idea:"Google chiffre toutes les données au repos et le trafic entre ses centres ; on ajoute TLS côté application.",
pts:["Au repos : AES-256 par défaut, clés gérées par Google","En transit : TLS vers les services Google, chiffrement entre centres","Confidential Computing : données chiffrées aussi pendant le traitement","Interconnect non chiffré : TLS ou VPN haute disponibilité par-dessus"],
exl:"Pour réviser",ex:"Une exigence « chiffrer en cours d’utilisation » mène à Confidential VMs ou Confidential GKE Nodes.",
trap:"Les clés gérées par le client ne changent pas l’algorithme : elles changent qui contrôle et peut révoquer."},
{id:"cles",nav:"Clés",tag:"Clés",col:K.key,title:"Qui contrôle la clé ?",
idea:"Plus on veut de contrôle, plus on prend de responsabilités.",
pts:["Clés gérées par Google : rien à faire","CMEK (Cloud KMS) : vous créez, faites tourner, révoquez","Cloud HSM : clés dans un module matériel certifié","Cloud EKM : clé hors de Google, chez un partenaire","CSEK : clé fournie à chaque appel (Cloud Storage, Compute Engine)"],
exl:"Exemple Cymbal ColdChain",ex:"Exigence : CMEK pour toutes les données au repos.",
trap:"Révoquer ou détruire une clé CMEK rend les données illisibles, sauvegardes comprises : prudence. Lancez « Révocation »."},
{id:"dlp",nav:"Données sensibles",tag:"Sensitive Data Protection",col:K.dlp,title:"Repérer et masquer les données sensibles",
idea:"On découvre où sont les données personnelles, puis on les masque, les tokenise ou les supprime avant de les exposer.",
pts:["Découverte et profilage des données (BigQuery, Cloud Storage)","Plus de 150 détecteurs (cartes, identifiants, e-mails…)","Masquage, remplacement, tokenisation réversible (chiffrement préservant le format)","Avant analytique, partage ou entraînement de modèles"],
exl:"Exemple KnightMotives",ex:"Monétiser des données sans exposer d’informations personnelles.",
trap:"Pour analyser sans exposer, la réponse est la désidentification, pas un simple contrôle d’accès. Lancez « Masquage »."},
{id:"regles",nav:"Réglementations",tag:"Conformité",col:K.ok,title:"Réglementations et souveraineté",
idea:"Chaque réglementation impose où sont les données, qui y accède et ce qu’on peut prouver.",
pts:["RGPD : données personnelles des Européens, droit à l’effacement","HIPAA : données de santé (accord BAA avec Google)","PCI DSS : données de carte, périmètre réduit au minimum","Règles d’emplacement des ressources, Assured Workloads","Rapports de conformité de Google (responsabilité partagée)"],
exl:"Exemple KnightMotives",ex:"Règles européennes de protection des données, notamment pour l’autonome.",
trap:"La conformité est partagée : Google certifie sa plateforme, vous restez responsable de votre configuration."},
{id:"audit",nav:"Audit",tag:"Preuve",col:K.log,title:"Prouver : journaux d’audit",
idea:"Chaque action d’administration et chaque accès aux données peut être tracé et conservé.",
pts:["Activité d’administration : toujours actif, gratuit","Accès aux données : à activer (sauf BigQuery)","Événements système et refus de règles","Routeur de journaux vers un bucket verrouillé ou BigQuery","Access Transparency pour les accès du personnel Google"],
exl:"Exemple Cymbal ColdChain",ex:"Enregistrements d’audit immuables pendant 7 ans.",
trap:"Sans activer les journaux d’accès aux données, on ne sait pas qui a lu quoi. Lancez « Audit »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Lectures autorisées",idea:"L’application lit les données ; la clé déchiffre, l’accès est journalisé.",pts:["Or : clé","Gris : journaux"]},
{id:"revoc",nav:"Révocation",tag:"Clés",col:K.red,view:"cles",title:"La clé est désactivée",idea:"La version de clé CMEK est désactivée : les données deviennent illisibles, les lectures de l’application échouent (rouge).",pts:["Contrôle total du client","Effet immédiat sur toutes les copies chiffrées"],ex:"Pouvoir couper l’accès à tout moment.",trap:"Détruire une clé est irréversible après le délai de destruction programmée."},
{id:"masque",nav:"Masquage",tag:"Données sensibles",col:K.dlp,view:"dlp",title:"Des enregistrements anonymisés",idea:"Les enregistrements contenant des données personnelles (rouge) passent par Sensitive Data Protection et ressortent masqués (vert).",pts:["Détection","Transformation","Jeu de données partageable"],ex:"KnightMotives : monétisation des données.",trap:"Masquer à la source évite que des copies sensibles se multiplient."},
{id:"audit2",nav:"Audit",tag:"Preuve",col:K.log,view:"audit",title:"Un accès est tracé",idea:"Suivez la boule : la lecture est autorisée, puis un journal d’accès part vers le bucket verrouillé.",pts:["Journal d’accès aux données","Conservation immuable"],ex:"Audit réglementaire.",trap:"Un journal modifiable n’est pas une preuve : verrouillez la rétention."}];
const VIEWS={all:[[0,8,13],[0,1,-0.5],7.5],chiffrement:[[0,5,7],[0,1,0]],cles:[[3,6,6],[1.5,1.6,-0.5]],dlp:[[-5,5,7],[-4.5,1,2]],regles:[[0,7,6],[0,1,-3.5]],audit:[[6,6,6],[4.5,1,-2]]};
let core,shell,rd,trA,raw,msk,keyM;
function build(){
  const g0=grp(0);
  core=box(g0,[1.4,1.4,1.4],[0,0.8,0],K.d,"chiffrement cles");label("Données",K.d,[0,1.7,0],"");
  shell=box(g0,[2.4,2.2,2.4],[0,1.15,0],K.enc,"chiffrement",{op:0.18});label("Chiffrement au repos",K.enc,[0,2.5,0],"chiffrement");
  const g1=grp(0.3);
  keyM=mesh(g1,new THREE.TorusGeometry(0.35,0.1,10,24),[2.6,2.4,-1],K.key,"cles",{edge:false,metal:0.6});box(g1,[0.9,0.15,0.15],[3.2,2.4,-1],K.key,"cles",{edge:false,metal:0.6});
  label("Clé CMEK (Cloud KMS)",K.key,[2.9,3.1,-1],"cles");
  flow([[2.3,2.2,-0.9],[1.6,2,-0.5],[0.9,1.6,-0.2]],K.key,{step:"cles",n:2,size:0.14,w:0.03,speed:0.25});
  box(g1,[1.2,0.8,1],[3.4,0.45,2.2],K.app,"cles chiffrement audit");label("Application",K.app,[3.4,1.25,2.2],"cles");
  rd=flow([[0.8,0.8,0.6],[2,1.2,1.6],[2.8,0.7,2]],K.d,{step:"cles chiffrement",n:3,size:0.18});
  const g2=grp(0.6);
  box(g2,[0.2,1.6,1.6],[-4.5,0.85,2],K.dlp,"dlp",{op:0.5});label("Sensitive Data Protection",K.dlp,[-4.5,1.95,2],"dlp");
  raw=flow([[-8,0.8,2],[-6,1,2],[-4.6,0.8,2]],K.red,{step:"dlp",n:4,size:0.2});
  msk=flow([[-4.4,0.8,2],[-3,1,1.6],[-1.4,0.8,0.8]],K.ok,{step:"dlp",n:4,size:0.2});
  label("Enregistrements bruts",K.red,[-7.4,1.4,2],"dlp","dlp masque");
  const g3=grp(0.9);
  [["RGPD",-2.4],["HIPAA",0],["PCI DSS",2.4]].forEach(r=>{cyl(g3,0.6,0.6,0.15,[r[1],0.6,-4],K.ok,"regles",{rot:[Math.PI/2,0,0]});label(r[0],K.ok,[r[1],1.4,-4],"regles")});
  const g4=grp(1.2);
  box(g4,[1.4,1.2,1.2],[5,0.65,-2.4],K.log,"audit");mesh(g4,new THREE.TorusGeometry(0.22,0.07,10,24),[5,1.5,-2.4],K.key,"audit",{edge:false,metal:0.6});
  label("Journaux d’audit (verrouillés)",K.log,[5,2.1,-2.4],"audit");
  flow([[1,1.2,-0.6],[3,1.8,-1.6],[4.4,1,-2.2]],K.log,{step:"audit",n:3,size:0.12,w:0.025,speed:0.15});
  trA=tracer([[3.4,1.2,2.2],[1.8,1.6,1.2],[0.6,1.4,0.4],[2,2.2,-1],[4.4,1.6,-2.2]],[[0,"1. L’application lit la table",K.app],[0.4,"2. Lecture autorisée et déchiffrée",K.d],[0.7,"3. Journal d’accès aux données écrit",K.log]],6);
}
function onScen(id){core.material.color.set(K.d);keyM.material.color.set(K.key);rd.tube.material.color.set(K.d);
  if(id==="masque"){raw.burst=1.6;msk.burst=1.6}if(id==="audit2"){trA.on=true;trA.t0=T}}
function tick(dt,st){if(scen==="revoc"){const off=st>1.5;keyM.material.color.set(off?"#9aa0a6":K.key);core.material.color.set(off?"#9aa0a6":K.d);rd.tube.material.color.set(off?K.red:K.d);rd.on=!off;flows[0].on=!off}}

start();
