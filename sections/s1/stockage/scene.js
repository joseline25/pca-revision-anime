const K={obj:"#f9ab00",blk:"#1a73e8",fil:"#188038",vm:"#e8710a",red:"#d93025",lc:"#8430ce"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 1",col:"#17181b",title:"Trois façons de ranger les données",
idea:"On choisit le stockage selon la façon d’y accéder : par objet entier, par bloc depuis une VM, ou par fichier partagé. Les bases de données ont leur propre notion.",
pts:["Objet : Cloud Storage","Bloc : Persistent Disk, Hyperdisk, SSD local","Fichier : Filestore, NetApp Volumes","Cycle de vie : ingérer, stocker, traiter, archiver, supprimer"],
exl:"Pour réviser",ex:"Les critères d’examen : capacité, mode d’accès, latence, durée de conservation, sauvegarde.",
trap:"« Stockage pas cher et durable pour des fichiers » = Cloud Storage, pas un disque attaché à une VM."},
{id:"objet",nav:"Objet",tag:"Objet",col:K.obj,title:"Stockage objet : Cloud Storage",
idea:"Des objets entiers, adressés par une URL, durables et sans limite de capacité.",
pts:["Médias, sauvegardes, journaux, données de lac","Classes Standard, Nearline, Coldline, Archive","Accès par API, pas de montage en système de fichiers natif (sauf Cloud Storage FUSE)","Emplacement régional, birégional ou multirégional"],
exl:"Exemple Altostrat",ex:"La médiathèque audio et vidéo est déjà dans Cloud Storage.",
trap:"On ne modifie pas un octet au milieu d’un objet : on le réécrit en entier."},
{id:"bloc",nav:"Bloc",tag:"Bloc",col:K.blk,title:"Stockage bloc : disques des VM",
idea:"Un disque attaché à une VM, comme un disque dur, pour l’OS et les bases auto-gérées.",
pts:["Persistent Disk et Hyperdisk : durables, indépendants de la VM, snapshots","Disques régionaux : répliqués dans deux zones","SSD local : très rapide mais éphémère","Redimensionnables à chaud"],
exl:"Pour réviser",ex:"Une base installée sur une VM utilise un disque persistant, idéalement régional pour la haute disponibilité.",
trap:"Les données d’un SSD local disparaissent quand la VM s’arrête : jamais pour des données à garder. Lancez « Arrêt de VM »."},
{id:"fichier",nav:"Fichier",tag:"Fichier",col:K.fil,title:"Stockage fichier partagé",
idea:"Un système de fichiers NFS monté par plusieurs machines en même temps.",
pts:["Filestore : NFS managé","Google Cloud NetApp Volumes pour les besoins d’entreprise (SMB, NFS)","Applications historiques qui attendent un partage de fichiers","GKE : volumes partagés entre pods"],
exl:"Pour réviser",ex:"Une application de rendu où plusieurs VM lisent les mêmes fichiers.",
trap:"Un Persistent Disk standard ne se monte en écriture que sur une seule VM : pour un partage, Filestore. Lancez « Partage »."},
{id:"cycle",nav:"Cycle de vie",tag:"Cycle de vie",col:K.lc,title:"Le cycle de vie des données",
idea:"Les données naissent, servent, vieillissent puis s’archivent ou se suppriment : on automatise chaque passage.",
pts:["Ingestion : Pub/Sub, Storage Transfer Service, transferts","Stockage selon l’usage, puis analyse (BigQuery)","Archivage : règles de cycle de vie, Autoclass","Suppression ou conservation légale (rétention verrouillée)"],
exl:"Exemple Cymbal ColdChain",ex:"Journaux d’audit conservés 7 ans, immuables.",
trap:"Une durée de conservation légale se garantit avec une règle de rétention verrouillée, pas avec une simple règle de suppression. Lancez « Cycle de vie »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Les trois accès",idea:"La VM lit son disque en blocs ; plusieurs VM lisent le partage de fichiers ; les applications écrivent des objets entiers dans le bucket.",pts:["Jaune : objets","Bleu : blocs","Vert : fichiers"]},
{id:"arret",nav:"Arrêt de VM",tag:"Bloc",col:K.red,view:"bloc",title:"La VM s’arrête",idea:"Le SSD local perd ses données (rouge) ; le disque persistant les garde (bleu) et peut être rattaché à une autre VM.",pts:["SSD local : cache, données temporaires","Persistent Disk : données durables"],ex:"Choisir le disque selon la durabilité attendue.",trap:"Pour une base, jamais de SSD local seul."},
{id:"partage",nav:"Partage",tag:"Fichier",col:K.fil,view:"fichier",title:"Trois VM, un même partage",idea:"Les trois VM lisent et écrivent dans le même partage Filestore.",pts:["Montage NFS","Accès concurrent"],ex:"Applications historiques à base de fichiers.",trap:"Si l’application peut utiliser une API objet, Cloud Storage est moins cher qu’un partage NFS."},
{id:"lc",nav:"Cycle de vie",tag:"Cycle de vie",col:K.lc,view:"cycle",title:"Une donnée traverse sa vie",idea:"Suivez la boule : ingérée, stockée, analysée, archivée, puis supprimée à la fin de sa durée de conservation.",pts:["Chaque étape a son service","Les passages sont automatisés"],ex:"Conservation légale et coûts maîtrisés.",trap:"Supprimer trop tôt une donnée soumise à rétention est une faute de conformité."}];
const VIEWS={all:[[0,9,15],[0,1,-1],9],objet:[[-4,6,7],[-5,1.2,0]],bloc:[[1,5,7],[0,1,0]],fichier:[[6,6,7],[5,1,0]],cycle:[[0,7,1],[0,1,-5]]};
let lssd,trL;
function build(){
  const g1=grp(0.2);
  box(g1,[2.6,0.1,2.4],[-5,0.15,0],"#fef3d6","objet",{edge:false});
  [0.5,1.3,2.1].forEach(y=>box(g1,[2.2,0.1,1.6],[-5,y,0],K.obj,"objet"));label("Cloud Storage (objets)",K.obj,[-5,2.8,0],"objet");
  [-0.4,0.5].forEach(dx=>{box(g1,[0.5,0.5,0.4],[-5+dx,0.82,0],"#fff3c4","objet");box(g1,[0.5,0.5,0.4],[-5+dx*0.8,1.62,0.1],"#fff3c4","objet")});
  const g2=grp(0.5);
  box(g2,[1.2,1,1.2],[0,0.55,0],K.vm,"bloc");label("VM",K.vm,[0,1.3,0],"bloc");
  box(g2,[0.9,0.3,0.9],[-0.8,0.2,1.3],K.blk,"bloc");label("Persistent Disk",K.blk,[-1.4,0.6,1.9],"bloc");
  lssd=box(g2,[0.9,0.3,0.9],[0.8,0.2,1.3],"#6fa8ff","bloc");label("SSD local",K.blk,[1.4,0.6,1.9],"bloc");
  flow([[-0.8,0.4,1],[-0.4,0.8,0.6],[-0.2,0.6,0.5]],K.blk,{step:"bloc",n:2,speed:0.4,size:0.14});
  flow([[0.8,0.4,1],[0.4,0.8,0.6],[0.2,0.6,0.5]],K.blk,{step:"bloc",n:2,speed:0.4,size:0.14});
  const g3=grp(0.8);
  cyl(g3,0.9,0.9,0.8,[5,0.45,-0.6],K.fil,"fichier");label("Filestore (NFS)",K.fil,[5,1.2,-0.6],"fichier");
  [[3.6,1.6],[5,2],[6.4,1.6]].forEach(p=>{box(g3,[0.8,0.8,0.8],[p[0],0.45,p[1]],K.vm,"fichier");flow([[p[0],0.6,p[1]-0.4],[(p[0]+5)/2,1,(p[1]-0.6)/2],[5,0.6,-0.2]],K.fil,{step:"fichier",n:2,size:0.14})});
  flow([[0,1,-0.6],[-2.5,1.8,-0.6],[-4,1.5,0]],K.obj,{step:"objet",n:3});
  const g4=grp(1.1);
  const L=[["Ingestion",-4.5,"#1a73e8"],["Stockage",-1.5,K.obj],["Analyse",1.5,"#0b8a7d"],["Archive",4.5,"#7a8696"]];
  L.forEach(s=>{box(g4,[1.6,0.8,1.2],[s[1],0.45,-5],s[2],"cycle");label(s[0],s[2],[s[1],1.25,-5],"cycle")});
  [-4.5,-1.5,1.5].forEach(x=>flow([[x+0.8,0.6,-5],[x+1.5,0.9,-5],[x+2.2,0.6,-5]],K.lc,{step:"cycle",n:2,speed:0.3}));
  trL=tracer([[-4.5,1.2,-5],[-1.5,1.2,-5],[1.5,1.2,-5],[4.5,1.2,-5],[6.5,1.2,-5]],[[0,"1. Ingérée",K.blk],[0.25,"2. Stockée (Standard)",K.obj],[0.5,"3. Analysée dans BigQuery","#0b8a7d"],[0.72,"4. Archivée (Archive)","#7a8696"],[0.95,"5. Supprimée à la fin de la rétention",K.red]],8);
}
function onScen(id){lssd.material.color.set("#6fa8ff");if(id==="lc"){trL.on=true;trL.t0=T}}
function tick(dt,st){if(scen==="arret"){const c=st%6;lssd.material.color.set(c>1.5?K.red:"#6fa8ff");flows[1].on=c<1.5}}

start();
