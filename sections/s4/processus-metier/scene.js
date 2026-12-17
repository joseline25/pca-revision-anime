const K={hi:"#d93025",mid:"#e8710a",lo:"#1a73e8",ok:"#188038",sk:"#8430ce",dec:"#c99700",u:"#80868b"};
const Q=[["Gérer de près",2.4,-2.4,K.hi],["Satisfaire",-2.4,-2.4,K.mid],["Tenir informé",2.4,2.4,K.lo],["Surveiller",-2.4,2.4,K.u]];
const STEPS=[
{id:"all",nav:"Vue d’ensemble",tag:"Notion · Section 4",col:"#17181b",title:"Les personnes autour de l’architecture",
idea:"Une architecture réussit si les bonnes personnes décident, si celles qui sont touchées adoptent le changement et si l’équipe a les compétences.",
pts:["Parties prenantes : influence et intérêt","Gestion du changement","Compétences et formation","Prise de décision documentée","Réussite client et continuité d’activité"],
exl:"Pour réviser",ex:"Sous-section 4.2 : parties prenantes, changement, compétences, décisions, réussite client, CapEx/OpEx, continuité.",
trap:"Ces questions ont souvent une réponse « humaine » : impliquer, former, communiquer, plutôt qu’un produit."},
{id:"parties",nav:"Parties prenantes",tag:"Influence et intérêt",col:K.hi,title:"Cartographier les parties prenantes",
idea:"On place chacun selon son influence sur le projet et son intérêt pour lui, et on adapte la relation.",
pts:["Forte influence, fort intérêt : gérer de près (sponsors)","Forte influence, faible intérêt : satisfaire","Faible influence, fort intérêt : tenir informé (utilisateurs)","Faible influence, faible intérêt : surveiller"],
exl:"Exemple KnightMotives",ex:"Concessionnaires, techniciens, direction, régulateurs : des attentes très différentes.",
trap:"Impliquer tôt les parties prenantes clés évite de découvrir une exigence bloquante trop tard."},
{id:"changement",nav:"Changement",tag:"Adoption",col:K.ok,title:"Gérer le changement",
idea:"Les personnes passent de la découverte à l’adoption, en passant souvent par la résistance.",
pts:["Expliquer le pourquoi","Avancer par étapes et pilotes","Former avant de basculer","Mesurer l’adoption et écouter les retours"],
exl:"Exemple EHR Healthcare",ex:"Des équipes formées à des systèmes très différents, des environnements semblables mais séparés.",
trap:"Imposer un changement sans formation ni accompagnement produit des contournements. Lancez « Adoption »."},
{id:"competences",nav:"Compétences",tag:"Équipe",col:K.sk,title:"Compétences de l’équipe",
idea:"On évalue l’écart entre ce que l’équipe sait faire et ce que demande l’architecture, puis on le comble.",
pts:["Évaluer les compétences actuelles","Former (Google Cloud Skills Boost, certifications)","Recruter ou se faire accompagner par des partenaires","Choisir des services managés pour réduire la charge d’expertise"],
exl:"Exemple KnightMotives",ex:"Monter en compétences, attirer des talents, mieux faire communiquer métier et technique.",
trap:"Une équipe peu expérimentée est un argument pour des services managés."},
{id:"decision",nav:"Décisions",tag:"Gouvernance",col:K.dec,title:"Décider et documenter",
idea:"On compare les options sur des critères explicites et on garde la trace du choix.",
pts:["Critères : coût, risque, délai, compétences, conformité","Enregistrement de décision d’architecture (ADR)","Qui décide, qui est consulté, qui est informé","Revoir la décision quand le contexte change"],
exl:"Pour réviser",ex:"Choisir entre migrer tel quel et moderniser : critères de délai et de risque.",
trap:"Une décision sans critères écrits sera rejouée à chaque réunion. Lancez « Décision »."}];
const SCEN=[
{id:"normal",nav:"Normal",tag:"Scénario",col:"#17181b",title:"Une carte des personnes",idea:"Chaque quadrant regroupe des parties prenantes traitées de la même façon.",pts:["Rouge : à gérer de près"]},
{id:"adoption",nav:"Adoption",tag:"Changement",col:K.ok,view:"changement",title:"De la résistance à l’adoption",idea:"Les personnes avancent sur la courbe : découverte, doute, essai, adoption. La formation et les pilotes accélèrent le passage.",pts:["Communication","Formation","Pilotes","Retours"],ex:"Migration d’EHR Healthcare.",trap:"La baisse de productivité au début d’un changement est normale : prévoyez-la."},
{id:"decision2",nav:"Décision",tag:"Gouvernance",col:K.dec,view:"decision",title:"Une décision documentée",idea:"Suivez la boule : options, critères, arbitrage, puis enregistrement de la décision.",pts:["Options comparées","Critères pondérés","ADR"],ex:"Moderniser ou migrer tel quel.",trap:"Documenter les options rejetées et pourquoi."}];
const VIEWS={all:[[0,10,14],[1,0.8,-0.5],9],parties:[[0,8,8],[0,0.6,0]],changement:[[7,6,6],[7,1,-1]],competences:[[-7,6,6],[-7.5,1,-1]],decision:[[1,6,-2],[1,1,-6]]};
let walkers=[],trD;
function build(){
  const g0=grp(0);
  Q.forEach(q=>{box(g0,[4.4,0.1,4.4],[q[1],0.06,q[2]],q[3],"parties",{op:0.25,edge:false});label(q[0],q[3],[q[1],0.4,q[2]+1.6],"parties")});
  label("Influence →",K.u,[4.8,0.4,0],"parties","parties");label("Intérêt →",K.u,[0,0.4,-4.9],"parties","parties");
  [[2,-2],[3,-3],[-2,-2.5],[2.6,2],[1.6,3],[-2.4,2.2]].forEach((p,i)=>person(g0,p[0],p[1],Q[p[0]>0?(p[1]<0?0:2):(p[1]<0?1:3)][3],"parties"));
  const g1=grp(0.5);
  const curve=[[5.5,0.4,1.4],[6.5,0.4,-0.4],[7.5,0.4,-1.6],[8.5,0.4,-0.6],[9.5,0.4,1]];
  flow(curve.map(p=>[p[0],p[1]+0.5,p[2]]),K.ok,{step:"changement",n:2,speed:0.08,w:0.08});
  [["Découverte",0],["Doute",2],["Adoption",4]].forEach(l=>label(l[0],K.ok,[curve[l[1]][0],1.4,curve[l[1]][2]],"changement"));
  walkers=[0,1,2].map(i=>{const w=ball(g1,0.25,[5.5,0.9,1.4],K.ok,"changement");w.userData.ph=i/3;return w});
  const g2=grp(0.8);
  box(g2,[2.4,0.1,2.4],[-7.5,0.06,-1],"#ece2f7","competences",{edge:false});
  [[-8.1,-1.4],[-6.9,-1.4],[-7.5,-0.4]].forEach(p=>person(g2,p[0],p[1],K.sk,"competences"));label("Équipe",K.sk,[-7.5,1.5,-1],"competences");
  box(g2,[1.2,0.8,0.8],[-7.5,0.45,2],K.sk,"competences");label("Formation",K.sk,[-7.5,1.2,2],"competences");
  flow([[-7.5,0.7,1.6],[-7.5,1.1,0.6],[-7.5,0.9,-0.2]],K.sk,{step:"competences",n:3,size:0.14});
  const g3=grp(1.1);
  [["Option A",-1,-6],["Option B",1,-6],["Option C",3,-6]].forEach(o=>{box(g3,[0.9,0.6,0.9],[o[1],0.35,o[2]],"#e8eaed","decision");label(o[0],K.u,[o[1],0.9,o[2]],"decision")});
  box(g3,[1.2,1,0.3],[1,0.6,-8],K.dec,"decision");label("Décision (ADR)",K.dec,[1,1.4,-8],"decision");
  trD=tracer([[-1,1,-6],[1,1,-6],[3,1,-6],[1,1.6,-7],[1,1.2,-8]],[[0,"1. Options comparées",K.u],[0.5,"2. Critères : coût, risque, délai",K.dec],[0.85,"3. Décision écrite et partagée",K.ok]],6);
}
function onScen(id){if(id==="decision2"){trD.on=true;trD.t0=T}}
const C=[[5.5,0.9,1.4],[6.5,0.9,-0.4],[7.5,0.9,-1.6],[8.5,0.9,-0.6],[9.5,0.9,1]];
function tick(dt,st){const sp=scen==="adoption"?0.15:0.05;walkers.forEach(w=>{w.userData.ph=(w.userData.ph+dt*sp)%1;const f=w.userData.ph*4,i=Math.min(3,Math.floor(f)),u=f-i;w.position.set(C[i][0]+(C[i+1][0]-C[i][0])*u,0.9,C[i][2]+(C[i+1][2]-C[i][2])*u)})}

start();
