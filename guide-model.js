/* Wander Guide 6.1 — original smooth mesh character based on the approved concept.
   The body, dress, sculpted curls and accessories are 3D surfaces; only the tiny
   facial expressions are painted on a curved facial mesh, not a character image. */
window.createWanderGuide = function(T,parent,variant="guide"){
 const shuli=variant==="shuli",huali=variant==="huali",pants=shuli||huali;
 const colors={skin:'#f8c49f',hair:'#805039',hairWarm:'#8a5941',hairDark:'#704331',cream:'#f9e6b2',yellow:'#e2a13c',gold:'#c78b37',shoe:'#774833'};if(shuli)Object.assign(colors,{hair:'#6c4837',hairWarm:'#895e47',hairDark:'#5b4033',cream:'#e9d7bd',yellow:'#976d54',gold:'#b28b63',shoe:'#644c3e'});
 const materials=new Map();
 function m(c,extra={}){let key=c+JSON.stringify(extra);if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color:c,roughness:.88,...extra}));return materials.get(key)}
 const orb=new T.SphereGeometry(1,40,28);
 function obj(p,geo,color,x=0,y=0,z=0,sx=1,sy=sx,sz=sx){let o=new T.Mesh(geo,typeof color==='object'?color:m(color));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
 function g(p,x=0,y=0,z=0){let o=new T.Group();o.position.set(x,y,z);p.add(o);return o}
 const ell=(p,c,x,y,z,sx,sy=sx,sz=sx)=>obj(p,orb,c,x,y,z,sx,sy,sz);
 function ringMesh(profile,pleats=0,topHeart=false){
  let vertices=[],uv=[],ind=[],N=80;let original=profile;const cv=new T.CatmullRomCurve3(original.map(v=>new T.Vector3(...v)),false,'centripetal');profile=cv.getPoints(Math.max(18,original.length*5)).map(v=>[v.x,Math.max(.001,v.y),Math.max(.001,v.z)]);
  for(let j=0;j<profile.length;j++){let [y,rx,rz]=profile[j];for(let i=0;i<=N;i++){let a=2*Math.PI*i/N;let k=1+pleats*Math.cos(a*12)*(1-j/(profile.length-1));let h=y;if(topHeart&&j===profile.length-1){let f=Math.max(0,Math.cos(a));h+=f*(.055*Math.abs(Math.sin(a*2))-.075*Math.pow(f,10));}vertices.push(rx*Math.sin(a)*k,h,rz*Math.cos(a)*k);uv.push(i/N,j/(profile.length-1));if(j&&i){let q=j*(N+1)+i;ind.push(q,q-1,q-1-(N+1),q,q-1-(N+1),q-(N+1))}}}
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ind);geo.computeVertexNormals();return geo
 }
 // Smooth tapered swept lock: rounded cross-section follows a sculpted curl.
 function lock(p,pts,width,depth,color,phase=0){
  let curve=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)),false,'centripetal'),N=44,R=14;
  let frames=curve.computeFrenetFrames(N,false),verts=[],idx=[];
  for(let i=0;i<=N;i++){let t=i/N,center=curve.getPointAt(t),taper=Math.min(1,.22+t*6,Math.pow(Math.max(.0004,1-t),.48)*2.1);for(let j=0;j<=R;j++){let a=2*Math.PI*j/R;let c=center.clone().addScaledVector(frames.normals[i],Math.cos(a)*width*taper).addScaledVector(frames.binormals[i],Math.sin(a)*depth*taper);verts.push(c.x,c.y,c.z);if(i&&j){let k=i*(R+1)+j;idx.push(k,k-1,k-1-(R+1),k,k-1-(R+1),k-(R+1))}}}
  let first=curve.getPointAt(0),last=curve.getPointAt(1),startIndex=verts.length/3;verts.push(first.x,first.y,first.z,last.x,last.y,last.z);for(let j=0;j<R;j++){idx.push(startIndex,j+1,j);let k=N*(R+1)+j;idx.push(startIndex+1,k,k+1)}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();return obj(p,geo,color)
 }
 const root=g(parent,0,0,-.37),body=g(root,0,.10,0);
 // Cream fitted blouse, high neckline and rounded cloth collar.
 ell(body,colors.cream,0,.99,0,.295,.32,.205);
 ell(body,colors.skin,0,1.28,.01,.095,.14,.095);
 // A tapered sweetheart pinafore bodice and flared skirt with actual folded geometry.
 if(huali){obj(body,ringMesh([[.62,.255,.185],[.72,.275,.20],[.93,.29,.213],[1.10,.275,.20],[1.22,.13,.12]]),m("#f6d394",{side:T.DoubleSide}));for(let y of [.74,.88,1.02])obj(body,ringMesh([[y,.278,.208],[y+.048,.289,.217]]),m("#e9a66e",{side:T.DoubleSide}));ell(body,"#a5c5de",0,.61,0,.27,.12,.20);ell(body,"#d7e6ed",0,.65,.19,.034,.03,.012)}else if(!shuli){let dressMat=m(colors.yellow,{side:T.DoubleSide}),skirtMat=m('#e9ae46',{side:T.DoubleSide});
 obj(body,ringMesh([[.68,.205,.155],[.73,.215,.164],[.80,.245,.19],[.96,.278,.215],[1.08,.292,.221],[1.16,.274,.207]],0,true),dressMat);
 obj(body,ringMesh([[.25,.48,.315],[.28,.49,.32],[.36,.435,.29],[.48,.36,.25],[.59,.285,.198],[.69,.215,.162]],.075),skirtMat);
 obj(body,ringMesh([[.665,.22,.17],[.694,.224,.172],[.725,.218,.169]],0),m('#bc7f35',{side:T.DoubleSide}));
 let buckle=ell(body,'#f9d38a',0,.696,.174,.063,.049,.015);ell(body,'#ab7436',0,.696,.186,.040,.028,.012);
 for(let s of [-1,1]){
  // Two yellow shoulder straps and soft Peter Pan collar.
  let strap=ell(body,colors.yellow,s*.19,1.175,.141,.060,.136,.057);strap.rotation.z=-s*.10;
  let collar=ell(body,'#fff0cb',s*.087,1.235,.145,.112,.045,.068);collar.rotation.z=-s*.14;
  ell(body,'#e9c77c',s*.17,1.105,.203,.022,.022,.012)
 }
 ell(body,'#e5c28c',0,1.19,.187,.018,.018,.01);
 }else{obj(body,ringMesh([[.56,.235,.15],[.62,.27,.18],[.75,.278,.197],[.90,.263,.19],[1.03,.24,.177],[1.075,.235,.17]]),m('#987058',{side:T.DoubleSide}));function pocket(x,y,w,h){let sh=new T.Shape();sh.moveTo(-w/2,0);sh.lineTo(-w/2,-h*.65);sh.quadraticCurveTo(-w/2,-h,w/2*-0.6,-h);sh.lineTo(w*.3,-h);sh.quadraticCurveTo(w/2,-h,w/2,-h*.65);sh.lineTo(w/2,0);sh.closePath();obj(body,new T.ExtrudeGeometry(sh,{depth:.017,bevelEnabled:true,bevelSize:.012,bevelThickness:.009,bevelSegments:2,steps:1}),'#b48a6b',x,y,.18)}for(let sign of [-1,1]){let st=ell(body,'#94684e',sign*.17,1.13,.105,.057,.171,.05);st.rotation.z=sign*.10;ell(body,'#e5c087',sign*.17,1.01,.202,.022);pocket(sign*.15,.76,.132,.105)}pocket(0,1.00,.20,.14);}
 const legs=[];for(let s of [-1,1]){let l=g(body,s*.15,.37,.01);if(pants){l.position.set(s*.145,.54,0);obj(l,new T.LatheGeometry([[0,-.47],[.11,-.46],[.132,-.42],[.14,-.18],[.143,.02],[.13,.10],[0,.11]].map(([r,y])=>new T.Vector2(r,y)),32),huali?'#a9c7dd':'#9a7156',0,0,.02,1,1,1.05);ell(l,huali?'#d5e4ed':'#b18768',0,-.437,.02,.136,.041,.143)}else{ell(l,colors.skin,0,-.1,.025,.084,.16,.095);ell(l,'#fff2d6',0,-.245,.035,.086,.082,.087)}ell(l,colors.shoe,0,pants?-.52:-.31,.09,.116,.075,.15);ell(l,'#ad7040',0,pants?-.495:-.285,.113,.106,.022,.10);legs.push(l)}
 // Head: full round cheeks, smooth face, softly sculpted hair instead of geometric hat.
 const head=g(root,0,1.63,0);
 let faceMesh=ell(head,m(colors.skin,{emissive:'#d99b78',emissiveIntensity:.105}),0,.025,.14,.46,.423,.338);
 ell(head,colors.hairDark,0,.12,-.052,.487,.485,.39);
 // Hair cap covers upper and rear skull, not the painted features or face.
 let crown=ell(head,colors.hair,0,.325,.048,.475,.310,.349);
 for(let s of [-1,1]){ell(head,colors.skin,s*.425,-.025,.105,.074,.112,.074);ell(head,'#e4a080',s*.45,-.024,.155,.033,.060,.015);
  lock(head,[[s*.19,.54,.09],[s*.37,.45,.20],[s*.465,.27,.245],[s*.43,.06,.225],[s*.39,-.09,.20]],.116,.08,colors.hair);
  // Soft framing strands, extending down beside cheeks.
  lock(head,[[s*.35,.33,.32],[s*.44,.17,.34],[s*.47,.035,.29],[s*.43,-.135,.24],[s*.395,-.19,.29]],.076,.057,colors.hairWarm);
 }
 // Curved layered bangs. Each lock is a single smooth mesh with subtle tonal variation.
 const bangs=[
 [[-.10,.53,.19],[-.27,.48,.30],[-.38,.32,.36],[-.32,.235,.39],[-.23,.26,.40]],
 [[-.04,.56,.24],[-.145,.49,.36],[-.19,.32,.414],[-.13,.26,.420],[-.07,.30,.41]],
 [[.05,.56,.25],[.03,.44,.40],[.03,.32,.444],[.07,.265,.419],[.106,.29,.41]],
 [[.13,.53,.20],[.25,.47,.33],[.28,.345,.41],[.33,.28,.374],[.38,.30,.33]],
 [[.19,.51,.15],[.36,.41,.26],[.42,.30,.30],[.43,.18,.30],[.38,.14,.31]]
 ];if(!shuli)bangs.forEach((pts,i)=>lock(head,pts,.104+(i%2)*.008,.040,i%2?colors.hairWarm:colors.hair));else{for(let i=0;i<4;i++)lock(head,[[.20+i*.035,.52,.15],[.02-i*.05,.48,.32],[-.18-i*.045,.37,.405],[-.32-i*.028,.22,.37],[-.38-i*.016,.13,.31]],.11,.045,i%2?colors.hairWarm:colors.hair);for(let sign of [-1,1]){ell(head,colors.hair,sign*.405,-.09,-.015,.128,.26,.24);lock(head,[[sign*.32,.33,.20],[sign*.45,.14,.26],[sign*.46,-.10,.23],[sign*.36,-.26,.13]],.10,.065,colors.hairWarm)}}
 const ponytails=[];if(huali)for(let s of [-1,1]){let bun=g(head,s*.37,.62,-.022);ell(bun,colors.hair,0,0,0,.225,.20,.22);ell(bun,colors.hairWarm,s*.06,.055,.075,.135,.12,.13);let bow=g(bun,s*.055,-.12,.16);for(let j of [-1,1]){let wing=ell(bow,"#c75e59",j*.075,0,0,.09,.055,.04);wing.rotation.z=j*.35;for(let k of [-1,1])ell(bow,"#fff5dc",j*.075+k*.025,.011,.037,.012,.012,.007)}ell(bow,"#ad4546",0,0,.027,.035,.038,.027)}
 if(!shuli&&!huali)for(let s of [-1,1]){
  let tie=g(head,s*.405,.09,-.015);ponytails.push(tie);
  // The large flowing pigtail consists of layered, tapered S-shaped curls.
  let pts=[
   [[0,0,-.04],[s*.19,-.15,-.05],[s*.17,-.32,-.02],[s*.33,-.48,.06],[s*.32,-.64,.10],[s*.17,-.75,.15],[s*.24,-.81,.22]],
   [[s*.035,-.035,.075],[s*.25,-.18,.10],[s*.24,-.32,.14],[s*.37,-.48,.19],[s*.30,-.58,.21],[s*.26,-.69,.25],[s*.39,-.73,.24]],
   [[s*.03,-.03,-.12],[s*.11,-.17,-.15],[s*.05,-.34,-.10],[s*.18,-.49,-.12],[s*.11,-.65,-.05],[s*.13,-.78,.03]],
   [[s*.1,-.11,.02],[s*.26,-.28,.03],[s*.26,-.43,.13],[s*.43,-.53,.15],[s*.43,-.65,.18],[s*.34,-.70,.22]],
   [[s*.08,-.06,.09],[s*.10,-.21,.13],[s*.08,-.39,.18],[s*.19,-.50,.24],[s*.14,-.65,.25],[s*.1,-.77,.28]]
  ];
  pts.forEach((a,i)=>lock(tie,a,i===0?.126:i===2?.076:.088,i===0?.105:.061,[colors.hair,colors.hairWarm,colors.hairDark,colors.hair,colors.hairWarm][i]));
  // Honey-yellow ribbon knot and two asymmetric bow loops; no explorer hat.
  let bowRoot=g(tie,s*.06,.028,.296);ell(bowRoot,colors.gold,0,0,.018,.085,.072,.06);
  for(let wing of [-1,1]){let bow=ell(bowRoot,'#efbc54',wing*.092,.045,.028,.116,.061,.041);bow.rotation.z=wing*.24;let tail=ell(bowRoot,'#e4a940',wing*.044,-.068,.017,.036,.088,.024);tail.rotation.z=wing*.35}
  ell(bowRoot,'#ffd079',0,.023,.074,.046,.050,.03);
 }
 // Face features drawn onto a curved patch fitted to the head; no protruding button eyes.
 const cv=document.createElement('canvas');cv.width=768;cv.height=768;const ctx=cv.getContext('2d'),texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;
 const xmin=-.445,xmax=.445,ymin=-.375,ymax=.395;
 let vertices=[],uv=[],indices=[],N=36;
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  let u=i/N,v=j/N,x=xmin+(xmax-xmin)*u,y=ymin+(ymax-ymin)*v;
  let z=.14+.338*Math.sqrt(Math.max(.001,1-(x/.46)**2-((y-.025)/.423)**2))+.0029;
  vertices.push(x,y,z);uv.push(u,v);if(j&&i){let k=j*(N+1)+i;indices.push(k,k-1,k-1-(N+1),k,k-1-(N+1),k-(N+1))}
 }
 let pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(vertices,3));pg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));pg.setIndex(indices);pg.computeVertexNormals();
 // Canvas alpha keeps all surrounding skin a true shaded 3D surface.
 let patch=obj(head,pg,new T.MeshStandardMaterial({map:texture,transparent:true,depthWrite:false,roughness:.95,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));patch.castShadow=false;patch.receiveShadow=false;patch.renderOrder=2;
 function px(x){return (x-xmin)/(xmax-xmin)*768}function py(y){return (ymax-y)/(ymax-ymin)*768}
 function ellipse(x,y,rx,ry,col){ctx.beginPath();ctx.ellipse(px(x),py(y),rx/(xmax-xmin)*768,ry/(ymax-ymin)*768,0,0,2*Math.PI);ctx.fillStyle=col;ctx.fill()}
 function curve(coords,c,w=5){ctx.beginPath();ctx.moveTo(px(coords[0][0]),py(coords[0][1]));ctx.quadraticCurveTo(px(coords[1][0]),py(coords[1][1]),px(coords[2][0]),py(coords[2][1]));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke()}
 let lastFace='idle',lastBlink=false;
 function drawFace(f='idle',blink=false){
  if(f===lastFace&&blink===lastBlink&&drawFace.drawn)return;drawFace.drawn=true;lastFace=f;lastBlink=blink;ctx.clearRect(0,0,768,768);
  for(let s of [-1,1]){
   let x=s*.168;let sad=f==='sad'||f==='sorry',closed=blink||['greet','closedSmile','farewell'].includes(f);
   if(closed)curve([[x-.047,.035],[x,.075],[x+.047,.035]],'#64402d',10);
   else{ellipse(x,.038,.035,sad?.047:.058,'#623e2c');}
   if(sad)curve([[x-.048,.135+(s===1?.021:-.01)],[x,.14],[x+.048,.135+(s===-1?.021:-.01)]],'#79503b',7);
   else curve([[x-.047,.145],[x,.19],[x+.047,.15]],'#79503b',7);
   // Soft diffuse blush, plus three very subtle cheek strokes.
   const cx=px(s*.248),cy=py(-.052),r=57;let gr=ctx.createRadialGradient(cx,cy,0,cx,cy,r);gr.addColorStop(0,'rgba(239,133,108,.36)');gr.addColorStop(1,'rgba(239,133,108,0)');ctx.fillStyle=gr;ctx.fillRect(cx-r,cy-r,r*2,r*2);
   for(let i=0;i<3;i++)curve([[s*.246+(i-1)*.021,-.044],[s*.246+(i-1)*.021-.008,-.055],[s*.246+(i-1)*.021-.012,-.067]],'rgba(216,122,94,.60)',4);
  }
  curve([[-.014,-.057],[0,-.027],[.014,-.057]],'#bc7953',5);
  if(f==='sad'||f==='sorry')curve([[-.062,-.151],[0,-.092],[.062,-.15]],'#935344',8);
  else if(['greet','happy','excited','farewell','closedSmile','idle'].includes(f)){
   const w=f==='idle'?.091:.103,depth=f==='idle'?.077:.095;
   ctx.beginPath();ctx.moveTo(px(-w),py(-.112));ctx.quadraticCurveTo(px(0),py(-.142),px(w),py(-.112));ctx.quadraticCurveTo(px(w*.85),py(-.112-depth),px(0),py(-.112-depth));ctx.quadraticCurveTo(px(-w*.85),py(-.112-depth),px(-w),py(-.112));ctx.closePath();ctx.fillStyle='#773c2d';ctx.fill();
   ellipse(0,-.112-depth*.73,w*.46,.023,'#ee9880');
  } else curve([[-.075,-.125],[0,-.175],[.075,-.125]],'#925343',7);
  texture.needsUpdate=true;
 }
 drawFace('idle');
 // Puff sleeves are tapered smooth surfaces with enclosed ends and integrated cuffs.
 function sleeveGeom(kind){
  let profile=kind==='upper'?[[0,-.59],[.57,-.55],[.91,-.39],[1,-.10],[.94,.16],[.78,.39],[.62,.53],[0,.60]]:[[0,-.58],[.56,-.53],[.79,-.40],[.81,-.12],[.72,.17],[.61,.40],[.54,.49],[0,.54]];
  const pts=new T.SplineCurve(profile.map(v=>new T.Vector2(...v))).getPoints(36).map(v=>new T.Vector2(Math.max(0,v.x),v.y));return new T.LatheGeometry(pts,48)
 }
 // A single rounded palm silhouette with an integrated thumb. No separate
 // overlapping finger spheres; subtle shape remains legible at small scale.
 function mitten(sign){
  const sh=new T.Shape();sh.moveTo(-.042,-.036);sh.quadraticCurveTo(-.058,-.012,-.058,.025);
  sh.quadraticCurveTo(-.091,.042,-.077,.069);sh.quadraticCurveTo(-.069,.080,-.053,.061);
  sh.quadraticCurveTo(-.052,.112,-.018,.128);sh.quadraticCurveTo(.018,.143,.047,.118);
  sh.quadraticCurveTo(.069,.094,.064,.058);sh.quadraticCurveTo(.064,.004,.04,-.032);sh.closePath();
  let geom=new T.ExtrudeGeometry(sh,{depth:.027,bevelEnabled:true,bevelThickness:.016,bevelSize:.014,bevelSegments:5,curveSegments:20});geom.translate(0,0,-.014);geom.scale(-sign,1,1);geom.computeVertexNormals();return geom
 }
 const armMeshes=[];
 for(let sign of [-1,1]){
  let upper=obj(root,sleeveGeom('upper'),huali?'#f3c98a':colors.cream,0,0,0,.109,1,.109);
  let fore=g(root);fore.scale.set(.092,1,.092);obj(fore,sleeveGeom('fore'),huali?colors.skin:colors.cream);
  let hand=g(root);obj(hand,mitten(sign),m(colors.skin,{side:T.DoubleSide}));
  armMeshes.push({sign,upper,fore,hand})
 }
 // Matte, diffuse character shading instead of dark disconnected self-shadow seams.
 root.traverse(o=>{if(o.isMesh)o.receiveShadow=false});
 return {root,body,head,legs,arms:armMeshes,ponytails,drawFace};
};
