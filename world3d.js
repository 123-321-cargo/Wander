/* Wander V6 — original toy-diorama geometry in Three.js r160.
 * All scenery, figures, graphics and animation are generated locally. */
(()=>{
 const T=window.THREE, base=window.WanderScene, $=id=>document.getElementById(id);
 if(!T||!base)return;
 let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});}catch(e){console.warn('Wander: 3D unavailable; using V5 accessible fallback.',e);return;}
 const stage=$('stage'),host=document.createElement('div');host.id='threeHost';$('artWorld').append(host);host.append(renderer.domElement);
 stage.classList.add('has-3d');renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;
 const M=new Map(),G=new Map();
 function mat(c,extra={}){const key=c+JSON.stringify(extra);if(!M.has(key))M.set(key,new T.MeshStandardMaterial({color:c,roughness:.94,...extra}));return M.get(key)}
 function geo(key,f){if(!G.has(key))G.set(key,f());return G.get(key)}
 const sphere=geo('sph',()=>new T.SphereGeometry(1,24,16)), box=geo('box',()=>new T.BoxGeometry(1,1,1)), roundedBox=geo('roundedBox',()=>{let g=new T.BoxGeometry(1,1,1,6,6,6),a=g.attributes.position;for(let i=0;i<a.count;i++){let v=new T.Vector3().fromBufferAttribute(a,i),c=v.clone().clampScalar(-.36,.36);v.sub(c).normalize().multiplyScalar(.14).add(c);a.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}), cyl=geo('cyl',()=>new T.CylinderGeometry(1,1,1,36)), cone=geo('cone',()=>new T.ConeGeometry(1,1,10));
 function mesh(p,g,c,x,y,z,sx=1,sy=sx,sz=sx,extra={}){let o=new T.Mesh(g,typeof c==='object'?c:mat(c,extra));o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);o.castShadow=true;o.receiveShadow=true;return o}
 function b(p,c,x,y,z,w,h,d){return mesh(p,roundedBox,c,x,y,z,w,h,d)}
 function ball(p,c,x,y,z,w,h=w,d=w){return mesh(p,sphere,c,x,y,z,w,h,d)}
 function cylinder(p,c,x,y,z,r,h,r2=r){return mesh(p,cyl,c,x,y,z,r,h,r2)}
 function tip(p,c,x,y,z,r,h){return mesh(p,cone,c,x,y,z,r,h,r)}
 function group(p,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
 let seed=3926;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function between(p,c,a,bv,r=.045){let a3=new T.Vector3(...a),b3=new T.Vector3(...bv),o=mesh(p,cyl,c,0,0,0,r,1,r);o.position.copy(a3).add(b3).multiplyScalar(.5);let d=b3.sub(a3);o.scale.y=d.length();o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
 function light(s,room=false){s.background=new T.Color(room?'#dcc7a5':'#a8d9d2');s.add(new T.HemisphereLight(room?'#fff2d7':'#fff0d9','#9b9177',1.9));let l=new T.DirectionalLight('#fff2d7',room?2.75:2.35);l.position.set(-6,12,8);l.castShadow=true;l.shadow.mapSize.set(room?1024:1536,room?1024:1536);Object.assign(l.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.5,far:40});l.shadow.bias=-.0004;l.shadow.normalBias=.025;s.add(l);let fill=new T.DirectionalLight('#b8e3fb',.65);fill.position.set(8,5,-7);s.add(fill)}
 const mapScene=new T.Scene(),roomScene=new T.Scene();light(mapScene);light(roomScene,true);const softFront=new T.DirectionalLight('#ffe6cc',.85);softFront.position.set(.1,2.8,7);roomScene.add(softFront);
 const water=mesh(mapScene,geo('water',()=>new T.PlaneGeometry(300,300)),mat('#65b9bd',{roughness:.77,metalness:.02}),0,-.48,0);water.rotation.x=-Math.PI/2;water.castShadow=false;
 // Soft wave marks with geometry rather than a photographic backdrop.
 for(let i=0;i<80;i++){let a=rand()*Math.PI*2,r=11+rand()*12,g=group(mapScene,Math.cos(a)*r,-.455,Math.sin(a)*r);let o=ball(g,'#b7dfd8',0,0,0,.25+rand()*.42,.009,.035);o.castShadow=false;}
 const regions=base.regions, settings={
 center:{x:0,z:0,r:3.1,grass:'#b6c88a',edge:'#caa77d'},
 dog:{x:0,z:-7.1,r:2.75,grass:'#a9c697',edge:'#c4b295'},
 frog:{x:-6.85,z:-2.65,r:2.72,grass:'#98bf83',edge:'#b39b72'},
 marmot:{x:6.85,z:-2.65,r:2.72,grass:'#c6be90',edge:'#ba9e7e'},
 duck:{x:-4.45,z:6,r:2.76,grass:'#b7cd8b',edge:'#c6aa80'},
 seal:{x:4.45,z:6,r:2.76,grass:'#e0edf0',edge:'#93c6d3'}};
 const islands={},hitObjects=[],walkers=[],mapNPCs=[];
 function island(id,s){let root=group(mapScene,s.x,0,s.z);let r=s.r;
  // Rounded ceramic island bases, with a continuous soft shoreline.
  const profile=geo('islandProfile',()=>new T.LatheGeometry([new T.Vector2(0,-.46),new T.Vector2(.88,-.46),new T.Vector2(.96,-.40),new T.Vector2(1,-.30),new T.Vector2(1,.08),new T.Vector2(.98,.15),new T.Vector2(.93,.18),new T.Vector2(0,.18)],64));
  mesh(root,profile,s.edge,0,0,0,r,1,r);
  const turf=geo('turf',()=>new T.LatheGeometry([new T.Vector2(0,.10),new T.Vector2(.94,.10),new T.Vector2(.98,.15),new T.Vector2(.98,.20),new T.Vector2(.95,.27),new T.Vector2(.90,.28),new T.Vector2(0,.28)],64));
  mesh(root,turf,s.grass,0,0,0,r,1,r);
  // sandstone blocks along the shoreline
  for(let i=0;i<30;i++){let a=i*Math.PI*2/30;let stone=b(root,i%2?'#e4c9a1':'#d6b891',Math.cos(a)*(r-.06),-.05,Math.sin(a)*(r-.06),.30,.30,.48);stone.rotation.y=-a}
  const hit=mesh(root,cyl,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),0,.85,0,r,2.25,r);hit.castShadow=false;hit.receiveShadow=false;hit.userData.island=id;hitObjects.push(hit);
  const ring=mesh(root,geo('ring',()=>new T.TorusGeometry(1,.026,8,72)),new T.MeshBasicMaterial({color:'#fff2a1',transparent:true,opacity:0}),0,.315,0,r*.98);ring.rotation.x=Math.PI/2;ring.castShadow=false;islands[id]={root,ring,s};
  return root
 }
 for(let [id,s] of Object.entries(settings))island(id,s);
 function bridge(id){let s=settings[id],a=Math.atan2(s.x,s.z),d=Math.hypot(s.x,s.z),len=d-settings.center.r-s.r+.68;let g=group(mapScene,Math.sin(a)*(settings.center.r-.34+len/2),.22,Math.cos(a)*(settings.center.r-.34+len/2));g.rotation.y=a;
  b(g,'#c79b6b',0,0,0,.82,.16,len);for(let z=-len/2;z<len/2;z+=.16)b(g,'#e2bf8c',0,.105,z,.83,.07,.145);
  for(let side of [-1,1]){for(let z=-len/2+.1;z<len/2;z+=.42)cylinder(g,'#a67f52',side*.39,.28,z,.045,.39);b(g,'#e7c69b',side*.39,.43,0,.075,.075,len)}
 }
 for(let id of Object.keys(settings))if(id!=='center')bridge(id);
 function tree(p,x,z,s=1,kind='round'){
  let g=group(p,x,.28,z);g.scale.setScalar(s);cylinder(g,'#987553',0,.4,0,.082,.8);
  if(kind==='pine'){for(let i=0;i<3;i++){let h=ball(g,['#67997a','#82ac83','#a0be91'][i],0,.61+i*.28,0,.43-i*.09,.36,.39-i*.08);}}
  else {ball(g,'#88ad72',0,.82,0,.39,.43,.36);ball(g,'#a9c486',-.20,.93,.06,.27,.31,.26);ball(g,'#96b67c',.21,1.02,-.03,.26,.36,.25)}
 }
 function rock(p,x,z,s=.32,c='#b5ad94'){let r=mesh(p,geo('rock',()=>new T.IcosahedronGeometry(1,2)),c,x,.28+s*.24,z,s,s*.68,s*.8);r.rotation.y=rand()*6}
 function shrub(p,x,z,sz=.22){let q=group(p,x,.29,z);ball(q,'#79a66e',-.1*sz,.12,0,sz,.16,sz*.8);ball(q,'#9cba72',sz*.52,.1,.03,sz*.65,.13,sz*.7)}
 function lamp(p,x,z){let g=group(p,x,.29,z);cylinder(g,'#79674f',0,.24,0,.025,.48);ball(g,'#f9e4a2',0,.53,0,.075,.105,.075);tip(g,'#ad8d63',0,.64,0,.09,.12);}
 function flower(p,x,z,c){cylinder(p,'#6a9a63',x,.35,z,.013,.13);for(let i=0;i<5;i++){let a=i*1.256;ball(p,c,x+Math.cos(a)*.037,.43,z+Math.sin(a)*.037,.031,.025,.031)}ball(p,'#e8b957',x,.445,z,.025)}
 function bench(p,x,z,rot=0){let g=group(p,x,.28,z);g.rotation.y=rot;b(g,'#b98556',0,.23,0,.68,.09,.23);b(g,'#e0b283',0,.42,-.12,.68,.17,.055);for(let i of [-.25,.25])b(g,'#82684d',i,.11,0,.07,.23,.18)}
 function house(p,x,z,scale=1,visitor=false){let g=group(p,x,.28,z);g.scale.setScalar(scale);
  b(g,'#efd3a0',0,.63,0,1.52,1.25,1.2);
  let roof=group(g,0,1.26,0);for(let side of [-1,1]){let slab=b(roof,visitor?'#d99360':'#c18a64',side*.43,.24,0,1.04,.16,1.52);slab.rotation.z=-side*.48;for(let j=0;j<7;j++){let ridge=b(roof,visitor?'#e5a774':'#ce9b77',side*.43,.32,-.65+j*.216,1.07,.07,.086);ridge.rotation.z=-side*.48;}}b(roof,'#ddab7e',0,.49,0,.16,.16,1.61);
  b(g,'#b38360',0,.36,.61,.38,.73,.07);ball(g,'#e7bc76',.11,.32,.66,.027);
  for(let x of [-.49,.49]){b(g,'#8dbdc0',x,.71,.615,.34,.39,.05);b(g,'#fff0cf',x,.71,.65,.04,.4,.035);b(g,'#fff0cf',x,.71,.65,.34,.04,.035)}
  if(visitor){b(g,'#e8af7d',0,.91,.91,1.52,.13,.6);for(let i=0;i<8;i++)b(g,i%2?'#fff0ce':'#db8c5a',-.67+i*.19,.91,.91,.18,.15,.63);let sign=cylinder(g,'#eed3a1',0,1.41,.79,.23,.09);sign.rotation.x=Math.PI/2;let cc=labelTexture('i','#b67345','#fff2d9');let pl=mesh(g,geo('plane',()=>new T.PlaneGeometry(1,1)),cc,0,1.41,.85,.36,.36,1);pl.castShadow=false;}
  return g
 }
 function labelTexture(text,fg='#795436',bg='#fff3d7'){let cv=document.createElement('canvas');cv.width=256;cv.height=256;let ctx=cv.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,256,256);ctx.fillStyle=fg;ctx.font='bold 142px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,128,140);let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:tex,roughness:1})}
 function littlePerson(parent,x,z,color,scale=.55){let p=group(parent,x,.30,z);p.scale.setScalar(scale);let skin='#edba8d',hair=['#795646','#765038','#a57948'][Math.floor(rand()*3)],pants='#6c827b';
  ball(p,color,0,.46,0,.16,.22,.12);ball(p,skin,0,.80,0,.22,.21,.18);ball(p,hair,0,.89,-.035,.22,.13,.185);ball(p,hair,-.07,.88,.13,.12,.065,.045);ball(p,skin,-.14,.77,0,.035);ball(p,skin,.14,.77,0,.035);
  for(let x of [-.075,.075]){ball(p,'#493a32',x,.80,.17,.019,.023,.013);ball(p,'#eaa58b',x*1.65,.75,.149,.035,.02,.014)}ball(p,'#ae775b',0,.74,.179,.028,.011,.009);
  let legs=[],arms=[];for(let sign of [-1,1]){let l=group(p,sign*.075,.30,0);b(l,pants,0,-.10,0,.09,.22,.09);ball(l,'#795846',0,-.23,.04,.075,.045,.12);legs.push(l);let arm=group(p,sign*.15,.57,0);ball(arm,color,0,-.09,0,.06,.13,.06);ball(arm,skin,0,-.19,0,.046);arms.push(arm)}return {p,legs,arms}
 }
 function animal(parent,type,x,z,scale=.65){let p=group(parent,x,.30,z);p.scale.setScalar(scale);let feet=[];
  let eye=(x,y,z)=>{ball(p,'#40332b',x,y,z,.041,.048,.027);ball(p,'#fff9e9',x-.01,y+.015,z+.024,.012,.012,.006)},leg=(x,y,z,c)=>{let j=group(p,x,y,z);ball(j,c,0,-.055,0,.095,.115,.10);feet.push(j);return j};
  if(type==='dog'){let c='#fff0db';ball(p,c,0,.34,-.08,.28,.29,.41);ball(p,'#fff9eb',0,.54,.23,.29,.28,.26);ball(p,c,0,.39,.44,.145,.11,.14);ball(p,'#403631',0,.45,.56,.063,.045,.039);for(let sign of [-1,1]){let ear=ball(p,'#fff1de',sign*.15,.78,.20,.088,.145,.085);ear.rotation.z=-sign*.16;ball(p,'#eac7b3',sign*.15,.80,.264,.040,.082,.024);eye(sign*.105,.55,.445);for(let z of [-.22,.20])leg(sign*.18,.17,z,c)}ball(p,c,0,.53,-.43,.17,.19,.16);for(let sign of [-1,1]){ball(p,'#fff7e7',sign*.22,.42,.22,.13,.18,.13);ball(p,'#eec7b0',sign*.18,.49,.40,.05,.026,.027)}}
  if(type==='frog'){ball(p,'#81b763',0,.20,0,.36,.18,.31);ball(p,'#a9c76b',0,.135,.13,.32,.12,.24);for(let sign of [-1,1]){ball(p,'#78ac59',sign*.20,.33,.13,.12,.12,.105);ball(p,'#f4ce69',sign*.20,.36,.20,.073,.07,.047);eye(sign*.20,.365,.24);leg(sign*.29,.11,.03,'#81b763')}for(let i=0;i<5;i++)ball(p,'#577d4a',(rand()-.5)*.35,.34+(rand()-.5)*.02,-.10+rand()*.18,.043,.014,.035)}
  if(type==='marmot'){ball(p,'#b59066',0,.30,0,.24,.31,.19);ball(p,'#d6b58a',0,.25,.11,.18,.21,.09);ball(p,'#b38b60',0,.56,.10,.22,.19,.19);for(let sign of [-1,1]){ball(p,'#a47b56',sign*.17,.67,.07,.06);eye(sign*.08,.58,.262);leg(sign*.13,.12,.08,'#815d46')}ball(p,'#6e4b38',0,.53,.279,.055,.03,.028);ball(p,'#f3e3ce',0,.48,.273,.058,.034,.033);for(let q of [-1,1])ball(p,'#d9a17b',q*.14,.51,.245,.043,.026,.027);ball(p,'#aa815b',0,.16,-.20,.10,.10,.17)}
  if(type==='duck'){ball(p,'#fff8e9',0,.24,-.08,.29,.21,.34);ball(p,'#fff8e9',0,.47,.14,.19,.19,.18);ball(p,'#e5a94a',0,.42,.30,.13,.055,.11);for(let q of [-1,1])ball(p,'#edc0a3',q*.128,.43,.269,.04,.025,.021);for(let sign of [-1,1]){eye(sign*.082,.49,.286);ball(p,'#eee6d2',sign*.25,.27,-.09,.08,.13,.22);let ft=leg(sign*.12,.08,.05,'#e9b45b');ft.scale.y=.4}}
  if(type==='seal'){ball(p,'#e2dfd7',0,.19,-.10,.30,.21,.44);ball(p,'#e6e3d9',0,.235,.20,.24,.21,.29);ball(p,'#e9eff0',0,.20,.41,.12,.08,.07);ball(p,'#536775',0,.24,.46,.047,.035,.025);for(let q of [-1,1]){ball(p,'#dfb9ae',q*.153,.25,.37,.04,.026,.021);for(let k=0;k<3;k++)ball(p,'#819393',q*(.063+k*.02),.20+(k%2)*.024,.457-k*.006,.007);}for(let sign of [-1,1]){eye(sign*.105,.31,.42);ball(p,'#dedbd3',sign*.24,.08,-.09,.19,.05,.11);ball(p,'#dedbd3',sign*.09,.065,-.50,.11,.045,.18)}}
  return {p,legs:feet,arms:[],type}
 }
 // Each island has four small animals on separate local loops.
 for(const [id,s] of Object.entries(settings)){
  let g=islands[id].root;
  if(id==='center'){cylinder(g,'#e6d5ae',0,.29,0,2.35,.05);house(g,0,-.65,1.40,true);b(g,'#bd956c',0,.61,1.10,.96,.58,.34);b(g,'#ead0a3',0,.93,1.10,1.08,.12,.42);let miniGuide=littlePerson(g,0,.65,'#e8cc9e',.77);for(let s of [-1,1]){ball(miniGuide.p,'#805039',s*.18,.78,-.08,.095,.25,.09);ball(miniGuide.p,'#e9ae46',s*.16,.89,.025,.072,.044,.028);}walkers.push({...miniGuide,cx:0,cz:.45,phase:3,speed:.42,amp:.48,type:'human'});bench(g,-1.75,.95,.5);bench(g,1.75,.95,-.5);for(let i=0;i<5;i++){let a=2*Math.PI*i/5;tree(g,Math.cos(a)*2.47,Math.sin(a)*2.47,.68);}}
  if(id==='dog'){for(let i=0;i<5;i++){let a=3.1+i*.55;tree(g,Math.cos(a)*2.1,Math.sin(a)*2.1,.95,'pine')}house(g,.9,-1.2,.66);for(let i=0;i<3;i++){b(g,'#e8c69d',-1.15+i*.61,.38,1.5,.46,.16,.35);ball(g,'#f9e2ae',-1.15+i*.61,.48,1.5,.09,.04,.07)}}
  if(id==='frog'){cylinder(g,'#76b7a4',.0,.30,-.55,1.12,.045,.90);for(let i=0;i<6;i++){let a=i*1.047;ball(g,'#9fc16b',Math.cos(a)*.82,.335,-.55+Math.sin(a)*.63,.19,.024,.14);if(i%2===0){for(let k=0;k<5;k++)ball(g,'#e5b0c4',Math.cos(a)*.82+Math.cos(k*1.26)*.041,.39,-.55+Math.sin(a)*.63+Math.sin(k*1.26)*.041,.041,.022,.039);ball(g,'#efcb75',Math.cos(a)*.82,.405,-.55+Math.sin(a)*.63,.029)}}for(let i=0;i<5;i++)tree(g,-1.9+i*.73,-1.7,.72);rock(g,1.75,-.9,.43)}
  if(id==='marmot'){for(let i=0;i<6;i++){let a=3.6+i*.46;let r=mesh(g,geo('mount',()=>new T.SphereGeometry(1,18,12)),i%2?'#b4aba0':'#c1b596',Math.cos(a)*1.8,.48,Math.sin(a)*1.7,.58,.75+rand()*.30,.52);r.rotation.y=rand()*2}for(let i=0;i<2;i++){let x=-1.2+i*2.3;ball(g,'#ab9869',x,.39,-.2,.4,.17,.32);ball(g,'#6d654e',x,.42,.035,.20,.09,.065)}}
  if(id==='duck'){cylinder(g,'#72b9c2',.2,.302,-.45,1.13,.05,.84);house(g,-1.30,-1.0,.56);for(let i=0;i<4;i++){let x=.3+i*.36;b(g,'#d5b88c',x,.40,.5,.28,.09,.35)}for(let i=0;i<4;i++)tree(g,Math.cos(i*.6-2.5)*2.0,Math.sin(i*.6-2.5)*2.0,.65)}
  if(id==='seal'){let dome=ball(g,'#f3f7f1',1.1,.55,-1.03,.62,.54,.61);ball(g,'#8eb8c9',1.1,.40,-.49,.26,.28,.10);for(let row=0;row<3;row++)for(let col=0;col<8;col++){let theta=col*Math.PI/4+(row%2)*.24,rad=.58*Math.cos(row*.37);let block=b(g,'#dfebeb',1.1+Math.sin(theta)*rad,.57+row*.16,-1.03+Math.cos(theta)*rad,.20,.12,.055);block.rotation.y=theta;}for(let i=0;i<6;i++)rock(g,Math.cos(i*1.1)*2.2,Math.sin(i*1.1)*2.2,.28,'#b1dae5');cylinder(g,'#8cc7d5',-.55,.29,-.60,.9,.04,.78)}
  for(let k=0;k<9;k++){let a=k*6.28/9+.3,r=s.r*.82;if(id!=='seal'){shrub(g,Math.cos(a)*r,Math.sin(a)*r,.17+rand()*.09);let grass=ball(g,'#a1be73',Math.cos(a+.14)*(r-.22),.283,Math.sin(a+.14)*(r-.22),.26,.013,.12);grass.rotation.y=a;}else{let ice=ball(g,'#c4e2e9',Math.cos(a)*r,.28,Math.sin(a)*r,.21,.04,.14);ice.rotation.y=a}}
  if(id==='center'){for(let i=0;i<5;i++){let a=i*1.256+.3;lamp(g,Math.cos(a)*2.35,Math.sin(a)*2.35)}}else if(id!=='seal'){bench(g,Math.sin(.3)*1.96,Math.cos(.3)*1.96,.3);lamp(g,-1.5,1.2)}
  for(let i=0;i<17;i++){let a=rand()*6.28,r=s.r*.85;let x=Math.cos(a)*r,z=Math.sin(a)*r;if(id!=='seal')flower(g,x,z,['#fff3ce','#f6bb86','#d9a5be'][i%3]);else rock(g,x,z,.13,'#e9f6f5')}
  if(id!=='center')for(let i=0;i<4;i++){let a=(i+.5)*Math.PI/2,r=1.5;let actor=animal(g,id,Math.cos(a)*r,Math.sin(a)*r,.69);walkers.push({...actor,cx:Math.cos(a)*r,cz:Math.sin(a)*r,phase:i*2+rand(),speed:.30+rand()*.10,amp:.30})}
  for(let i=0;i<(id==='center'?4:2);i++){let a=(i+.3)*Math.PI/(id==='center'?2:1),r=id==='center'?2.07:2.13;let actor=littlePerson(g,Math.sin(a)*r,Math.cos(a)*r,['#e6a26e','#9bbdb7','#d7bb6e','#cba5b4'][i],.55);walkers.push({...actor,orbit:r,phase:a,speed:(i%2?-.18:.20),type:'human'})}
 }
 // Decorative outlying islets and boats make the sea feel less empty.
 for(let i=0;i<8;i++){let a=i*.82+.1,r=12+rand()*2,g=group(mapScene,Math.sin(a)*r,0,Math.cos(a)*r);let sz=.38+rand()*.52;cylinder(g,'#c6ba9a',0,-.2,0,sz,.35);cylinder(g,'#9ac18a',0,-.01,0,sz*.9,.08);tree(g,0,0,.46)}
 for(let i=0;i<4;i++){let a=i*1.5+.5,g=group(mapScene,Math.sin(a)*10,-.34,Math.cos(a)*10);g.rotation.y=a;ball(g,'#bd9061',0,0,0,.18,.10,.42);between(g,'#9b7659',[0,.0,0],[0,.61,0],.025);let sail=mesh(g,geo('sail',()=>{let sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(.27,0);sh.lineTo(0,.49);sh.closePath();return new T.ShapeGeometry(sh)}),'#fff1c7',0,.07,0);sail.material=mat('#fff1c7',{side:T.DoubleSide});}

 // Batch repeated static decorations per island to reduce mobile draw calls.
 const movingRoots=new Set(walkers.map(a=>a.p));
 for(const zone of Object.values(islands)){
  const root=zone.root;root.updateMatrixWorld(true);let inv=new T.Matrix4().copy(root.matrixWorld).invert(),batches=new Map();
  root.traverse(o=>{if(!o.isMesh||o===zone.ring||o.userData.island||o.material.transparent)return;for(let parent=o.parent;parent&&parent!==root;parent=parent.parent)if(movingRoots.has(parent))return;
   let key=o.geometry.uuid+':'+o.material.uuid;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(o)});
  for(const list of batches.values()){if(list.length<3)continue;let first=list[0],instance=new T.InstancedMesh(first.geometry,first.material,list.length);instance.castShadow=first.castShadow;instance.receiveShadow=first.receiveShadow;for(let i=0;i<list.length;i++){instance.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,list[i].matrixWorld));list[i].removeFromParent()}instance.instanceMatrix.needsUpdate=true;instance.computeBoundingSphere();root.add(instance)}
 }
 // Original miniature visitor-centre interior.
 const room=group(roomScene), wood='#c5986a',woodLight='#e5bf92',wall='#f2ddbb',skin='#f2bf96',hair='#815535',coat='#efe3c6';
 b(room,'#d6b18a',0,-.12,0,7,.24,6.2);
 for(let i=0;i<14;i++)b(room,i%2?'#e4c39a':'#d8b38a',-3.25+i*.5,.015,0,.49,.035,6.1);
 b(room,wall,0,1.55,-2.94,7,3.1,.18);b(room,'#ccab83',-3.42,1.55,-.65,.15,3.1,4.55);b(room,'#e4c6a0',3.42,1.55,-1.40,.15,3.1,3.05);
 for(let i=0;i<3;i++)b(room,'#c5a17c',0,.25+i*.86,-2.825,6.86,.055,.04);
 // Window, wall information board and shelf
 b(room,'#b18764',-2.06,1.86,-2.77,1.6,1.36,.10);b(room,'#b3dbd5',-2.06,1.86,-2.70,1.39,1.15,.07);
 b(room,'#f4e5ca',-2.06,1.86,-2.64,.06,1.2,.055);b(room,'#f4e5ca',-2.06,1.86,-2.64,1.42,.06,.055);
 b(room,'#bb9471',1.96,1.92,-2.78,1.92,1.22,.10);
 function paperTexture(kind){let cv=document.createElement('canvas');cv.width=384;cv.height=256;let c=cv.getContext('2d');c.fillStyle=kind==='map'?'#f9efce':'#fff5dd';c.fillRect(0,0,384,256);c.strokeStyle='#a98b62';c.lineWidth=5;c.strokeRect(8,8,368,240);
  if(kind==='map'){c.fillStyle='#acd9d6';c.fillRect(22,28,340,206);let pts=[[192,127],[192,54],[78,100],[305,100],[115,192],[270,192]];c.lineWidth=8;c.strokeStyle='#e4ce9b';pts.slice(1).forEach(([x,y])=>{c.beginPath();c.moveTo(192,127);c.lineTo(x,y);c.stroke()});pts.forEach(([x,y],i)=>{c.fillStyle=['#e5c68a','#8fb579','#93bb70','#b8a37c','#bfcb74','#e1f0ef'][i];c.beginPath();c.ellipse(x,y,i?29:32,i?20:22,0,0,7);c.fill();c.strokeStyle='#fff1d2';c.lineWidth=3;c.stroke()});c.fillStyle='#705c40';c.font='bold 17px sans-serif';c.textAlign='center';c.fillText('Wander',192,25)}
  else{c.fillStyle='#77583e';c.font='bold 24px sans-serif';c.textAlign='center';c.fillText('集章卡',192,42);c.lineWidth=3;c.strokeStyle='#aa9172';for(let r=0;r<2;r++)for(let q=0;q<3;q++)c.strokeRect(36+q*104,64+r*75,96,68);c.strokeStyle='#d94e45';c.lineWidth=5;c.beginPath();c.arc(84,98,22,0,7);c.stroke();c.fillStyle='#d94e45';c.font='bold 34px sans-serif';c.fillText('i',84,110);}
  let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})}
 const mapPaper=paperTexture('map'),stampPaper=paperTexture('stamp');
 let poster=mesh(room,geo('plane',()=>new T.PlaneGeometry(1,1)),mapPaper,1.96,1.92,-2.71,1.72,1.0,1);poster.castShadow=false;
 b(room,wood,2.60,.82,-2.36,1.2,.14,.66);b(room,wood,2.60,.30,-2.36,1.2,.12,.66);for(let x of [2.06,3.14])b(room,wood,x,.57,-2.36,.10,1.06,.66);
 for(let i=0;i<8;i++){let book=b(room,['#c4d7bc','#cfae7a','#d7b3b6','#a1c6c9'][i%4],2.13+i*.13,.58,-2.30,.10,.37,.32);book.rotation.z=(i%3-1)*.08}
 let plant=group(room,-2.64,.03,-1.87);mesh(plant,geo('pot',()=>new T.CylinderGeometry(.25,.19,.29,24)),'#cd9067',0,.15,0);for(let i=0;i<8;i++){let a=i*.8;let l=ball(plant,'#7da273',Math.cos(a)*.18,.37+rand()*.32,Math.sin(a)*.18,.09,.23,.064);l.rotation.z=Math.cos(a)*.7}
 // Desk, drawers, actual chair, printed stacks of five maps and stamp cards.
 let desk=group(room,0,0,.60);b(desk,'#ac7852',0,.48,0,3.25,.95,.86);b(desk,woodLight,0,1.00,0,3.49,.16,1.03);b(desk,'#c78e60',0,.53,.453,3.18,.80,.08);
 for(let x of [-1.33,1.33])b(desk,'#aa7753',x,.50,.49,.11,.78,.10);b(desk,'#e7c49a',0,.53,.511,1.54,.37,.065);
 let deskSign=mesh(desk,geo('plane',()=>new T.PlaneGeometry(1,1)),labelTexture('i'),0,.53,.555,.35,.35,1);deskSign.castShadow=false;
 let chair=group(room,0,0,-.64);b(chair,'#b88d60',0,.46,0,.66,.13,.63);b(chair,'#dfb584',0,.90,-.27,.66,.68,.10);for(let x of [-.25,.25])for(let z of [-.22,.22])b(chair,'#a57b56',x,.23,z,.07,.46,.07);
 function folded(p,x,y,z,rot=0){let g=group(p,x,y,z);g.rotation.y=rot;for(let i=0;i<3;i++){let segment=new T.PlaneGeometry(1,1);let uv=segment.attributes.uv;for(let j=0;j<uv.count;j++)uv.setX(j,(uv.getX(j)+i)/3);let plane=mesh(g,segment,mapPaper,(i-1)*.193,.045+(i%2)*.035,0,.215,.42,1);plane.rotation.x=-Math.PI/2;plane.rotation.y=(i%2?1:-1)*.34;plane.castShadow=false}return g}
 let papers=[];for(let i=0;i<5;i++){papers.push(folded(desk,-1.06+(i%2)*.05,1.085+i*.018,.07+i*.046,-.18+i*.043));let o=mesh(desk,geo('paper',()=>new T.PlaneGeometry(1,1)),stampPaper,1.04+(i%2)*.035,1.17+i*.015,.10+i*.028,.54,.36,1);o.rotation.x=-1.02;o.rotation.z=.18-i*.075;o.castShadow=false}
 let cup=group(desk,-.69,1.09,-.3);cylinder(cup,'#9abdb7',0,.08,0,.095,.16);cylinder(cup,'#a47a55',0,.163,0,.079,.012);let handle=mesh(cup,geo('handle',()=>new T.TorusGeometry(.05,.016,8,16)),'#9abdb7',.09,.09,0);handle.rotation.y=Math.PI/2;
 // V6.1 replaces only the guide character; world, dialogue and counter stay intact.
 const customGuide=window.createWanderGuide(T,room);
 const {root:guide,head,legs:guideLegs,arms,ponytails,drawFace}=customGuide;
 function setLimb(obj,a,bv){let av=new T.Vector3(...a),d=new T.Vector3(...bv).sub(av);obj.position.copy(av).addScaledVector(d,.5);obj.scale.y=d.length();obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())}
 let face='idle',gesture='',waveUntil=0,arriving=0,arrivalTimer=0,scene='map',started=performance.now(),failed=false;
 const heldMap=folded(guide,0,0,0);heldMap.scale.setScalar(.60);heldMap.visible=false;const heldCard=mesh(guide,geo('paper',()=>new T.PlaneGeometry(1,1)),stampPaper,0,0,0,.33,.23,1);heldCard.visible=false;let cookie=group(guide);cookie.visible=false;let cc=cylinder(cookie,'#c79659',0,0,0,.085,.028);cc.rotation.x=Math.PI/2;for(let i=0;i<4;i++)ball(cookie,'#8e6745',Math.cos(i*1.5)*.045,Math.sin(i*1.5)*.045,.018,.013);
 function pose(f='idle',wave=false,g=''){base.pose(f,wave,g);if(failed)return;const previous=face;face=f;gesture=g;if(f==='greet')arriving=0;if((wave&&!arriving)||(f==='greet'&&previous!=='greet'))waveUntil=performance.now()+1600;drawFace(f,false)}
 pose();
 function animateGuide(now,t){if(waveUntil&&now>=waveUntil){waveUntil=0;if(face==='farewell')pose('idle')}let talking=!$('dialogue').hidden;let idleClock=(t%24),idle=!talking&&!arriving&&now>=waveUntil;
  if(arriving){let k=Math.min(1,(now-arriving)/1000);guide.position.x=2.12*(1-k);guide.position.z=-.96+.58*k;guide.rotation.y=-.65*(1-k);guide.position.y=Math.sin(k*Math.PI*10)*.023;}
  else if(idle&&idleClock>16&&idleClock<22){let k=(idleClock-16)/6;guide.position.x=Math.sin(k*Math.PI)*2.0;guide.position.z=-.38-Math.sin(k*Math.PI)*.95;guide.rotation.y=Math.sin(k*Math.PI)*-.85;guide.position.y=.035*Math.abs(Math.sin(t*10))}
  else{guide.position.x*=.88;guide.position.z+=(-.37-guide.position.z)*.12;guide.rotation.y*=.87;guide.position.y=0}
  let walking=arriving||(idle&&idleClock>16&&idleClock<22);guideLegs.forEach((l,i)=>l.rotation.x=walking?Math.sin(t*12+i*Math.PI)*.34:0);head.rotation.z=now<waveUntil?0:face==='sorry'?-.11:face==='sad'?.075:Math.sin(t*1.5)*.012;head.position.y=1.63+(now<waveUntil?0:Math.sin(t*2)*.009);ponytails.forEach((p,i)=>{p.rotation.z=now<waveUntil?0:Math.sin(t*(walking?8:1.6)+i*1.6)*(walking?.11:.025);p.rotation.x=now<waveUntil?0:Math.sin(t*2+i*.8)*.025});drawFace(face,t%5.3>5.10);
  const wave=now<waveUntil&&waveUntil>0;heldMap.visible=talking&&gesture==='map';heldCard.visible=talking&&gesture==='card';cookie.visible=idle&&idleClock>=10&&idleClock<15;
  arms.forEach(({sign,upper,fore,hand})=>{hand.userData.waveAngle=0;let shoulder=[sign*.29,1.23,.01],elbow=[sign*.38,.99,.34],end=[sign*.47,1.085,.67];
    if(wave&&sign===1){let phase=1-(waveUntil-now)/1600,k=Math.min(1,phase/.18,(1-phase)/.18);k=k*k*(3-2*k);elbow=[.38+.10*k,.99+.24*k,.34-.20*k];end=[.47+.13*k,1.085+.51*k,.67-.43*k];hand.userData.waveAngle=Math.sin(phase*Math.PI*6)*.22*k;}
    else if((gesture==='map'||gesture==='card')&&talking&&sign===1){elbow=[.44,1.12,.39];end=[.30,1.2,.84]}
    else if(idle&&idleClock<5&&sign===-1){elbow=[-.45,1.02,.42];end=[-.36,1.45,.31]}
    else if(idle&&idleClock>=5&&idleClock<10&&sign===1){end=[.76+Math.sin(t*2)*.1,1.11,.70]}
    else if(idle&&idleClock>=10&&idleClock<15&&sign===-1){elbow=[-.39,1.12,.29];end=[-.13,1.35,.49]}
    else if(arriving||(idle&&idleClock>16&&idleClock<22)){elbow=[sign*.36,.84,Math.sin(t*10+sign)*.13];end=[sign*.36,.67,Math.sin(t*10+sign)*.23]}
    setLimb(upper,shoulder,elbow);setLimb(fore,elbow,end);hand.position.set(...end);hand.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...end).sub(new T.Vector3(...elbow)).normalize());if(wave&&sign===1)hand.rotateZ(hand.userData.waveAngle);if(sign===1){heldMap.position.set(end[0],end[1]+.04,end[2]+.09);heldMap.rotation.x=.75;heldCard.position.set(end[0],end[1]+.03,end[2]+.06);heldCard.rotation.x=-.55}if(sign===-1&&cookie.visible)cookie.position.set(end[0],end[1]+.045,end[2]+.08);
  });
  if(idle&&idleClock>=5&&idleClock<10){papers[4].position.x=-1.0+Math.sin(t*2)*.035}else{papers[4].position.x=-1.06}
 }
 const camera=new T.PerspectiveCamera(38,1,.1,130),roomCamera=new T.PerspectiveCamera(35,1,.1,80),animalCamera=new T.PerspectiveCamera(38,1,.1,120);let animalId='dog';
 let yaw=.22,elevation=.92,distance=26.5,panX=0,panZ=1.0,hover=null;
 function updateCamera(){let aspect=renderer.domElement.clientWidth/Math.max(1,renderer.domElement.clientHeight);camera.aspect=aspect;camera.updateProjectionMatrix();let d=distance*Math.max(1,1.15/aspect);camera.position.set(panX+Math.sin(yaw)*Math.cos(elevation)*d,Math.sin(elevation)*d,panZ+Math.cos(yaw)*Math.cos(elevation)*d);camera.lookAt(panX,0,panZ);
  roomCamera.aspect=aspect;roomCamera.updateProjectionMatrix();let portrait=aspect<.85,z=Math.max(4.9,(aspect<1.2?5.2:4.4)/aspect);roomCamera.position.set(.08,2.08,z);roomCamera.lookAt(0,portrait?.73:1.33,.0);animalCamera.aspect=aspect;animalCamera.updateProjectionMatrix();let a=settings[animalId],ad=10.8*Math.max(1,1.12/aspect);animalCamera.position.set(a.x+Math.sin(.27)*ad*.75,ad*.67,a.z+Math.cos(.27)*ad*.75);animalCamera.lookAt(a.x,.38,a.z)}
 const ray=new T.Raycaster(), pointer=new T.Vector2();
 function pick(ev){let rect=renderer.domElement.getBoundingClientRect();pointer.set((ev.clientX-rect.left)/rect.width*2-1,-(ev.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);return ray.intersectObjects(hitObjects,false)[0]?.object.userData.island||null}
 const canvas=renderer.domElement;canvas.setAttribute('aria-label','可旋轉、縮放、點擊的漫步島立體地圖');canvas.tabIndex=0;
 const controls=document.createElement('div');controls.className='orbitControls';controls.innerHTML='<button type="button" data-orbit="left" aria-label="向左旋轉">↶</button><button type="button" data-orbit="right" aria-label="向右旋轉">↷</button><button type="button" data-orbit="in" aria-label="放大">＋</button><button type="button" data-orbit="out" aria-label="縮小">−</button><button type="button" data-orbit="reset" aria-label="重設視角">⌂</button>';stage.append(controls);
 function clampDist(v){return Math.max(13,Math.min(42,v))}
 function control(k){if(k==='left')yaw-=.25;if(k==='right')yaw+=.25;if(k==='in')distance=clampDist(distance*.88);if(k==='out')distance=clampDist(distance*1.13);if(k==='reset'){yaw=.22;elevation=.92;distance=26.5;panX=0;panZ=1.0}}
 controls.addEventListener('click',e=>{if(e.target.dataset.orbit)control(e.target.dataset.orbit)});
 let pointers=new Map(),moved=false,downPoint=null,previousPinch=0;
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointerdown',e=>{if(scene!=='map')return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,button:e.button,shift:e.shiftKey});if(pointers.size===1){moved=false;downPoint={x:e.clientX,y:e.clientY}}else{moved=true;previousPinch=0}});
 canvas.addEventListener('pointermove',e=>{if(scene!=='map')return;let old=pointers.get(e.pointerId);if(!old){hover=pick(e);canvas.style.cursor=hover?'pointer':'grab';return}let dx=e.clientX-old.x,dy=e.clientY-old.y;pointers.set(e.pointerId,{...old,x:e.clientX,y:e.clientY});if(downPoint&&Math.hypot(e.clientX-downPoint.x,e.clientY-downPoint.y)>5)moved=true;
  if(pointers.size>=2){let a=[...pointers.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y); if(previousPinch)distance=clampDist(distance*previousPinch/d);previousPinch=d;panX-=dx*.013;panZ-=dy*.013;}
  else if(old.button===2||old.shift){panX-=dx*.025*Math.cos(yaw)-dy*.02*Math.sin(yaw);panZ+=dx*.025*Math.sin(yaw)+dy*.02*Math.cos(yaw)}else if(moved){yaw-=dx*.007;elevation=Math.max(.32,Math.min(1.27,elevation+dy*.006))}
 });
 function pickAnimal(e){let r=canvas.getBoundingClientRect(),p=new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),rc=new T.Raycaster();rc.setFromCamera(p,animalCamera);return rc.intersectObjects(walkers.filter(a=>a.type===animalId).map(a=>a.p),true).length>0}
 canvas.addEventListener('pointermove',e=>{if(scene==='animal')canvas.style.cursor=pickAnimal(e)?'pointer':'default'});
 canvas.addEventListener('pointerup',e=>{if(scene==='animal'){if(e.button===0&&pickAnimal(e))window.WanderAnimalClicked?.(animalId);return}if(scene!=='map')return;pointers.delete(e.pointerId);if(!moved&&e.button===0){let id=pick(e);if(id)window.WanderEnter?.(id)}if(!pointers.size){previousPinch=0;downPoint=null}});
 canvas.addEventListener('pointercancel',()=>{pointers.clear();moved=true;previousPinch=0;downPoint=null});
 canvas.addEventListener('pointerleave',()=>{if(!pointers.size)hover=null});
 canvas.addEventListener('wheel',e=>{if(scene!=='map')return;e.preventDefault();distance=clampDist(distance*Math.exp(e.deltaY*.0011))},{passive:false});
 canvas.addEventListener('keydown',e=>{if(scene!=='map')return;let k={ArrowLeft:'left',ArrowRight:'right','+':'in','-':'out',Home:'reset'}[e.key];if(k){e.preventDefault();control(k)}});
 let selected=null;
 function highlight(id,on){base.highlight(id,on);selected=on?id:(selected===id?null:selected)}
 function labelLayout(){if(scene!=='map')return;let rect=host.getBoundingClientRect(),sr=stage.getBoundingClientRect(),mobile=rect.width<540;
  for(let r of regions){let s=settings[r.id],v=new T.Vector3(s.x+Math.sin(yaw)*(mobile?.35:1.35),mobile?1.06:.75,s.z+Math.cos(yaw)*(mobile?.35:1.35));v.project(camera);let el=document.querySelector('[data-region="'+r.id+'"]');if(!el)continue;
   let px=(v.x*.5+.5)*rect.width,py=(-v.y*.5+.5)*rect.height;let outside=v.z>1||px<-20||px>rect.width+20||py<-20||py>rect.height+20;el.style.visibility=outside?'hidden':'visible';let half=el.offsetWidth/2;px=Math.max(half+4,Math.min(rect.width-half-4,px));py=Math.max(20,Math.min(rect.height-23,py));el.style.left=(rect.left-sr.left+px)+'px';el.style.top=(rect.top-sr.top+py)+'px';el.style.setProperty('--label-width','auto');el.classList.toggle('map-highlight',selected===r.id||hover===r.id);
  }}
 function resize(){if(host.hidden)return;let w=host.clientWidth,h=host.clientHeight;if(w&&h){renderer.setSize(w,h,false);updateCamera()}}
 new ResizeObserver(resize).observe(host);
 function setScene(which,id){clearTimeout(arrivalTimer);scene=which;waveUntil=0;base.setScene(['dog','frog','duck','seal','marmot'].includes(which)?'animal':which,['dog','frog','duck','seal','marmot'].includes(which)?which:id);if(failed)return;renderer.shadowMap.needsUpdate=true;hover=null;selected=null;host.hidden=false;if(which==='animal')animalId=id;$('animalArt').hidden=true;controls.hidden=which!=='map';$('mapArt').hidden=true;$('visitorArt').hidden=true;if(which==='center'){guide.position.set(2.12,0,-.96);arriving=performance.now();arrivalTimer=setTimeout(()=>{if(scene==='center'){arriving=0;guide.position.set(0,0,-.37);window.WanderGuideArrived?.()}},1050)}requestAnimationFrame(resize)}
 let frameNumber=0;function frame(now){requestAnimationFrame(frame);if(failed||document.hidden)return;if(++frameNumber%12===0)renderer.shadowMap.needsUpdate=true;let t=(now-started)/1000;
  if(['duck','seal','marmot'].includes(scene)){window.WanderExtraWorld?.render(renderer,now);return;}if(scene==='frog'){window.WanderFrogWorld?.render(renderer,now);return;}if(scene==='dog'){window.WanderDogWorld?.render(renderer,now);return;}
  if(scene==='map'||scene==='animal'){updateCamera();for(let [id,o] of Object.entries(islands)){let active=selected===id||hover===id;o.root.scale.lerp(new T.Vector3(active?1.035:1,active?1.035:1,active?1.035:1),.12);o.ring.material.opacity=active?.9:0}
   for(let a of walkers){let q=t*a.speed+a.phase;let x,z,dx,dz;if(a.orbit){x=Math.sin(q)*a.orbit;z=Math.cos(q)*a.orbit;dx=Math.cos(q)*a.speed;dz=-Math.sin(q)*a.speed}else{x=a.cx+Math.sin(q)*a.amp;z=a.cz+Math.cos(q)*a.amp*.75;dx=Math.cos(q)*a.speed;dz=-Math.sin(q)*a.speed*.75}a.p.position.x=x;a.p.position.z=z;a.p.rotation.y=Math.atan2(dx,dz);a.p.position.y=.30+Math.abs(Math.sin(t*6+a.phase))*(a.type==='frog'?.07:.022);a.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*6+i*Math.PI+a.phase)*.24);a.arms.forEach((l,i)=>l.rotation.x=-Math.sin(t*6+i*Math.PI+a.phase)*.25)}
   renderer.render(mapScene,scene==='map'?camera:animalCamera);if(scene==='map')labelLayout();
  }else{animateGuide(now,t);renderer.render(roomScene,roomCamera)}
 }
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;clearTimeout(arrivalTimer);host.hidden=true;controls.hidden=true;stage.classList.remove('has-3d');base.setScene(['dog','frog','duck','seal','marmot'].includes(scene)?'animal':scene,['dog','frog','duck','seal','marmot'].includes(scene)?scene:scene==='animal'?animalId:scene);window.WanderScene.is3D=false;$('renderMode').textContent='2.5D · 可點擊探索';console.warn('WebGL context lost')});
 window.WanderScene={...base,setScene,pose,highlight,mode:'3D Three.js',is3D:true};
 window.Wander3D={renderer,mapScene,roomScene,settings,walkers,control,getView:()=>({yaw,elevation,distance,panX,panZ,scene}),getGuide:()=>({x:guide.position.x,face,gesture,handAngle:arms[1].hand.userData.waveAngle||0})};
 requestAnimationFrame(frame);resize();
})();
