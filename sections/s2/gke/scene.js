const K={cp:"#1a73e8",node:"#e8eaed",pod:"#3367d6",new:"#188038",svc:"#0b8a7d",red:"#d93025",u:"#80868b"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 2",col:"#17181b",title:"Un cluster GKE vu de l’intérieur",
idea:"Le plan de contrôle (géré par Google) décide où tournent les pods ; les nœuds (des VM) les exécutent ; un Service les expose derrière un load balancer.",
pts:["Plan de contrôle : API Kubernetes, planificateur","Nœuds regroupés en pools","Pods gérés par des Deployments","Services et Gateway (ou Ingress) pour exposer","Autoscaling à trois niveaux"],
exl:"Pour réviser",ex:"EHR Healthcare et Altostrat utilisent déjà Kubernetes : GKE est la cible naturelle.",
trap:"GKE gère le plan de contrôle ; en mode Standard, les nœuds restent à votre charge (taille, mises à jour, pools)."},
{id:"plan",nav:"Plan de contrôle",tag:"Plan de contrôle",col:K.cp,title:"Le plan de contrôle",
idea:"Le cerveau du cluster : il reçoit les manifestes, planifie les pods et surveille leur état.",
pts:["Géré et mis à jour par Google","Cluster zonal : un plan de contrôle dans une zone","Cluster régional : plan de contrôle répliqué sur trois zones","Cluster privé : nœuds sans IP publique, accès au plan de contrôle restreint"],
exl:"Pour réviser",ex:"Pour la production, un cluster régional évite que la perte d’une zone bloque les déploiements.",
trap:"Un cluster zonal reste utilisable si le plan de contrôle est indisponible, mais on ne peut plus rien modifier pendant ce temps."},
{id:"noeuds",nav:"Nœuds",tag:"Nœuds",col:K.u,title:"Nœuds et pools de nœuds",
idea:"Les nœuds sont des VM Compute Engine ; un pool regroupe des nœuds identiques.",
pts:["Plusieurs pools : CPU standard, GPU, VM Spot pour le batch","Mises à jour automatiques et réparation automatique","Canaux de publication : rapide, standard, stable","Autopilot : Google gère les nœuds, on paie les ressources des pods"],
exl:"Pour réviser",ex:"Un pool de VM Spot pour des traitements interrompables, un pool standard pour le service.",
trap:"Avec Autopilot, pas de SSH ni de choix fin des nœuds : si l’énoncé exige ce contrôle, c’est le mode Standard."},
{id:"pods",nav:"Pods",tag:"Charges",col:K.pod,title:"Pods et Deployments",
idea:"Un Deployment garantit qu’un nombre voulu de pods identiques tourne, et gère les mises à jour.",
pts:["Deployment : sans état, mises à jour progressives","StatefulSet : identité et disque stables (bases)","DaemonSet : un pod par nœud (agents)","Jobs et CronJobs pour les tâches"],
exl:"Pour réviser",ex:"Une mise à jour progressive remplace les pods un par un, sans coupure.",
trap:"Ne lancez pas de pods isolés en production : sans Deployment, rien ne les recrée. Lancez « Mise à jour »."},
{id:"svc",nav:"Services",tag:"Exposition",col:K.svc,title:"Services, Ingress et Gateway",
idea:"Les pods changent d’adresse ; un Service leur donne une adresse stable et répartit le trafic.",
pts:["ClusterIP : interne au cluster","LoadBalancer : load balancer réseau","Ingress ou Gateway API : load balancer d’application (HTTP), certificats, chemins","Équilibrage natif du conteneur (NEG) : le load balancer parle directement aux pods"],
exl:"Pour réviser",ex:"Exposer plusieurs microservices sous un même domaine : Gateway ou Ingress.",
trap:"Un Service de type LoadBalancer par microservice multiplie les IP et les coûts ; une Gateway les regroupe."},
{id:"auto",nav:"Autoscaling",tag:"Mise à l’échelle",col:K.new,title:"Trois niveaux d’autoscaling",
idea:"Les pods se multiplient d’abord ; s’ils ne tiennent plus sur les nœuds, de nouveaux nœuds arrivent.",
pts:["Horizontal Pod Autoscaler : nombre de pods selon CPU ou métriques","Vertical Pod Autoscaler : ressources demandées par pod","Cluster Autoscaler : nombre de nœuds selon les pods en attente","Provisionnement automatique des pools de nœuds"],
exl:"Exemple EHR Healthcare",ex:"Des pannes passées dues à une capacité insuffisante face aux pics.",
trap:"Sans requêtes de ressources (requests) sur les pods, l’autoscaling décide mal. Lancez « Pic de trafic »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Le cluster sert le trafic",idea:"Le load balancer envoie les requêtes au Service, qui les répartit sur les pods.",pts:["Bleu foncé : pods","Gris : nœuds"]},
{id:"pic",nav:"Pic de trafic",tag:"Autoscaling",col:K.new,view:"auto",title:"Les pods puis les nœuds se multiplient",idea:"Le HPA ajoute des pods (verts). Quand les nœuds sont pleins, le Cluster Autoscaler ajoute un nœud.",pts:["HPA réagit en secondes","Nouveau nœud en une à deux minutes"],ex:"EHR : absorber les pics.",trap:"Pour des pics très rapides, gardez un peu de marge (pods ou nœuds en réserve)."},
{id:"panne",nav:"Nœud en panne",tag:"Résilience",col:K.red,view:"noeuds",title:"Un nœud tombe",idea:"Le nœud 1 disparaît ; ses pods sont recréés sur les autres nœuds, et la réparation automatique remplace le nœud.",pts:["Deployment recrée les pods","Réparation automatique du nœud","Plusieurs réplicas sur des nœuds différents"],ex:"Disponibilité de 99,9 %.",trap:"Un seul réplica = coupure pendant la replanification."},
{id:"maj",nav:"Mise à jour",tag:"Déploiement",col:K.pod,view:"pods",title:"Mise à jour progressive",idea:"Les pods passent un par un à la nouvelle version (vert) ; le service reste disponible.",pts:["maxSurge et maxUnavailable","Retour arrière possible (rollout undo)"],ex:"Déployer sans interruption.",trap:"Pour tester sur une petite part du trafic, préférez un canary (Cloud Deploy, Gateway)."}];
const VIEWS={all:[[0,9,13],[0,1.5,-0.5],7],plan:[[0,7,5],[0,3.6,-3]],noeuds:[[0,6,8],[0,0.8,0]],pods:[[0,5,7],[0,1,0]],svc:[[3,5,9],[0,1,3]],auto:[[5,7,9],[1,1,0]]};
const NX=[-3.6,-1.2,1.2,3.6];
let nodes=[],pods=[],newNode,extra=[],lb;
function build(){
  const g0=grp(0);
  box(g0,[11,0.1,5],[0,0.05,0],"#e3edfd","",{edge:false,keep:true,nopick:true});label("Cluster GKE",K.cp,[-4.8,0.3,2.7],"");
  const g1=grp(0.3);
  box(g1,[3,0.8,1.6],[0,3.4,-3.4],K.cp,"plan");label("Plan de contrôle (géré par Google)",K.cp,[0,4.2,-3.4],"plan");
  NX.slice(0,3).forEach((x,i)=>{const n=box(g1,[2.1,0.25,2.6],[x,0.25,0],K.node,"noeuds");nodes.push(n);label("Nœud "+(i+1),K.u,[x,0.55,1.6],"noeuds","noeuds panne")});
  newNode=box(g1,[2.1,0.25,2.6],[NX[3],0.25,0],"#d6eadc","noeuds auto");newNode.scale.setScalar(0.001);
  NX.slice(0,3).forEach(x=>flow([[0,3,-2.6],[x*0.7,2.2,-1.2],[x,0.8,-0.4]],K.cp,{step:"plan",n:1,size:0.12,w:0.02,speed:0.15}));
  const g2=grp(0.6);
  NX.slice(0,3).forEach((x,i)=>[[-0.5,-0.5],[0.5,-0.5],[-0.5,0.5]].forEach((q,j)=>{const m=box(g2,[0.5,0.5,0.5],[x+q[0],0.65,q[1]],K.pod,"pods auto");m.userData.node=i;if(j===2)m.scale.setScalar(0.001);pods.push(m)}));
  extra=[[-0.5,-0.5],[0.5,-0.5],[0,0.5]].map(q=>{const m=box(g2,[0.5,0.5,0.5],[NX[3]+q[0],0.65,q[1]],K.new,"pods auto");m.scale.setScalar(0.001);return m});
  label("Pods",K.pod,[0,1.4,-1.2],"pods");
  const g3=grp(0.9);
  lb=cyl(g3,0.8,0.8,0.4,[0,0.3,4.4],K.svc,"svc",{seg:6});label("Service / Gateway",K.svc,[0,1,4.4],"svc");
  [-2,0,2].forEach(x=>person(g3,x,7,K.u,"svc"));
  flow([[0,1,6.6],[0,0.7,4.8]],K.svc,{step:"svc",n:10,k:4,sphere:true,speed:0.4});
  NX.slice(0,3).forEach(x=>flow([[0,0.6,4],[x*0.7,1.1,2.4],[x,0.9,0.6]],K.svc,{step:"svc pods",n:2}));
}
function onScen(id){nodes.forEach(n=>{n.scale.setScalar(1);n.material.color.set(K.node)});newNode.scale.setScalar(0.001);extra.forEach(m=>m.scale.setScalar(0.001));pods.forEach((m,i)=>{m.scale.setScalar(i%3===2?0.001:1);m.material.color.set(K.pod)});
  if(id==="pic"){flows[3].k=10;flows[3].burst=1.8}}
const lerpS=(m,t,dt)=>{const s=m.scale.x+(t-m.scale.x)*Math.min(dt*4,1);m.scale.setScalar(Math.max(s,0.001))};
function tick(dt,st){
  const D=dt||0.016;
  if(scen==="pic"){pods.forEach((m,i)=>{if(i%3===2)lerpS(m,st>0.8+i*0.15?1:0.001,D);if(i%3===2&&st>0.8)m.material.color.set(K.new)});lerpS(newNode,st>3?1:0.001,D);extra.forEach((m,i)=>lerpS(m,st>4+i*0.4?1:0.001,D))}
  if(scen==="panne"){nodes[0].material.color.set(Math.sin(T*7)>0?K.red:K.node);pods.filter(m=>m.userData.node===0).forEach(m=>lerpS(m,st<1?1:0.001,D));
    pods.filter(m=>m.userData.node>0&&pods.indexOf(m)%3===2).forEach(m=>lerpS(m,st>1.5?1:0.001,D));if(st>5){nodes[0].material.color.set("#d6eadc");pods.filter(m=>m.userData.node===0).forEach(m=>lerpS(m,1,D))}}
  if(scen==="maj"){const c=st%12;pods.forEach((m,i)=>{if(i%3!==2)m.material.color.set(c>1+i*0.8?K.new:K.pod)})}
}

start();
