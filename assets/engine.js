/* Moteur 3D partagé : scène, flux de données, étiquettes, visite guidée. Chaque page définit STEPS, SCEN, VIEWS, build, onScen, tick puis appelle start(). */
const $=id=>document.getElementById(id);
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const has3d=!!(window.THREE&&THREE.OrbitControls);
const pane=$("pane"),nav=$("nav"),snav=$("snav"),view=$("view"),labelsEl=$("labels");
let cur="all",scen="normal",auto=false,last=0,sT=0,T=0,goal=null,built=false,speed=1;
try{speed=Math.min(2,Math.max(0.25,+localStorage.getItem("pca-speed")||1))}catch(e){}
let R,scene,cam,ctl;
const pick=[],mats=[],flows=[],LB=[],groups=[],tracers=[],spin=[];
const inStr=(str,id)=>(str||"").split(" ").includes(id);
const ease=x=>1-(1-x)**3;
if(has3d){
  R=new THREE.WebGLRenderer({antialias:true,alpha:true});
  R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  view.prepend(R.domElement);
  scene=new THREE.Scene();
  cam=new THREE.PerspectiveCamera(36,1,0.1,300);cam.position.set(3,16,26);
  ctl=new THREE.OrbitControls(cam,R.domElement);ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*0.48;ctl.minDistance=4;ctl.maxDistance=60;
  scene.add(new THREE.HemisphereLight(0xffffff,0x8a8f98,0.78));
  const sun=new THREE.DirectionalLight(0xffffff,0.72);sun.position.set(10,20,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-24,right:24,top:20,bottom:-20});scene.add(sun);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.ShadowMaterial({opacity:0.15}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const grid=new THREE.GridHelper(60,60,0x9aa0a6,0x9aa0a6);grid.material.transparent=true;grid.material.opacity=0.12;scene.add(grid);
}
function grp(delay){const g=new THREE.Group();g.userData.delay=delay;scene.add(g);groups.push(g);return g}
function mesh(g,geo,pos,col,step,o={}){
  const op=o.op??1;
  const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:col,roughness:o.rough??0.55,metalness:o.metal??0.05,transparent:true,opacity:op,depthWrite:op>0.6}));
  m.position.set(...pos);if(o.rot)m.rotation.set(...o.rot);
  m.castShadow=o.shadow!==false&&op>0.6;m.receiveShadow=true;
  m.userData={step,base:op,keep:!!o.keep};g.add(m);mats.push(m);if(!o.nopick)pick.push(m);
  if(o.edge!==false){const e=new THREE.LineSegments(new THREE.EdgesGeometry(geo),new THREE.LineBasicMaterial({color:0x17181b,transparent:true,opacity:0.35}));
    e.userData={step,base:o.eop??0.35,edge:true,keep:!!o.keep};m.add(e);mats.push(e)}
  return m}
const box=(g,s,p,c,st,o)=>mesh(g,new THREE.BoxGeometry(...s),p,c,st,o);
const cyl=(g,r1,r2,h,p,c,st,o={})=>mesh(g,new THREE.CylinderGeometry(r1,r2,h,o.seg||32),p,c,st,o);
const ball=(g,r,p,c,st,o={})=>mesh(g,new THREE.SphereGeometry(r,24,16),p,c,st,{edge:false,...o});
function person(g,x,z,c,st){cyl(g,0.2,0.26,0.72,[x,0.36,z],c,st,{edge:false});ball(g,0.19,[x,0.9,z],"#c8ccd2",st)}
function V(p){return new THREE.Vector3(...p)}
function flow(pts,col,o={}){
  const curve=new THREE.CatmullRomCurve3(pts.map(V),!!o.closed,"centripetal");
  const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,o.closed?160:90,o.w||0.05,8,!!o.closed),new THREE.MeshStandardMaterial({color:col,transparent:true,opacity:0.3,depthWrite:false}));
  tube.userData={step:o.step,base:0.3};scene.add(tube);mats.push(tube);pick.push(tube);
  const n=o.n||5,s=o.size||0.2;
  const geo=o.sphere?new THREE.SphereGeometry(s*0.62,16,12):new THREE.BoxGeometry(s,s,s);
  const packets=[...Array(n)].map(()=>{const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:0.35,transparent:true}));
    m.userData={step:o.step,base:1,pk:true};m.visible=false;scene.add(m);mats.push(m);return m});
  const f={curve,tube,packets,speed:o.speed||0.18,n,k:o.k??n,k0:o.k??n,on:o.on!==false,on0:o.on!==false,burst:1,ph:Math.random()};
  flows.push(f);return f}
function tracer(pts,stages,dur){
  const curve=new THREE.CatmullRomCurve3(pts.map(V),false,"centripetal");
  const m=new THREE.Mesh(new THREE.SphereGeometry(0.34,24,16),new THREE.MeshStandardMaterial({color:stages[0][2],emissive:stages[0][2],emissiveIntensity:0.6}));
  m.visible=false;scene.add(m);
  const el=document.createElement("div");el.className="lb tr";el.style.opacity=0;labelsEl.appendChild(el);
  const tr={curve,m,el,stages,dur,on:false,t0:0};tracers.push(tr);return tr}
function label(text,col,pos,step,only){
  const d=document.createElement("div");d.className="lb";d.innerHTML=`<i style="background:${col}"></i>${text}`;labelsEl.appendChild(d);
  LB.push({el:d,p:V(pos),step,only})}

function start(){
const dark=c=>{const n=parseInt(c.slice(1),16);return((n>>16)*299+((n>>8)&255)*587+(n&255)*114)/1000<150};
function render(s,l1,l2){
  pane.innerHTML=`<span class="tag" style="background:${s.col};color:${dark(s.col)?"#fff":"#17181b"}">${s.tag}</span><h2>${s.title}</h2><p class="idea">${s.idea}</p>`+
  (s.pts?`<ul>${s.pts.map(p=>`<li>${p}</li>`).join("")}</ul>`:"")+
  (s.chips&&s.chips.length?`<div class="chips">${s.chips.map(c=>`<span>${c}</span>`).join("")}</div>`:"")+
  (s.ex?`<div class="box ex"><b>${s.exl||l1}</b>${s.ex}</div>`:"")+(s.trap?`<div class="box trap"><b>${l2}</b>${s.trap}</div>`:"")}
nav.innerHTML='<span class="sl">Étapes</span>'+STEPS.map(s=>`<button data-s="${s.id}" aria-pressed="false">${s.nav}</button>`).join("");
snav.innerHTML=(SCEN.length>1?'<span class="sl">Scénarios</span>':'<span class="sl"></span>')+SCEN.filter(s=>SCEN.length>1).map(s=>`<button data-c="${s.id}" aria-pressed="false">${s.nav}</button>`).join("")+'<button id="play" aria-pressed="false">Visite guidée</button>';
function press(){for(const b of nav.querySelectorAll("[data-s]"))b.setAttribute("aria-pressed",scen==="normal"&&b.dataset.s===cur);
  for(const b of snav.querySelectorAll("[data-c]"))b.setAttribute("aria-pressed",b.dataset.c===scen)}
function focus(id){if(has3d&&VIEWS[id])goal=VIEWS[id]}
function resetScen(){scen="normal";sT=T;if(has3d){for(const f of flows){f.k=f.k0;f.on=f.on0;f.burst=1}for(const t of tracers){t.on=false;t.m.visible=false;t.el.style.opacity=0}onScen("normal")}}
function show(id){if(scen!=="normal")resetScen();cur=id;const s=STEPS.find(x=>x.id===id);render(s,"Dans l’étude de cas","Piège d’examen");press();focus(id)}
function runScen(id){resetScen();scen=id;sT=T;const s=SCEN.find(x=>x.id===id);cur=s.hl||"all";if(has3d)onScen(id);render(s,"Exigence concernée","À retenir");press();focus(s.view||"all")}
function setAuto(v){auto=v;last=T;const p=$("play");p.textContent=v?"Pause":"Visite guidée";p.setAttribute("aria-pressed",v)}
nav.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;setAuto(false);show(b.dataset.s)});
snav.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.id==="play"){const v=!auto;if(v&&scen!=="normal")show(cur);setAuto(v);return}setAuto(false);runScen(b.dataset.c)});
show("all");
const spd=$("spd"),spdv=$("spdv");
if(spd){const fmt=v=>String(v).replace(".",",")+"×";spd.value=speed;spdv.textContent=fmt(speed);
  spd.addEventListener("input",()=>{speed=+spd.value;spdv.textContent=fmt(speed);try{localStorage.setItem("pca-speed",speed)}catch(e){}})}

if(has3d){
  $("boot").remove();
  build();
  const maxDelay=Math.max(...groups.map(g=>g.userData.delay));
  ctl.addEventListener("start",()=>{goal=null;if(auto)setAuto(false)});
  const ray=new THREE.Raycaster(),mp=new THREE.Vector2();let down=null;
  R.domElement.addEventListener("pointerdown",e=>{down=[e.clientX,e.clientY]});
  R.domElement.addEventListener("pointerup",e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
    const r=R.domElement.getBoundingClientRect();mp.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mp,cam);
    const h=ray.intersectObjects(pick,false).find(x=>x.object.material.opacity>0.2);if(!h)return;
    const s=(h.object.userData.step||"").split(" ").find(x=>STEPS.some(y=>y.id===x));if(!s)return;setAuto(false);show(cur===s&&scen==="normal"?"all":s)});
  function size(){const w=view.clientWidth,h=view.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  const ro=new ResizeObserver(size);ro.observe(view);size();
  focus("all");
  if(!reduce)setAuto(true);
  const v=new THREE.Vector3(),tp=new THREE.Vector3(),cp=new THREE.Vector3();let prev=performance.now();
  function applyHL(dt){for(const m of mats){if(m.userData.keep)continue;const a=cur==="all"||inStr(m.userData.step,cur);const b=m.userData.base;
    const t=a?b:(m.userData.edge?0.06:Math.min(b,0.13));m.material.opacity+=(t-m.material.opacity)*Math.min(dt*9,1);
    if(!m.userData.pk&&!m.userData.edge&&m.material.emissive){m.material.emissive.copy(m.material.color);m.material.emissiveIntensity=cur!=="all"&&a?0.16:0}}}
  function frame(now){
    const dt=Math.max(0,Math.min((now-prev)/1000,0.05));prev=now;const ds=dt*speed;T+=ds;const d=reduce?0:ds;
    built=reduce||T>maxDelay+1;
    for(const g of groups){const p=reduce?1:Math.min(Math.max((T-g.userData.delay)/0.8,0),1);g.visible=p>0;g.position.y=(1-ease(p))*7}
    if(auto&&built&&T-last>8){last=T;const i=STEPS.findIndex(s=>s.id===cur);show(STEPS[(i+1)%STEPS.length].id)}
    for(const f of flows){f.ph+=d*f.speed*f.burst;f.packets.forEach((m,i)=>{const on=built&&f.on&&i<f.k;m.visible=on;if(on)m.position.copy(f.curve.getPointAt((f.ph+i/f.k)%1))})}
    for(const o of spin)o.rotation.y+=d*0.8;
    applyHL(dt);tick(d,T-sT);
    const w=view.clientWidth,h=view.clientHeight;
    for(const t of tracers){if(!t.on)continue;let u=reduce?1:Math.min((T-t.t0)/t.dur,1);if(!reduce&&T-t.t0>t.dur+3)t.t0=T;
      t.m.visible=true;t.m.position.copy(t.curve.getPointAt(u));const st=t.stages.filter(s=>u>=s[0]).pop();t.m.material.color.set(st[2]);t.m.material.emissive.set(st[2]);
      t.el.textContent=st[1];v.copy(t.m.position);v.y+=0.7;v.project(cam);t.el.style.opacity=v.z<1?1:0;
      const hw=t.el.offsetWidth/2+8;t.el.style.transform=`translate(${Math.min(Math.max((v.x+1)/2*w,hw),w-hw)}px,${(1-v.y)/2*h}px) translate(-50%,-100%)`}
    if(goal){tp.set(...goal[1]);cp.set(...goal[0]).sub(tp);let k=w<520?1.5:(w/h<1.3?1.15:1);if(goal[2])k=Math.max(1,goal[2]/(Math.tan(cam.fov*Math.PI/360)*(w/h)*cp.length()));cp.multiplyScalar(k).add(tp);
      const kf=reduce?1:1-Math.exp(-dt*3);cam.position.lerp(cp,kf);ctl.target.lerp(tp,kf);if(cam.position.distanceTo(cp)<0.02)goal=null}
    ctl.update();R.render(scene,cam);
    for(const l of LB){v.copy(l.p).project(cam);const vis=built&&v.z<1&&(!l.only||l.only.split(" ").some(x=>x==="ov"?cur==="all"&&scen==="normal":x===cur||x===scen));
      l.el.style.transform=`translate(${(v.x+1)/2*w}px,${(1-v.y)/2*h}px) translate(-50%,-50%)`;
      l.el.style.opacity=vis?(cur==="all"||inStr(l.step,cur)?1:0.3):0}
    requestAnimationFrame(frame)}
  requestAnimationFrame(frame);
}else{$("boot").textContent="La scène 3D n’a pas pu se charger. Les explications restent disponibles à côté."}

}
