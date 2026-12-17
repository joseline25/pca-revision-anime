const K={net:"#1a73e8",vpn:"#12a4b8",lb:"#0b8a7d",vm:"#e8710a",gke:"#3367d6",run:"#8430ce",st:"#f9ab00",ml:"#d01884",api:"#188038",prem:"#80868b",red:"#d93025"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Section 2 · ~18 %",col:"#17181b",title:"Mettre en place et faire tourner l’infrastructure",
idea:"La section 1 choisit les briques, la section 2 les configure : réseau, stockage, calcul, puis les flux de ML avec Vertex AI et les IA prêtes à l’emploi.",
pts:["2.1 Configurer les topologies réseau","2.2 Configurer les systèmes de stockage","2.3 Configurer les systèmes de calcul","2.4 Vertex AI pour des flux ML de bout en bout","2.5 Configurer des solutions ou API d’IA prêtes à l’emploi"],
exl:"Pour réviser",ex:"Les questions de cette section sont souvent très concrètes : quel type de load balancer, quelle classe de stockage, quel mode de GKE.",
trap:"Lisez le détail qui change tout : « interne » ou « externe », « mondial » ou « régional », « accès une fois par an » ou « chaque jour »."},
{id:"reseau",nav:"2.1 Réseau",tag:"2.1",col:K.net,title:"Topologies réseau : VPC, hybride et load balancing",
idea:"Un VPC est mondial, ses sous-réseaux sont régionaux. On le relie au site par VPN ou Interconnect, et on y expose les services derrière un load balancer.",
pts:["VPC partagé : un projet hôte gère le réseau, les projets de service l’utilisent","Hybride : Cloud VPN haute disponibilité (99,99 % avec deux tunnels), Cloud Interconnect dédié ou partenaire","Multicloud : Cross-Cloud Interconnect ; Network Connectivity Center pour relier les sites","Cloud Router échange les routes en BGP","Protections : pare-feu, Cloud NAT, Private Google Access, Cloud Armor","Load balancers : externe mondial, régional, interne"],
chips:["VPC partagé","Cloud VPN HA","Cloud Interconnect","Cloud Router","Cloud Load Balancing","Cloud NAT"],
exl:"Dans vos modules 13 et 14",ex:"Pour 99,99 % avec Interconnect dédié : 4 connexions dans 2 zones métropolitaines, et des Cloud Routers dans 2 régions.",
trap:"Un VPN classique à un seul tunnel n’a pas le SLA de 99,99 % : pour un VPN fiable, la réponse est le VPN haute disponibilité avec deux tunnels. Lancez « Panne de tunnel »."},
{id:"stockage",nav:"2.2 Stockage",tag:"2.2",col:K.st,title:"Stockage : capacité, accès et cycle de vie",
idea:"On choisit le stockage selon la manière dont on y accède, puis on règle sa durée de vie, ses droits et sa sauvegarde.",
pts:["Objet (Cloud Storage), bloc (Persistent Disk, Hyperdisk), fichiers (Filestore), bases managées","Classes : Standard, Nearline (30 j minimum), Coldline (90 j), Archive (365 j) ; Autoclass pour automatiser","Règles de cycle de vie : changer de classe ou supprimer selon l’âge","Accès : IAM, accès uniforme au niveau du bucket, URL signées","Sauvegarde : versionnage d’objets, snapshots de disques, Backup and DR Service","Emplacement : région, birégion ou multirégion selon latence et disponibilité"],
chips:["Cloud Storage","Autoclass","Persistent Disk","Filestore","Backup and DR Service"],
exl:"Exemple Altostrat",ex:"Optimiser les coûts de stockage d’une médiathèque qui grossit, sans perdre en disponibilité.",
trap:"Lire souvent des données en Coldline ou Archive coûte cher (frais de récupération) : la classe se choisit selon la fréquence d’accès, pas seulement le prix au Go."},
{id:"calcul",nav:"2.3 Calcul",tag:"2.3",col:K.vm,title:"Calcul : VM, conteneurs et serverless",
idea:"Trois façons de faire tourner du code, du plus contrôlé au plus géré : Compute Engine, GKE et Cloud Run.",
pts:["Compute Engine : groupes d’instances gérés avec autoscaling, autoréparation et mises à jour progressives","VM Spot : beaucoup moins chères mais interrompables, pour le batch tolérant","GKE : mode Autopilot (Google gère les nœuds) ou Standard","Cloud Run : conteneurs serverless jusqu’à zéro instance ; Cloud Run functions pour l’événementiel","Correctifs : VM Manager pour les VM, canaux de publication pour GKE"],
chips:["Groupes d’instances gérés","VM Spot","GKE Autopilot","Cloud Run","VM Manager"],
exl:"Exemple EHR Healthcare",ex:"Faire monter en charge et provisionner dynamiquement de nouveaux environnements.",
trap:"Pour un service sans état au trafic irrégulier, Cloud Run et sa mise à l’échelle jusqu’à zéro battent souvent une VM toujours allumée. Lancez « Pic de charge »."},
{id:"ml",nav:"2.4 Vertex AI",tag:"2.4",col:K.ml,title:"Vertex AI : le flux ML de bout en bout",
idea:"Des données à la prédiction : préparer, entraîner, évaluer, enregistrer, déployer, et tout rejouer avec un pipeline.",
pts:["Vertex AI Pipelines orchestre et rend reproductible chaque étape","Données : BigQuery, Cloud Storage, Feature Store","AI Hypercomputer : GPU et TPU pour les gros entraînements","Model Registry, puis endpoint pour la prédiction en ligne ou prédiction par lot"],
chips:["Vertex AI Pipelines","Model Registry","Endpoints","TPU","GPU"],
exl:"Exemple KnightMotives",ex:"Une infrastructure d’IA obsolète et des données en silos : il faut une plateforme ML évolutive.",
trap:"En production, un pipeline reproductible vaut mieux que des notebooks lancés à la main."},
{id:"api",nav:"2.5 IA prête",tag:"2.5",col:K.api,title:"IA prête à l’emploi : API, Gemini et Model Garden",
idea:"Avant d’entraîner un modèle, on vérifie si une API ou un modèle existant fait déjà le travail.",
pts:["API spécialisées : Vision, Speech-to-Text, Text-to-Speech, Translation, Natural Language, Video Intelligence, Document AI","Gemini sur Vertex AI pour le texte, l’image, l’audio et la vidéo","Model Garden : modèles Google, open source et partenaires","Gemini Enterprise : assistant et agents pour les employés, sur les données de l’entreprise"],
chips:["Gemini","Model Garden","Document AI","Speech-to-Text","Gemini Enterprise"],
exl:"Exemple Altostrat",ex:"Extraire des métadonnées avec le NLP et la vision, résumer automatiquement les contenus.",
trap:"Si une API répond au besoin, c’est la réponse la plus simple ; un modèle personnalisé ne se justifie que si l’API ne suffit pas."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Fonctionnement normal",idea:"Les utilisateurs passent par le load balancer mondial, qui répartit entre deux régions. Le site est relié par deux tunnels VPN.",pts:["Turquoise : trafic hybride","Vert : trafic utilisateur"]},
{id:"tunnel",nav:"Panne de tunnel",tag:"2.1",col:K.vpn,view:"vpn",title:"Un tunnel VPN tombe",
idea:"Le premier tunnel est coupé. Cloud Router retire ses routes (BGP) et tout le trafic passe par le second tunnel.",
pts:["Deux tunnels, deux interfaces de passerelle","Routage dynamique BGP via Cloud Router","Bascule automatique, sans action manuelle"],
ex:"Exigence typique : une connexion hybride sécurisée et hautement disponible.",trap:"Avec un routage statique, la bascule n’est pas automatique : la réponse attendue utilise Cloud Router et BGP."},
{id:"charge",nav:"Pic de charge",tag:"2.3",col:K.vm,view:"calcul",title:"Le trafic est multiplié",
idea:"Le groupe d’instances ajoute des VM, GKE ajoute des pods, et Cloud Run passe de zéro à plusieurs instances.",
pts:["Autoscaling du groupe d’instances (CPU, requêtes, file)","Autoscaling horizontal des pods dans GKE","Cloud Run : nouvelles instances à la demande"],
ex:"EHR Healthcare : des pannes passées venaient d’une capacité insuffisante face aux pics.",trap:"L’autoscaling suppose des instances sans état et un modèle d’instance : une VM configurée à la main ne se duplique pas."},
{id:"cycle",nav:"Cycle de vie",tag:"2.2",col:K.st,view:"stockage",title:"Les objets vieillissent et descendent",
idea:"Une règle de cycle de vie fait passer les objets de Standard à Nearline, puis Coldline, puis Archive à mesure qu’ils vieillissent.",
pts:["Après 30 jours : Nearline","Après 90 jours : Coldline","Après 365 jours : Archive","Ou Autoclass, qui décide selon l’accès réel"],
ex:"Altostrat : des volumes de médias qui grossissent, des contenus anciens rarement consultés.",trap:"Respectez les durées minimales : supprimer un objet Archive avant 365 jours est facturé comme s’il était resté."},
{id:"region",nav:"Panne de région",tag:"2.1",col:K.red,view:"all",title:"Une région devient indisponible",
idea:"La région A tombe. Le load balancer mondial détecte l’échec des contrôles d’état et envoie tout le trafic vers la région B.",
pts:["Contrôles d’état sur chaque backend","Une seule IP anycast mondiale","Capacité suffisante prévue dans la région B"],
ex:"Exigence typique : réduire la latence pour tous les clients et résister aux pannes.",trap:"Un load balancer régional ne bascule pas vers une autre région : pour ça, il faut l’externe mondial."}];
const VIEWS={all:[[2,12,22],[1.5,0.5,-2],13],reseau:[[-3,9,14],[-3,1,0]],vpn:[[-6,6,9],[-8,1.2,0]],stockage:[[14,6,7],[10.5,1.5,0]],calcul:[[6,8,13],[2,1,0]],
ml:[[2,7,-3],[0,1.2,-7.5]],api:[[9,6,-3],[6.5,1,-7.5]]};
let t1,t2,regA,mig=[],podsX=[],runX=[],lbA,lbB,shelf=[],objF=[],run0;
function build(){
  const g0=grp(0);
  box(g0,[16,0.1,11],[1.5,0.05,0],"#e9eef5","reseau",{keep:true,edge:false,nopick:true});
  box(g0,[16,3.2,11],[1.5,1.65,0],K.net,"reseau",{op:0.03,nopick:true,eop:0.25});
  regA=box(g0,[13,0.12,3.6],[2.2,0.16,-2.4],"#d2e3fc","reseau calcul",{edge:false});
  box(g0,[13,0.12,3.6],[2.2,0.16,2.6],"#d2e3fc","reseau calcul",{edge:false});
  label("VPC mondial",K.net,[-5.5,3.4,-5.4],"reseau");label("Région A",K.net,[-3.8,0.35,-4.4],"reseau calcul");label("Région B",K.net,[-3.8,0.35,4.6],"reseau calcul");
  // site et VPN
  const g1=grp(0.3);
  box(g1,[2.4,2.2,2.4],[-11.5,1.1,0],K.prem,"reseau");label("Site de l’entreprise",K.prem,[-11.5,2.6,0],"reseau");
  box(g1,[0.8,1.2,1.6],[-6.6,0.7,0],K.vpn,"reseau");label("Passerelle VPN HA + Cloud Router",K.vpn,[-6.6,1.7,0],"reseau");
  t1=flow([[-10.3,1.4,-0.5],[-8.5,1.9,-0.7],[-7,1.2,-0.4]],K.vpn,{step:"reseau",n:4,w:0.07});
  t2=flow([[-10.3,1.0,0.5],[-8.5,1.5,0.7],[-7,0.9,0.4]],K.vpn,{step:"reseau",n:4,w:0.07});
  label("Tunnel 1",K.vpn,[-8.5,2.3,-0.9],"reseau","reseau tunnel");label("Tunnel 2",K.vpn,[-8.5,0.4,1.4],"reseau","reseau tunnel");
  // load balancer et utilisateurs
  const g2=grp(0.6);
  cyl(g2,0.8,0.8,0.4,[2,0.45,7.2],K.lb,"reseau",{seg:6});label("Load balancer externe mondial",K.lb,[2,1.2,7.2],"reseau");
  [-1,1,3,5].forEach(x=>person(g2,x,9.6,"#80868b","reseau"));
  flow([[2,1,9.2],[2,0.9,7.6]],K.lb,{step:"reseau",n:3,speed:0.5});
  lbA=flow([[1.6,0.7,6.8],[-0.5,1.4,1],[-1.5,0.8,-2.2]],K.lb,{step:"reseau calcul",n:4});
  lbB=flow([[1.6,0.7,6.8],[-0.8,1.0,4.2],[-1.5,0.8,2.6]],K.lb,{step:"reseau calcul",n:4});
  // calcul
  const g3=grp(0.9);
  [[-2.2,-2.4],[-1.2,-2.4],[-2.2,2.6],[-1.2,2.6]].forEach(p=>mig.push(box(g3,[0.7,0.7,0.7],[p[0],0.6,p[1]],K.vm,"calcul")));
  podsX=[[-2.2,-1.4],[-1.2,-1.4],[-2.2,1.6]].map(p=>{const m=box(g3,[0.7,0.7,0.7],[p[0],0.6,p[1]],K.vm,"calcul");m.scale.setScalar(0.001);return m});
  label("Groupe d’instances",K.vm,[-1.7,1.35,-3.4],"calcul");
  box(g3,[2.4,0.1,2.2],[2.4,0.27,-2.4],"#c7d6f5","calcul",{edge:false});
  [[1.7,-3],[2.4,-3],[3.1,-3],[1.7,-1.9],[2.4,-1.9]].forEach(p=>box(g3,[0.4,0.4,0.4],[p[0],0.52,p[1]],K.gke,"calcul"));
  [[3.1,-1.9],[3.1,-2.45],[1.7,-2.45]].forEach(p=>{const m=box(g3,[0.4,0.4,0.4],[p[0],0.52,p[1]],K.gke,"calcul");m.scale.setScalar(0.001);podsX.push(m)});
  label("GKE",K.gke,[2.4,1.1,-2.4],"calcul");
  run0=box(g3,[1.8,0.08,1.8],[5.4,0.24,-2.4],"#e6d6f5","calcul",{edge:false});
  runX=[[5,-2.8],[5.8,-2.8],[5,-2],[5.8,-2]].map(p=>{const m=ball(g3,0.28,[p[0],0.55,p[1]],K.run,"calcul");m.scale.setScalar(0.001);return m});
  label("Cloud Run (0 à N)",K.run,[5.4,1.1,-2.4],"calcul");
  // stockage
  const g4=grp(1.2);
  const cls=[["Standard","#f9ab00"],["Nearline","#e8b13e"],["Coldline","#9fb7d4"],["Archive","#7a8696"]];
  cls.forEach((c,i)=>{const y=0.6+(3-i)*1.1;shelf.push(box(g4,[3,0.14,2.2],[11.5,y,0],c[1],"stockage"));label(c[0],c[1],[13.4,y+0.15,0],"stockage","stockage cycle")});
  box(g4,[0.12,4.2,2.2],[10,2.2,0],"#9aa0a6","stockage",{edge:false});box(g4,[0.12,4.2,2.2],[13,2.2,0],"#9aa0a6","stockage",{edge:false});
  label("Cloud Storage",K.st,[11.5,4.7,0],"stockage");
  flow([[6,0.8,2.6],[8.5,3.2,1.4],[10.6,4.15,0.2]],K.st,{step:"stockage calcul",n:3});
  objF=[0,1,2].map(i=>{const y=0.6+(3-i)*1.1;return flow([[11+i*0.3,y+0.25,0.5],[11.2+i*0.3,y-0.4,0.75],[11.4+i*0.3,y-0.85,0.5]],K.st,{step:"stockage",n:2,on:false,speed:0.25})});
  // ML et API
  const g5=grp(1.5);
  box(g5,[12,0.1,3.4],[2.5,0.05,-7.6],"#f6e3ee","ml api",{edge:false,keep:true,nopick:true});
  [["Données",-2.6,"#f9ab00"],["Entraînement GPU/TPU",-0.4,K.ml],["Model Registry",1.8,K.ml],["Endpoint",3.8,K.ml]].forEach((s,i)=>{box(g5,[1.4,1,1.4],[s[1],0.6,-7.6],s[2],"ml");label(s[0],s[2],[s[1],1.5,-7.6],"ml")});
  flow([[-1.9,0.7,-7.6],[-1.1,0.7,-7.6]],K.ml,{step:"ml",n:2,speed:0.4});flow([[0.3,0.7,-7.6],[1.1,0.7,-7.6]],K.ml,{step:"ml",n:2,speed:0.4});flow([[2.5,0.7,-7.6],[3.1,0.7,-7.6]],K.ml,{step:"ml",n:2,speed:0.4});
  flow([[3.8,1.2,-6.8],[3,1.6,-4.6],[2.4,0.9,-3]],K.ml,{step:"ml calcul",n:2,sphere:true});
  [["Gemini",6.2],["Vision",7.4],["Speech",8.6]].forEach(a=>{cyl(g5,0.45,0.45,1,[a[1],0.55,-7.6],K.api,"api");label(a[0],K.api,[a[1],1.35,-7.6],"api","api")});
  label("API d’IA et Model Garden",K.api,[7.4,1.9,-7.6],"api");
  flow([[5.6,1,-2.2],[6.4,1.6,-4.8],[7.2,1.1,-7]],K.api,{step:"api calcul",n:3,sphere:true});
}
function onScen(id){t1.tube.material.color.set(K.vpn);regA.material.color.set("#d2e3fc");mig.forEach(m=>m.scale.setScalar(1));podsX.concat(runX).forEach(m=>m.scale.setScalar(0.001));
  if(id==="cycle")objF.forEach(f=>f.on=true);
  if(id==="charge")[lbA,lbB].forEach(f=>{f.k=4;f.burst=2.2});}
const lerpS=(m,t,dt)=>{const s=m.scale.x+(t-m.scale.x)*Math.min(dt*4,1);m.scale.setScalar(Math.max(s,0.001))};
function tick(dt,st){
  if(scen==="tunnel"){t1.on=false;t1.tube.material.color.set(Math.sin(T*6)>0?K.red:"#f4c7c3");t2.burst=2}
  if(scen==="charge"){podsX.forEach((m,i)=>lerpS(m,st>1+i*0.4?1:0.001,dt||1));runX.forEach((m,i)=>lerpS(m,st>0.6+i*0.3?1:0.001,dt||1))}
  if(scen==="normal"||scen==="tunnel"||scen==="cycle")runX.forEach((m,i)=>lerpS(m,i===0&&Math.sin(T*0.5)>0.3?1:0.001,dt||1));
  if(scen==="region"){regA.material.color.set(Math.sin(T*6)>0?K.red:"#f4c7c3");lbA.on=false;lbB.burst=2;mig.slice(0,2).forEach(m=>lerpS(m,0.001,dt||1))}
}

start();
