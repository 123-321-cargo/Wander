/* Original 3D Samoyed park and Snow Fur; independent from the island overview. */
(()=>{const T=window.THREE;if(!T)return;const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.1,100);
scene.background=new T.Color('#c7e1d6');scene.fog=new T.Fog('#c7e1d6',19,42)
scene.add(new T.HemisphereLight('#fff4db','#91a58b',2.1));let sun=new T.DirectionalLight('#fff0d2',2.4);sun.position.set(-5,9,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:28});sun.shadow.normalBias=.035;scene.add(sun);let fill=new T.DirectionalLight('#d1e8ff',.55);fill.position.set(5,4,-5);scene.add(fill);
const sphere=new T.SphereGeometry(1,32,24),box=(()=>{let geo=new T.BoxGeometry(1,1,1,5,5,5),a=geo.attributes.position;for(let i=0;i<a.count;i++){let v=new T.Vector3().fromBufferAttribute(a,i),c=v.clone().clampScalar(-.43,.43);v.sub(c).normalize().multiplyScalar(.07).add(c);a.setXYZ(i,v.x,v.y,v.z)}geo.computeVertexNormals();return geo})(),cylinder=new T.CylinderGeometry(1,1,1,24),materials=new Map();let seed=1207;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function mat(c){if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.91}));return materials.get(c)}
function group(p,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function mesh(p,g,c,x,y,z,sx=1,sy=sx,sz=sx){let o=new T.Mesh(g,typeof c==='string'?mat(c):c);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
const ell=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,sphere,c,x,y,z,w,h,d);
const b=(p,c,x,y,z,w,h,d)=>mesh(p,box,c,x,y,z,w,h,d);
const cyl=(p,c,x,y,z,r,h,d=r)=>mesh(p,cylinder,c,x,y,z,r,h,d);
function path(p,c,points,r){let curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));return mesh(p,new T.TubeGeometry(curve,20,r,8,false),c,0,0,0)}
let ground=mesh(scene,new T.PlaneGeometry(100,100),'#a9c88c',0,-.04,0);ground.rotation.x=-Math.PI/2;ground.castShadow=false;
let park=group(scene);cyl(park,'#c5d498',0,-.01,0,7.5,.05,5.2);
cyl(park,'#e8d5aa',0,.01,-.5,4.1,.045,2.7);
for(let i=0;i<23;i++){let a=i/23*Math.PI*2,r=4.8;ell(park,'#e2cfa4',Math.sin(a)*r,.015,Math.cos(a)*r*.72,.27,.035,.18)}
function tree(x,z,r=1){let g=group(scene,x,0,z);g.scale.setScalar(r);cyl(g,'#9b7553',0,.52,0,.12,1.04);for(let [x,y,z,s] of [[0,1.45,0,.72],[-.42,1.54,.05,.47],[.41,1.64,-.04,.48],[0,1.95,-.07,.41]])ell(g,['#83ad7b','#a3bd80','#93b580'][Math.floor(rand()*3)],x,y,z,s,s*.88,s*.85)}
for(let i=0;i<13;i++)tree(-8+i*1.27,-5.3-(i%2)*.9,.85+rand()*.3);
for(let z of [-3.7,0,3.8]){tree(-7,z,.9);tree(7,z,.9)}
// Lower rustic fence, soft shrubs, benches, water bowls and flowers.
for(let x=-6.4;x<=6.5;x+=.8){b(park,'#ba9167',x,.38,-3.9,.14,.78,.14);b(park,'#e0b58b',x,.22,-3.9,.80,.09,.09);b(park,'#e0b58b',x,.56,-3.9,.80,.09,.09);ell(park,'#8fb481',x,.16,-4.15,.46,.31,.37)}
for(let side of [-1,1])for(let i=0;i<9;i++){let z=-3.7+i*.86,x=side*6.4;b(park,'#c49b72',x,.35,z,.13,.74,.13);b(park,'#dfb58b',x,.22,z,.10,.10,.86);b(park,'#dfb58b',x,.55,z,.10,.10,.86)}
for(let i=0;i<55;i++){let x=(rand()-.5)*12,z=(rand()-.5)*8;if(Math.abs(x)<4&&Math.abs(z)<2.4)continue;let c=['#f6e6bf','#f0b59d','#e8b9c9'][i%3];cyl(park,'#779f65',x,.06,z,.018,.13);for(let j=0;j<5;j++){let a=j*1.257;ell(park,c,x+.055*Math.cos(a),.14,z+.055*Math.sin(a),.044,.027,.044)}ell(park,'#e8b75e',x,.15,z,.035)}
for(let x of [-4.6,4.7]){let g=group(park,x,0,-2.7);b(g,'#c48f64',0,.39,0,1.3,.14,.43);b(g,'#d9ad80',0,.73,-.19,1.3,.23,.09);for(let s of [-1,1])b(g,'#8b694f',s*.49,.19,0,.1,.38,.33)}
for(let x of [-3.3,3.4]){let bowl=cyl(park,'#ddac70',x,.11,-1.9,.30,.18);cyl(park,'#8fbfc0',x,.205,-1.9,.24,.018)}
// simple doghouse with gabled roof and soft sign
let house=group(park,-4.8,0,-1.5);b(house,'#d8bc91',0,.52,0,1.1,1.04,1);for(let s of [-1,1]){let roof=b(house,'#c9875f',s*.31,1.16,0,.76,.14,1.23);roof.rotation.z=-s*.44}ell(house,'#876a51',0,.35,.506,.30,.39,.025);ell(house,'#fff0d5',0,.92,.524,.21,.089,.028);
// A single sculpted marshmallow silhouette, tapered to two integrated soft ears.
// Face is painted onto a curved 3D surface, so eyes, nose and smile do not protrude.
const puffProfile=new T.SplineCurve([[0,.40],[.19,.43],[.32,.49],[.40,.60],[.445,.77],[.438,.92],[.355,1.075],[.225,1.15],[0,1.175]].map(v=>new T.Vector2(...v))).getPoints(64);
const puffGeo=new T.LatheGeometry(puffProfile,96);
const puffAttr=puffGeo.attributes.position;
const power=.96,depth=.91,frontOffset=.095;
function signedPower(v,p){return Math.sign(v)*Math.pow(Math.abs(v),p)}
for(let i=0;i<puffAttr.count;i++){let x=puffAttr.getX(i),y=puffAttr.getY(i),z=puffAttr.getZ(i),r=Math.hypot(x,z),a=r?x/r:0,c=r?z/r:0;
 let ear=0;
 puffAttr.setXYZ(i,r*signedPower(a,power),y+ear,r*depth*signedPower(c,power)+frontOffset)}
puffGeo.computeVertexNormals();
// Match both sides of the lathe seam to avoid a centre shading line.
const pn=puffGeo.attributes.normal,npt=puffProfile.length;for(let j=0;j<npt;j++){let a=new T.Vector3().fromBufferAttribute(pn,j),b=new T.Vector3().fromBufferAttribute(pn,96*npt+j);a.add(b).normalize();pn.setXYZ(j,a.x,a.y,a.z);pn.setXYZ(96*npt+j,a.x,a.y,a.z)}
function radiusAt(y){for(let i=1;i<puffProfile.length;i++){let a=puffProfile[i-1],b=puffProfile[i];if(a.y<=y&&b.y>=y){let k=(y-a.y)/Math.max(.00001,b.y-a.y);return a.x+(b.x-a.x)*k}}return .32}
function faceZ(x,y){let r=radiusAt(y),v=Math.min(.999,Math.pow(Math.abs(x)/r,1/power));return frontOffset+r*depth*Math.pow(Math.sqrt(1-v*v),power)}
const faceGeo=new T.PlaneGeometry(.65,.54,36,30),fpos=faceGeo.attributes.position;for(let i=0;i<fpos.count;i++){let x=fpos.getX(i),y=fpos.getY(i)+.82;fpos.setXYZ(i,x,y-.75,faceZ(x,y)+.005)}faceGeo.computeVertexNormals();
const earGeo=new T.SphereGeometry(1,36,24);let ea=earGeo.attributes.position;for(let i=0;i<ea.count;i++){let y=ea.getY(i),t=(y+1)*.5;ea.setXYZ(i,ea.getX(i)*(1.15-.72*t),y,ea.getZ(i)*(1.05-.45*t))}earGeo.computeVertexNormals();
const pawGeo=new T.LatheGeometry(new T.SplineCurve([[0,-.23],[.071,-.225],[.112,-.20],[.127,-.14],[.116,-.075],[.108,.05],[.09,.15],[0,.19]].map(v=>new T.Vector2(...v))).getPoints(32).map(v=>new T.Vector2(Math.max(0,v.x),v.y)),40);
function dog(p,x,z,scale=1,coat="white"){let root=group(p,x,0,z);root.scale.set(scale*1.08,scale*.96,scale);let body=group(root),head=group(body,0,.75,0),tail=group(body,.20,.61,-.43);let white=coat==='gray'?'#959ca8':'#fffefa',fur=coat==='gray'?'#a4acb7':coat==='mixed'?'#aeb1b5':'#fffdf8',shadow=coat==='gray'?'#9099a6':'#f4f1e8';
 // Low rear torso and neck ruff give the dog an actual four-legged silhouette.
 ell(body,fur,0,.40,-.29,.41,.36,.64);ell(body,fur,0,.52,.045,.43,.43,.40);
 let geo=puffGeo,coatMat=white;if(coat==='mixed'){geo=puffGeo.clone();let a=geo.attributes.position,cs=[];for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=T.MathUtils.smoothstep(y+.25*Math.sin(x*5)-z*.9,.62,.94);let c=new T.Color('#fefcf8').lerp(new T.Color('#858e9d'),k);cs.push(c.r,c.g,c.b)}geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));coatMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.91})}let puff=mesh(head,geo,coatMat,0,-.75,0);head.position.y=.85;puff.receiveShadow=false;
 // Round tapered ears, soft cheek fluff and a small forward muzzle.
 for(let side of [-1,1]){let ear=mesh(head,earGeo,fur,side*.29,.355,-.02,.164,.205,.125);ear.rotation.z=-side*.22;let inner=mesh(head,earGeo,coat==='gray'?'#c8b5b3':'#ebc5b7',side*.29,.378,.084,.097,.132,.032);inner.rotation.z=-side*.22;for(let j=0;j<3;j++){let q=ell(head,fur,side*(.34-j*.021),.04-j*.12,.03+j*.016,.145,.15,.165);q.rotation.z=side*.27}}
 let cv=document.createElement('canvas');cv.width=640;cv.height=530;let ctx=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
 let faceMat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false});let faceMesh=mesh(head,faceGeo,faceMat,0,0,0);faceMesh.castShadow=false;faceMesh.receiveShadow=false;faceMesh.renderOrder=2;
 function px(x){return (x+.325)/.65*640}function py(y){return (1.09-y)/.54*530}
 function dot(x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(px(x),py(y),rx/.65*640,ry/.54*530,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
 function curve(points,color,width){ctx.beginPath();ctx.moveTo(px(points[0][0]),py(points[0][1]));for(let i=1;i<points.length;i+=2)ctx.quadraticCurveTo(px(points[i][0]),py(points[i][1]),px(points[i+1][0]),py(points[i+1][1]));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()}
 let drawn='';function draw(mood,blink,lick){let key=mood+blink+lick;if(key===drawn)return;drawn=key;ctx.clearRect(0,0,640,530);let ink='#403b37';
  for(let sign of [-1,1]){let x=sign*.124;if(blink||mood==='pet')curve([[x-.024,.941],[x,.969],[x+.024,.941]],ink,10);else{dot(x,.94,.039,.035,ink);dot(x-.012,.953,.009,.009,'#fff8e6')}}
  dot(0,.851,.063,.049,ink);
  if(mood==='sad'){curve([[-.128,.715],[0,.784],[.128,.715]],ink,7);curve([[0,.813],[0,.784],[0,.764]],ink,7)}
  else if(mood==='sniff'){curve([[-.125,.734],[-.055,.710],[0,.782],[.055,.710],[.125,.734]],ink,7)}
  else {let tip=mood==='eat'&&lick?.64:.605;
   // Flat graphic shapes on the 3D curved face: tiny dark-lined pink tongue and happy w smile.
   ctx.beginPath();ctx.moveTo(px(-.052),py(.745));ctx.quadraticCurveTo(px(-.065),py(tip),px(0),py(tip));ctx.quadraticCurveTo(px(.065),py(tip),px(.052),py(.745));ctx.closePath();ctx.fillStyle='#ec8f85';ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=7;ctx.lineJoin='round';ctx.stroke();curve([[0,.726],[0,.691],[0,tip+.030]],'#b8615b',5);curve([[-.176,.759],[-.106,.666],[0,.789],[.106,.666],[.176,.759]],ink,8);curve([[0,.815],[0,.802],[0,.781]],ink,7)
  }tex.needsUpdate=true
 }draw('happy',false,false);
 let legs=[];for(let sign of [-1,1])for(let z of [-.27,.43]){let rear=z<0,l=group(body,sign*(rear?.265:.25),.23,z);mesh(l,pawGeo,fur,0,0,.015,1,1,1.15);legs.push(l)}
 // One curled, soft plume at the rear rather than a thick loop beside the face.
 path(tail,fur,[[0,0,0],[.04,.18,-.10],[.18,.28,-.08],[.31,.31,.03],[.34,.20,.14]],.13);ell(tail,fur,.34,.20,.14,.135,.14,.13);
 let nose=group(head,0,.851-.75,faceZ(0,.851)+.02),mouthTarget=group(head,0,.715-.75,faceZ(0,.715)+.02);
 root.traverse(o=>{if(o.isMesh)o.receiveShadow=false});root.userData.dog=true;root.userData.actor=null;return {root,body,head,tail,legs,draw,nose,mouthTarget,coat,mood:'happy'} }
const dogs=[];for(let i=0;i<6;i++){let a=dog(scene,0,0,.73+rand()*.16,["white","gray","mixed","white","mixed","gray"][i]);a.root.userData.actor=a;a.root.traverse(o=>{if(o.isMesh)o.castShadow=false});a.angle=i*1.04;a.radius=2.0+(i%3)*.8;a.speed=.23+rand()*.19;dogs.push(a)}
const closeDogs=Object.fromEntries(["snow","white","gray","mixed"].map(k=>{let a=dog(scene,0,0,1.35,k==="snow"?"gray":k);a.root.userData.actor=a;a.root.visible=false;a.neckAnchor=group(a.body,.46,.82,.15);return [k,a]}));let snow=closeDogs.snow,activeKey="snow";const leash=[];for(let i=0;i<5;i++){let seg=cyl(scene,'#c49053',0,0,0,.018,1);seg.visible=false;leash.push(seg)}
const guide=window.createWanderGuide(T,scene,'shuli');guide.root.visible=false;guide.root.position.set(5,0,-1);guide.root.scale.setScalar(1.20);guide.root.userData.shuli=true;
// Two additional small visitors: bent knees, petting interaction and strolling.
function visitor(x,z,c,pet=false){let p=group(scene,x,0,z),head=group(p,0,.93,0);ell(p,c,0,.54,0,.22,.3,.16);ell(head,'#efbd98',0,0,.05,.23,.23,.20);ell(head,'#805b46',0,.10,-.03,.24,.18,.21);for(let s of [-1,1]){ell(head,'#59443c',s*.08,.014,.225,.019,.023,.012);ell(p,'#6a7a74',s*.095,.20,0,.088,.22,.084);ell(p,'#775e4f',s*.095,.045,.07,.1,.07,.15)}let arm=group(p,.22,.68,0);ell(arm,c,0,-.19,0,.08,.22,.08);ell(arm,'#efbd98',0,-.36,0,.075);return {p,arm,pet}}
let people=[visitor(-3.4,1.7,'#d69a87',true),visitor(3.7,1.3,'#83a9a0',true),visitor(0,-3,'#d9b86e')];
let mode='park',face='happy',showGuide=false,guideArrival=0,guideLeave=0,guideWave=0,dogMood='happy',belly=0,last=0,hovered=null,viewInitialized=false,active=false,canvas=null,glowMat=new T.MeshBasicMaterial({color:'#fff1a1',transparent:true,opacity:.45,depthWrite:false});
const halo=mesh(scene,new T.TorusGeometry(.73,.035,10,48),glowMat,0,.04,0);halo.rotation.x=-Math.PI/2;halo.visible=false;halo.castShadow=false;
let camP=new T.Vector3(),camT=new T.Vector3(),ray=new T.Raycaster(),pointer=new T.Vector2();
function limb(o,a,b){let v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);o.position.copy(v).addScaledVector(d,.5);o.scale.y=d.length();o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())}
function setMode(m){mode=m;hover(null);Object.values(closeDogs).forEach(a=>a.root.visible=false);if(m==='park'||m==='waiting'){snow.root.visible=false;dogs.forEach(a=>a.root.visible=true)}else{snow.root.visible=['lead','sniff','feed','pet','free','return','together','receive'].includes(m);dogs.forEach(a=>a.root.visible=false)}}
function npc(on,expression='happy',wave=false){face=expression;if(on){if(!showGuide){guideArrival=performance.now();guideLeave=0}showGuide=true;guide.root.visible=true;}else{if(showGuide)guideLeave=performance.now();showGuide=false}if(wave)guideWave=performance.now()+1600;}
function animateDog(a,t,run=false){let expression=a===snow?dogMood:'happy',happy=expression!=='sad',sniff=expression==='sniff';a.head.rotation.x=sniff?Math.sin(t*8)*.028:happy?Math.sin(t*2.4)*.014:.025;a.head.rotation.z=0;a.tail.rotation.y=Math.sin(t*(happy?7:2.5))*(happy?.17:.045);for(let i=0;i<4;i++)a.legs[i].rotation.x=run?Math.sin(t*8+(i%2)*Math.PI+Math.floor(i/2)*Math.PI)*.25:0;a.draw(expression,Math.sin(t*.9+1)>.996,Math.floor(t*6)%2===0&&expression==='eat')}
function render(renderer,now){canvas=renderer.domElement;let t=now*.001,dt=Math.min(.06,(now-last)/1000||.016);last=now;active=true;let rect=canvas.getBoundingClientRect(),aspect=rect.width/Math.max(1,rect.height);camera.aspect=aspect;camera.updateProjectionMatrix();
 let parkMode=mode==='park'||mode==='waiting';let npcOnly=mode==='talk';let close=!(parkMode||npcOnly);let cp,ct;
 if(parkMode){let d=13.0*Math.max(1,1.30/aspect);cp=new T.Vector3(0, d*.52, d*.86);ct=new T.Vector3(0,.35,0)}
 else if(npcOnly){let d=5.8*Math.max(1,.83/aspect);cp=new T.Vector3(0,2.25,d);ct=new T.Vector3(0,1.25,0)}
 else{let d=5.8*Math.max(1,.86/aspect);cp=new T.Vector3(.1,2.25,d);ct=new T.Vector3(0,1.01,0)}
 if(!viewInitialized){camP.copy(cp);camT.copy(ct);viewInitialized=true}else{camP.lerp(cp,1-Math.exp(-dt*7));camT.lerp(ct,1-Math.exp(-dt*7))}camera.position.copy(camP);camera.lookAt(camT);camera.updateMatrixWorld();
 for(let i=0;i<dogs.length;i++){let a=dogs[i];if(!a.root.visible)continue;let q=t*a.speed+a.angle,x=Math.sin(q)*a.radius*1.45,z=Math.cos(q)*a.radius*.85; if(i<2){let p=people[i].p;x=p.position.x+Math.sin(q)*.50;z=p.position.z+.55+Math.cos(q)*.30}a.root.position.set(x,Math.abs(Math.sin(t*8+i))*.045,z);a.root.rotation.y=Math.atan2(Math.cos(q)*1.45,-Math.sin(q)*.85);animateDog(a,t,i>=2)}
 people[0].p.rotation.y=.1;people[1].p.rotation.y=Math.PI-.2;for(let i=0;i<2;i++)people[i].arm.rotation.x=-.68+Math.sin(t*2+i)*.35;people[2].p.position.x=Math.sin(t*.22)*1.7;people[2].p.rotation.y=Math.cos(t*.22)>0?Math.PI/2:-Math.PI/2;people.forEach(p=>p.p.visible=parkMode);
 if(snow.root.visible){let pos=mode==='lead'?[-.26,0,.25]:[0,0,.28];if(mode==='return')pos=[-2.7,0,-1.8];snow.root.position.lerp(new T.Vector3(...pos),1-Math.exp(-dt*5));snow.root.rotation.y=-.24;let target=belly?-.83:0;snow.body.rotation.z+= (target-snow.body.rotation.z)*Math.min(1,dt*6);snow.body.position.y+=((belly?.27:0)-snow.body.position.y)*Math.min(1,dt*6);animateDog(snow,t,mode==='return'||mode==='lead');}
 if(guide.root.visible){let inPark=parkMode,goal=inPark?new T.Vector3(0,0,.65):npcOnly?new T.Vector3(0,0,.1):new T.Vector3(1.34,0,-.2);
 if(mode==='return')goal.set(-1.7,0,-1.5);
 if(guideLeave){goal.set(5,0,-2);if(now-guideLeave>1150){guide.root.visible=false;guideLeave=0}}
 let delta=goal.clone().sub(guide.root.position);let walking=delta.length()>.17;guide.root.position.lerp(goal,1-Math.exp(-dt*5));guide.root.rotation.y=walking?Math.atan2(delta.x,delta.z)*.35:0;
 guide.legs.forEach((l,i)=>l.rotation.x=walking?Math.sin(t*9+i*Math.PI)*.30:0);guide.drawFace(face,t%5.2>5.06);
 guide.head.rotation.z=face==='sorry'?-.09:0;for(let {sign,upper,fore,hand} of guide.arms){let a=[sign*.29,1.23,.01],e=[sign*.40,.91,.025],f=[sign*.43,.67,.075],ang=0;if(now<guideWave&&sign===1){e=[.48,1.23,.14];f=[.60,1.60,.24];ang=Math.sin(t*14)*.22}else if(mode==='lead'&&sign===-1){e=[-.39,1.0,.15];f=[-.65,.94,.3]}else if(walking){e[2]=Math.sin(t*9+sign)*.15;f[2]=Math.sin(t*9+sign)*.25}
 limb(upper,a,e);limb(fore,e,f);hand.position.set(...f);hand.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...f).sub(new T.Vector3(...e)).normalize());hand.rotateZ(ang)}
 }
 // The guide leads Snow Fur on a gently curved leash; no rigid swinging.
 let showLeash=(mode==='lead'||mode==='return')&&snow.root.visible&&guide.root.visible;leash.forEach(o=>o.visible=showLeash);if(showLeash){scene.updateMatrixWorld(true);let a=guide.arms[0].hand.getWorldPosition(new T.Vector3()),b=snow.neckAnchor.getWorldPosition(new T.Vector3()),prev=a;for(let i=0;i<leash.length;i++){let u=(i+1)/leash.length,end=a.clone().lerp(b,u);end.y-=Math.sin(u*Math.PI)*.13;let d=end.clone().sub(prev);leash[i].position.copy(prev).add(end).multiplyScalar(.5);leash[i].scale.y=d.length();leash[i].quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());prev=end}}
 if(hovered){halo.visible=true;halo.position.set(hovered.root.position.x,.03,hovered.root.position.z);halo.scale.setScalar(hovered===snow?1.6:1)}else halo.visible=false;
 renderer.render(scene,camera);
}
function project(obj){if(!canvas)return null;let v=obj.getWorldPosition(new T.Vector3()).project(camera),r=canvas.getBoundingClientRect();return {x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2}}
function hit(x,y){if(!canvas)return null;let r=canvas.getBoundingClientRect();pointer.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);ray.setFromCamera(pointer,camera);let roots=[...dogs.filter(a=>a.root.visible).map(a=>a.root),...(snow.root.visible?[snow.root]:[]),...(guide.root.visible?[guide.root]:[])];for(let h of ray.intersectObjects(roots,true)){let o=h.object;while(o&&!o.userData.actor&&!o.userData.shuli)o=o.parent;if(o)return o.userData.shuli?'shuli':o.userData.actor}return null}
function hover(a){if(hovered===a)return;if(hovered&&hovered.root){hovered.root.traverse(o=>{if(o.isMesh&&o.material&&o.userData.normalMat){o.material.dispose();o.material=o.userData.normalMat;delete o.userData.normalMat}})}hovered=a&&a.root?a:null;if(hovered){hovered.root.traverse(o=>{if(o.isMesh&&o.material&&!o.userData.normalMat){o.userData.normalMat=o.material;let m=o.material.clone();if(m.emissive){m.emissive.set('#fff2bf');m.emissiveIntensity=.33;}o.material=m}})}}
function select(k){if(!closeDogs[k])k="white";snow.root.visible=false;activeKey=k;snow=closeDogs[k];snow.root.position.set(0,0,.28);snow.body.rotation.z=0;snow.body.position.y=0;setMode(mode)}
function reset(){select("snow");active=false;mode='park';face='happy';showGuide=false;guide.root.visible=false;guide.root.position.set(4,0,-1);guideLeave=guideWave=0;dogMood='happy';belly=0;viewInitialized=false;snow.root.position.set(-1.1,0,.1);snow.body.rotation.z=0;snow.body.position.y=0;setMode('park')}
window.WanderDogWorld={portrait:()=>dog(new T.Group(),0,0,1,"gray").root,render,reset,select,setMode,npc,hit,hover,setMood:m=>dogMood=m,setBelly:v=>belly=v,point:kind=>project(kind==='nose'?snow.nose:kind==='mouth'?snow.mouthTarget:kind==='head'?snow.head:kind==='guide'?guide.head:snow.body),parkPoints:()=>dogs.map(a=>project(a.head)),get:()=>({mode,coat:snow.coat,activeKey,dogMood,belly,guide:guide.root.visible,snow:snow.root.visible})};
})();
