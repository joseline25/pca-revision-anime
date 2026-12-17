const K={org:"#188038",iam:"#c99700",id:"#1a73e8",key:"#c99700",data:"#f9ab00",net:"#12a4b8",sc:"#8430ce",log:"#5f6368",red:"#d93025",prem:"#80868b",gke:"#3367d6"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Section 3 · ~19 %",col:"#17181b",title:"Une forteresse en couches",
idea:"La sécurité se superpose : qui est qui (identités), qui peut quoi (IAM et hiérarchie), comment on protège les données (clés), par où on passe (réseau), ce qu’on déploie (chaîne logicielle), et la preuve qu’on respecte les règles (conformité).",
pts:["3.1 Concevoir pour la sécurité : IAM, hiérarchie, protection des données, séparation des tâches, contrôles, accès distant, chaîne d’approvisionnement logicielle, sécurité de l’IA","3.2 Concevoir pour la conformité : vie privée et souveraineté, données sensibles, certifications du secteur, audits et journaux"],
exl:"Dans les études de cas",ex:"KnightMotives a subi des fuites de données et doit respecter le RGPD ; EHR Healthcare et Cymbal ColdChain sont soumis à des réglementations de santé.",
trap:"La sécurité n’est jamais une seule brique : une bonne réponse combine souvent identité, périmètre et chiffrement."},
{id:"iam",nav:"IAM",tag:"3.1",col:K.iam,title:"IAM et hiérarchie des ressources",
idea:"Organisation, dossiers, projets, ressources : une autorisation donnée en haut s’hérite vers le bas.",
pts:["Rôles prédéfinis plutôt que rôles de base (Propriétaire, Éditeur, Lecteur)","Moindre privilège ; accorder les rôles à des groupes, pas à des personnes","Règles d’administration (Organization Policy) pour interdire, par exemple, les IP publiques ou certaines régions","Stratégies de refus IAM pour bloquer malgré un héritage","Séparation des tâches : celui qui gère les clés n’est pas celui qui lit les données"],
chips:["Cloud IAM","Organization Policy","Stratégies de refus","Groupes Google"],
exl:"Pour réviser",ex:"Une autorisation accordée au niveau d’un dossier s’applique à tous ses projets : c’est le plus souvent la bonne granularité pour une équipe.",
trap:"Un rôle accordé plus haut ne peut pas être retiré plus bas par une autorisation : il faut une stratégie de refus ou revoir l’héritage. Lancez « Héritage IAM »."},
{id:"identite",nav:"Identités",tag:"3.1",col:K.id,title:"Identités et accès distant sécurisé",
idea:"Les utilisateurs viennent de l’annuaire de l’entreprise ; les charges de travail ont leur propre identité ; l’accès aux applications passe par un contrôle d’identité plutôt que par un VPN.",
pts:["Cloud Identity synchronisé avec Active Directory (Google Cloud Directory Sync) et authentification unique","Workforce Identity Federation pour des identités externes sans copie","Workload Identity (GKE) et Workload Identity Federation : plus de clés de compte de service","Identity-Aware Proxy (IAP) : accès zéro confiance aux applications et en SSH","Chrome Enterprise Premium pour le contexte de l’appareil"],
chips:["Cloud Identity","GCDS","IAP","Workload Identity Federation"],
exl:"Exemple EHR Healthcare",ex:"Les utilisateurs sont gérés dans Microsoft Active Directory : on fédère plutôt que de recréer les comptes.",
trap:"Télécharger une clé de compte de service est presque toujours la mauvaise réponse quand une fédération d’identité est possible. Lancez « Accès via IAP »."},
{id:"donnees",nav:"Données",tag:"3.1",col:K.key,title:"Protéger les données et les clés",
idea:"Tout est chiffré au repos par défaut. La question est : qui contrôle la clé, et comment repère-t-on les données sensibles ?",
pts:["Chiffrement par défaut géré par Google","CMEK : clés gérées par le client dans Cloud KMS (rotation, révocation)","Cloud HSM et Cloud External Key Manager si la clé doit rester hors de Google","Secret Manager pour les mots de passe et jetons","Sensitive Data Protection pour découvrir, classer et masquer les données personnelles"],
chips:["Cloud KMS","CMEK","Cloud HSM","Cloud EKM","Secret Manager","Sensitive Data Protection"],
exl:"Exemple Cymbal ColdChain",ex:"Exigence : clés gérées par le client pour les données au repos, et gestion centralisée des secrets avec rotation automatique.",
trap:"CMEK ne change pas le fait que les données soient chiffrées : il donne au client le contrôle de la clé, et donc la possibilité de tout rendre illisible en la révoquant."},
{id:"reseau",nav:"Périmètres",tag:"3.1",col:K.net,title:"Contrôles réseau et périmètres",
idea:"On filtre ce qui entre et on empêche les données de sortir.",
pts:["Règles et politiques de pare-feu (Cloud NGFW), étiquettes sécurisées","VPC Service Controls : périmètre autour des API (BigQuery, Cloud Storage…) contre l’exfiltration","Private Service Connect et Private Google Access : pas d’Internet public","Cloud Armor : WAF et protection DDoS devant les load balancers","Security Command Center pour la posture et les menaces"],
chips:["Cloud NGFW","VPC Service Controls","Private Service Connect","Cloud Armor","Security Command Center"],
exl:"Exemple Cymbal ColdChain",ex:"Grille, niveau Expert en sécurité : VPC Service Controls, Cloud Armor et audit continu avec Security Command Center.",
trap:"Un pare-feu ne protège pas d’un utilisateur autorisé qui copie des données vers son propre projet : c’est le rôle de VPC Service Controls. Lancez « Exfiltration »."},
{id:"chaine",nav:"Chaîne logicielle",tag:"3.1",col:K.sc,title:"Sécuriser la chaîne d’approvisionnement logicielle",
idea:"On vérifie ce qu’on déploie : images construites par un pipeline de confiance, analysées, signées, puis seules admises en production.",
pts:["Cloud Build : builds traçables (provenance SLSA)","Artifact Registry et Artifact Analysis : analyse des vulnérabilités","Binary Authorization : seules les images attestées sont déployées sur GKE ou Cloud Run","Sécurité de l’IA : Model Armor, filtres de sécurité, contrôle des données d’entraînement"],
chips:["Cloud Build","Artifact Registry","Artifact Analysis","Binary Authorization","Model Armor"],
exl:"Pour réviser",ex:"« Empêcher le déploiement d’images non validées » : la réponse est Binary Authorization.",
trap:"Analyser les images ne suffit pas : sans Binary Authorization, une image vulnérable peut quand même être déployée. Lancez « Image non signée »."},
{id:"conformite",nav:"3.2 Conformité",tag:"3.2",col:K.log,title:"Conformité : prouver et localiser",
idea:"Respecter une règle, c’est aussi pouvoir le prouver : où sont les données, qui y a accédé, et sous quel contrôle.",
pts:["Souveraineté : règles d’emplacement des ressources, Assured Workloads","Données sensibles et personnelles : RGPD, HIPAA, PCI DSS, avec Sensitive Data Protection","Certifications : rapports dans le Compliance Reports Manager","Journaux d’audit Cloud (activité d’administration toujours actifs, accès aux données à activer)","Access Transparency et Access Approval pour les accès du personnel Google","Conservation : buckets de journaux verrouillés, règles de rétention"],
chips:["Assured Workloads","Cloud Audit Logs","Access Transparency","Access Approval","Bucket Lock"],
exl:"Exemple KnightMotives",ex:"Le respect des règles européennes de protection des données est critique, notamment pour les plateformes autonomes.",
trap:"Les journaux d’accès aux données ne sont pas tous actifs par défaut (sauf BigQuery) : pour auditer qui lit quoi, il faut les activer."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Fonctionnement normal",idea:"Les droits descendent la hiérarchie, les identités sont synchronisées, les journaux d’audit partent vers le coffre.",pts:["Or : autorisations","Bleu : identités","Gris : journaux"]},
{id:"heritage",nav:"Héritage IAM",tag:"IAM",col:K.iam,view:"iam",title:"Un rôle accordé sur un dossier descend",
idea:"Le rôle est accordé une seule fois sur le dossier : il s’applique à tous les projets du dossier, et à leurs ressources.",
pts:["Organisation → dossiers → projets → ressources","La stratégie effective = union des autorisations héritées","Une stratégie de refus peut bloquer malgré l’héritage"],
ex:"Une équipe qui gère dix projets : un seul rôle au niveau du dossier.",trap:"Les règles d’administration s’héritent aussi : un projet peut être plus restrictif, mais l’organisation fixe le cadre."},
{id:"exfil",nav:"Exfiltration",tag:"Périmètre",col:K.net,view:"reseau",title:"Une copie de données vers l’extérieur est bloquée",
idea:"Un compte autorisé tente de copier une table vers un projet hors du périmètre. VPC Service Controls refuse : la donnée rebondit.",
pts:["Le périmètre entoure les API des services, pas seulement le réseau","Les identifiants volés ne suffisent pas à sortir les données","Règles d’entrée et de sortie pour les échanges autorisés"],
ex:"Cymbal ColdChain : empêcher l’exfiltration de données réglementées.",trap:"IAM dit qui a le droit ; VPC Service Controls dit d’où et vers où. Les deux se complètent."},
{id:"iap",nav:"Accès via IAP",tag:"Accès distant",col:K.id,view:"identite",title:"Un employé accède à une application interne",
idea:"Suivez la boule bleue : l’identité et le contexte de l’employé sont vérifiés par IAP avant d’atteindre l’application. Les accès anonymes (rouge) sont refusés.",
pts:["Pas de VPN ni d’IP publique sur l’application","Vérification de l’identité et du contexte à chaque requête","Journalisation de chaque accès"],
ex:"Cymbal ColdChain : contrôles d’accès basés sur l’identité, architecture zéro confiance.",trap:"Pour l’accès SSH aux VM sans IP publique, la réponse est la redirection TCP d’IAP, pas un bastion exposé."},
{id:"image",nav:"Image non signée",tag:"Chaîne logicielle",col:K.sc,view:"chaine",title:"Une image non attestée est refusée",
idea:"Une image construite hors du pipeline tente d’être déployée. Binary Authorization la bloque ; l’image signée par Cloud Build passe.",
pts:["Attestation créée après l’analyse","Politique Binary Authorization sur le cluster","Journal de chaque refus"],
ex:"Exigence typique : n’exécuter que du code validé en production.",trap:"Restreindre les droits de déploiement ne suffit pas : c’est l’attestation de l’image qui garantit son origine."}];
const VIEWS={all:[[0,11,21],[0,1,-2],12.5],iam:[[-6,7,9],[-10,2.2,-2]],identite:[[2,6,14],[1,1,4]],donnees:[[8,6,6],[3,1.4,-0.5]],
reseau:[[13,7,9],[6,1.4,0]],chaine:[[7,6,-1],[3,1,-6.5]],conformite:[[-2,7,-1],[-3,1.2,-5.5]]};
let pol=[],deny,exF,anonF,badF,okTr,gate,bin;
function build(){
  const g0=grp(0);
  box(g0,[11,0.1,9],[3.5,0.05,0],"#e9eef5","",{keep:true,edge:false,nopick:true});
  // hiérarchie
  const g1=grp(0.3);
  cyl(g1,0.8,0.8,0.5,[-10,4.3,-2],K.org,"iam");label("Organisation",K.org,[-10,5,-2],"iam");
  [[-12,"Dossier Prod"],[-8,"Dossier Dev"]].forEach(f=>{box(g1,[1.4,0.5,1],[f[0],2.8,-2],K.iam,"iam");label(f[1],K.iam,[f[0],3.4,-2],"iam")});
  [-13,-11,-9,-7].forEach(x=>box(g1,[0.9,0.6,0.9],[x,1.2,-2],"#e8eaed","iam"));label("Projets",K.prem,[-10,0.4,-0.9],"iam");
  [[-10,4.05,-2,-12,3.05],[-10,4.05,-2,-8,3.05]].forEach(e=>pol.push(flow([[e[0],e[1],e[2]],[e[3],e[4],-2]],K.iam,{step:"iam",n:2,speed:0.2,w:0.04})));
  [[-12,-13],[-12,-11],[-8,-9],[-8,-7]].forEach(e=>pol.push(flow([[e[0],2.55,-2],[e[1],1.5,-2]],K.iam,{step:"iam",n:2,speed:0.2,w:0.04})));
  deny=box(g1,[1.2,0.15,1.2],[-7,1.75,-2],K.red,"iam");deny.scale.setScalar(0.001);
  // identités
  const g2=grp(0.6);
  box(g2,[1.8,1.6,1.6],[-11,0.8,5],K.prem,"identite");label("Active Directory (site)",K.prem,[-11,2,5],"identite");
  cyl(g2,0.7,0.7,0.6,[-6.5,0.35,5],K.id,"identite");label("Cloud Identity",K.id,[-6.5,1.1,5],"identite");
  flow([[-10,1,5],[-8.3,1.6,5],[-7.2,0.7,5]],K.id,{step:"identite",n:3,sphere:true});
  gate=box(g2,[3,0.3,0.4],[3,2.2,4.7],K.id,"identite");box(g2,[0.3,2.2,0.4],[1.6,1.1,4.7],K.id,"identite");box(g2,[0.3,2.2,0.4],[4.4,1.1,4.7],K.id,"identite");
  label("Identity-Aware Proxy",K.id,[3,2.75,4.7],"identite");
  person(g2,2.4,8.4,K.id,"identite");person(g2,3.6,8.4,"#80868b","identite");
  anonF=flow([[3.6,1,8],[3.6,1.3,6.2],[3.2,1,4.95],[4.4,1.4,6.6],[5.6,1.2,8.4]],K.red,{step:"identite",n:3,on:false,speed:0.3});
  okTr=tracer([[2.4,1,8],[2.6,1.3,6.2],[3,1.1,4.7],[3,1.2,2.6],[5.5,1.2,-0.5]],[[0,"1. L’employé ouvre l’application","#1a73e8"],[0.3,"2. IAP vérifie identité et contexte","#1a73e8"],[0.55,"3. Accès accordé, requête journalisée","#188038"]],6);
  // données et réseau
  const g3=grp(0.9);
  box(g3,[10,3.2,7.6],[4,1.65,-0.2],K.net,"reseau",{op:0.05,nopick:true,eop:0.4});
  label("Périmètre VPC Service Controls",K.net,[8.4,3.5,3.6],"reseau");
  cyl(g3,0.8,0.8,1.2,[1.5,0.65,-2],K.data,"donnees",{seg:6});label("BigQuery",K.data,[1.5,1.6,-2],"donnees");
  box(g3,[1.5,1.1,1.3],[1.5,0.6,1.4],K.log,"donnees");label("Cloud Storage",K.log,[1.5,1.5,1.4],"donnees");
  mesh(g3,new THREE.TorusGeometry(0.3,0.09,10,24),[3.4,2.2,-0.3],K.key,"donnees",{edge:false,metal:0.6});box(g3,[0.7,0.12,0.12],[3.95,2.2,-0.3],K.key,"donnees",{edge:false,metal:0.6});
  label("Clé CMEK (Cloud KMS)",K.key,[3.6,2.8,-0.3],"donnees");
  [[1.5,1.3,-2],[1.5,1.2,1.4]].forEach(p=>flow([[3.2,2.0,-0.3],[2.4,1.9,(p[2]-0.3)/2],[p[0],p[1],p[2]]],K.key,{step:"donnees",n:2,size:0.12,w:0.02,speed:0.2}));
  box(g3,[2.4,0.1,2],[6,0.15,-1.6],"#c7d6f5","chaine reseau",{edge:false});
  [[5.4,-2.1],[6,-2.1],[6.6,-2.1],[5.4,-1.1],[6,-1.1]].forEach(p=>box(g3,[0.42,0.42,0.42],[p[0],0.42,p[1]],K.gke,"chaine reseau"));
  label("GKE",K.gke,[6,1,-1.6],"chaine reseau");
  exF=flow([[1.5,1.4,-2],[5,2.4,-3],[9.1,2,-3.6],[11,2.6,-4],[9.1,2.2,-3.6],[5,2.6,-3],[1.6,1.5,-2]],K.red,{step:"reseau",n:3,on:false,speed:0.2});
  box(g3,[1.6,1.2,1.6],[12.8,0.6,-4.2],K.prem,"reseau");label("Projet externe",K.prem,[12.8,1.6,-4.2],"reseau","reseau exfil");
  const sh=cyl(g3,0.95,0.95,0.2,[10.6,1.4,1.2],"#188038","reseau",{seg:6,rot:[0,0,Math.PI/2]});label("Cloud Armor",K.org,[10.6,2.6,1.2],"reseau");
  flow([[15,1.6,0],[13,1.5,0.8],[10.8,1.4,1.2],[13,2.0,1.6],[15,2.3,2.4]],K.red,{step:"reseau",n:4,speed:0.22});
  // chaîne logicielle
  const g4=grp(1.2);
  [["Cloud Build",-1,K.sc],["Artifact Registry",2.2,K.sc]].forEach(s=>{box(g4,[1.6,1,1.4],[s[1],0.55,-6.5],s[2],"chaine");label(s[0],s[2],[s[1],1.4,-6.5],"chaine")});
  bin=box(g4,[0.3,1.8,1.6],[4.8,0.95,-6.5],K.sc,"chaine",{op:0.6});label("Binary Authorization",K.sc,[4.8,2.2,-6.5],"chaine");
  flow([[-0.2,0.6,-6.5],[1.4,0.6,-6.5]],K.sc,{step:"chaine",n:2,speed:0.35});
  flow([[3,0.7,-6.5],[4.8,0.8,-6.5],[6,0.8,-4.2],[6,0.7,-2.6]],"#188038",{step:"chaine",n:3});
  box(g4,[1.2,0.8,1],[7.6,0.45,-7.6],K.prem,"chaine");label("Image non attestée",K.red,[7.6,1.2,-7.6],"chaine","chaine image");
  badF=flow([[7.6,0.9,-7.6],[6.2,1.1,-7],[5,0.95,-6.6],[6.2,1.6,-7.2],[7.6,1.3,-7.8]],K.red,{step:"chaine",n:3,on:false,speed:0.25});
  // conformité
  const g5=grp(1.5);
  box(g5,[1.8,1.4,1.6],[-3.4,0.75,-5.6],K.log,"conformite");mesh(g5,new THREE.TorusGeometry(0.25,0.07,10,24),[-3.4,1.7,-5.6],K.key,"conformite",{edge:false,metal:0.6});
  label("Journaux d’audit (bucket verrouillé)",K.log,[-3.4,2.3,-5.6],"conformite");
  cyl(g5,0.45,0.55,2.2,[-6.4,1.15,-6.2],K.sc,"conformite reseau");label("Security Command Center",K.sc,[-6.4,2.6,-6.2],"conformite reseau");
  [[1.5,1.3,-2.6],[6,1,-2.2],[3,1.2,4.2]].forEach(p=>flow([p,[(p[0]-3.4)/2,2.6,(p[2]-5.6)/2],[-2.6,1.3,-5]],K.log,{step:"conformite",n:2,size:0.12,w:0.02,speed:0.12}));
}
function onScen(id){deny.scale.setScalar(0.001);bin.material.color.set(K.sc);
  if(id==="heritage")pol.forEach(f=>{f.k=2;f.burst=2});
  if(id==="exfil")exF.on=true;
  if(id==="iap"){anonF.on=true;okTr.on=true;okTr.t0=T}
  if(id==="image")badF.on=true;}
function tick(dt,st){
  if(scen==="heritage"&&st>4){deny.scale.setScalar(1);pol[pol.length-1].on=false}
  if(scen==="image")bin.material.color.set(Math.sin(T*7)>0?K.red:K.sc);
  if(scen==="iap"){gate.material.emissive.set(K.id);gate.material.emissiveIntensity=0.2+0.2*Math.sin(T*6)}
}

start();
