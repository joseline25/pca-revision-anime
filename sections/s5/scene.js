const K={dev:"#8430ce",tool:"#1a73e8",iac:"#7b5ea7",emu:"#12a4b8",api:"#188038",res:"#e8710a",apg:"#d01884",mig:"#0b8a7d",prem:"#80868b",red:"#d93025"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Section 5 · ~11 %",col:"#17181b",title:"Du poste du développeur aux ressources",
idea:"Tout passe par les API de Google Cloud : la console, gcloud, les bibliothèques clientes et Terraform ne sont que des façons de les appeler. L’architecte conseille les équipes sur la manière de les utiliser.",
pts:["5.1 Conseiller les équipes de développement et d’exploitation : déploiement, gestion des API, frameworks de test, outils de migration des données, Gemini Cloud Assist","5.2 Interagir avec Google Cloud par programmation : Cloud Shell, Cloud Code, SDK, émulateurs, infrastructure en code, bibliothèques clientes"],
exl:"Dans les études de cas",ex:"Cymbal ColdChain exige 100 % d’infrastructure en code ; EHR Healthcare veut créer des interfaces pour intégrer les données de nouveaux fournisseurs.",
trap:"Ces questions sont pratiques : quel outil, quelle commande, quel mode d’authentification. Retenez les rôles de chaque outil plutôt que la syntaxe."},
{id:"conseil",nav:"Conseiller",tag:"5.1",col:K.dev,title:"Conseiller les équipes sur le déploiement et les tests",
idea:"L’architecte aide les équipes à choisir comment déployer, comment tester et comment s’aider de l’IA.",
pts:["Stratégies de déploiement : rolling, blue-green, canary","Frameworks de test : unitaires, intégration, charge, contrats d’API","Environnements identiques grâce à l’infrastructure en code","Gemini Cloud Assist : conception, dépannage et optimisation assistés"],
chips:["Cloud Deploy","Gemini Cloud Assist","Cloud Build"],
exl:"Exemple Altostrat",ex:"Moderniser la CI/CD des déploiements conteneurisés avec une plateforme de gestion centralisée.",
trap:"Pour tester sans coût ni effet de bord, la réponse attendue est souvent un émulateur local ou un projet de test dédié, jamais la production."},
{id:"apigee",nav:"API",tag:"5.1",col:K.apg,title:"Gérer les API exposées aux partenaires",
idea:"Quand une entreprise expose ses propres API, une passerelle gère sécurité, quotas, versions et analytique.",
pts:["Apigee : gestion complète du cycle de vie des API, portail développeurs, monétisation","API Gateway : passerelle plus légère pour des API serverless","Clés d’API, OAuth, quotas et limites de débit","Versionner les API pour ne pas casser les clients"],
chips:["Apigee","API Gateway","OAuth 2.0"],
exl:"Exemple EHR Healthcare",ex:"Intégrer de nouveaux assureurs le plus vite possible : des API gérées plutôt que des échanges de fichiers.",
trap:"Apigee vise les API exposées à des tiers, avec analytique et monétisation : pour un simple routage interne, c’est souvent trop."},
{id:"migration",nav:"Migration des données",tag:"5.1",col:K.mig,title:"Outils de migration des données",
idea:"Chaque type de donnée a son outil, selon le volume, la bande passante et la tolérance à l’arrêt.",
pts:["Database Migration Service : MySQL, PostgreSQL, SQL Server, Oracle vers Cloud SQL ou AlloyDB, avec réplication continue","Storage Transfer Service : depuis d’autres clouds, HTTP ou un stockage sur site","Transfer Appliance : quand le réseau est trop lent pour le volume","BigQuery Data Transfer Service : sources SaaS et entrepôts vers BigQuery","Migrate to Virtual Machines pour les VM"],
chips:["Database Migration Service","Storage Transfer Service","Transfer Appliance","BigQuery Data Transfer Service"],
exl:"Exemple Cymbal ColdChain",ex:"2,8 Po de données sur des baies SAN à migrer depuis deux datacenters.",
trap:"Quand le calcul montre des semaines de transfert sur la bande passante disponible, la réponse est Transfer Appliance. Lancez « Migration »."},
{id:"outils",nav:"Outils",tag:"5.2",col:K.tool,title:"Cloud Shell, Cloud Code, SDK et bibliothèques",
idea:"Plusieurs portes pour les mêmes API : choisissez selon qui appelle et d’où.",
pts:["Cloud Shell : terminal dans le navigateur, déjà authentifié, avec gcloud","Cloud Code : extensions d’IDE pour Kubernetes et Cloud Run","Google Cloud CLI : gcloud, gcloud storage, bq, kubectl","Bibliothèques clientes dans les langages courants, avec Application Default Credentials","Émulateurs locaux : Pub/Sub, Firestore, Bigtable, Spanner"],
chips:["Cloud Shell","Cloud Code","gcloud","bq","Bibliothèques clientes","Émulateurs"],
exl:"Pour réviser",ex:"Un programme qui tourne sur Google Cloud s’authentifie avec le compte de service attaché, récupéré automatiquement par les Application Default Credentials.",
trap:"Ne mettez jamais de fichier de clé dans le code : en local, gcloud auth application-default login ; sur Google Cloud, le compte de service attaché. Lancez « Appel d’API »."},
{id:"iac",nav:"Infra en code",tag:"5.2",col:K.iac,title:"Infrastructure en code",
idea:"L’infrastructure est décrite dans des fichiers versionnés, relus et appliqués par un pipeline.",
pts:["Terraform : le standard sur Google Cloud (plan, puis apply)","Infrastructure Manager : exécute Terraform en service managé","Config Connector : gérer les ressources comme des objets Kubernetes","État partagé dans Cloud Storage, revue de code avant apply","Modules réutilisables pour créer un environnement en quelques minutes"],
chips:["Terraform","Infrastructure Manager","Config Connector"],
exl:"Exemple Cymbal ColdChain",ex:"Ouvrir une nouvelle région en moins de deux semaines au lieu de six mois.",
trap:"Une modification faite à la main dans la console crée une dérive : la réponse attendue la corrige dans le code et la réapplique. Lancez « Terraform »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Fonctionnement normal",idea:"Les outils appellent les API, qui agissent sur les ressources. Les partenaires passent par Apigee.",pts:["Bleu : appels d’outils","Rose : appels de partenaires"]},
{id:"appel",nav:"Appel d’API",tag:"5.2",col:K.tool,view:"api",title:"Un programme appelle une API",
idea:"Suivez la boule bleue : la bibliothèque cliente obtient un jeton via les Application Default Credentials, l’API vérifie les droits IAM, puis agit sur la ressource.",
pts:["Identifiants trouvés automatiquement (ADC)","Jeton OAuth 2.0 joint à la requête","Vérification IAM côté API","Action sur la ressource"],
ex:"Pour réviser : le même mécanisme sert à gcloud, aux bibliothèques et à Terraform.",trap:"Une erreur 403 vient d’un rôle manquant, une 401 d’une authentification absente ou invalide."},
{id:"terraform",nav:"Terraform",tag:"5.2",col:K.iac,view:"iac",title:"Terraform crée un environnement",
idea:"Le plan est relu, puis appliqué : les ressources apparaissent une à une, identiques à chaque fois.",
pts:["terraform plan : ce qui va changer","Revue et validation","terraform apply via le pipeline","État enregistré pour la prochaine fois"],
ex:"Cymbal ColdChain : 100 % de l’infrastructure en code.",trap:"L’état Terraform contient des informations sensibles : stockez-le dans un bucket protégé, pas dans le dépôt Git."},
{id:"migration",nav:"Migration",tag:"5.1",col:K.mig,view:"migration",title:"Migrer une base et des fichiers",
idea:"Database Migration Service réplique la base en continu, puis on bascule. Les fichiers volumineux partent par Transfer Appliance.",
pts:["Chargement initial, puis réplication continue","Bascule courte au moment choisi","Transfer Appliance expédié physiquement pour les gros volumes"],
ex:"Cymbal ColdChain : des pétaoctets à déplacer depuis la colocation.",trap:"La réplication continue réduit l’arrêt à la seule bascule : c’est la réponse quand l’énoncé exige un arrêt minimal."},
{id:"emulateur",nav:"Émulateur",tag:"5.2",col:K.emu,view:"outils",title:"Tester en local avec un émulateur",
idea:"Les appels du développeur restent sur son poste : l’émulateur répond comme le service, sans coût ni risque.",
pts:["Rapide et gratuit","Pas d’effet sur les données réelles","Valider ensuite dans un projet de test"],
ex:"Conseil aux équipes : des tests reproductibles avant tout déploiement.",trap:"Un émulateur ne reproduit pas tout (quotas, IAM, performances) : il ne remplace pas les tests d’intégration."}];
const VIEWS={all:[[1,12,20],[0.5,0.5,-2],12.5],conseil:[[-6,6,9],[-9,1,0]],apigee:[[5,6,11],[2.5,1,5]],migration:[[-4,7,-1],[-4,1,-6]],outils:[[-4,6,8],[-6,1,0.5]],
iac:[[0,10,11],[0,1,0]],api:[[3,7,8],[1,1.2,-0.5]]};
let tfRes=[],trA,trT,emuF,toolF=[],dmsF,appF;
function build(){
  const g0=grp(0);
  box(g0,[8,0.1,8],[6,0.05,-1],"#e9eef5","",{keep:true,edge:false,nopick:true});label("Google Cloud",K.api,[9.6,0.3,3.2],"");
  // poste du développeur
  const g1=grp(0.3);
  box(g1,[2,0.8,1.2],[-10,0.45,0.5],"#e8eaed","conseil outils");box(g1,[1,0.65,0.06],[-10,1.2,0.2],"#202124","conseil outils");
  person(g1,-10,1.6,K.dev,"conseil");label("Développeur",K.dev,[-10,1.9,0.5],"conseil outils");
  const T5=[["Cloud Shell, Cloud Code",-6,-1.6,K.tool],["gcloud et bibliothèques",-6,0.6,K.tool],["Terraform",-6,2.8,K.iac]];
  T5.forEach(t=>{box(g1,[1.6,0.9,1.4],[t[1],0.5,t[2]],t[3],t[3]===K.iac?"iac":"outils");label(t[0],t[3],[t[1],1.35,t[2]],t[3]===K.iac?"iac":"outils")});
  box(g1,[1.4,0.7,1.2],[-9.8,0.4,3.6],K.emu,"outils");label("Émulateur local",K.emu,[-9.8,1.15,3.6],"outils");
  T5.forEach(t=>flow([[-9,0.9,0.5],[-7.6,1.3,(0.5+t[2])/2],[-6.8,0.9,t[2]]],t[3],{step:t[3]===K.iac?"iac outils":"outils conseil",n:2,size:0.14,speed:0.3}));
  emuF=flow([[-10,1,1.1],[-10.6,1.3,2.4],[-10,0.9,3.1]],K.emu,{step:"outils",n:3,on:false,size:0.14,speed:0.4});
  // API Google Cloud
  const g2=grp(0.7);
  box(g2,[0.5,2.6,6],[0.6,1.35,-0.6],K.api,"conseil outils iac",{op:0.75});label("API Google Cloud + IAM",K.api,[0.6,2.95,-0.6],"outils iac");
  T5.forEach(t=>toolF.push(flow([[-5.2,0.8,t[2]],[-2.2,1.4,(t[2]-0.6)/2],[0.3,1.1,t[2]*0.5-0.5]],t[3],{step:t[3]===K.iac?"iac":"outils",n:3,size:0.16})));
  // ressources
  const g3=grp(1.0);
  const RS=[["Compute",4.2,-3.4,K.res],["Cloud Storage",4.2,-0.9,"#f9ab00"],["BigQuery",4.2,1.6,"#f9ab00"],["Cloud SQL",7.8,-3.4,"#3367d6"],["Pub/Sub",7.8,-0.9,"#1a73e8"],["GKE",7.8,1.6,"#3367d6"]];
  RS.forEach((r,i)=>{const m=box(g3,[1.4,0.9,1.4],[r[1],0.5,r[2]],r[3],"outils iac");tfRes.push(m);label(r[0],r[3],[r[1],1.3,r[2]],"outils iac")});
  [-3.4,-0.9,1.6].forEach(z=>flow([[0.9,1,z*0.7-0.4],[2.2,1.3,z],[3.4,0.9,z]],K.api,{step:"outils iac",n:2,size:0.16}));
  // Apigee et partenaires
  const g4=grp(1.3);
  cyl(g4,0.8,0.8,0.5,[2.6,0.3,5.6],K.apg,"apigee",{seg:8});label("Apigee",K.apg,[2.6,1,5.6],"apigee");
  [[7,6.4],[8.2,6.8],[9.4,6.4]].forEach(p=>person(g4,p[0],p[1],"#80868b","apigee"));label("Partenaires (assureurs, concessionnaires)",K.prem,[8.2,1.6,7.2],"apigee");
  appF=flow([[7.4,1,6.4],[5,1.4,6.2],[3.4,0.9,5.7]],K.apg,{step:"apigee",n:4,sphere:true});
  flow([[2.6,0.9,5],[3.6,1.3,3.4],[4.2,0.9,2.4]],K.apg,{step:"apigee",n:3,sphere:true});
  // migration
  const g5=grp(1.6);
  box(g5,[2,1.8,1.8],[-10,0.9,-6.5],K.prem,"migration");label("Datacenter : bases et fichiers",K.prem,[-10,2.1,-6.5],"migration");
  box(g5,[1.4,0.8,1.2],[-3.8,0.45,-6.5],K.mig,"migration");label("Database Migration Service",K.mig,[-3.8,1.25,-6.5],"migration");
  dmsF=flow([[-9,1,-6.5],[-6.5,1.6,-6.5],[-4.5,0.8,-6.5]],K.mig,{step:"migration",n:4});
  flow([[-3.1,0.8,-6.3],[0.5,1.6,-5.4],[7.1,0.9,-3.8]],K.mig,{step:"migration",n:3});
  const truck=box(g5,[1.8,0.8,0.8],[-6.5,0.5,-8.6],"#e8eaed","migration");box(g5,[0.5,0.6,0.75],[-5.35,0.4,-8.6],K.mig,"migration");label("Transfer Appliance",K.mig,[-6.2,1.3,-8.6],"migration");
  flow([[-9,0.6,-7.4],[-7.6,0.7,-8.6],[0,0.6,-8.6],[4.2,0.6,-1.7]],K.mig,{step:"migration",n:2,speed:0.07,size:0.3});
  trA=tracer([[-10,1.4,0.6],[-6,1.4,0.6],[-2.2,1.6,0.1],[0.6,1.6,-0.4],[2.4,1.4,-1],[4.2,1.1,-0.9]],[[0,"1. La bibliothèque cliente lit les ADC","#1a73e8"],[0.35,"2. Jeton OAuth joint à la requête","#1a73e8"],[0.58,"3. L’API vérifie le rôle IAM","#188038"],[0.82,"4. L’objet est écrit dans le bucket","#f9ab00"]],6);
}
function onScen(id){tfRes.forEach(m=>m.scale.setScalar(1));
  if(id==="appel"){trA.on=true;trA.t0=T}
  if(id==="emulateur"){emuF.on=true;toolF.forEach(f=>f.on=false)}
  if(id==="migration")dmsF.burst=2;}
function tick(dt,st){
  if(scen==="terraform"){const c=((T-sT)%10);tfRes.forEach((m,i)=>m.scale.setScalar(c>2+i*0.8?1:0.001));toolF[2].burst=2}
}

start();
