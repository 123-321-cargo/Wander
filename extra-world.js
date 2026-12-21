/* Three original miniature habitats, stylized animal meshes and procedural animations. */
(()=>{const T=window.THREE;if(!T)return;const S=new T.SphereGeometry(1,36,24),B=(()=>{let geo=new T.BoxGeometry(1,1,1,5,5,5),a=geo.attributes.position;for(let i=0;i<a.count;i++){let v=new T.Vector3().fromBufferAttribute(a,i),c=v.clone().clampScalar(-.43,.43);v.sub(c).normalize().multiplyScalar(.07).add(c);a.setXYZ(i,v.x,v.y,v.z)}geo.computeVertexNormals();return geo})(),C=new T.CylinderGeometry(1,1,1,64),M=new Map();
// The very fine procedural bump is shared between fur materials, not applied
// to eyes or bill. It adds soft toy-like surface variation without a new image asset.
const cv=document.createElement('canvas');cv.width=cv.height=128;let tx=cv.getContext('2d'),im=tx.createImageData(128,128),seed=618;for(let i=0;i<im.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let v=115+(seed%40);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}tx.putImageData(im,0,0);let velvet=new T.CanvasTexture(cv);velvet.wrapS=velvet.wrapT=T.RepeatWrapping;velvet.repeat.set(4,4);
const mat=c=>{if(!M.has(c))M.set(c,new T.MeshStandardMaterial({color:c,roughness:.92}));return M.get(c)};
function g(p,x=0,y=0,z=0){let a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
function mesh(p,geo,c,x,y,z,w,h=w,d=w){let a=new T.Mesh(geo,typeof c==='string'?mat(c):c);a.position.set(x,y,z);a.scale.set(w,h,d);p.add(a);a.castShadow=true;a.receiveShadow=true;return a}
const e=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,S,c,x,y,z,w,h,d),b=(p,c,x,y,z,w,h,d)=>mesh(p,B,c,x,y,z,w,h,d),cyl=(p,c,x,y,z,r,h,d=r)=>mesh(p,C,c,x,y,z,r,h,d);
function tube(p,c,pts,r){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),20,r,8,false),c,0,0,0,1)}
function eye(p,x,y,z){e(p,'#40382f',x,y,z,.034,.043,.019);e(p,'#fff9ed',x-.009,y+.014,z+.018,.010,.010,.006)}
// A continuous lofted sculpt, with a weighted head region.  All rings share
// smooth normals; the seal's neck is part of its body rather than a separate ball.
function loft(parent,sections,color){
 let curve=new T.CatmullRomCurve3(sections.map(v=>new T.Vector3(v[0],v[1],v[2])),false,'centripetal');
 let radii=new T.CatmullRomCurve3(sections.map(v=>new T.Vector3(v[0],v[3],0)),false,'centripetal');
 let n=52,r=48,vertices=[],indices=[],colors=[],uv=[],weights=[];
 let warm=new T.Color(color),light=warm.clone().lerp(new T.Color('#fffaf2'),.25),dark=warm.clone().lerp(new T.Color('#847f79'),.16);
 for(let i=0;i<=n;i++){
  let u=i/n,v=curve.getPoint(u),ry=Math.max(.001,radii.getPoint(u).y),rx=Math.max(.001,v.z);
  for(let j=0;j<=r;j++){
   let a=j/r*Math.PI*2,x=Math.sin(a)*rx,y=v.y+Math.cos(a)*ry,z=v.x;
   vertices.push(x,y,z);uv.push(j/r,i/n);weights.push(T.MathUtils.smoothstep(z,.02,.67));
   let shade=light.clone().lerp(dark,T.MathUtils.clamp((Math.cos(a)+1)*.31+(z<0?.06:0),0,1));colors.push(shade.r,shade.g,shade.b);
   if(i&&j){let k=i*(r+1)+j;indices.push(k,k-1,k-1-(r+1),k,k-1-(r+1),k-(r+1))}
  }
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
 const obj=mesh(parent,geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.96,bumpMap:velvet,bumpScale:.009,side:T.DoubleSide}),0,0,0,1);obj.receiveShadow=false;
 let last=[0,0,0];return {obj,deform(dx,dy,dz){if(Math.abs(dx-last[0])+Math.abs(dy-last[1])+Math.abs(dz-last[2])<.001)return;last=[dx,dy,dz];let pos=geo.attributes.position;for(let i=0;i<pos.count;i++){let w=weights[i];pos.setXYZ(i,vertices[i*3]+dx*w,vertices[i*3+1]+dy*w,vertices[i*3+2]+dz*w)}pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()}}
}
function softActor(root){root.traverse(o=>{if(o.isMesh){o.receiveShadow=false;let c=o.material?.color;if(c&&c.r>.25&&c.g>.14&&c.b>.09&&Math.abs(c.r-c.g)<.35){o.material=o.material.clone();o.material.bumpMap=velvet;o.material.bumpScale=.006}}})}
function duck(p){
 const r=g(p),body=g(r),head=g(body,0,.49,.31),wings=[],feet=[];
 e(body,'#fff9e9',0,.34,-.075,.43,.33,.58);let tail=e(body,'#fff7e8',0,.42,-.52,.255,.17,.28);tail.rotation.x=.27;
 // Broad neck blends into chest, a small round head and a wide, flattened bill.
 e(body,'#fff9e9',0,.43,.25,.255,.235,.25);
 e(head,'#fff9e9',0,.137,.025,.29,.30,.28);
 e(head,'#d88e39',0,.075,.263,.173,.059,.161);e(head,'#f2b85a',0,.101,.277,.175,.054,.16);
 for(let s of [-1,1]){
  eye(head,s*.13,.205,.272);e(head,'#dca99a',s*.176,.111,.225,.036,.018,.012);
  let wing=g(body,s*.32,.34,-.12);let w=e(wing,'#f9efdc',s*.047,.012,0,.143,.19,.33);w.rotation.x=-.16;wings.push(wing);
  let foot=g(r,s*.147,.035,.075);e(foot,'#df9346',0,.075,0,.055,.104,.055);
  let sh=new T.Shape();sh.moveTo(-.045,-.07);sh.quadraticCurveTo(-.09,-.02,-.135,.095);sh.quadraticCurveTo(-.105,.16,-.04,.135);sh.quadraticCurveTo(0,.18,.04,.135);sh.quadraticCurveTo(.105,.16,.135,.095);sh.quadraticCurveTo(.09,-.02,.045,-.07);sh.closePath();
  let f=mesh(foot,new T.ExtrudeGeometry(sh,{depth:.022,bevelEnabled:true,bevelThickness:.013,bevelSize:.013,bevelSegments:4,curveSegments:16}),'#e7a04e',0,0,0,1);f.rotation.x=Math.PI/2;feet.push(foot)
 }
 softActor(r);return {r,body,head,wings,feet,mouth:g(head,0,.095,.43)}
}
function seal(p,gray){
 let r=g(p),body=g(r),head=g(body),col=gray?'#c5c4c2':'#f6efe1',flippers=[];
 const skin=loft(body,[[-1.10,.17,.008,.008],[-.94,.23,.25,.16],[-.61,.33,.46,.29],[-.24,.37,.555,.355],[.08,.39,.52,.37],[.33,.45,.44,.365],[.47,.51,.395,.355],[.62,.52,.31,.278],[.73,.51,.205,.185],[.81,.48,.001,.001]],col);
 // A pair of low, gentle whisker pads; the cheeks, nose and eyes stay on the same head region.
 for(let f of [-1,1])e(head,gray?'#d6d0c8':'#f9f0e3',f*.079,.455,.743,.13,.102,.075);
 e(head,'#51493f',0,.511,.818,.061,.046,.034);
 tube(head,'#6b5548',[[-.083,.421,.791],[-.037,.410,.815],[0,.462,.827],[.037,.410,.815],[.083,.421,.791]],.007);
 let jaw=e(head,'#745647',0,.407,.814,.053,.022,.012);jaw.visible=false;
 for(let side of [-1,1]){
  eye(head,side*.177,.626,.735);
  for(let j=0;j<3;j++)tube(head,'#8b7c70',[[side*.10,.465+j*.013,.80],[side*.19,.453+j*.026,.768],[side*.262,.423+j*.034,.703]],.0025);
  let f=g(body,side*.39,.21,.13);let fin=e(f,col,side*.125,-.032,.07,.245,.085,.20);fin.rotation.y=side*.38;flippers.push(f);
  let fl=e(body,col,side*.15,.13,-.96,.165,.07,.24);fl.rotation.y=side*.42;
 }
 softActor(r);return {r,body,head,skin,flippers,jaw,mouth:g(head,0,.48,.847)}
}
function marmot(p){let r=g(p),body=g(r),head=g(body,0,.81,.07),arms=[];e(body,'#b78c65',0,.43,-.02,.40,.49,.34);e(body,'#d6b28c',0,.39,.19,.265,.34,.16);e(head,'#b78c65',0,.055,-.016,.34,.30,.30);for(let side of [-1,1])e(head,'#d4b08b',side*.077,-.015,.242,.13,.115,.072);e(head,'#5a4031',0,.075,.298,.064,.042,.028);tube(head,'#634536',[[-.10,-.04,.292],[0,-.08,.31],[.10,-.04,.292]],.012);for(let side of [-1,1])e(head,'#fff3df',side*.023,-.068,.302,.021,.042,.018);
for(let s of [-1,1]){e(head,'#a97f59',s*.245,.227,-.02,.072,.079,.055);eye(head,s*.115,.15,.269);let a=g(body,s*.27,.64,.095);let paw=e(a,'#b78c65',s*.018,-.16,.115,.102,.198,.119);paw.rotation.z=-s*.32;arms.push(a);e(body,'#a7825e',s*.18,.05,.10,.133,.078,.17)}e(body,'#9d6e43',.06,.13,-.34,.14,.11,.32);softActor(r);return {r,body,head,arms,mouth:g(head,0,-.025,.33)}}
function animal(p,k,i){return k==='duck'?duck(p):k==='seal'?seal(p,i%2===1):marmot(p)}
// Male guides share the rounded chibi scale, distinct hair cut and outfit.
function guide(p,k){let r=g(p),body=g(r),head=g(r,0,1.63,0),legs=[];let shirt={duck:'#b5cdb1',seal:'#718fa8',marmot:'#c2956e'}[k],pants={duck:'#7c8a76',seal:'#e3d1b5',marmot:'#656d65'}[k],hair={duck:'#72513e',seal:'#403831',marmot:'#865737'}[k];
e(body,shirt,0,1.03,0,.31,.37,.23);e(body,'#f6c4a1',0,1.32,0,.11,.14,.11);for(let s of [-1,1]){let leg=g(body,s*.144,.69,0);e(leg,pants,0,-.30,0,.15,.37,.17);e(leg,'#695848',0,-.61,.07,.16,.08,.23);legs.push(leg);let sleeve=e(body,shirt,s*.345,1.038,0,.123,.205,.13);sleeve.rotation.z=s*.18;let arm=e(body,'#f6c4a1',s*.392,.80,.045,.073,.19,.075);arm.rotation.z=s*.12;e(body,'#f6c4a1',s*.415,.66,.06,.076,.095,.061)}
if(k==='duck'){for(let x of [-.13,.13])e(body,'#dfe6c9',x,1.04,.208,.063,.072,.018);e(body,'#f0dd9c',0,1.19,.22,.045)}if(k==='seal'){for(let y of [.88,1.03,1.18])e(body,'#e1d2b4',0,y,.22,.026,.025,.014);e(body,'#f2e7d1',0,1.21,.17,.15,.08,.08)}if(k==='marmot'){for(let s of [-1,1])e(body,'#dcb793',s*.165,1.0,.20,.055,.28,.043);e(body,'#e4c6a1',0,.82,.216,.125,.070,.025)}
e(head,hair,0,.11,-.03,.43,.47,.38);e(head,'#f6c4a1',0,.015,.14,.43,.395,.32);for(let s of [-1,1]){e(head,'#f6c4a1',s*.41,.00,.13,.075,.10,.07);eye(head,s*.15,.055,.44);e(head,'#eaa88d',s*.25,-.05,.389,.068,.035,.02)}tube(head,'#805044',[[-.075,-.12,.427],[0,-.15,.45],[.075,-.12,.427]],.016);
// Smooth cap and sculpted sweep, no disconnected bead-like hair.
e(head,hair,0,.30,.01,.442,.35,.38);
for(let j=0;j<4;j++){let x=(j-1.5)*.18,a=e(head,hair,x,.335,.235,.146,.174,.18);a.rotation.z=k==='seal'?-.42:k==='duck'?(j-1.5)*-.22:.12*Math.sin(j)}
r.userData.legs=legs;softActor(r);return r}
const rooms={};let kind='duck',room,mode='park',selected=0,canvas,cam=new T.PerspectiveCamera(38,1,.1,80),ray=new T.Raycaster(),mouse=new T.Vector2(),action='',start=-1,hovered=-1,showGuide=false,hiddenUntil=[],last=0,cp=new T.Vector3(),ct=new T.Vector3(),initialized=false,shadowDirty=true,lastSealPet=-Infinity,sealPetStyle=0;
function make(k){let scene=new T.Scene();scene.background=new T.Color(k==='seal'?'#c4e0e3':'#dbe7cc');scene.fog=new T.Fog(scene.background,18,44);scene.add(new T.HemisphereLight('#fff6e9','#c1c5b8',2.0));let sun=new T.DirectionalLight('#fff3e0',1.85);sun.position.set(-6,9,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,far:32});sun.shadow.normalBias=.035;scene.add(sun);let fill=new T.DirectionalLight('#d4ecf5',.75);fill.position.set(5,4,-5);scene.add(fill);b(scene,k==='seal'?'#d1e1df':'#c5d6a0',0,-.12,0,35,.24,35);let park=g(scene),close=g(scene),guideModel=guide(scene,k),visitors=[];guideModel.visible=false;
if(k==='seal'){cyl(park,'#e0d5bc',0,.02,0,6.2,.16,4.5);cyl(park,'#7faebc',0,.12,0,5.8,.08,4.12);cyl(park,'#92cbd3',0,.18,0,5.62,.045,3.95);for(let i=0;i<15;i++){let a=i*.42;e(park,'#d9e7e5',Math.cos(a)*6,.12,Math.sin(a)*4.3,.38,.16,.33)}cyl(close,'#a9d5da',0,.00,.1,3.2,.08,2.1);cyl(close,'#dee5d7',0,.055,0,1.7,.08,1.2)}
else if(k==='duck'){cyl(park,'#89c0c6',0,.02,-.8,4.8,.07,2.95);cyl(park,'#a0ccd0',0,.067,-.8,4.60,.027,2.80);for(let i=0;i<10;i++){let a=i*.628,x=Math.cos(a)*4.9,z=-.8+Math.sin(a)*3.0;e(park,'#89ac75',x,.13,z,.26,.17,.20);for(let j=0;j<3;j++)e(park,'#91ad69',x+j*.09,.26+j*.077,z,.035,.23,.035)}for(let i=0;i<2;i++){let a=guide(park,['duck','marmot'][i]);a.scale.setScalar(.43);a.position.set(i?4.9:-4.9,0,-2.2);visitors.push(a)}for(let i=0;i<18;i++){let x=(i%9-4)*.72+Math.sin(i*1.6)*.25,z=(i<9?2.80:-4.1)+Math.cos(i*2.1)*.33;for(let j=0;j<5;j++){let ang=j*1.257;e(park,i%3?'#fff1ca':'#e4afad',x+Math.sin(ang)*.075,.12,z+Math.cos(ang)*.075,.055,.027,.055)}e(park,'#dfb56a',x,.14,z,.038,.028,.038)}cyl(close,'#c9d4a2',0,.01,.4,3.6,.06,2.15);cyl(close,'#acd0d0',0,.032,-2.1,3.5,.05,1.15);for(let i=0;i<7;i++)e(close,'#99b77e',-3+i,.14,-1.25,.17,.20,.15)}
else{for(let i=0;i<15;i++){let x=(i%5-2)*2.7,z=-4.1-Math.floor(i/5)*1.0;e(scene,i%2?'#b7ad8b':'#aaa995',x,.3,z,.83,.74,.68)}cyl(close,'#d1bc94',0,.02,0,3.4,.08,2.2)}
if(k==='seal'){for(let i=0;i<9;i++){let x=-6+i*1.5,z=-4.8+Math.sin(i*1.5)*.4;e(scene,'#dceae9',x,.26+(i%3)*.13,z,.58+(i%3)*.17,.38+(i%3)*.20,.59);e(scene,'#f1f5ee',x,.48+(i%3)*.18,z,.55,.16,.52)}for(let x of [-5.7,5.7]){e(scene,'#b7d8db',x,.4,-3.9,1.03,.49,.86);e(scene,'#eff5ec',x,.76,-3.9,.94,.17,.81)}}if(k!=='seal')for(let i=0;i<11;i++){let x=-7+1.43*i,z=-5.7+Math.sin(i*1.8)*.65;let tr=g(scene,x,0,z),r=.83+(i%4)*.13;tr.scale.setScalar(r);cyl(tr,'#ad865b',0,.51,0,.105,1.03);e(tr,'#91b178',0,1.31,0,.53,.63,.49);e(tr,'#a8c58b',-.25,1.52,.035,.42,.47,.40);e(tr,'#98b780',.28,1.54,-.08,.38,.46,.37);e(tr,'#aec88e',0,1.86,-.04,.35,.38,.35)}
if(k!=='seal'){for(let i=0;i<13;i++){let x=-4.9+(i%7)*1.6,z=-2.8-Math.sin(i*2.4)*.6;let r=.20+(i%3)*.08;e(scene,i%3?'#a2bc87':'#b6c993',x,.13,z,r,.19,r*.8);if(i%2===0){for(let j=0;j<5;j++){let a=j*1.256;e(scene,i%3?'#f6e5b3':'#edbac0',x+Math.cos(a)*.068,.30,z+Math.sin(a)*.068,.052,.033,.052)}e(scene,'#dfa963',x,.32,z,.039)}}}
let actors=[],near=[];for(let i=0;i<5;i++){let a=animal(park,k,i);a.r.userData.index=i;a.r.scale.setScalar(.85);if(k==='duck'||k==='seal'){a.r.traverse(o=>{if(o.isMesh)o.castShadow=false});a.ripple=g(park);for(let j=0;j<2;j++){let ring=mesh(a.ripple,new T.TorusGeometry(.48+j*.12,.009,8,64),'#d0e5db',0,0,0,1);ring.rotation.x=-Math.PI/2;ring.castShadow=false;ring.receiveShadow=false}}actors.push(a);let q=animal(close,k,i);q.r.userData.index=i;q.r.scale.setScalar(k==='duck'?1.85:k==='seal'?1.65:1.65);q.r.visible=false;near.push(q);if(k==='marmot'){let x=(i%3-1)*2.9,z=Math.floor(i/3)*2.5-.6;cyl(park,'#b69c76',x,.035,z,.77,.10,.55);cyl(park,'#6c5c46',x,.092,z,.56,.025,.40);a.r.position.set(x,.10,z)}}return {scene,park,close,guideModel,actors,near,visitors}}
function reset(k){kind=k;room=rooms[k]||(rooms[k]=make(k));selected=0;mode='park';showGuide=false;action='';start=-1;lastSealPet=-Infinity;sealPetStyle=0;hovered=-1;initialized=false;hiddenUntil=[];setMode('park')}
function setMode(m){mode=m;shadowDirty=true;if(!room)return;room.park.visible=['park','waiting','hide'].includes(m);room.close.visible=['close','together','receive'].includes(m);room.near.forEach((a,i)=>a.r.visible=i===selected);room.guideModel.visible=showGuide;hovered=-1}
function select(i){selected=Math.max(0,Math.min(4,i||0));room.near.forEach((a,j)=>a.r.visible=j===selected);action='';start=-1;lastSealPet=-Infinity;sealPetStyle=0}
function npc(on){showGuide=on;if(room)room.guideModel.visible=on}
function animate(a,t,act,elapsed){
 a.body.rotation.z=0;a.head.rotation.x=0;a.head.rotation.y=0;
 a.head.position.set(0,kind==='duck'?.49:kind==='seal'?0:.81,kind==='duck'?.31:kind==='seal'?0:.07);
 let dx=0,dy=0,dz=0;
 if(a.jaw)a.jaw.visible=false;
 if(a.flippers)a.flippers.forEach(o=>o.rotation.z=0);
 if(a.arms)a.arms.forEach(o=>o.rotation.x=0);
 if(act==='feed'&&elapsed<1300){
  if(kind==='seal'){let q=Math.sin(Math.PI*Math.min(1,elapsed/800))**2;dy=-q*.028;dz=q*.034;a.jaw.visible=elapsed<450}
  else a.head.rotation.x=kind==='duck'?Math.abs(Math.sin(elapsed*.014))*.40:Math.sin(elapsed*.024)*.09;
  if(a.arms)a.arms.forEach(o=>o.rotation.x=-.8+Math.sin(elapsed*.012)*.12)
 }
 if(act==='belly'&&elapsed<1500){a.body.rotation.z=Math.sin(Math.min(1,elapsed/1500)*Math.PI)*.20;a.flippers?.forEach((o,i)=>o.rotation.z=(i?1:-1)*(.48+Math.sin(elapsed*.019)*.30))}
 if(act==='jump'&&elapsed<1300){let q=Math.sin(Math.PI*elapsed/1300)**2;dy=q*.15;dz=q*.035}
 if(act==='sniff'&&elapsed<950){let q=Math.sin(elapsed/950*Math.PI)**2;dz=q*.07;dy=q*.018;if(kind!=='seal')a.head.rotation.x=-q*.10}
 if(act==='pet'&&elapsed<950){let u=elapsed/950,q=Math.sin(Math.PI*u)**2;
  if(kind==='seal'){if(sealPetStyle%2){dz=q*.043;dy=q*.018}else dx=Math.sin(u*Math.PI*2)*.045*q}
  else if(kind==='duck'){if(sealPetStyle%2)a.head.rotation.y=Math.sin(u*Math.PI*2)*.09*q;else{a.head.rotation.x=-q*.075;a.head.position.z+=q*.026}}
 }
 if(kind==='seal'){a.head.position.set(dx,dy,dz);a.skin.deform(dx,dy,dz)}
 else if(kind==='duck'&&act==='sniff')a.head.position.z+=dz;
}
function render(renderer,now){if(!room)return;canvas=renderer.domElement;let dt=Math.min(.06,(now-last)/1000||.016);last=now;let t=now/1000,rect=canvas.getBoundingClientRect(),aspect=rect.width/Math.max(1,rect.height);cam.aspect=aspect;cam.updateProjectionMatrix();let park=room.park.visible,close=room.close.visible,d=park?12*Math.max(1,1.15/aspect):5.7*Math.max(1,.77/aspect);let p=new T.Vector3(0,park?6.7:2.5,d),target=new T.Vector3(0,park?.3:kind==='seal'?.76:1.02,0);
if(!initialized){cp.copy(p);ct.copy(target);initialized=true}else{cp.lerp(p,1-Math.exp(-dt*8));ct.lerp(target,1-Math.exp(-dt*8))}cam.position.copy(cp);cam.lookAt(ct);cam.updateMatrixWorld();room.guideModel.position.set(park?2.9:close?1.65:0,0,park?.5:close?-.30:0);room.guideModel.scale.setScalar(park?.95:1.22);
room.visitors.forEach((v,i)=>{let q=t*.25+i*2;v.position.x=i?4.95:-4.95;v.position.z=-1.6+Math.sin(q)*1.5;v.rotation.y=Math.cos(q)>0?0:Math.PI;v.rotation.z=Math.sin(t*4+i)*.012;v.userData.legs?.forEach((l,j)=>l.rotation.x=Math.sin(t*4+j*Math.PI+i)*.23*Math.abs(Math.cos(q)))});room.actors.forEach((a,i)=>{if(kind==='marmot'){let hidden=now<(hiddenUntil[i]||0),y=hidden?-.96:mode==='hide'?(Math.sin(t*2+i*1.4)>.15?.10:-.88):.10;a.r.position.y+=(y-a.r.position.y)*Math.min(1,dt*8);a.r.visible=a.r.position.y>-.69}else{let q=t*(kind==='duck'?.23:.35)+i*1.26;a.r.position.set(Math.cos(q)*(kind==='duck'?3.35:3.8),kind==='seal'?-.07:-.14+Math.sin(t*1.65+i)*.008,Math.sin(q)*(kind==='duck'?1.85:2.25)-(kind==='duck'?.8:.5));a.r.rotation.y=Math.atan2(-Math.sin(q),Math.cos(q));a.r.visible=true;if(a.feet){a.feet.forEach(f=>f.visible=false);}if(a.ripple){a.ripple.position.set(a.r.position.x,kind==='seal'?.204:.09,a.r.position.z);a.ripple.scale.set(1.0+Math.sin(t*2+i)*.07,1,kind==='seal'?1.45:1.05);a.ripple.rotation.y=a.r.rotation.y}}a.r.scale.setScalar(i===hovered?.96:.85);animate(a,t,'',0)});
let a=room.near[selected];if(a){a.r.position.set(0,kind==='seal'?.08:kind==='duck'?.04:0,.25);a.r.rotation.y=kind==='seal'?-.23:-.16;if(a.feet)a.feet.forEach(f=>f.visible=true);animate(a,t,action,now-start)}if(shadowDirty){renderer.shadowMap.needsUpdate=true;shadowDirty=false}renderer.render(room.scene,cam)}
function hit(x,y){if(!canvas||!room)return null;let r=canvas.getBoundingClientRect();mouse.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);ray.setFromCamera(mouse,cam);let roots=room.park.visible?room.actors.filter(a=>a.r.visible).map(a=>a.r):room.close.visible?[room.near[selected].r]:[];if(showGuide)roots.push(room.guideModel);for(let h of ray.intersectObjects(roots,true)){let a=h.object;while(a){if(a===room.guideModel)return 'guide';if(Number.isInteger(a.userData.index))return a.userData.index;a=a.parent}}if(room.park.visible){let pts=parkPoints(),best=null,d=30;for(let i=0;i<pts.length;i++)if(pts[i].visible){let ds=Math.hypot(x-pts[i].x,y-pts[i].y);if(ds<d){d=ds;best=i}}return best}return null}
function point(){if(!canvas||!room)return null;let v=room.near[selected].mouth.getWorldPosition(new T.Vector3()).project(cam),r=canvas.getBoundingClientRect();return{x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2}}
function parkPoints(){if(!canvas||!room)return [];let r=canvas.getBoundingClientRect();return room.actors.map(a=>{let v=(kind==='seal'?a.r.localToWorld(new T.Vector3(0,.38,-.05)):a.head.getWorldPosition(new T.Vector3())).project(cam);return {x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2,visible:a.r.visible}})}
function play(a){
 let now=performance.now();
 if((kind==='seal'||kind==='duck')&&a==='pet'){
  if(now-lastSealPet<2400||(action==='feed'&&now-start<650)||(action==='sniff'&&now-start<950))return;
  lastSealPet=now;sealPetStyle++;
 }
 action=a;start=now;
}
window.WanderExtraWorld={portrait:k=>{let p=new T.Group();return animal(p,k,0).r},render,reset,setMode,select,npc,hit,point,parkPoints,hover:i=>hovered=Number.isInteger(i)?i:-1,play,hide:i=>hiddenUntil[i]=performance.now()+1650,get:()=>({kind,mode,selected,action})};
})();
