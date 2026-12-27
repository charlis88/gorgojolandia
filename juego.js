import * as T from 'three';import {GLTFLoader} from './lib/GLTFLoader.js';import * as C from './lib/cannon-es.js';
const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const TEST=new URLSearchParams(location.search).has('test');
// ---------- pantalla
const ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:TEST});
ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.18;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.03,300);cam.rotation.order='YXZ';sc.add(cam);
function tam(){const w=innerWidth,h=innerHeight;ren.setPixelRatio(TEST?1:Math.min(devicePixelRatio,1.75));ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?68:56;cam.updateProjectionMatrix();$('bugs').width=w;$('bugs').height=h}addEventListener('resize',tam);tam();
sc.fog=new T.FogExp2(0xb3a898,.009);
const sol=new T.DirectionalLight(0xffe2bd,3.1);sol.position.set(-5,11,9);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-9,right:9,top:12,bottom:-12,near:.5,far:45});sol.shadow.bias=-.0004;sol.shadow.normalBias=.02;sc.add(sol,sol.target);
sc.add(new T.HemisphereLight(0xdfe4ea,0x7a6550,.95));
// ---------- carga con progreso
const PESO={},LLE={};const F=['vieja.glb','boina.glb','brazo.glb','pierna.glb','moto.glb','mango.glb','caja.glb','telefono.glb','aceite.glb','arroz.glb','curada.jpg','f1.jpg','f2.jpg','f3.jpg','f4.jpg','asfalto.jpg','acera.jpg','avila.jpg','mata.webp'];
const TOT=11082177;let baj=0;const blob={};
async function baja(f){const r=await fetch(f);if(!r.ok)throw Error(f);const rd=r.body.getReader(),p=[];for(;;){const{done,value}=await rd.read();if(done)break;p.push(value);baj+=value.length;$('go').textContent='Cargando '+Math.min(99,Math.round(baj/TOT*100))+'%'}blob[f]=new Blob(p)}
const gl=new GLTFLoader();const glb=async f=>(await gl.parseAsync(await blob[f].arrayBuffer(),''));
async function tex(f,rep,srgb=true){const t=await new T.TextureLoader().loadAsync(URL.createObjectURL(blob[f]));if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t}
// ---------- sonido
let AC,gan;const son={};async function audio(){if(AC){AC.resume();return}AC=new (window.AudioContext||webkitAudioContext)();gan=AC.createGain();gan.gain.value=.9;gan.connect(AC.destination);
 await Promise.all(['splat','zombi','marcar','aire','ambiente','botella','suspiro','motos','caja','golpe','bichos'].map(async n=>{try{son[n]=await AC.decodeAudioData(await(await fetch('snd/'+n+'.mp3')).arrayBuffer())}catch(e){}}));toca('ambiente',{v:.3,loop:true})}
function toca(n,{v=1,r=1,at=0,d,loop,x}={}){if(!AC||!son[n])return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=son[n];s.playbackRate.value=r;s.loop=!!loop;g.gain.value=v;let o=s.connect(g);if(x!==undefined&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=cl(x,-1,1);o=o.connect(p)}o.connect(gan);s.start(0,at,d);if(d)g.gain.setTargetAtTime(0,AC.currentTime+Math.max(0,d-.25),.08);return{para(){g.gain.setTargetAtTime(0,AC.currentTime,.06);try{s.stop(AC.currentTime+.4)}catch(e){}}}}
const gru=[[0,3],[4,3],[8,3.2],[12,3],[16,3],[20,3],[26,3],[29.5,2.6]];function gruñe(v=.6){const g=gru[R(gru.length)|0];toca('zombi',{at:g[0],d:g[1],v:v*cl(6/(dist()+2),.25,1),r:R(.94,1.05)})}
// ---------- física de objetos sueltos
const W=new C.World({gravity:new C.Vec3(0,-9.82,0)});W.allowSleep=true;W.defaultContactMaterial.friction=.5;W.defaultContactMaterial.restitution=.28;W.solver.iterations=12;
{const p=new C.Body({mass:0,shape:new C.Plane()});p.quaternion.setFromEuler(-Math.PI/2,0,0);W.addBody(p);for(const s of[-1,1]){const a=new C.Body({mass:0,shape:new C.Box(new C.Vec3(.85,.08,40))});a.position.set(s*4.55,.08,-14);W.addBody(a);const w=new C.Body({mass:0,shape:new C.Box(new C.Vec3(1,5,40))});w.position.set(s*6.4,5,-14);W.addBody(w)}}
const cuer=[];const DEB=[];
function suelta(mesh,shape,mass,pos,q,vel,ang,op={}){sc.add(mesh);const b=new C.Body({mass,shape,linearDamping:.05,angularDamping:op.ad??.15,allowSleep:true,sleepSpeedLimit:.15});b.position.set(pos.x,pos.y,pos.z);if(q)b.quaternion.set(q.x,q.y,q.z,q.w);b.velocity.set(vel.x,vel.y,vel.z);b.angularVelocity.set(ang.x,ang.y,ang.z);W.addBody(b);const o={mesh,b,t:0,prev:pos.clone(),...op};
 b.addEventListener('collide',e=>{const v=Math.abs(e.contact.getImpactVelocityAlongNormal());if(o.choca)o.choca(v,e)});cuer.push(o);return o}
function quita(o){W.removeBody(o.b);sc.remove(o.mesh);const i=cuer.indexOf(o);if(i>=0)cuer.splice(i,1)}
// ---------- escena
const M={};let calle;
function sombra(o,c=true,r=true){o.traverse(m=>{if(m.isMesh){m.castShadow=c;m.receiveShadow=r}});return o}
function norma(g,alto,eje='y'){const o=g.scene;const b=new T.Box3().setFromObject(o),s=b.getSize(V()),c=b.getCenter(V());const k=alto/s[eje];const w=new T.Group();o.position.sub(c);const w2=new T.Group();w2.add(o);w2.scale.setScalar(k);w.add(w2);w.userData.s=s.multiplyScalar(k);return sombra(w)}
async function mundo(){
 const [f1,f2,f3,f4]=await Promise.all(['f1.jpg','f2.jpg','f3.jpg','f4.jpg'].map(f=>tex(f)));
 const mf=[f1,f2,f3,f4].map(t=>new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:2.2,roughness:.93}));
 const lad=new T.MeshStandardMaterial({color:0x8a7263,roughness:1}),hor=new T.MeshStandardMaterial({color:0x8d8880,roughness:1});
 const cont=(w,h,d,x,y,z,m,ry=0)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.rotation.y=ry;b.castShadow=b.receiveShadow=true;sc.add(b);return b};
 const L=[[0,2,3,-1,1,0,3,2,0,1],[3,0,2,1,0,2,3,1,0,2]];
 L.forEach((s,k)=>{const sg=k?1:-1;s.forEach((n,i)=>{const z=8-i*5;if(n<0)return;const re=[0,.22,.08,.3][(i*7+k*3)%4],x=sg*(5.4+re),e=1+((i*5+k)%3)*.05,H=6.67*e;
   const m=[lad,lad,hor,hor,lad,lad];const b=new T.Mesh(new T.BoxGeometry(5,H,4),[lad,lad,hor,hor,mf[n],lad]);b.position.set(x+sg*2,H/2,z);b.rotation.y=-sg*Math.PI/2;b.castShadow=b.receiveShadow=true;sc.add(b);
   cont(.35,.16,5.04,x+sg*.02,H+.04,z,hor);if(i%2)cont(.5,.18,1.1,x-sg*.2,.24,z+(n==0?1.05:-.5),hor);
   if((i+k)%3==0){const t=new T.Mesh(new T.CylinderGeometry(.55,.6,1.1,20),new T.MeshStandardMaterial({color:0x2d5f8e,roughness:.6}));t.position.set(x+sg*1.4,H+.6,z+1);t.castShadow=true;sc.add(t)}
   if((i*3+k)%4==1){const a=new T.Mesh(new T.PlaneGeometry(2.4,1.1),new T.MeshStandardMaterial({color:0x9b8f80,metalness:.4,roughness:.65,side:2}));a.position.set(x-sg*.45,2.95,z);a.rotation.set(-Math.PI/2,0,0);a.rotation.order='ZXY';a.rotation.set(-Math.PI/2,sg*.28,Math.PI/2*0);a.scale.set(.45,2.1,1);a.castShadow=true;sc.add(a)}})});
 const asf=await tex('asfalto.jpg',[2.2,18]);const road=new T.Mesh(new T.PlaneGeometry(7.6,62),new T.MeshStandardMaterial({map:asf,bumpMap:asf,bumpScale:1.6,roughness:.9,color:0xd6d0c8}));road.rotation.x=-Math.PI/2;road.position.z=-14;road.receiveShadow=true;sc.add(road);
 const ac=await tex('acera.jpg',[30,1]);ac.repeat.set(1,35);const ma=new T.MeshStandardMaterial({map:ac,bumpMap:ac,bumpScale:1.5,roughness:.95});
 for(const s of[-1,1]){const a=cont(1.75,.16,62,s*4.6,.08,-14,ma);cont(.16,.17,62,s*3.74,.085,-14,hor);
  const g=document.createElement('canvas');g.width=64;g.height=4;const x=g.getContext('2d'),gr=x.createLinearGradient(0,0,64,0);gr.addColorStop(s<0?0:1,'rgba(20,14,8,.65)');gr.addColorStop(s<0?1:0,'rgba(20,14,8,0)');x.fillStyle=gr;x.fillRect(0,0,64,4);const p=new T.Mesh(new T.PlaneGeometry(.9,62),new T.MeshBasicMaterial({map:new T.CanvasTexture(g),transparent:true,depthWrite:false}));p.rotation.x=-Math.PI/2;p.position.set(s*3.22,.006,-14);sc.add(p)}
 cont(14,1,.25,0,.5,-43,hor);cont(14,1,.25,0,.5,12,hor);
 // mata de mango en el solar
 const mt=await tex('mata.webp');const mm=new T.MeshStandardMaterial({map:mt,alphaTest:.45,side:2,roughness:.9});cont(.22,1.5,5,-5.6,.75,-7,mf[0].clone()).material=new T.MeshStandardMaterial({map:await (async()=>{const t=f1.clone();t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.24,.12);t.offset.set(.5,.44);t.needsUpdate=true;return t})(),roughness:1});cont(6,.1,5,-8.5,.02,-7,lad);
 for(const r of[Math.PI/2-.5,.35]){const p=new T.Mesh(new T.PlaneGeometry(7.6,7.6),mm);p.position.set(-7.3,3.45,-7);p.rotation.y=r;p.castShadow=true;p.receiveShadow=true;p.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:mt,alphaTest:.45});sc.add(p)}
 cont(.2,6,5,-11,3,-7,mf[0]);
 // cables y postes
 const mc=new T.MeshStandardMaterial({color:0x17130f,roughness:.8});const pos=[];for(const z of[4,-10,-24,-38])for(const s of[1]){const p=new T.Mesh(new T.CylinderGeometry(.09,.13,7.6,12),new T.MeshStandardMaterial({color:0x7d776e,roughness:1}));p.position.set(s*3.95,3.8,z);p.castShadow=true;sc.add(p);pos.push(V(s*3.95,7.2,z))}
 const cab=(a,b,f)=>{const m=a.clone().lerp(b,.5);m.y-=f;const t=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a,m,b),20,.013,5),mc);sc.add(t)};
 for(let i=0;i<3;i++)for(let k=0;k<4;k++)cab(pos[i].clone().add(V(-.12*k,-.22*k,0)),pos[i+1].clone().add(V(-.12*k,-.22*k,0)),.7+k*.2);
 pos.forEach((p,i)=>{cab(p,V(-5.4,5.6+R(.8),p.z-R(4)),.8);cab(p,V(5.4,5.3,p.z+R(3)),.3);cab(p.clone().add(V(0,-.3,0)),V(-5.4,5.1,p.z+2+R(3)),1)});
 // moto
 const mo=norma(await glb('moto.glb'),1.9,'x');mo.position.set(4.35,.16+mo.userData.s.y/2,-9.2);mo.rotation.y=Math.PI/2+.25;sc.add(mo);const mo2=mo.clone();mo2.position.set(-4.4,.16+mo.userData.s.y/2,-17);mo2.rotation.y=-Math.PI/2+.2;sc.add(mo2);
 // cielo con El Ávila
 const av=await tex('avila.jpg');av.wrapS=T.MirroredRepeatWrapping;
 const cie=new T.Mesh(new T.SphereGeometry(140,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:av}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D t;varying vec3 d;void main(){vec3 n=normalize(d);float az=atan(n.x,-n.z)/6.28318;float el=asin(n.y);float v=el>0.?.40+.595*(1.-exp(-el*1.75)):.40+el*1.05;vec3 c=texture2D(t,vec2(az*3.+.5,clamp(v,.0,.995))).rgb;vec3 z=vec3(.42,.42,.45);c=mix(c,z,smoothstep(.75,1.3,el));c*=1.12;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));sc.add(cie);
 const pm=new T.PMREMGenerator(ren);const e2=new T.Scene();const c2=cie.clone();e2.add(c2);const pi=new T.Mesh(new T.CircleGeometry(100,24),new T.MeshBasicMaterial({color:0x5c554d}));pi.rotation.x=-Math.PI/2;pi.position.y=-1.6;e2.add(pi);sc.environment=pm.fromScene(e2,0,.1,300).texture;sc.environmentIntensity=.75}
// ---------- la Vieja Mardita
const E={};const SP=24;
const hueso={};const defs=[// nombre, fin, radio, 1/I, k, c, max
 ['Spine02','Spine',.21,1.1,70,7,.5],['Spine','neck',.17,1.5,75,7.5,.55],['neck','Head',.07,3,90,9,.5],['Head','head_end',.115,9,95,8,.95],
 ['LeftArm','LeftForeArm',.07,3.6,60,6,1.3],['LeftForeArm','LeftHand',.055,6,60,6,1.3],['LeftHand','LeftHand_End',.05,14,70,7,1.1],
 ['RightArm','RightForeArm',.07,3.6,60,6,1.3],['RightForeArm','RightHand',.055,6,60,6,1.3],['RightHand','RightHand_End',.05,14,70,7,1.1],
 ['LeftUpLeg','LeftLeg',.115,1.9,75,7,.9],['LeftLeg','LeftFoot',.075,3.4,62,6,1.25],['LeftFoot','LeftToe_end',.055,9,80,7,.8],
 ['RightUpLeg','RightLeg',.115,1.9,75,7,.9],['RightLeg','RightFoot',.075,3.4,62,6,1.25],['RightFoot','RightToe_end',.055,9,80,7,.8]];
let uni;
async function persona(){
 const g=await glb('vieja.glb');E.root=new T.Group();E.root.add(g.scene);sc.add(E.root);sombra(g.scene);
 g.scene.traverse(o=>{if(o.isBone)hueso[o.name]=o;if(o.isSkinnedMesh){E.mesh=o;o.frustumCulled=false}});
 E.mix=new T.AnimationMixer(g.scene);E.ac={};g.animations.forEach(a=>{if(a.name!='caminar')a.tracks=a.tracks.filter(t=>1);E.ac[a.name]=E.mix.clipAction(a)});
 const cu=await tex('curada.jpg');cu.flipY=false;
 uni={uSp:{value:Array.from({length:SP},()=>new T.Vector4(0,-9,0,.001))},uCu:{value:0},tCu:{value:cu}};
 const m=E.mesh.material;m.envMapIntensity=.9;m.metalness=0;m.metalnessMap=null;m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vB;uniform vec4 uSp[${SP}];uniform float uCu;uniform sampler2D tCu;float mg=0.;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
  .replace('#include <map_fragment>',`#include <map_fragment>
{float m=smoothstep(0.,.3,uCu*2.1-(1.62-vB.y)-n3(vB*14.)*.18);vec3 cu=texture2D(tCu,vMapUv).rgb;diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.74,.77,.69),cu*vec3(.93,.86,.8),m);
float a=n3(vB*55.),b=n3(vB*130.);for(int i=0;i<${SP};i++){vec4 s=uSp[i];vec3 d=vB-s.xyz;if(dot(d,d)>.09)continue;float q=length(d)/s.w+(a-.5)*.75+(b-.5)*.25;float k=smoothstep(1.,.86,q);
 if(d.y<0.){float dr=length(d.xz)+abs(n3(vec3(vB.xz*70.,s.x*9.))-.5)*.02;k=max(k,smoothstep(.016,.007,dr)*smoothstep(-s.w*(2.2+2.*h3(s.xyz*9.)),-s.w*1.2,d.y));}
 k=max(k,smoothstep(.93,.97,n3(vB*95.+s.xyz*20.))*smoothstep(s.w*2.4,s.w,length(d)));mg=max(mg,k);}
vec3 pulpa=mix(vec3(.80,.27,.006),vec3(.95,.52,.03),n3(vB*38.+4.));pulpa*=.55+.5*a+.15*b;diffuseColor.rgb=mix(diffuseColor.rgb,pulpa,mg*.93);}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(max(roughnessFactor,.55),.2,mg);')};
 // vértices por hueso, en reposo
 const p=E.mesh.geometry.attributes.position,si=E.mesh.geometry.attributes.skinIndex,sw=E.mesh.geometry.attributes.skinWeight,sk=E.mesh.skeleton;E.vh={};
 for(let i=0;i<p.count;i++){let b=0,w=0;for(let k=0;k<4;k++){const x=sw.getComponent(i,k);if(x>w){w=x;b=si.getComponent(i,k)}}(E.vh[sk.bones[b].name]??=[]).push(i)}
 E.inv={};sk.bones.forEach((b,i)=>E.inv[b.name]=sk.boneInverses[i]);
 E.res=defs.map(d=>({n:d[0],f:d[1],r:d[2],ii:d[3],k:d[4],c:d[5],mx:d[6],b:hueso[d[0]],e:hueso[d[1]],th:V(),w:V()}));E.rp=Object.fromEntries(E.res.map(r=>[r.n,r]));
 // accesorios
 M.boina=norma(await glb('boina.glb'),.335,'x');M.caja=norma(await glb('caja.glb'),.35,'x');M.tel=norma(await glb('telefono.glb'),.118);M.aceite=norma(await glb('aceite.glb'),.3);M.arroz=norma(await glb('arroz.glb'),.25);M.mango=norma(await glb('mango.glb'),.125);
 for(const o of[M.boina,M.caja])o.traverse(m=>{if(m.isMesh){m.material.metalness=0;m.material.metalnessMap=null;m.material.roughness=1}});
 E.az=[new T.Group(),new T.Group(),new T.Group()]}
// pone un objeto en un hueso usando coordenadas de la pose de reposo
function cuelga(o,h,p,e){const m=new T.Matrix4().compose(p,new T.Quaternion().setFromEuler(e),V(1,1,1)).premultiply(E.inv[h]);m.decompose(o.position,o.quaternion,o.scale);hueso[h].add(o)}
const BOI=[V(.012,1.592,.012),new T.Euler(-.12,0,-.14)],TEL=[V(.012,1.222,.112),new T.Euler(-.3,0,.07)];
const CAJ=[V(.215,1.005,.235),new T.Euler(-.12,.18,-.03)];
function reset(){[...cuer].forEach(quita);sc.remove(E.trash);[M.boina,M.caja,M.tel].forEach(o=>o.removeFromParent());
 E.res.forEach(r=>{r.th.set(0,0,0);r.w.set(0,0,0)});uni.uSp.value.forEach(s=>s.set(0,-9,0,.001));uni.uCu.value=0;E.isp=0;
 cuelga(M.boina,'Head',...BOI);cuelga(M.tel,'Spine',...TEL);cuelga(M.caja,'Spine01',...CAJ);
 Object.assign(E,{boina:true,agarre:100,tel:'pecho',caja:true,cajaV:3,st:'',t:0,v:V(),em:V(),yaw:0,cu:0,cdT:2,cdC:9,fall:0,wb:1,llam:0,baja:0,suelo:null,cur:null,pasos:0});
 E.root.position.set(.3,0,-15);E.root.rotation.set(0,0,0);E.mix.stopAllAction();E.cur=null;pon('caminar',{fade:0});E.st='camina';
 J.p.set(0,1.6,0);J.yaw=0;J.pit=-.03;J.gv=0;J.fin=false;J.v.set(0,0,0);J.sac=0;bugs.length=0;dec.forEach(d=>d.visible=false);gor.forEach(g=>g.on=0);man.length=0;$('boi').classList.remove('cae');
 const h=location.hash.slice(1);if(h){E.root.position.z=-4.2;if(h=='telefono'){E.cdC=.3;E.cdT=9}if(h=='comida')E.cdT=.2;if(h=='boina')E.cdT=E.cdC=6}}
function pon(n,{fade=.25,from=0,sp=1,loop=true}={}){const a=E.ac[n];if(E.cur===a&&loop)return;a.reset();a.setLoop(loop?T.LoopRepeat:T.LoopOnce,1/0);a.clampWhenFinished=true;a.time=from;a.setEffectiveTimeScale(sp);a.setEffectiveWeight(1);a.play();if(E.cur&&E.cur!==a){E.cur.crossFadeTo(a,fade,false)}E.cur=a}
const dist=()=>Math.hypot(E.root.position.x-J.p.x,E.root.position.z-J.p.z);
// ---------- jugador
const J={p:V(0,1.6,0),yaw:0,pit:0,gv:0,v:V(),sac:0,sacv:0,kick:-1,push:-1,arm:-1,jug:false,rol:0};
const vm=new T.Group(),lv=new T.Group();cam.add(vm,lv);let manoM;
async function manos(){const b=norma(await glb('brazo.glb'),.46,'x');const X=V(-.3,.42,-.86).normalize(),Z=V(-.62,.66,.42);Z.addScaledVector(X,-Z.dot(X)).normalize();const Y=V().crossVectors(X,Z);
 const m=new T.Matrix4().makeBasis(X,Y,Z);const g=new T.Group();g.matrixAutoUpdate=false;g.matrix.copy(m);g.add(b);vm.add(g);manoM=M.mango.clone();manoM.position.set(.135,.052,.062);manoM.rotation.set(.3,.2,1.2);g.add(manoM);b.traverse(o=>{if(o.isMesh){o.castShadow=false;o.material.metalness=0;o.material.metalnessMap=null;o.material.color.set(0xe6c0a2)}});manoM.traverse(o=>o.castShadow=false);J.hand=manoM;
 const b2=g.clone();const e=new T.Group();e.add(b2);J.iz=e;e.scale.x=-1;b2.children[1].visible=false;b2.matrixAutoUpdate=false;b2.matrix.copy(m);e.visible=false;cam.add(e);
 const p=norma(await glb('pierna.glb'),.85);p.traverse(o=>{if(o.isMesh)o.castShadow=false});const q=new T.Group();q.rotation.x=1.35;q.add(p);p.rotation.y=Math.PI;q.rotation.set(-1.28,0,0);p.rotation.y=0;q.scale.set(1,1,1);lv.add(q);J.pq=q;lv.visible=false}
const man=[];// mangos en vuelo
function apunta(x,y){const n=new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2);const rc=new T.Raycaster();rc.setFromCamera(n,cam);const o=rc.ray.origin,d=rc.ray.direction;const h=barre(o,o.clone().addScaledVector(d,30),.03);if(h)return h.p;
 let t=30;if(d.y<0)t=Math.min(t,-o.y/d.y);if(Math.abs(d.x)>1e-3)t=Math.min(t,((d.x>0?5.4:-5.4)-o.x)/d.x);return o.clone().addScaledVector(d,t)}
function lanza(x,y){if(!J.jug||J.fin||J.arm>=0)return;J.arm=0;J.salio=0;J.tiro=[x,y];toca('aire',{v:.5,r:R(.95,1.1)})}
function sale(){const de=J.hand.getWorldPosition(V());const a=apunta(...J.tiro);const D=a.distanceTo(de),v=17,t=Math.max(.05,D/v);const ve=a.clone().sub(de).divideScalar(t);ve.y+=.5*9.82*t;const m=M.mango.clone();sombra(m);const q=J.hand.getWorldQuaternion(new T.Quaternion());
 const o=suelta(m,new C.Sphere(.052),.35,de,q,ve,V(R(-9,-4),R(-3,3),R(-3,3)),{mango:true,choca(vv,e){if(vv>5&&!o.roto){o.roto=true;const c=e.contact,p=o.b.position;const N=V(c.ni.x,c.ni.y,c.ni.z);if(e.body===c.bi)N.negate();N.negate();if(e.body.mass==0){mancha(V(p.x,p.y,p.z).addScaledVector(N,-.045),N,R(.28,.42));pulpa(V(p.x,p.y,p.z),N.clone().multiplyScalar(2),10)}toca('splat',{v:.5,r:R(.95,1.15)})}}});o.b.linearDamping=.02;man.push(o)}
// distancia mínima entre el recorrido y cada parte del cuerpo
const _a=V(),_b=V(),_u=V(),_w=V(),_d=V();
function seg(p,q,a,b){_u.subVectors(q,p);_w.subVectors(b,a);_d.subVectors(p,a);const A=_u.dot(_u),B=_u.dot(_w),Cc=_w.dot(_w),D=_u.dot(_d),e=_w.dot(_d);const den=A*Cc-B*B;let s=den>1e-9?cl((B*e-Cc*D)/den,0,1):0,t=Cc>1e-9?(A*0+B*s+e)/Cc:0;t=cl(t,0,1);s=A>1e-9?cl((B*t-D)/A,0,1):0;const P=p.clone().addScaledVector(_u,s),Q=a.clone().addScaledVector(_w,t);return{s,d:P.distanceTo(Q),P,Q}}
function barre(p,q,r){let be=null;const L=p.distanceTo(q)||1;const pr=(n,a,b,rr)=>{const h=seg(p,q,a,b);if(h.d<rr+r){const s=h.s-Math.sqrt(Math.max(0,(rr+r)**2-h.d*h.d))/L*.8;if(!be||s<be.s)be={n,s,p:p.clone().lerp(q,cl(s,0,1)),e:h.Q}}};
 if(!E.root)return null;for(const o of E.res)pr(o.n,o.b.getWorldPosition(_a).clone(),o.e.getWorldPosition(_b).clone(),o.r);
 if(E.boina){const c=M.boina.getWorldPosition(V());pr('boina',c.clone().add(V(-.08,.02,0)),c.clone().add(V(.08,.02,0)),.105);if(be&&be.n=='Head'&&be.p.y>c.y-.075)be.n='boina'}
 if(E.caja){const c=M.caja.getWorldPosition(V());pr('caja',c.clone().add(V(-.1,0,0)),c.clone().add(V(.1,0,0)),.15)}
 if(E.tel!='suelo'){const c=M.tel.getWorldPosition(V());pr('tel',c,c.clone().add(V(0,.02,0)),E.tel=='mano'?.085:.045)}return be}
const CAD={Head:['neck','Spine','Spine02'],neck:['Spine','Spine02'],Spine:['Spine02'],Spine02:[],LeftHand:['LeftForeArm','LeftArm','Spine'],LeftForeArm:['LeftArm','Spine'],LeftArm:['Spine','Spine02'],RightHand:['RightForeArm','RightArm','Spine'],RightForeArm:['RightArm','Spine'],RightArm:['Spine','Spine02'],LeftFoot:['LeftLeg','LeftUpLeg','Spine02'],LeftLeg:['LeftUpLeg','Spine02'],LeftUpLeg:['Spine02'],RightFoot:['RightLeg','RightUpLeg','Spine02'],RightLeg:['RightUpLeg','Spine02'],RightUpLeg:['Spine02']};
function empuje(n,p,Jv,g=1){let f=g;for(const k of[n,...CAD[n]]){const r=E.rp[k];const jo=r.b.getWorldPosition(V());const br=p.clone().sub(jo).addScaledVector(r.e.getWorldPosition(_b).sub(jo),.4);const ta=br.cross(Jv).multiplyScalar(r.ii*f*1.9);r.w.add(ta);f*=.55}
 E.em.x+=Jv.x*.075*g;E.em.z+=Jv.z*.075*g;if(/Leg|Foot/.test(n)){E.fall=Math.max(E.fall,1);E.pn=n[0]}}
function pinta(n,p,dir,r){// lleva el golpe a la pose de reposo y busca la piel o tela más cercana
 let h=n;const cand=n=='Spine02'||n=='Spine'?['Spine02','Spine01','Spine','Hips','LeftShoulder','RightShoulder']:[n.replace('Foot','ToeBase'),n];let me=1e9,mi=-1;const at=E.mesh.geometry.attributes.position;
 for(const c of cand){if(!E.vh[c])continue;const M4=new T.Matrix4().copy(E.inv[c]).invert().multiply(new T.Matrix4().copy(hueso[c].matrixWorld).invert());const o=p.clone().addScaledVector(dir,-.25).applyMatrix4(M4),q=p.clone().applyMatrix4(M4),d=q.clone().sub(o).normalize();
  for(const i of E.vh[c]){_a.fromBufferAttribute(at,i).sub(o);const t=_a.dot(d);const l=Math.sqrt(Math.max(0,_a.lengthSq()-t*t));const s=l*3+t;if(s<me){me=s;mi=i}}}
 if(mi>=0){_a.fromBufferAttribute(at,mi);uni.uSp.value[E.isp++%SP].set(_a.x,_a.y,_a.z,r)}}
function golpea(o,h){const v=V(o.b.velocity.x,o.b.velocity.y,o.b.velocity.z),d=v.clone().normalize(),Jv=v.clone().multiplyScalar(.35);o.roto=true;o.toc=true;
 toca('splat',{v:1,r:R(.9,1.1),x:h.p.x/4});toca('golpe',{v:.45,r:1.2});pulpa(h.p,d.clone().multiplyScalar(-2.2).add(V(0,1.2,0)),16);
 o.b.velocity.set(-v.x*.12+R(-.6,.6),R(.2,1),-v.z*.12);o.mesh.scale.set(1.1,.72,1.05);o.b.position.set(h.p.x-d.x*.05,h.p.y,h.p.z-d.z*.05);
 if(E.st=='curada'||E.st=='cura'){pinta(h.n in E.rp?h.n:'Spine',h.p,d,.05);empuje(h.n in E.rp?h.n:'Spine',h.p,Jv,.6);return}
 dale(h.n,h.p,d,Jv,true)}
function dale(n,p,d,Jv,mango){
 if(n=='boina'){empuje('Head',p,Jv);afloja(mango?55:40,Jv);if(E.boina&&R()<.7)gruñe(.8);return}
 if(n=='tel'){if(mango)pinta(E.tel=='mano'?'RightHand':'Spine',p,d,.045);empuje(E.tel=='mano'?'RightHand':'Spine',p,Jv);suTel(Jv);return}
 if(n=='caja'){empuje('LeftForeArm',p,Jv,.8);empuje('Spine',p,Jv,.4);E.cajaV--;if(E.cajaV<=0)suCaja(Jv);else{comida(M.caja.getWorldPosition(V()).add(V(0,.2,.05)),V(R(-.6,.6),2,1),0);aviso('¡Dale otra vez a la caja!')}return}
 if(mango)pinta(n,p,d,/Spine/.test(n)?R(.075,.095):/Head/.test(n)?.05:R(.055,.07));empuje(n,p,Jv);
 if(n=='Head'&&E.boina){afloja(mango?28:20,Jv);if(!E.boina)return}
 if(E.tel=='mano'&&/RightHand|RightForeArm/.test(n)){suTel(Jv);return}
 if(R()<.6)gruñe(.8);if(E.st=='lanza'&&E.item&&/Right(Arm|Fore|Hand)/.test(n)){soltarItem(Jv);irA('camina')}}
function afloja(k,Jv){E.agarre-=k;if(E.agarre<=0){tumba(Jv);return}M.boina.rotateZ(.006*k*(Jv.x<0?1:-1)*(R()<.5?1:.6));M.boina.rotateX(-.004*k);M.boina.position.y+=.0003*k;aviso(E.agarre<50?'¡Ya casi se le cae la boina!':'Se le aflojó la boina')}
function mundoDe(o){const p=o.getWorldPosition(V()),q=o.getWorldQuaternion(new T.Quaternion());o.removeFromParent();o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);const w=new T.Group();w.add(o);return[w,p,q]}
function cajaS(o){const s=o.userData.s;return new C.Box(new C.Vec3(s.x/2,s.y/2,s.z/2))}
function tumba(Jv){if(!E.boina)return;E.boina=false;const[w,p,q]=mundoDe(M.boina);const s=M.boina.userData.s;suelta(w,new C.Box(new C.Vec3(s.x*.42,s.y*.3,s.z*.42)),.12,p.add(V(0,.05,0)),q,V(Jv.x*.55+R(-.4,.4),2.6,Jv.z*.42),V(R(1,2.2),R(9,14)*(R()<.5?-1:1),R(-1.5,1.5)),{ad:.3});
 if(E.tel=='mano')suTel(V(0,0,-1));if(E.item)soltarItem(V());enjambre(hueso.Head.getWorldPosition(V()).add(V(0,.2,0)),60);toca('bichos',{v:.8,d:5,at:3});irA('cura');J.lento=.9;aviso('¡Se desgorgorizó!',3)}
function suTel(Jv){if(E.tel=='suelo')return;E.tel='suelo';E.llam=0;const[w,p,q]=mundoDe(M.tel);E.suelo=suelta(w,cajaS(M.tel),.1,p.add(V(0,.02,.05)),q,V(Jv.x*.3+R(-.5,.5),1.9,Math.max(-1.6,Jv.z*.22)),V(R(-9,9),R(-9,9),R(-9,9)),{choca(v){if(v>1)toca('botella',{v:.3,r:1.9})}});paraMarca();if(E.st!='cura'&&E.boina){irA('busca');aviso('¡Le tumbaste el vergatario!')}}
function suCaja(Jv){E.caja=false;const[w,p,q]=mundoDe(M.caja);suelta(w,cajaS(M.caja),1.6,p.add(V(0,0,.05)),q,V(Jv.x*.14,.6,Jv.z*.08),V(R(-3,3),R(-2,2),R(-3,3)),{choca(v){if(v>1.2)toca('caja',{v:.8})}});for(let i=0;i<4;i++)comida(p.clone().add(V(R(-.12,.12),.28+i*.1,R(-.05,.15))),V(R(-1,1),R(.8,2),R(.2,1.4)),i%2);enjambre(p,16);if(E.st!='cura')aviso('¡Se le cayó la caja!')}
function comida(p,v,k,op={}){const s=k?M.arroz:M.aceite,m=s.clone();sombra(m);const o=suelta(m,k?cajaS(s):new C.Cylinder(.045,.045,.29,10),.9,p,new T.Quaternion().setFromEuler(new T.Euler(R(3),R(3),R(3))),v,V(R(-8,8),R(-3,3),R(-8,8)),{com:true,k,...op,choca(vv,e){if(vv>1.2)toca(k?'golpe':'botella',{v:cl(vv/7,.15,.8),r:R(.9,1.1)});if(vv>4&&!o.rev){o.rev=true;const q=V(o.b.position.x,.012,o.b.position.z);enjambre(q.clone().setY(.1),12);if(!k)charco(q)}}});return o}
function soltarItem(Jv){const it=E.item;E.item=null;const p=it.o.getWorldPosition(V());it.o.removeFromParent();comida(p,V(R(-1,1),1,.5),it.k)}
// ---------- manchas, pulpa y gorgojos
function lienzo(f){const c=document.createElement('canvas');c.width=c.height=256;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const tMan=lienzo(x=>{const g=(px,py,r)=>{const q=x.createRadialGradient(px,py,0,px,py,r);q.addColorStop(0,'rgba(255,190,40,1)');q.addColorStop(.75,'rgba(238,146,14,.97)');q.addColorStop(1,'rgba(214,116,6,0)');x.fillStyle=q;x.beginPath();x.arc(px,py,r,0,7);x.fill()};g(128,128,54);for(let i=0;i<70;i++){const a=R(6.28),d=R(30,118);g(128+Math.cos(a)*d,128+Math.sin(a)*d,R(2,17)*(1.25-d/118))}});
const tAc=lienzo(x=>{x.fillStyle='rgba(120,80,8,.6)';for(let i=0;i<26;i++){const a=R(6.28),d=R(62);x.beginPath();x.ellipse(128+Math.cos(a)*d,128+Math.sin(a)*d,R(20,52),R(18,40),a,0,7);x.fill()}});
const dec=[];let idc=0;for(let i=0;i<34;i++){const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({map:tMan,transparent:true,depthWrite:false,roughness:.18,polygonOffset:true,polygonOffsetFactor:-2-i*.1}));m.visible=false;m.receiveShadow=true;sc.add(m);dec.push(m)}
function calca(p,n,s,t){const m=dec[idc++%dec.length];m.material.map=t;m.position.copy(p).addScaledVector(n,.006+R(.004));m.quaternion.setFromUnitVectors(V(0,0,1),n);m.rotateZ(R(6.28));m.scale.setScalar(s);m.visible=true}
const mancha=(p,n,s)=>calca(p,n.clone().normalize(),s,tMan),charco=p=>calca(p,V(0,1,0),R(.7,.95),tAc);
const PU=90,pul=[],iPu=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xd97a08,roughness:.2}),PU);iPu.castShadow=true;iPu.frustumCulled=false;sc.add(iPu);for(let i=0;i<PU;i++)pul.push({p:V(0,-9,0),v:V(),s:0,on:0});let ipu=0;
function pulpa(p,v,n){for(let i=0;i<n;i++){const q=pul[ipu++%PU];q.p.copy(p);q.v.copy(v).multiplyScalar(R(.3,1.1)).add(V(R(-1.9,1.9),R(-.6,2),R(-1.9,1.9)));q.s=R(.004,.012);q.on=1;q.e=V(R(.6,1.5),R(.5,1),R(.7,1.6))}}
function geoG(){const P=[];const ad=(g,x,y,z,sx,sy,sz)=>{g.scale(sx,sy,sz);g.translate(x,y,z);P.push(g.index?g.toNonIndexed():g)};ad(new T.IcosahedronGeometry(1,1),0,.35,-.25,.42,.36,.75);ad(new T.IcosahedronGeometry(1,1),0,.33,.55,.28,.26,.33);ad(new T.CylinderGeometry(.05,.09,.55,5).rotateX(1.9),0,.22,1.0,1,1,1);for(const s of[-1,1])for(let i=0;i<3;i++)ad(new T.CylinderGeometry(.03,.03,.7,3).rotateZ(s*1.1),s*.5,.18,-.4+i*.4,1,1,1);
 let n=P.reduce((a,g)=>a+g.attributes.position.count,0);const pa=new Float32Array(n*3),na=new Float32Array(n*3);let o=0;P.forEach(g=>{pa.set(g.attributes.position.array,o);na.set(g.attributes.normal.array,o);o+=g.attributes.position.array.length});const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pa,3));g.setAttribute('normal',new T.BufferAttribute(na,3));return g}
const NG=130,gor=[],iGo=new T.InstancedMesh(geoG(),new T.MeshStandardMaterial({color:0x2a150a,roughness:.35}),NG);iGo.castShadow=true;iGo.frustumCulled=false;sc.add(iGo);for(let i=0;i<NG;i++)gor.push({p:V(0,-9,0),v:V(),a:0,s:0,on:0,t:0});let igo=0;
function enjambre(p,n){for(let i=0;i<n;i++){const g=gor[igo++%NG];g.p.copy(p).add(V(R(-.1,.1),R(-.05,.1),R(-.1,.1)));g.v.set(R(-1.3,1.3),R(.3,2.4),R(-1.1,1.4));g.a=R(6.28);g.s=R(.008,.0135);g.on=1;g.t=0;g.sp=R(.35,1.1)}}
const mt=new T.Matrix4(),qt=new T.Quaternion(),eu=new T.Euler(),ce=V();
function particulas(dt){pul.forEach((q,i)=>{if(q.on==1){q.v.y-=9.8*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<.008){q.p.y=.006;q.on=2;q.e.y=.35;if(q.s>.013&&R()<.3)calca(q.p.clone().setY(.004),V(0,1,0),R(.05,.1),tMan)}}mt.compose(q.on?q.p:ce.set(0,-9,0),qt.identity(),ce.copy(q.e||V(1,1,1)).multiplyScalar(q.s));iPu.setMatrixAt(i,mt)});iPu.instanceMatrix.needsUpdate=true;
 gor.forEach((g,i)=>{if(g.on){g.t+=dt;if(g.on==1){g.v.y-=9.8*dt;g.p.addScaledVector(g.v,dt);if(g.p.y<.002){g.p.y=.002;g.on=2;g.a=Math.atan2(g.p.x-E.root.position.x,g.p.z-E.root.position.z)+R(-.8,.8)}}else{g.a+=(Math.sin(g.t*7+i)*1.4+R(-2,2))*dt;const v=g.sp*(Math.sin(g.t*3+i*2)>-.5?1:.05);g.p.x+=Math.sin(g.a)*v*dt;g.p.z+=Math.cos(g.a)*v*dt;if(g.t>9){g.s*=1-dt;if(g.t>13)g.on=0}}}
  eu.set(0,g.a+Math.sin(g.t*30+i)*.08,0);mt.compose(g.on?g.p:ce.set(0,-9,0),qt.setFromEuler(eu),ce.setScalar(Math.max(g.s,1e-4)).clone());iGo.setMatrixAt(i,mt)});iGo.instanceMatrix.needsUpdate=true}
// gorgojos caminando por la pantalla
const bugs=[];const bx=$('bugs').getContext('2d');function invade(n){for(let i=0;i<n;i++)bugs.push({x:innerWidth*R(.2,.8),y:innerHeight*R(.2,.75),a:R(6.28),s:R(9,20),t:0,l:R(3,7)});if(bugs.length>70)bugs.splice(0,bugs.length-70)}
let ace=[];function pantalla(dt){bx.clearRect(0,0,innerWidth,innerHeight);for(const a of ace){a.t+=dt;a.y+=a.v*dt;const o=cl(1-a.t/4,0,1);const g=bx.createRadialGradient(a.x,a.y,0,a.x,a.y,a.r);g.addColorStop(0,`rgba(226,176,44,${.34*o})`);g.addColorStop(.85,`rgba(190,130,16,${.28*o})`);g.addColorStop(1,'rgba(190,130,16,0)');bx.fillStyle=g;bx.beginPath();bx.ellipse(a.x,a.y,a.r*.9,a.r*1.15,0,0,7);bx.fill()}ace=ace.filter(a=>a.t<4);
 for(const b of bugs){b.t+=dt;b.a+=(R(-6,6)+Math.sin(b.t*5)*2)*dt;b.x+=Math.cos(b.a)*b.s*3.2*dt;b.y+=Math.sin(b.a)*b.s*3.2*dt;bx.save();bx.translate(b.x,b.y);bx.rotate(b.a);const s=b.s*cl((b.l-b.t)*2,0,1);bx.shadowColor='rgba(0,0,0,.5)';bx.shadowBlur=5;bx.shadowOffsetY=3;bx.strokeStyle='#1d0e06';bx.lineWidth=s*.09;for(const q of[-1,1])for(let i=0;i<3;i++){const w=Math.sin(b.t*26+i*2+q)*.18;bx.beginPath();bx.moveTo((i-1)*s*.3,0);bx.lineTo(((i-1)*.42+w)*s,q*s*.42);bx.lineTo(((i-1)*.55+w)*s,q*s*.68);bx.stroke()}
  const g=bx.createLinearGradient(0,-s*.35,0,s*.35);g.addColorStop(0,'#2a1408');g.addColorStop(.4,'#7a4420');g.addColorStop(1,'#1c0c05');bx.fillStyle=g;bx.beginPath();bx.ellipse(-s*.15,0,s*.58,s*.33,0,0,7);bx.fill();bx.shadowBlur=0;bx.beginPath();bx.ellipse(s*.5,0,s*.26,s*.22,0,0,7);bx.fill();bx.lineWidth=s*.12;bx.beginPath();bx.moveTo(s*.7,0);bx.quadraticCurveTo(s*.95,s*.02,s*1.12,s*.12);bx.stroke();bx.strokeStyle='rgba(10,4,0,.7)';bx.lineWidth=s*.04;bx.beginPath();bx.moveTo(-s*.7,0);bx.lineTo(s*.25,0);bx.stroke();bx.restore()}
 for(let i=bugs.length;i--;)if(bugs[i].t>bugs[i].l)bugs.splice(i,1)}
function daño(n,k,k2){J.gv=Math.min(100,J.gv+n);J.sacv+=6;J.rol=R(-.08,.08);toca('golpe',{v:.9});if(k){invade(k);toca('bichos',{v:.5,d:3,at:5})}if(k2===0)for(let i=0;i<6;i++)ace.push({x:innerWidth*R(.15,.85),y:innerHeight*R(.1,.6),r:R(40,120),v:R(10,60),t:0});if(J.gv>=100)pierde('Te gorgorizaste','Demasiados gorgojos. Ahora la boina la tienes tú.',true)}
let ta;function aviso(t,s=1.6){$('msg').textContent=t;$('msg').style.opacity=1;clearTimeout(ta);ta=setTimeout(()=>$('msg').style.opacity=0,s*1000)}
function pierde(a,b,bo){if(J.fin)return;J.fin=true;if(bo)$('boi').classList.add('cae');fin(a,b,1300)}
function fin(a,b,ms){setTimeout(()=>{if(!J.fin)return;$('ft').textContent=a;$('fp').textContent=b;$('fin').style.opacity=1;$('fin').style.pointerEvents='auto';document.body.classList.remove('on')},ms)}
// ---------- cerebro de la Vieja Mardita
let marca;function paraMarca(){marca&&marca.para();marca=null;$('call').style.opacity=0}
function irA(s){E.st=s;E.t=0;E.hecho=0;if(s!='llama')paraMarca();
 if(s=='camina')pon('caminar',{fade:.35});if(s=='busca')pon('caminar',{fade:.3,sp:1.35});
 if(s=='lanza'){pon('lanzar',{from:1.25,fade:.28,loop:false,sp:1.05})}
 if(s=='llama'){pon('llamar',{from:.55,fade:.35,loop:false});}
 if(s=='recoge')pon('recoger',{from:.25,fade:.3,loop:false,sp:1.25});if(s=='patea'){pon('patada',{fade:.15,loop:false});gruñe(.9)}
 if(s=='grita'){pon('grito',{fade:.25,loop:false});gruñe(1)}
 if(s=='cura'){pon('cabeza',{fade:.35,loop:false});if(E.caja)setTimeout(()=>E.caja&&suCaja(V()),700)}if(s=='curada')pon('mirar',{fade:.6})}
function mira(dt,x,z,v=2.4){const a=Math.atan2(x-E.root.position.x,z-E.root.position.z);let d=a-E.root.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));E.root.rotation.y+=cl(d,-v*dt,v*dt);return Math.abs(d)}
function piensa(dt){E.t+=dt;const p=E.root.position,D=dist();E.cdT-=dt;E.cdC-=dt;E.fall=Math.max(0,E.fall-dt*1.15);
 const lento=1-.8*sm(0,.7,E.fall);if(J.fin&&E.st!='cura'&&E.st!='curada'){if(E.st!='camina'&&E.st!='grita')irA('camina');E.cur.setEffectiveTimeScale(.0001+.6);return}
 if(E.st=='camina'){E.cur.setEffectiveTimeScale(lento*1.05);mira(dt,J.p.x,J.p.z);if(D>1.35){p.x+=Math.sin(E.root.rotation.y)*.72*lento*dt;p.z+=Math.cos(E.root.rotation.y)*.72*lento*dt}
  if(E.fall<.3&&J.jug){if(D<1.6)irA('patea');else if(E.cdC<0&&E.tel=='pecho'&&D<11){irA('llama')}else if(E.cdT<0&&E.caja&&D<10)irA('lanza')}if((E.gr=(E.gr||3)-dt)<0){E.gr=R(4,8);J.jug&&gruñe(.5)}}
 else if(E.st=='lanza'){mira(dt,J.p.x,J.p.z,3.5);const t=E.cur.time;if(!E.hecho&&!E.item&&t>1.5){const k=R()<.45?1:0;const o=(k?M.arroz:M.aceite).clone();o.position.set(0,.1,.03);o.rotation.set(0,0,k?0:1.5);hueso.RightHand.add(o);E.item={o,k}}
  if(E.item&&t>2.42){const it=E.item,q=it.o.getWorldPosition(V());it.o.removeFromParent();E.item=null;E.hecho=1;const a=J.p.clone().addScaledVector(J.v,.35).add(V(R(-.12,.12),R(-.2,.02),0)),v=8.6,tt=q.distanceTo(a)/v,ve=a.sub(q).divideScalar(tt);ve.y+=4.91*tt;const o=comida(q,ve,it.k,{hostil:true});toca('aire',{v:.6,r:.75});gruñe(.8)}
  if(t>3.5||E.fall>.75&&!E.item){E.cdT=R(2.6,4.6);irA('camina')}}
 else if(E.st=='llama'){mira(dt,J.p.x,J.p.z,1.5);const t=E.cur.time;if(E.tel=='pecho'&&t>1.15){M.tel.removeFromParent();hueso.RightHand.add(M.tel);M.tel.position.set(.0,.085,.035);M.tel.rotation.set(0,Math.PI,0);M.tel.scale.set(1,1,1);E.tel='mano'}
  if(E.tel=='mano'&&t>1.9){if(!marca){marca=toca('marcar',{v:.9})||{para(){}};$('call').style.opacity=1;aviso('¡Túmbale el teléfono con un mango!',2.4)}E.llam=(t-1.9)/5.1;$('call').lastChild.style.width=cl(E.llam,0,1)*100+'%';if(E.llam>=1&&!E.hecho){E.hecho=1;paraMarca();toca('motos',{v:1});pierde('Llegaron los colectivos','La llamada entró. La próxima, túmbale el vergatario más rápido.')}}}
 else if(E.st=='busca'){const b=E.suelo.b.position;const d=Math.hypot(b.x-p.x,b.z-p.z);E.cur.setEffectiveTimeScale(1.35*lento);const a=mira(dt,b.x,b.z,3);if(d>.52){if(a<1.2){p.x+=Math.sin(E.root.rotation.y)*.95*lento*dt;p.z+=Math.cos(E.root.rotation.y)*.95*lento*dt}}else if(E.t>.7)irA('recoge')}
 else if(E.st=='recoge'){const t=E.cur.time;if(E.tel=='suelo'&&t>1.25&&E.suelo){quita(E.suelo);E.suelo=null;hueso.RightHand.add(M.tel);M.tel.position.set(0,.085,.035);M.tel.rotation.set(0,Math.PI,0);E.tel='mano'}if(E.tel=='mano'&&t>3.1){M.tel.removeFromParent();cuelga(M.tel,'Spine',...TEL);E.tel='pecho'}if(t>3.7){E.cdC=R(5,8);irA('camina')}}
 else if(E.st=='patea'){mira(dt,J.p.x,J.p.z,4);if(!E.hecho&&E.cur.time>.55){E.hecho=1;if(D<1.9){daño(14,0);J.v.z+=3;J.v.x+=R(-1,1)}}if(E.cur.time>1.3)irA('camina')}
 else if(E.st=='grita'){if(E.t>2.6)irA('camina')}
 else if(E.st=='cura'){E.cu=Math.min(1,E.cu+dt/3.2);uni.uCu.value=E.cu;if(!E.hecho&&E.t>2.4){E.hecho=1;toca('suspiro',{v:.9})}if(E.t>3.5){irA('curada');if(!J.fin){J.fin=true;fin('Se desgorgorizó','La Vieja Mardita volvió a ser una persona normal.',2600)}}}
 else if(E.st=='curada')mira(dt,J.p.x,J.p.z,.8)}
// apunta un hueso en una dirección (para cargar la caja)
const q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion();
function dirige(b,d,w){b.updateWorldMatrix(true,false);b.getWorldQuaternion(q1);_a.set(0,1,0).applyQuaternion(q1);q2.setFromUnitVectors(_a,d);q3.identity().slerp(q2,w);q1.premultiply(q3);b.parent.getWorldQuaternion(q2).invert();b.quaternion.copy(q2.multiply(q1))}
const LK={camina:.8,busca:0,lanza:.75,llama:.45,patea:.7,grita:.3,curada:.6};
function cabeza(dt){E.lk=(E.lk||0)+((LK[E.st]||0)-(E.lk||0))*Math.min(1,dt*4);if(E.lk<.02)return;for(const[n,w]of[['neck',.4],['Head',.85]]){const b=hueso[n];b.updateWorldMatrix(true,false);const f=V(0,0,1).transformDirection(E.inv[n]).applyQuaternion(b.getWorldQuaternion(q1)).normalize();const d=cam.position.clone().sub(b.getWorldPosition(_a));d.y-=.05;d.normalize();const c=V(Math.sin(E.root.rotation.y),0,Math.cos(E.root.rotation.y));if(d.dot(c)<.2)continue;q2.setFromUnitVectors(f,d);q3.identity().slerp(q2,w*E.lk);q1.premultiply(q3);b.parent.getWorldQuaternion(q2).invert();b.quaternion.copy(q2.multiply(q1))}
 // vaivén torpe de la cabeza
 const z=E.st=='curada'?0:Math.sin(ahora*1.1)*.13;hueso.Head.rotateZ(z)}
function cuerpo(dt){E.mix.update(dt);const p=E.root.position;p.x+=E.em.x*dt*3;p.z+=E.em.z*dt*3;E.em.multiplyScalar(Math.exp(-4.5*dt));p.x=cl(p.x,-3.3,3.3);
 // los clips se desplazan: se ancla la cadera al sitio
 const h=hueso.Hips;h.position.x*=E.cur===E.ac.caminar?1:.25;h.position.z*=E.cur===E.ac.caminar?1:.25;const f=sm(0,.6,E.fall)*sm(1.05,.8,E.fall*.99);h.position.y-=.09*f;h.position.x+=(E.pn=='L'?.05:-.05)*f;
 E.root.updateMatrixWorld(true);E.wb+=((E.caja&&E.st!='cura'?1:0)-E.wb)*Math.min(1,dt*7);
 if(E.wb>.01){const ry=E.root.rotation.y;const D=(x,y,z)=>V(x,y,z).normalize().applyAxisAngle(V(0,1,0),ry);dirige(hueso.LeftArm,D(.52,-.8,.2),E.wb);dirige(hueso.LeftForeArm,D(-.16,-.42,.86),E.wb);dirige(hueso.LeftHand,D(-.75,.0,.6),E.wb)}
 cabeza(dt);
 const n=Math.max(1,Math.ceil(dt/.008)),s=dt/n;for(const r of E.res){for(let i=0;i<n;i++){r.w.addScaledVector(r.th,-r.k*s).multiplyScalar(Math.exp(-r.c*s));r.th.addScaledVector(r.w,s)}const l=r.th.length();if(l>r.mx){r.th.multiplyScalar(r.mx/l);r.w.multiplyScalar(.6)}
  if(l>.002){r.b.updateWorldMatrix(true,false);r.b.getWorldQuaternion(q1);q2.setFromAxisAngle(_a.copy(r.th).normalize(),Math.min(l,r.mx));q1.premultiply(q2);r.b.parent.getWorldQuaternion(q2).invert();r.b.quaternion.copy(q2.multiply(q1))}}
 E.root.updateMatrixWorld(true);sol.target.position.set(0,0,cl(p.z,-14,0));sol.position.set(-5,11,sol.target.position.z+9)}
function patada(){if(!J.jug||J.fin||J.kick>=0)return;J.kick=0;J.kh=0;toca('aire',{v:.6,r:.7})}
function empujon(){if(!J.jug||J.fin||J.push>=0)return;J.push=0;J.ph=0;toca('aire',{v:.4,r:.8})}
function cerca(fu,al,pie){const d=V(-Math.sin(J.yaw),0,-Math.cos(J.yaw)),o=J.p.clone();o.y=al;const h=barre(o,o.clone().addScaledVector(d,1.95),.16);if(!h)return;if(E.st=='cura'||E.st=='curada')return;toca('golpe',{v:1});const Jv=d.multiplyScalar(fu);const n=h.n=='boina'?'Head':h.n=='tel'&&E.tel!='mano'?'Spine':h.n;dale(n,h.p,d,Jv.clone().multiplyScalar(.7),false);E.em.addScaledVector(Jv,.12);if(E.st=='patea'||E.st=='lanza')irA('camina');E.fall=Math.max(E.fall,.9);J.sacv+=2}
const tec={},joy={x:0,y:0};
function jugador(dt){let x=joy.x+(tec.KeyD||tec.ArrowRight?1:0)-(tec.KeyA||tec.ArrowLeft?1:0),z=joy.y+(tec.KeyS||tec.ArrowDown?1:0)-(tec.KeyW||tec.ArrowUp?1:0);const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}if(J.fin||!J.jug)x=z=0;
 const s=Math.sin(J.yaw),c=Math.cos(J.yaw),tx=(x*c+z*s)*2.5,tz=(z*c-x*s)*2.5;J.v.x+=(tx-J.v.x)*Math.min(1,dt*8);J.v.z+=(tz-J.v.z)*Math.min(1,dt*8);J.p.x=cl(J.p.x+J.v.x*dt,-3.3,3.3);J.p.z=cl(J.p.z+J.v.z*dt,-34,8);
 const D=dist();if(D<.85){const k=(.85-D)/Math.max(D,.01);J.p.x+=(J.p.x-E.root.position.x)*k;J.p.z+=(J.p.z-E.root.position.z)*k}
 J.sacv+=(-J.sac*130-J.sacv*12)*dt;J.sac+=J.sacv*dt;J.rol*=Math.exp(-4*dt);J.gv=Math.max(0,J.gv-(J.fin?0:1.2)*dt);
 const sp=Math.hypot(J.v.x,J.v.z);J.cam=(J.cam||0)+sp*dt*3.6;const t=ahora;cam.position.set(J.p.x,1.6+Math.sin(J.cam*2)*.022*Math.min(1,sp)+Math.sin(t*1.3)*.005,J.p.z);cam.rotation.set(J.pit+J.sac*.18,J.yaw+Math.sin(J.cam)*.004,J.rol+Math.sin(J.cam)*.004);
 // brazo
 const vert=innerWidth<innerHeight;const bx0=vert?.175:.34;let px=bx0,py=vert?-.36:-.375,pz=vert?-.62:-.6,rx=0,rz=0,ry=0;py+=Math.sin(J.cam*2)*.008+Math.sin(t*1.3)*.003;px+=Math.sin(J.cam)*.006;
 if(J.arm>=0){J.arm+=dt;const a=J.arm;const w=sm(0,.11,a)*(1-sm(.11,.2,a)),k=sm(.11,.2,a)*(1-sm(.28,.6,a));py+=w*.1-k*.03;pz+=w*.13-k*.1;rx+=w*.6-k*.5;px+=w*.04-k*.06;if(a>.17&&!J.salio){J.salio=1;sale();J.hand.visible=false}if(a>.36)J.hand.visible=true,J.hand.scale.setScalar(1),J.sube=1-sm(.36,.6,a);else J.sube=0;py-=J.sube*.22;if(a>.6)J.arm=-1}
 if(J.push>=0){J.push+=dt;const a=J.push,k=sm(0,.12,a)*(1-sm(.2,.45,a));pz-=k*.12;py+=k*.02;rx-=k*.12;J.iz.visible=true;J.iz.position.set(-bx0,-.62+k*.3,-.42-k*.22);J.iz.rotation.x=-k*.3;if(a>.11&&!J.ph){J.ph=1;cerca(9,1.2)}if(a>.5){J.push=-1;J.iz.visible=false}}
 cam.updateMatrixWorld(true);vm.position.set(px,py,pz);vm.rotation.set(rx,ry,rz);
 if(J.kick>=0){J.kick+=dt;const a=J.kick,k=sm(0,.16,a)*(1-sm(.24,.5,a));lv.visible=true;lv.position.set(.1,-1.05+k*.6,-.05-k*.5);lv.rotation.x=.9-k*.95;if(a>.15&&!J.kh){J.kh=1;cerca(11,.62,1)}if(a>.52){J.kick=-1;lv.visible=false}}
 $('barra').firstChild.style.width=J.gv+'%';$('rojo').style.opacity=J.gv/115}
function objetos(dt){const n=Math.max(1,Math.ceil(dt/.0067));for(let i=0;i<n;i++){W.step(dt/n);for(const o of[...cuer]){const p=o.b.position;_u.set(p.x,p.y,p.z);const c=_u.clone();
   if(o.mango&&!o.toc&&!o.roto){const h=barre(o.prev,c,.05);if(h)golpea(o,h);}
   if(o.hostil&&!o.toc&&!o.rev){const d=c.distanceTo(cam.position);if(d<.42){o.toc=true;o.hostil=false;daño(o.k?20:24,o.k?16:10,o.k);const v=o.b.velocity;o.b.velocity.set(v.x*-.15,-1,v.z*-.15);enjambre(c,8)}for(const m of man)if(!m.toc&&!m.roto&&Math.hypot(m.b.position.x-p.x,m.b.position.y-p.y,m.b.position.z-p.z)<.24){m.roto=m.toc=true;o.hostil=false;pulpa(c,V(0,1,0),16);enjambre(c,10);toca('splat',{v:1});o.b.velocity.set(m.b.velocity.x*.35,2,m.b.velocity.z*.3);aviso('¡En el aire!')}}
   o.prev.copy(c)}}
 for(const o of[...cuer]){o.t+=dt;o.mesh.position.copy(o.b.position);o.mesh.quaternion.copy(o.b.quaternion);if(o.mango&&o.t>9){quita(o);man.splice(man.indexOf(o),1)}}}
let ahora=0;function paso(dt){ahora+=dt;if(J.lento>0){J.lento-=dt;dt*=.35}J.jug&&piensa(dt);if(!J.jug){E.root.position.set(.35,0,-3.6);E.root.rotation.y=-.12;E.cur.setEffectiveTimeScale(.75)}cuerpo(dt);jugador(dt);objetos(dt);particulas(dt);pantalla(dt)}
// ---------- controles
const pt=new Map();const cv=$('c');cv.addEventListener('pointerdown',e=>{pt.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),m:0});try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.m+=Math.hypot(dx,dy);if(p.m>12&&J.jug&&!J.fin){J.yaw+=dx*.0052;J.pit=cl(J.pit+dy*.0045,-1,.7)}});
const up=e=>{const p=pt.get(e.pointerId);pt.delete(e.pointerId);if(p&&p.m<=14&&e.type=='pointerup')lanza(p.x0,p.y0)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
{const j=$('joy'),k=j.firstElementChild;let id=null;const mv=e=>{if(e.pointerId!==id)return;const r=j.getBoundingClientRect();let x=(e.clientX-r.left-52)/40,y=(e.clientY-r.top-52)/40;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;k.style.transform=`translate(${x*30}px,${y*30}px)`};j.addEventListener('pointerdown',e=>{id=e.pointerId;j.setPointerCapture(id);mv(e)});j.addEventListener('pointermove',mv);const f=()=>{id=null;joy.x=joy.y=0;k.style.transform=''};j.addEventListener('pointerup',f);j.addEventListener('pointercancel',f)}
$('pat').addEventListener('pointerdown',patada);$('emp').addEventListener('pointerdown',empujon);addEventListener('keydown',e=>{tec[e.code]=1;if(e.code=='KeyF')patada();if(e.code=='KeyE')empujon()});addEventListener('keyup',e=>tec[e.code]=0);addEventListener('contextmenu',e=>e.preventDefault());
function empieza(){reset();J.jug=true;document.body.classList.add('on');$('ini').style.opacity=0;$('ini').style.pointerEvents='none';$('fin').style.opacity=0;$('fin').style.pointerEvents='none';paraMarca();aviso('Toca para lanzar. Desliza para mirar.',3.5)}
$('go').onclick=()=>{audio();empieza()};$('otra').onclick=empieza;
(async()=>{try{await Promise.all(F.map(baja));await mundo();await persona();await manos();reset();cam.updateMatrixWorld(true);ren.compile(sc,cam);$('go').disabled=false;$('go').textContent='Jugar';window.G={E,J,M,T,V,paso,lanza,irA,empieza,ren,sc,cam,uni,hueso,cuelga,cuer,BOI,TEL,CAJ,patada,empujon,pinta:()=>ren.render(sc,cam)};document.title='Gorgojolandia';if(!TEST){let u=performance.now();const lo=n=>{requestAnimationFrame(lo);const dt=Math.min(.05,(n-u)/1000);u=n;if(document.hidden)return;paso(Math.max(.001,dt));ren.render(sc,cam)};requestAnimationFrame(lo)}}catch(e){console.error(e);$('go').textContent='No cargó. Recarga la página.'}})();
