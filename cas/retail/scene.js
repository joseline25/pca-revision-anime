const K={raw:"#80868b",gem:"#1a73e8",img:"#12a4b8",ok:"#1e8e3e",cat:"#3367d6",srch:"#e8710a",conv:"#8430ce",cc:"#d01884",bq:"#f9ab00",soc:"#5f6368",no:"#d93025"};
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Cymbal Retail",col:"#17181b",title:"De la fiche fournisseur à la vente conversationnelle",
idea:"Cymbal veut enrichir automatiquement son catalogue avec l’IA générative, aider ses clients à trouver le bon produit en conversant, et moderniser un socle fait de transferts SFTP, de bases multiples et d’outils de supervision dispersés.",
pts:["Les fournisseurs déposent leurs fiches","Gemini et Imagen les enrichissent","Un relecteur humain valide","Le catalogue alimente Vertex AI Search for commerce","L’agent conversationnel guide les clients","Le centre de contact prend les commandes","Un socle modernisé et sécurisé porte l’ensemble"],
ex:"Étude de cas de l’examen de renouvellement Professional Cloud Architect, centrée sur l’IA générative.",
trap:"Chaque question relie une exigence métier (moins d’effort manuel, meilleure découverte, centre d’appels moins coûteux) à un service précis : lisez l’exigence avant de chercher le produit."},
{id:"fournisseurs",nav:"Fournisseurs",tag:"Entrée des données",col:K.raw,title:"Données fournisseurs : sortir du SFTP et du batch",
idea:"Les fournisseurs envoient titres, descriptions et images. Aujourd’hui par SFTP et ETL de nuit, demain par un dépôt cloud qui déclenche le traitement dès l’arrivée.",
pts:["Dépôt dans Cloud Storage : chaque fichier déclenche un événement (Eventarc ou notification Pub/Sub)","Traitement événementiel avec Cloud Run au lieu de lots planifiés","Intégrations tierces par API, gérées avec Apigee","Connexion hybride vers les systèmes encore sur site"],
chips:["Cloud Storage","Eventarc","Pub/Sub","Cloud Run","Apigee"],
ex:"Aujourd’hui : intégrations par fichiers avec les systèmes sur site, transferts SFTP et ETL en batch.",
trap:"Pour traiter une donnée dès son arrivée, pensez événementiel (Eventarc, Pub/Sub, Cloud Run), pas tâche planifiée."},
{id:"ia",nav:"Atelier IA",tag:"IA générative",col:K.gem,title:"Atelier IA : attributs, descriptions et images",
idea:"Gemini lit la fiche fournisseur et en déduit les attributs et une description. Imagen produit des variantes d’image à partir d’une image de base.",
pts:["Attributs alignés sur la catégorie et la structure du catalogue (Gemini sur Vertex AI)","Descriptions cohérentes sur tous les canaux de vente","Variantes d’image : couleurs, arrière-plan, texte en surimpression (Imagen sur Vertex AI)","Sortie structurée (JSON) contrainte par un schéma pour coller au catalogue"],
chips:["Gemini","Imagen","Vertex AI","Sortie structurée"],
ex:"Exigences techniques : génération d’attributs, génération et retouche d’images.",
trap:"On n’entraîne pas de modèle de zéro : la réponse attendue est un modèle de fondation sur Vertex AI, guidé par des exemples ou ajusté si besoin."},
{id:"hitl",nav:"Relecture",tag:"Humain dans la boucle",col:K.ok,title:"Relecture humaine avant publication",
idea:"Aucun contenu généré n’entre dans le catalogue sans validation : un collaborateur approuve, corrige ou rejette chaque suggestion.",
pts:["Interface de relecture : approuver, rejeter ou modifier","Un rejet renvoie la fiche en génération avec un commentaire","Le taux d’acceptation sert à évaluer et améliorer les prompts","Traçabilité : qui a validé quoi, et quand"],
chips:["Cloud Run","Firestore","Gen AI Evaluation Service"],
ex:"Exigence technique : interface de relecture humaine avant toute mise à jour du catalogue.",
trap:"La relecture humaine est une exigence explicite : une réponse qui publie directement le contenu généré est fausse, même si elle est plus rapide. Lancez « Rejet en relecture »."},
{id:"catalogue",nav:"Catalogue",tag:"Catalogue et recherche",col:K.srch,title:"Catalogue et index de recherche",
idea:"Les fiches validées alimentent le catalogue, puis l’index de Vertex AI Search for commerce qui sert la recherche, la navigation et les recommandations.",
pts:["Catalogue opérationnel sur une base managée (Cloud SQL ou AlloyDB)","Import du catalogue et des événements utilisateurs dans Vertex AI Search for commerce","Recherche sémantique : « robe légère pour un mariage en été » plutôt que des noms et catégories","BigQuery pour analyser ventes et parcours"],
chips:["Vertex AI Search for commerce","AlloyDB","Cloud SQL","BigQuery"],
ex:"Aujourd’hui : l’application web interroge les bases relationnelles sur le nom et la catégorie des produits.",
trap:"Ne reconstruisez pas un moteur de recherche avec des requêtes SQL ou un index maison : le service managé de recherche pour le commerce est la réponse attendue."},
{id:"conversation",nav:"Agent client",tag:"Commerce conversationnel",col:K.conv,title:"Un agent qui guide l’achat",
idea:"Sur le site et l’application, l’agent comprend une demande en langage naturel, pose des questions de précision et propose les produits pertinents.",
pts:["Agent de commerce conversationnel de Vertex AI Search for commerce, basé sur Gemini","Deux appels en parallèle : l’API conversationnelle pour le dialogue, l’API de recherche pour les produits","Personnalisation à partir des événements utilisateurs","Front sur GKE avec autoscaling pour les pics"],
chips:["Agent de commerce conversationnel","API Search","GKE"],
ex:"Exigences métier : meilleure découverte des produits, plus d’engagement, meilleure conversion.",
trap:"L’API conversationnelle ne renvoie pas les résultats produits : l’application appelle aussi l’API de recherche. Lancez « Question client »."},
{id:"contact",nav:"Centre de contact",tag:"Service client",col:K.cc,title:"Un centre de contact augmenté",
idea:"Les appels passent d’abord par un agent virtuel capable de prendre la commande. Les cas complexes vont à un conseiller aidé par Agent Assist.",
pts:["Conversational Agents (Dialogflow CX) à la place d’un SVI qui ne fait que router","Commande passée par l’agent virtuel, sans saisie manuelle","Agent Assist suggère réponses et articles au conseiller en temps réel","Conversational Insights analyse les motifs d’appel"],
chips:["Customer Engagement Suite","Conversational Agents","Agent Assist","Conversational Insights"],
ex:"Exigence métier : réduire les coûts de personnel du centre d’appels.",
trap:"Le but n’est pas de supprimer l’humain : l’agent virtuel traite les demandes simples et transfère les autres avec le contexte."},
{id:"socle",nav:"Socle",tag:"Modernisation et sécurité",col:K.soc,title:"Un socle modernisé et sécurisé",
idea:"Sous les usages d’IA, il faut un socle fiable : bases managées, conteneurs, supervision unifiée et protection des données clients.",
pts:["MySQL et SQL Server vers Cloud SQL, Redis vers Memorystore, MongoDB vers Firestore ou MongoDB Atlas","Applications conteneurisées sur GKE","Cloud Monitoring et Cloud Logging à la place de Grafana, Nagios et Elastic","IAM au moindre privilège, VPC Service Controls autour des données et de Vertex AI","Sensitive Data Protection pour repérer et masquer les données personnelles des conversations","Cloud Interconnect ou VPN haute disponibilité vers ce qui reste sur site"],
chips:["Cloud SQL","Memorystore","GKE","Cloud Monitoring","VPC Service Controls","Sensitive Data Protection"],
ex:"Exigences : sécurité et conformité des données clients et des échanges avec les agents virtuels, baisse des coûts d’hébergement du datacenter.",
trap:"Les conversations avec les agents sont des données clients : elles restent dans le périmètre et sont protégées comme le reste."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Fonctionnement normal",idea:"Les fiches fournisseurs (gris) sont enrichies (bleu, turquoise), validées (vert), publiées puis servies aux clients (violet et orange).",pts:["Couleur d’un paquet = étape du traitement","Plus de paquets = plus de trafic"]},
{id:"rejet",nav:"Rejet en relecture",tag:"Humain dans la boucle",col:K.ok,view:"rejet",title:"Une suggestion rejetée en relecture",
idea:"Une fiche générée contient un attribut faux. Le relecteur la rejette : elle repart vers Gemini avec son commentaire, puis revient corrigée et validée.",
pts:["Fiche générée par Gemini","Rejet avec commentaire","Nouvelle génération","Validation puis publication"],
ex:"Exigence : interface pour approuver, rejeter ou modifier les suggestions avant la mise à jour du catalogue.",trap:"La boucle de rejet nourrit l’évaluation : suivre le taux d’acceptation permet d’améliorer les prompts."},
{id:"question",nav:"Question client",tag:"Commerce conversationnel",col:K.conv,view:"conversation",title:"Une cliente pose une question",
idea:"Suivez la boule violette : la question part de la cliente, passe par l’agent, puis par la recherche, et revient avec une sélection courte.",
pts:["La cliente décrit son besoin en langage naturel","L’agent précise la demande","L’API de recherche sélectionne les produits","L’agent présente quelques produits pertinents"],
ex:"Google indique que l’agent peut réduire 10 000 produits à moins de 100 au fil de la conversation.",trap:"La découverte de produits passe par l’agent et l’index de recherche, pas par des requêtes SQL sur la base du catalogue."},
{id:"pic",nav:"Pic de trafic",tag:"Scalabilité",col:K.conv,view:"pic",title:"Les soldes commencent",
idea:"Le trafic client est multiplié. Le front sur GKE ajoute des réplicas ; la recherche et l’agent, services managés, absorbent la charge sans provisionnement.",
pts:["Le flux client s’intensifie","De nouveaux réplicas apparaissent (autoscaling)","Les services managés montent en charge seuls"],
ex:"Exigence technique : gérer un catalogue étendu et la croissance prévue sans dégrader l’expérience.",trap:"Préférez l’autoscaling et les services managés à un surdimensionnement permanent."},
{id:"appel",nav:"Appel client",tag:"Centre de contact",col:K.cc,view:"appel",title:"Un client appelle pour commander",
idea:"Suivez la boule rose : l’appel est pris par l’agent virtuel, qui vérifie le produit et enregistre la commande sans saisie manuelle.",
pts:["Appel entrant","L’agent virtuel comprend la demande","Il vérifie le produit et passe la commande","Commande enregistrée"],
ex:"Aujourd’hui : SVI, transfert à un conseiller, puis saisie manuelle de la commande.",trap:"L’agent virtuel réduit les coûts du centre d’appels ; Agent Assist aide les conseillers sur les cas restants."}];
const VIEWS={all:[[0.5,10,24],[0.2,0.4,-2],15.5],fournisseurs:[[-8,6,10],[-11.5,0.8,0]],ia:[[-2,6,8],[-5,1.1,0]],hitl:[[1,4,6],[-1.8,0.9,0]],
catalogue:[[6.5,6,8],[4,1,-0.6]],conversation:[[14.5,6,9.5],[9.5,1.1,2]],contact:[[14.5,6,1.5],[9.5,1,-2.6]],socle:[[-3,10,15],[-3.5,0.5,-3]],
rejet:[[-1,6,8],[-3.3,1.1,-0.5]],pic:[[15,8,11],[9.5,1,1.6]],appel:[[11,7,5],[6.5,1,-1.6]]};
let rejF,custF,podsX=[],trQ,trC,trR,storeFlows=[],hitlP;
function build(){
  const g0=grp(0);
  box(g0,[21.5,0.12,12.6],[-0.4,0.06,0],"#eef0f5","",{keep:true,edge:false,nopick:true});
  label("Google Cloud",K.gem,[-10.2,0.3,5.9],"");
  // fournisseurs et dépôt
  const g1=grp(0.3);
  [-3,0,3].forEach(z=>{box(g1,[1.4,1,1.2],[-14,0.5,z],"#dadce0","fournisseurs");box(g1,[1.5,0.1,1.3],[-14,1.05,z],"#9aa0a6","fournisseurs",{edge:false})});
  box(g1,[1.4,1.1,1.6],[-9,0.67,0],K.raw,"fournisseurs");
  box(g1,[2,2.4,1.6],[-14,1.2,-6.3],"#80868b","socle");
  label("Fournisseurs",K.raw,[-14,1.6,3],"fournisseurs");label("Cloud Storage (dépôt)",K.raw,[-9,1.55,0],"fournisseurs","fournisseurs");label("Dépôt",K.raw,[-9,1.55,0],"fournisseurs","ov");label("Datacenter sur site",K.soc,[-14,2.75,-6.3],"socle");
  // atelier IA
  const g2=grp(0.7);
  box(g2,[1.8,1,1.4],[-5.2,0.62,-1.8],K.gem,"ia");const oc=mesh(g2,new THREE.OctahedronGeometry(0.42),[-5.2,1.62,-1.8],K.gem,"ia");spin.push(oc);
  box(g2,[1.8,1,1.4],[-5.2,0.62,1.8],K.img,"ia");const fr=box(g2,[0.85,0.6,0.06],[-5.2,1.5,1.8],"#ffffff","ia");spin.push(fr);
  label("Gemini : attributs et descriptions",K.gem,[-5.2,2.35,-1.8],"ia","ia rejet");label("Imagen : variantes d’image",K.img,[-5.2,2.15,1.8],"ia","ia rejet");label("Atelier IA",K.gem,[-5.2,2.3,0],"ia","ov");
  // relecture humaine
  const g3=grp(1.1);
  box(g3,[1.6,0.75,0.9],[-1.5,0.43,0],"#e8eaed","hitl");box(g3,[0.9,0.55,0.06],[-1.5,1.12,-0.2],"#202124","hitl");
  hitlP=cyl(g3,0.2,0.26,0.72,[-1.5,0.36,0.8],K.ok,"hitl",{edge:false});ball(g3,0.19,[-1.5,0.9,0.8],"#c8ccd2","hitl");
  label("Relecture humaine",K.ok,[-1.5,1.75,0],"hitl");
  // catalogue et recherche
  const g4=grp(1.5);
  cyl(g4,0.8,0.8,1.4,[2.5,0.82,0],K.cat,"catalogue");[0.5,0.95].forEach(y=>cyl(g4,0.82,0.82,0.05,[2.5,y,0],"#ffffff","catalogue",{edge:false}));
  cyl(g4,0.7,0.7,1.1,[2.5,0.67,-2.7],K.bq,"catalogue",{seg:6});
  cyl(g4,0.95,0.25,1.4,[6,1.0,0],K.srch,"catalogue conversation");
  label("Catalogue (Cloud SQL ou AlloyDB)",K.cat,[2.5,1.85,0],"catalogue","catalogue contact appel");label("Catalogue",K.cat,[2.5,1.85,0],"catalogue","ov");label("BigQuery",K.bq,[2.5,1.55,-2.7],"catalogue","catalogue");label("Vertex AI Search for commerce",K.srch,[6,2.05,0],"catalogue conversation","catalogue conversation question pic");label("Recherche",K.srch,[6,2.05,0],"catalogue","ov");
  // vitrine et clients
  const g5=grp(1.9);
  box(g5,[2.4,1.5,2],[8.8,0.87,2.6],"#f8f9fa","conversation");box(g5,[2.6,0.12,0.6],[8.8,1.45,3.75],K.conv,"conversation",{edge:false});
  const ag=mesh(g5,new THREE.OctahedronGeometry(0.35),[8.8,2.0,2.6],K.conv,"conversation");spin.push(ag);
  [8.2,9.4].forEach(x=>box(g5,[0.36,0.36,0.36],[x,0.32,1.1],K.conv,"conversation socle"));
  podsX=[7.6,8.8,10].map(x=>{const m=box(g5,[0.36,0.36,0.36],[x,0.32,0.5],K.conv,"conversation socle");m.scale.setScalar(0.001);return m});
  [1.6,2.6,3.6].forEach(z=>person(g5,13,z,"#80868b","conversation"));
  label("Site et appli : agent conversationnel",K.conv,[8.8,2.65,2.6],"conversation","conversation question pic");label("Agent client",K.conv,[8.8,2.65,2.6],"conversation","ov");label("Clients",K.conv,[13,1.5,4.1],"conversation");
  label("Réplicas GKE",K.conv,[8.8,0.9,0.1],"conversation socle","pic socle");
  // centre de contact
  const g6=grp(2.3);
  box(g6,[2.4,1.3,2],[8.8,0.77,-2.8],"#f8f9fa","contact");box(g6,[2.42,0.14,2.02],[8.8,0.35,-2.8],K.cc,"contact",{edge:false});
  const bot=mesh(g6,new THREE.OctahedronGeometry(0.32),[8.8,1.8,-2.8],K.cc,"contact");spin.push(bot);
  [-2.4,-3.4].forEach(z=>person(g6,13,z,"#80868b","contact"));
  label("Centre de contact",K.cc,[8.8,2.45,-2.8],"contact");label("Appels",K.cc,[13,1.5,-4],"contact");
  // socle
  const g7=grp(2.7);
  cyl(g7,0.45,0.45,0.9,[-8.6,0.57,-4.6],K.cat,"socle");cyl(g7,0.4,0.4,0.7,[-7.4,0.47,-4.6],K.no,"socle");
  cyl(g7,0.4,0.5,2.2,[-1.5,1.15,-4.6],K.soc,"socle");box(g7,[1.4,0.6,1],[-1.5,2.5,-4.6],K.soc,"socle");box(g7,[1.42,0.18,1.02],[-1.5,2.55,-4.6],"#9ad0f5","socle",{edge:false});
  box(g7,[21.6,4,12.6],[-0.4,2.05,0],K.gem,"socle",{op:0.035,nopick:true,eop:0.3});
  label("Cloud SQL, Memorystore",K.cat,[-8,1.45,-4.6],"socle","socle");label("Supervision unifiée",K.soc,[-1.5,3.15,-4.6],"socle");label("Périmètre VPC Service Controls",K.gem,[9.5,4.2,6],"socle","socle");
  // flux
  [-3,0,3].forEach(z=>flow([[-13.3,0.9,z],[-11,1.4,z*0.6],[-9.7,0.9,z*0.15]],K.raw,{step:"fournisseurs",n:3}));
  flow([[-8.3,0.9,-0.3],[-6.8,1.3,-1.2],[-6.1,0.9,-1.8]],K.raw,{step:"fournisseurs ia",n:3});
  flow([[-8.3,0.9,0.3],[-6.8,1.3,1.2],[-6.1,0.9,1.8]],K.raw,{step:"fournisseurs ia",n:3});
  flow([[-4.3,0.9,-1.8],[-3,1.3,-1],[-2.2,1.0,-0.3]],K.gem,{step:"ia hitl",n:3});
  flow([[-4.3,0.9,1.8],[-3,1.3,1],[-2.2,1.0,0.3]],K.img,{step:"ia hitl",n:3,sphere:true});
  flow([[-0.7,0.9,0],[0.6,1.3,0],[1.7,1.0,0]],K.ok,{step:"hitl catalogue",n:3});
  rejF=flow([[-2.0,1.2,-0.3],[-3.4,2.3,-1.4],[-4.6,1.6,-1.9]],K.no,{step:"hitl",n:3,on:false});
  flow([[2.5,0.6,-0.8],[2.5,0.7,-1.9]],K.cat,{step:"catalogue",n:2,size:0.14,speed:0.3});
  flow([[3.3,1.0,0],[4.5,1.4,0],[5.2,1.1,0]],K.ok,{step:"catalogue",n:3});
  custF=flow([[12.6,1.0,2.6],[11.2,1.5,2.8],[10.1,1.1,2.7]],K.conv,{step:"conversation",n:12,k:3,sphere:true});
  storeFlows=[custF,
    flow([[7.7,1.2,2.2],[7,1.6,1.2],[6.5,1.3,0.4]],K.conv,{step:"conversation catalogue",n:12,k:3,sphere:true}),
    flow([[6.6,0.8,0.5],[7.3,0.9,1.4],[7.8,0.7,2.1]],K.srch,{step:"conversation catalogue",n:12,k:3}),
    flow([[10.1,0.7,2.4],[11.3,0.8,2.2],[12.6,0.6,2.3]],K.srch,{step:"conversation",n:12,k:3})];
  flow([[12.6,1.0,-2.9],[11.2,1.5,-2.9],[10.1,1.0,-2.8]],K.cc,{step:"contact",n:3,sphere:true});
  flow([[7.6,0.9,-2.4],[5,1.7,-1.6],[3.2,1.1,-0.6]],K.cc,{step:"contact catalogue",n:3});
  flow([[-13,1.8,-6.1],[-11.4,1.8,-5.6],[-9.1,0.8,-4.7]],K.soc,{step:"socle",n:3,w:0.09});
  [[[-5.2,1.6,-2.4],[-3.4,2.8,-3.6],[-1.9,2.5,-4.3]],[[2.5,1.5,-0.7],[0.6,3,-3],[-1.1,2.5,-4.3]],[[8.8,1.6,-2.2],[3.5,3.4,-4.6],[-0.8,2.6,-4.6]]]
    .forEach(p=>flow(p,K.soc,{step:"socle",n:3,size:0.1,w:0.02,speed:0.1}));
  trR=tracer([[-4.3,0.9,-1.8],[-3,1.3,-1],[-2.0,1.1,-0.2],[-3.4,2.3,-1.4],[-4.6,1.6,-1.9],[-4.4,1.1,-1.6],[-3,1.3,-1],[-2,1.1,-0.2],[-0.7,0.9,0],[0.6,1.3,0],[1.7,1.0,0]],
    [[0,"1. Fiche générée : matière « coton » erronée",K.gem],[0.18,"2. Rejetée avec un commentaire",K.no],[0.4,"3. Gemini régénère la fiche",K.gem],[0.62,"4. Validée par le relecteur",K.ok],[0.85,"5. Publiée dans le catalogue",K.ok]],9);
  trQ=tracer([[12.6,1.0,2.6],[11,1.5,2.8],[9.2,2.0,2.6],[7.6,1.6,1.6],[6.2,1.4,0.3],[7.6,1.0,1.8],[9.5,1.3,2.5],[11.2,1.0,2.4],[12.6,0.9,2.4]],
    [[0,"1. « Une tenue pour un mariage en plein air ? »",K.conv],[0.24,"2. L’agent précise la demande",K.conv],[0.42,"3. L’API de recherche trouve les produits",K.srch],[0.62,"4. L’agent présente une sélection courte",K.srch],[0.92,"5. La cliente achète",K.ok]],9);
  trC=tracer([[12.6,1.0,-2.9],[10.6,1.4,-2.9],[8.8,2.0,-2.8],[7.6,1.6,-2.4],[5,1.7,-1.6],[3.2,1.2,-0.6]],
    [[0,"1. Appel entrant",K.cc],[0.28,"2. L’agent virtuel comprend la demande",K.cc],[0.5,"3. Il vérifie le produit et passe la commande",K.cc],[0.9,"4. Commande enregistrée, sans saisie manuelle",K.ok]],7);
}
function onScen(id){
  podsX.forEach(m=>m.scale.setScalar(0.001));hitlP.material.color.set(K.ok);
  if(id==="rejet"){rejF.on=true;trR.on=true;trR.t0=T}
  if(id==="question"){trQ.on=true;trQ.t0=T}
  if(id==="appel"){trC.on=true;trC.t0=T}
}
const lerpS=(m,t,dt)=>{const s=m.scale.x+(t-m.scale.x)*Math.min(dt*4,1);m.scale.setScalar(Math.max(s,0.001))};
function tick(dt,st){
  if(scen==="pic"){storeFlows.forEach(f=>{f.k=12;f.burst=1.6});podsX.forEach((m,i)=>lerpS(m,st>1.2+i*0.6?1:0.001,dt||1))}
  if(scen==="rejet"){const u=(T-trR.t0)/trR.dur;hitlP.material.color.set(u>0.12&&u<0.3&&Math.sin(T*9)>0?K.no:K.ok)}
}

start();
