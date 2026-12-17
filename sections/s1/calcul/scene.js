const K={gce:"#e8710a",gke:"#3367d6",run:"#8430ce",fn:"#d01884",u:"#80868b",red:"#d93025"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 1",col:"#17181b",title:"Du plus contrôlé au plus géré",
idea:"Plus on monte l’escalier, moins on gère d’infrastructure et plus la mise à l’échelle est automatique ; en échange, on contrôle moins l’environnement.",
pts:["Compute Engine : des VM, contrôle total","GKE : Kubernetes géré, pour les conteneurs","Cloud Run : conteneurs serverless","Cloud Run functions : une fonction par événement","App Engine existe toujours, mais Cloud Run est le choix serverless recommandé pour les nouveaux projets"],
exl:"Pour réviser",ex:"Une question de calcul se résout souvent avec deux critères : faut-il contrôler l’OS ou Kubernetes ? le trafic est-il irrégulier ?",
trap:"Ne choisissez pas des VM « par sécurité » : si rien n’exige de contrôler l’OS, un service plus géré est préférable."},
{id:"gce",nav:"Compute Engine",tag:"IaaS",col:K.gce,title:"Compute Engine",
idea:"Des machines virtuelles dont on maîtrise tout : OS, disques, logiciels.",
pts:["Logiciels qui exigent un OS précis, des licences liées au matériel, des GPU spécifiques","Groupes d’instances gérés : autoscaling, autoréparation, mises à jour progressives","Types de machines personnalisés, VM Spot, nœuds à locataire unique","Lift and shift de VM existantes"],
exl:"Exemple Cymbal ColdChain",ex:"480 serveurs VMware : un rehost vers Compute Engine (ou Google Cloud VMware Engine) est la voie la plus rapide.",
trap:"Une VM ne descend jamais à zéro : elle coûte même la nuit, sauf si on l’arrête."},
{id:"gke",nav:"GKE",tag:"Conteneurs",col:K.gke,title:"Google Kubernetes Engine",
idea:"Kubernetes géré : Google s’occupe du plan de contrôle (et des nœuds en mode Autopilot).",
pts:["Applications conteneurisées complexes, nombreux microservices","Portabilité et outils Kubernetes standard","Autopilot : facturation par pod, nœuds gérés par Google","Standard : contrôle des nœuds et des pools"],
exl:"Exemple EHR Healthcare",ex:"Applications déjà conteneurisées sur Kubernetes : GKE est le prolongement naturel.",
trap:"Si l’équipe ne veut pas gérer Kubernetes et que l’application est un simple service HTTP sans état, Cloud Run est plus simple."},
{id:"run",nav:"Cloud Run",tag:"Serverless",col:K.run,title:"Cloud Run",
idea:"On fournit un conteneur, Google le fait tourner et le met à l’échelle, jusqu’à zéro.",
pts:["Services HTTP sans état, API, sites","Jobs Cloud Run pour les tâches qui se terminent","Paiement à l’usage, mise à l’échelle en secondes","Instances minimales pour éviter les démarrages à froid"],
exl:"Exemple Altostrat",ex:"Des tâches événementielles (transcodage, extraction de métadonnées) déjà serverless.",
trap:"Cloud Run convient mal à une charge qui doit garder un état local ou un processus en arrière-plan permanent. Lancez « La nuit »."},
{id:"fn",nav:"Fonctions",tag:"Événements",col:K.fn,title:"Cloud Run functions",
idea:"Un bout de code déclenché par un événement : un fichier déposé, un message, un appel HTTP.",
pts:["Colle entre services : réagir à Cloud Storage, Pub/Sub, Eventarc","Pas de conteneur à construire","Mise à l’échelle automatique, y compris à zéro","Durée d’exécution limitée : pas pour les longs traitements"],
exl:"Exemple Altostrat",ex:"Lancer un traitement à chaque nouveau média déposé.",
trap:"Un traitement long ou une API complète se met plutôt dans Cloud Run (service ou job)."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Trafic moyen",idea:"Chaque plateforme sert des requêtes ; les instances visibles sont celles qui tournent (et qui coûtent).",pts:["Une marche plus haute = plus géré"]},
{id:"nuit",nav:"La nuit",tag:"Coût",col:K.run,view:"all",title:"Plus aucune requête",idea:"Cloud Run et les fonctions descendent à zéro instance : on ne paie plus. Les VM restent allumées ; GKE garde ses nœuds minimum.",pts:["Scale-to-zero pour le serverless","VM et nœuds facturés tant qu’ils tournent"],ex:"Réduire le coût du calcul inactif (Cymbal ColdChain : plus de 35 %).",trap:"Pour un trafic très irrégulier, le serverless coûte souvent bien moins cher."},
{id:"pic",nav:"Pic",tag:"Scalabilité",col:K.gce,view:"all",title:"Le trafic explose",idea:"Cloud Run et les fonctions ajoutent des instances en secondes ; GKE ajoute des pods puis des nœuds ; le groupe de VM démarre de nouvelles machines plus lentement.",pts:["Secondes pour le serverless","Minutes pour de nouvelles VM ou de nouveaux nœuds"],ex:"Absorber les pics saisonniers.",trap:"Pour un pic très brutal, prévoyez une capacité de base ou une file Pub/Sub en tampon."}];
const VIEWS={all:[[0,9,15],[0,1.6,-0.5],8.5],gce:[[-4,5,6],[-4.5,1,0]],gke:[[-1,6,6],[-1.5,1.4,0]],run:[[3,6,6],[1.5,1.8,0]],fn:[[6,7,6],[4.5,2.2,0]]};
const P=[["Compute Engine",-4.5,0.4,K.gce,"gce"],["GKE",-1.5,0.9,K.gke,"gke"],["Cloud Run",1.5,1.4,K.run,"run"],["Fonctions",4.5,1.9,K.fn,"fn"]];
let inst={},rq=[];
function build(){
  P.forEach((p,i)=>{const g=grp(0.2+i*0.3);box(g,[2.6,p[2],2.6],[p[1],p[2]/2,0],"#e8eaed",p[4]);label(p[0],p[3],[p[1],p[2]+1.6,-1],p[4]);
    inst[p[4]]=[[-0.6,-0.5],[0.6,-0.5],[-0.6,0.6],[0.6,0.6]].map((q,j)=>{const m=p[4]==="fn"?ball(g,0.25,[p[1]+q[0],p[2]+0.3,q[1]],p[3],p[4]):box(g,[0.6,0.6,0.6],[p[1]+q[0],p[2]+0.32,q[1]],p[3],p[4]);if(j>=2)m.scale.setScalar(0.001);return m});
    rq.push(flow([[p[1],1,5.2],[p[1],p[2]+1.2,2.6],[p[1],p[2]+0.5,1.1]],p[3],{step:p[4],n:10,k:3,sphere:true,speed:0.3}))});
  const g=grp(1.5);[-4.5,-1.5,1.5,4.5].forEach(x=>person(g,x,5.8,K.u,""));label("Utilisateurs",K.u,[0,1.4,6.2],"");
  label("Plus de contrôle",K.gce,[-6.6,0.4,2],"","ov");label("Plus géré",K.fn,[6.6,2.6,2],"","ov");
}
function onScen(id){}
const lerpS=(m,t,dt)=>{const s=m.scale.x+(t-m.scale.x)*Math.min(dt*3,1);m.scale.setScalar(Math.max(s,0.001))};
function tick(dt,st){
  const D=dt||0.016;
  const want={gce:2,gke:2,run:2,fn:2};
  if(scen==="nuit"){rq.forEach(f=>f.on=false);want.run=0;want.fn=0;want.gke=1}
  if(scen==="pic"){rq.forEach(f=>{f.k=10;f.burst=1.6});want.run=st>0.8?4:2;want.fn=st>0.6?4:2;want.gke=st>2.5?4:(st>1.5?3:2);want.gce=st>5?4:(st>4?3:2)}
  for(const k in inst)inst[k].forEach((m,j)=>lerpS(m,j<want[k]?1:0.001,D));
}

start();
