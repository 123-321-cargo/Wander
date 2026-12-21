/* 2.5D 場景：原創 AI 圖像素材 + 獨立表情、手臂、點擊熱區；不依賴 WebGL 或外部套件。 */
(()=>{
 const $=id=>document.getElementById(id);
 // 以原圖 1087×548 的輪廓座標裁切可點擊島嶼圖層；原畫不重製，保留 V4 景觀。
 const regions=[
 {id:'center',name:'遊客中心',color:'#e3a45d',x:0,z:0,px:.487,py:.697,hit:[.48,.55,.19,.19]},
 {id:'dog',name:'薩摩耶區',color:'#b3c98a',x:0,z:-4.4,px:.478,py:.287,hit:[.48,.15,.20,.14]},
 {id:'frog',name:'角蛙區',color:'#85a86a',x:-5,z:-1.8,px:.167,py:.489,hit:[.18,.36,.19,.15]},
 {id:'marmot',name:'土撥鼠區',color:'#d3b18a',x:5,z:-1.8,px:.81,py:.49,hit:[.80,.34,.18,.16]},
 {id:'duck',name:'柯爾鴨區',color:'#c8c977',x:-3.6,z:4.1,px:.229,py:.891,hit:[.23,.76,.19,.15]},
 {id:'seal',name:'海豹區',color:'#a5ccd8',x:3.6,z:4.1,px:.76,py:.891,hit:[.75,.75,.20,.16]}
 ];
 // 各區獨立的輪廓：避開其他島嶼與相連的橋，讓景觀本身可按下。
 const outlines={
  dog:[[303,129],[340,100],[355,44],[394,22],[424,30],[470,12],[518,20],[555,9],[599,7],[641,32],[678,55],[714,98],[721,146],[697,174],[662,187],[627,203],[558,212],[460,213],[411,197],[369,173],[322,157]],
  frog:[[18,230],[42,198],[61,166],[91,127],[121,108],[171,109],[200,107],[245,115],[278,135],[303,158],[320,183],[338,210],[364,230],[365,261],[339,292],[299,312],[230,324],[158,332],[93,325],[47,309],[12,285]],
  marmot:[[665,226],[691,200],[720,171],[745,130],[774,110],[804,115],[852,90],[888,87],[923,108],[946,143],[974,169],[1009,199],[1038,237],[1040,265],[1013,298],[963,319],[901,331],[826,330],[759,317],[706,295],[676,273]],
  center:[[333,307],[353,279],[383,245],[408,225],[428,209],[463,188],[518,180],[568,199],[609,219],[649,250],[680,282],[705,310],[709,350],[683,385],[640,412],[585,427],[513,434],[446,424],[387,405],[350,379],[328,350]],
  duck:[[9,424],[44,395],[72,357],[111,332],[146,320],[189,322],[220,333],[254,324],[284,328],[319,359],[350,380],[382,400],[416,426],[453,457],[460,493],[443,516],[401,536],[346,547],[132,548],[79,532],[37,508],[13,470]],
  seal:[[593,454],[620,420],[650,390],[680,366],[723,346],[771,333],[818,330],[860,328],[903,325],[943,334],[972,360],[1009,387],[1038,419],[1050,457],[1043,492],[1014,518],[967,539],[900,548],[697,548],[647,530],[610,503],[590,482]]
 };
 const layers={};
 for(const r of regions){
  const b=document.createElement('button');b.type='button';b.className='island-layer';
  b.dataset.island=r.id;b.setAttribute('aria-label','前往'+r.name);
  b.style.setProperty('--outline','polygon('+outlines[r.id].map(([x,y])=>(x/1087*100).toFixed(3)+'% '+(y/548*100).toFixed(3)+'%').join(',')+')');
  b.style.setProperty('--island-origin',(r.hit[0]*100)+'% '+(r.hit[1]*100)+'%');
  b.innerHTML='<span class="island-surface" aria-hidden="true"></span>';
  $('islandLayers').append(b);layers[r.id]=b;
 }
 function highlight(id,on){layers[id]?.classList.toggle('is-highlighted',on)}
 let current='map',waveTimer;
 const eyes=$('faceEyes'),mouth=$('faceMouth'),guide=$('guideArt');
 // SVG 表情與原圖的臉部角度一致；平常睜眼，特殊情境才閉眼笑。
 function eye(cx,cy,angle){return `<g transform="rotate(${angle} ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy}" rx="10.5" ry="14" fill="#62412e"/><ellipse cx="${cx}" cy="${cy+2}" rx="6.5" ry="9" fill="#392a25"/><ellipse cx="${cx-3}" cy="${cy-5}" rx="3.8" ry="4.8" fill="#fff9eb"/><circle cx="${cx+3}" cy="${cy+4}" r="1.5" fill="#c4a184"/></g>`}
 const smileEyes='<path d="M179 266 Q194 235 225 247 M295 227 Q311 197 338 218" fill="none" stroke="#65412d" stroke-width="8" stroke-linecap="round"/>';
 const mouthShapes={idle:'<path d="M249 273 Q268 286 288 266" fill="none" stroke="#8a4b37" stroke-width="5" stroke-linecap="round"/>',small:'<path d="M250 270 Q268 277 287 260 Q287 285 270 288 Q255 288 250 270Z" fill="#9d3f31"/><path d="M256 281 Q268 274 282 277 Q278 288 267 288 Q259 287 256 281Z" fill="#ffad9c"/>',big:'<path d="M242 266 Q269 277 296 249 Q300 284 278 296 Q251 304 242 266Z" fill="#a74632"/><path d="M251 283 Q261 277 269 280 Q279 272 290 279 Q284 295 269 296 Q257 297 251 283Z" fill="#ff9f90"/><path d="M270 280 Q273 283 273 286" fill="none" stroke="#d86d66" stroke-width="2" stroke-linecap="round"/>',sad:'<path d="M249 280 Q266 267 286 273" fill="none" stroke="#8a4b37" stroke-width="4.5" stroke-linecap="round"/>',sorry:'<path d="M254 276 Q268 267 283 272" fill="none" stroke="#87513f" stroke-width="4.5" stroke-linecap="round"/>'};
 function pose(face='idle',wave=false,gesture=''){
  clearTimeout(waveTimer);guide.classList.remove('waving','giving');guide.dataset.face=face;
  let closed=['greet','closedSmile','farewell'].includes(face)||(face==='excited'&&gesture==='map');
  eyes.innerHTML=closed?smileEyes:eye(204,250,-15)+eye(318,220,-15);
  mouth.innerHTML=mouthShapes[face==='greet'?'big':face==='excited'||face==='happy'?'small':face==='sad'?'sad':face==='sorry'?'sorry':'idle'];
  if(gesture==='map'||gesture==='card'){guide.classList.add('giving');waveTimer=setTimeout(()=>guide.classList.remove('giving'),850)}
  if(wave){guide.classList.add('waving');waveTimer=setTimeout(()=>{guide.classList.remove('waving');if(gesture==='farewell')pose('idle');},gesture==='farewell'?1050:1450)}
 }
 function layout(){if(current!=='map')return;let im=$('mapImage').getBoundingClientRect(),stage=$('stage').getBoundingClientRect();for(const r of regions){let el=document.querySelector(`[data-region="${r.id}"]`);if(!el)continue;el.style.left=(im.left-stage.left+im.width*r.px)+'px';el.style.top=(im.top-stage.top+im.height*r.py)+'px';el.style.setProperty('--label-width',Math.max(70,im.width*.143)+'px')}}
 function setScene(scene,id){current=scene;$('mapArt').hidden=scene!=='map';$('visitorArt').hidden=scene!=='center';$('animalArt').hidden=scene!=='animal';if(scene==='animal'){$('animalImage').src='assets/'+id+'.webp';$('animalImage').alt=regions.find(r=>r.id===id).name+' 的微縮場景';}requestAnimationFrame(layout)}
 function hit(x,y){if(current!=='map')return null;let im=$('mapImage').getBoundingClientRect(),st=$('stage').getBoundingClientRect();let u=(x+st.left-im.left)/im.width,v=(y+st.top-im.top)/im.height;return regions.find(r=>Math.abs(u-r.hit[0])<r.hit[2]&&Math.abs(v-r.hit[1])<r.hit[3])?.id||null}
 new ResizeObserver(layout).observe($('stage'));$('mapImage').addEventListener('load',layout);
 window.WanderScene={regions,setScene,pose,hit,highlight,mode:'2.5D'};
})();
