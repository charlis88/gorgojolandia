// Gorgojolandia — Jefe: Comandante Mortadelo, en los pasillos del barrio de noche
import * as T from 'three';import {GLTFLoader} from './lib/GLTFLoader.js';import * as C from './lib/cannon-es.js';
const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const Q=new URLSearchParams(location.search),TEST=Q.has('test');
const PACK=Q.has('local')?'jefe.bin':'__PACK__';
const _a=V(),_b=V(),_u=V(),_w=V(),_d=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion();

// ---------- pantalla
const ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:TEST});
ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.1;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.03,400);cam.rotation.order='YXZ';sc.add(cam);
let fov0=60;
function tam(){const w=innerWidth,h=innerHeight;ren.setPixelRatio(TEST?1:Math.min(devicePixelRatio,1.6));ren.setSize(w,h,false);cam.aspect=w/h;fov0=w<h?70:58;cam.fov=fov0;cam.updateProjectionMatrix();$('bugs').width=w;$('bugs').height=h}
addEventListener('resize',tam);tam();
sc.background=new T.Color(0x05070b);sc.fog=new T.FogExp2(0x07090d,.052);
const hemi=new T.HemisphereLight(0x5c76a8,0x1c120c,.2);sc.add(hemi);
// linterna del jugador: mantiene la cara del jefe siempre visible
const lin=new T.SpotLight(0xffeed6,7,34,.5,.85,.85);lin.castShadow=true;lin.shadow.mapSize.set(1024,1024);lin.shadow.camera.near=.4;lin.shadow.camera.far=24;lin.shadow.bias=-.0006;lin.shadow.normalBias=.03;sc.add(lin,lin.target);
const luna=new T.DirectionalLight(0x9fb8ff,0);luna.position.set(-14,22,-10);sc.add(luna,luna.target);
const pl=[0,1,2].map(()=>{const l=new T.PointLight(0xffb566,0,11,1.7);sc.add(l);return l});
const brasa=new T.PointLight(0xff5a1c,0,7,1.8);sc.add(brasa);

// ---------- carga
const F=['brazo.glb','pierna.glb','moto.glb','mango.glb','caja.glb','boina.glb'],SN=['aire','bichos','botella','caja','golpe','splat','suspiro'];
let TOT=9.6e6,baj=0;const blob={},EX={};
function avance(n){baj+=n;$('go').textContent='Cargando '+Math.min(99,Math.round(baj/TOT*100))+'%'}
async function trae(u){const r=await fetch(u);if(!r.ok)throw Error(u);const rd=r.body.getReader(),p=[];for(;;){const{done,value}=await rd.read();if(done)break;p.push(value);avance(value.length)}return new Blob(p).arrayBuffer()}
async function paquete(){const b=await trae(PACK),n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));for(const k in h)EX[k]=b.slice(4+n+h[k][0],4+n+h[k][0]+h[k][1])}
const gl=new GLTFLoader(),glb=async f=>gl.parseAsync(EX[f]||blob[f],'');
async function tex(f,rep){const t=await new T.TextureLoader().loadAsync(URL.createObjectURL(new Blob([EX[f]])));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(...rep);return t}

// ---------- sonido
let AC,gan;const son={},enve={};
async function audio(){if(AC){AC.resume();return}AC=new (window.AudioContext||webkitAudioContext)();gan=AC.createGain();gan.gain.value=.9;const co=AC.createDynamicsCompressor();gan.connect(co).connect(AC.destination);
 const pon=async(k,ab)=>{try{const b=son[k]=await AC.decodeAudioData(ab);if(/cancion|risa|miboina|dolor/.test(k)){const d=b.getChannelData(0),s=b.sampleRate*.04|0,e=[];for(let i=0;i+s<d.length;i+=s){let q=0;for(let j=i;j<i+s;j+=4)q+=d[j]*d[j];e.push(Math.min(1,Math.sqrt(q/(s/4))*4.2))}enve[k]=e}}catch(e){}};
 await Promise.all([...SN.map(async n=>pon(n,await(await fetch('snd/'+n+'.mp3')).arrayBuffer())),...Object.keys(EX).filter(k=>k.endsWith('.mp3')).map(k=>pon(k.slice(0,-4),EX[k].slice(0)))]);toca('noche',{v:.55,loop:true})}
function toca(n,{v=1,r=1,at=0,d,loop,x}={}){if(!AC||!son[n])return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=son[n];s.playbackRate.value=r;s.loop=!!loop;g.gain.value=v;let o=s.connect(g);if(x!==undefined&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=cl(x,-1,1);o=o.connect(p)}o.connect(gan);s.start(0,at,d);if(d)g.gain.setTargetAtTime(0,AC.currentTime+Math.max(0,d-.25),.08);return{g,para(t=.06){g.gain.setTargetAtTime(0,AC.currentTime,t);try{s.stop(AC.currentTime+t*6)}catch(e){}}}}
const lejos=v=>v*cl(6/(dist()+1.5),.3,1.25);
let voz=null,vozN='',vozT=0;
function habla(n,v=1,op){voz&&voz.para();voz=toca(n,{v:lejos(v),...op});vozN=n;vozT=op?.at||0}
function calla(t){voz&&voz.para(t);voz=null;vozN=''}
function volumen(){if(!vozN)return 0;const e=enve[vozN];if(!e)return .45+.4*Math.sin(vozT*9);return e[vozT/.04|0]??0}

// ---------- física de objetos sueltos
const W=new C.World({gravity:new C.Vec3(0,-9.82,0)});W.allowSleep=true;W.defaultContactMaterial.friction=.5;W.defaultContactMaterial.restitution=.25;W.solver.iterations=8;
const AN=2.3,AL=3.3,Z0=12.2,PA=2.2,NP=18,Z1=Z0-PA*NP;
{const p=new C.Body({mass:0,shape:new C.Plane()});p.quaternion.setFromEuler(-Math.PI/2,0,0);W.addBody(p);for(const s of[-1,1]){const w=new C.Body({mass:0,shape:new C.Box(new C.Vec3(.5,4,40))});w.position.set(s*(AN+.5),4,-7);W.addBody(w)}}
const cuer=[];
function suelta(mesh,shape,mass,pos,q,vel,ang,op={}){sc.add(mesh);const b=new C.Body({mass,shape,linearDamping:.05,angularDamping:op.ad??.15,allowSleep:true,sleepSpeedLimit:.2});b.position.set(pos.x,pos.y,pos.z);if(q)b.quaternion.set(q.x,q.y,q.z,q.w);b.velocity.set(vel.x,vel.y,vel.z);b.angularVelocity.set(ang.x,ang.y,ang.z);if(op.quieto)b.sleep();W.addBody(b);const o={mesh,b,t:0,prev:pos.clone(),...op};b.addEventListener('collide',e=>{if(o.choca)o.choca(Math.abs(e.contact.getImpactVelocityAlongNormal()),e)});cuer.push(o);return o}
function quita(o){W.removeBody(o.b);sc.remove(o.mesh);const i=cuer.indexOf(o);if(i>=0)cuer.splice(i,1);const j=man.indexOf(o);if(j>=0)man.splice(j,1)}
function sombra(o,c=true,r=true){o.traverse(m=>{if(m.isMesh){m.castShadow=c;m.receiveShadow=r}});return o}
function norma(g,alto,eje='y'){const o=g.scene,b=new T.Box3().setFromObject(o),s=b.getSize(V()),c=b.getCenter(V()),k=alto/s[eje],w=new T.Group(),w2=new T.Group();o.position.sub(c);w2.add(o);w2.scale.setScalar(k);w.add(w2);w.userData.s=s.multiplyScalar(k);return sombra(w)}
function cajaS(o,k=1){const s=o.userData.s;return new C.Box(new C.Vec3(s.x/2*k,s.y/2*k,s.z/2*k))}

// ---------- paredes que se rompen: cada panel ya viene partido en pedazos que encajan
function celdas(w,h,n){const S=[];for(let i=0;i<n;i++)S.push([R(w),R(h)]);return S.map((s,i)=>{let P=[[0,0],[w,0],[w,h],[0,h]];for(let j=0;j<n&&P.length;j++){if(i==j)continue;const t=S[j],mx=(s[0]+t[0])/2,my=(s[1]+t[1])/2,nx=t[0]-s[0],ny=t[1]-s[1],f=p=>(p[0]-mx)*nx+(p[1]-my)*ny,o=[];P.forEach((p,k)=>{const q=P[(k+1)%P.length],a=f(p),b=f(q);if(a<=0)o.push(p);if(a<0&&b>0||a>0&&b<0){const u=a/(a-b);o.push([p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u])}});P=o}return P}).filter(P=>P.length>2)}
// pieza: polígono extruido. m(a,b,t) lleva las coordenadas del panel al mundo; uv(a,b) a la textura
function pieza(P,e,m,uv,lad){const c=P.reduce((s,p)=>[s[0]+p[0]/P.length,s[1]+p[1]/P.length],[0,0]),O=m(c[0],c[1],e/2),pos=[],nor=[],uvs=[],idx=[];const N0=m(0,0,0).sub(m(0,0,1)).normalize();
 const v=(p,n,u)=>{pos.push(p.x-O.x,p.y-O.y,p.z-O.z);nor.push(n.x,n.y,n.z);uvs.push(...u);return pos.length/3-1};const tri=(a,b,c2,n)=>{const g=i=>_a.clone().set(pos[i*3],pos[i*3+1],pos[i*3+2]);const x=g(a),k=g(b).sub(x).cross(g(c2).sub(x));k.dot(n)>0?idx.push(a,b,c2):idx.push(a,c2,b)};
 for(const[t,n]of[[0,N0],[e,N0.clone().negate()]]){const i0=P.map(p=>v(m(p[0],p[1],t),n,t?lad(p[0]*.3,p[1]*.3):uv(p[0],p[1])));for(let i=1;i<P.length-1;i++)tri(i0[0],i0[i],i0[i+1],n)}
 P.forEach((p,i)=>{const q=P[(i+1)%P.length],A=m(p[0],p[1],0),B=m(q[0],q[1],0),A2=m(p[0],p[1],e),B2=m(q[0],q[1],e),n=B.clone().sub(A).cross(N0).normalize();const mid=A.clone().add(B).multiplyScalar(.5).sub(m(c[0],c[1],0));if(n.dot(mid)<0)n.negate();const L=Math.hypot(q[0]-p[0],q[1]-p[1]),a=v(A,n,lad(0,0)),b=v(B,n,lad(L*.4,0)),c2=v(B2,n,lad(L*.4,e*.4)),d=v(A2,n,lad(0,e*.4));tri(a,b,c2,n);tri(a,c2,d,n)});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(idx);return{g,O,eje:N0.clone(),r:Math.sqrt(P.reduce((s,p)=>Math.max(s,(p[0]-c[0])**2+(p[1]-c[1])**2),0))}}
const paneles=[],columnas=[],vivas=new Set();
function lote(mat,L){// L: lista de {piezas,...panel}
 let nv=0,ni=0,n=0;for(const p of L)for(const k of p.pz){nv+=k.g.attributes.position.count;ni+=k.g.index.count;n++}
 const b=new T.BatchedMesh(n,nv,ni,mat);b.sortObjects=false;b.frustumCulled=false;b.castShadow=b.receiveShadow=true;const M4=new T.Matrix4();
 for(const p of L)p.pz=p.pz.map(k=>{const id=b.addInstance(b.addGeometry(k.g));b.setMatrixAt(id,M4.makeTranslation(k.O));return{b,id,O:k.O,eje:k.eje,r:k.r,e:p.e,p:k.O.clone(),q:new T.Quaternion(),v:V(),w:V(),est:0}});sc.add(b);return b}
const mPz=new T.Matrix4(),UN=V(1,1,1);
function rompe(p,o,fu){if(p.roto)return false;p.roto=true;p.adorno&&p.adorno(o,fu);for(const k of p.pz){k.est=1;k.t=0;const d=k.p.clone().sub(o),D=Math.max(1,d.length());d.divideScalar(D);if(p.tipo=='techo'){k.v.set(d.x*fu*R(.1,.5),R(.4,3.2),d.z*fu*R(.2,.7))}else if(p.tipo=='col'){k.v.set(d.x*fu*R(.2,.8)+R(-1,1),R(0,2.4),d.z*fu*R(.2,.8)+R(-1,1))}else{const s=p.lado;k.v.set(s*(R()<.72?R(.5,1)*fu*.75:-R(.1,.5)*fu*.6),R(.2,1)*fu*.35,d.z*fu*R(.25,.9))}k.w.set(R(-7,7),R(-7,7),R(-7,7));k.alto=R(0,1)<.35?R(.05,.3):0;vivas.add(k)}
 polvo(p.c.clone(),p.tipo=='col'?5:3,1.4);return true}
function escombros(dt){for(const k of vivas){k.t+=dt;if(k.est==1){k.v.y-=9.8*dt;k.p.addScaledVector(k.v,dt);const l=k.w.length();if(l>.01)k.q.premultiply(q1.setFromAxisAngle(_a.copy(k.w).divideScalar(l),l*dt));
   const dentro=Math.abs(k.p.x)<AN+.1,sue=k.e/2+k.alto*(dentro?.5:1)+.01;if(k.p.y<sue+k.r*.35&&k.v.y<0){if(k.v.y<-2.2&&!k.rb){k.rb=1;k.v.y*=-.22;k.v.x*=.5;k.v.z*=.5;k.w.multiplyScalar(.5);if(R()<.12)toca('caja',{v:.35,r:R(.6,.9)})}else{k.est=2;k.t=0;k.q0=k.q.clone();k.p0=k.p.clone();_a.copy(k.eje).applyQuaternion(k.q);_b.set(0,_a.y<0?-1:1,0);k.q1=k.q.clone().premultiply(q2.setFromUnitVectors(_a,_b));if(k.alto)k.q1.premultiply(q2.setFromEuler(new T.Euler(R(-.35,.35),0,R(-.35,.35))));k.p1=k.p.clone().setY(sue);k.p1.x+=k.v.x*.12;k.p1.z+=k.v.z*.12}}}
  else{const u=Math.min(1,k.t/.22);k.q.slerpQuaternions(k.q0,k.q1,u*u);k.p.lerpVectors(k.p0,k.p1,u*u);if(u>=1){k.est=3;vivas.delete(k)}}
  k.b.setMatrixAt(k.id,mPz.compose(k.p,k.q,UN))}}
function reparaTodo(){vivas.clear();for(const p of[...paneles,...columnas]){p.roto=false;p.daño=0;p.repone&&p.repone();for(const k of p.pz){k.est=0;k.rb=0;k.p.copy(k.O);k.q.identity();k.b.setMatrixAt(k.id,mPz.compose(k.p,k.q,UN))}}}

// ---------- escena: el pasillo
const M={},bom=[],props=[];let panorama;
function lienzo(f,w=256,h=256){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
async function mundo(){
 const[tp,ts,tu,tn]=await Promise.all([tex('pared.jpg'),tex('piso.jpg'),tex('puerta.jpg'),tex('noche.jpg')]);
 M.tPiso=ts;const mp=new T.MeshStandardMaterial({map:tp,bumpMap:tp,bumpScale:2.4,roughness:.82}),mt=new T.MeshStandardMaterial({color:0x8e8880,map:ts,bumpMap:ts,bumpScale:2,roughness:.95}),mu=new T.MeshStandardMaterial({map:tu,bumpMap:tu,bumpScale:3,roughness:.55,metalness:.25});
 const lad=(a,b)=>[.6+(a*.5)%.3,.52+(b*.5)%.2];// ladrillo de la misma foto para los cantos
 const PAR=[],TEC=[];const puertas={'-1':[3,9,14],'1':[1,6,11,16]};
 for(const s of[-1,1])for(let i=0;i<NP;i++){const zz=Z0-i*PA,e=.18,fl=(i*7+(s>0?3:0))%4,des=fl*.25+(s>0?.13:0),m=(a,b,t)=>V(s*(AN+t),b,zz-a),u=(a,b)=>[(s>0?1-a/4.4:a/4.4)+des,b/AL];
  const p={tipo:'pared',lado:s,e,c:V(s*AN,1.6,zz-PA/2),pz:celdas(PA,AL,11).map(P=>pieza(P,e,m,u,lad))};PAR.push(p);paneles.push(p);
  if(puertas[s].includes(i)){const d=new T.Mesh(new T.BoxGeometry(1.24,2.2,.07),[mu,mu,mu,mu,mu,mu]);d.userData.s=V(1.24,2.2,.07);const g=new T.Group();g.add(d);sombra(g);g.userData.s=d.userData.s;const pos=V(s*(AN-.03),1.1,zz-PA/2);g.position.copy(pos);g.rotation.y=-s*Math.PI/2;sc.add(g);let suel;p.adorno=(o,fu)=>{g.updateMatrixWorld();const q=g.quaternion.clone();sc.remove(g);const w=g.clone();w.position.set(0,0,0);w.quaternion.identity();suel=suelta(w,cajaS(g,.96),18,pos.clone().add(V(-s*.15,.05,0)),q,V(-s*R(1.5,3.5),R(1,2.5),(pos.z-o.z>0?1:-1)*fu*.5),V(R(-3,3),R(-2,2),R(-5,5)),{ad:.35,choca(v){if(v>2)toca('caja',{v:.8,r:.6})}})};p.repone=()=>{g.position.copy(pos);g.rotation.set(0,-s*Math.PI/2,0);sc.add(g)}}}
 for(let i=0;i<NP;i++){const zz=Z0-i*PA,m=(a,b,t)=>V(-AN-.18+a,AL+t,zz-b);const p={tipo:'techo',lado:0,e:.16,c:V(0,AL,zz-PA/2),pz:celdas(AN*2+.36,PA,9).map(P=>pieza(P,.16,m,(a,b)=>[a/2.6,b/2.6+i*.37],(a,b)=>[a,b]))};TEC.push(p);paneles.push(p)}
 [[1.3,5.2],[-1.3,-.6],[1.3,-6],[-1.3,-11.4],[1.3,-16.8],[-1.3,-22]].forEach(([x,z])=>{const l=.56,m=(a,b,t)=>V(x-l/2+a,b,z+l/2-t),u=(a,b)=>[a/4.4+.1+(x>0?.2:0),b/AL];const p={tipo:'col',e:l,x,z,l,c:V(x,1.5,z),pz:celdas(l,AL,13).map(P=>pieza(P,l,m,u,lad))};PAR.push(p);columnas.push(p)});
 lote(mp,PAR);lote(mt,TEC);
 // piso mojado, y afuera la ladera
 const mf=new T.MeshStandardMaterial({map:ts.clone(),bumpMap:ts,bumpScale:2.5,roughness:.42,metalness:.05,color:0x9a948c});mf.map.repeat.set(2.2,18);mf.bumpMap=mf.map;const ps=new T.Mesh(new T.PlaneGeometry(AN*2+.4,PA*NP),mf);ps.rotation.x=-Math.PI/2;ps.position.set(0,0,(Z0+Z1)/2);ps.receiveShadow=true;sc.add(ps);
 const ti=new T.Mesh(new T.PlaneGeometry(17,PA*NP+14),new T.MeshStandardMaterial({color:0x3a3129,roughness:1}));ti.rotation.x=-Math.PI/2;ti.position.set(0,-.02,(Z0+Z1)/2);ti.receiveShadow=true;sc.add(ti);
 const tCh=lienzo(x=>{x.fillStyle='#000';x.fillRect(0,0,256,256);x.filter='blur(5px)';x.fillStyle='#fff';for(let i=0;i<16;i++){const a=R(6.28),d=R(58);x.beginPath();x.ellipse(128+Math.cos(a)*d,128+Math.sin(a)*d*.7,R(18,46),R(12,30),R(3),0,7);x.fill()}});for(let i=0;i<9;i++){const c=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({color:0x15130f,roughness:.03,metalness:.2,transparent:true,opacity:.5,alphaMap:tCh,depthWrite:false}));c.scale.set(R(1.2,2.4),R(1.2,2.8),1);c.rotation.x=-Math.PI/2;c.position.set(R(-1.6,1.6),.004+i*.0004,R(Z1+2,Z0-2));c.receiveShadow=true;sc.add(c)}
 // fondos del pasillo
 for(const z of[Z0+.05,Z1-.05]){const b=new T.Mesh(new T.PlaneGeometry(AN*2+.4,AL+.2),mp.clone());b.material.map=tp;b.position.set(0,AL/2,z);b.rotation.y=z>0?Math.PI:0;b.receiveShadow=true;sc.add(b);const d=new T.Mesh(new T.BoxGeometry(1.35,2.4,.08),mu);d.position.set(0,1.2,z+(z>0?-.06:.06));sc.add(d)}
 // la ciudad de noche, se ve cuando caen las paredes
 tn.wrapS=T.MirroredRepeatWrapping;tn.wrapT=T.ClampToEdgeWrapping;panorama=new T.Mesh(new T.SphereGeometry(150,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:tn}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D t;varying vec3 d;void main(){vec3 n=normalize(d);float az=atan(n.x,-n.z)/6.28318,el=asin(n.y);float v=el>0.?.36+.63*(1.-exp(-el*1.6)):.36+el*1.1;vec3 c=texture2D(t,vec2(az*4.+.3,clamp(v,.01,.99))).rgb;c=mix(c,vec3(.012,.016,.03),smoothstep(.8,1.4,el));gl_FragColor=vec4(c*1.25,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));sc.add(panorama);
 // tubos y cables
 const mc=new T.MeshStandardMaterial({color:0x15120f,roughness:.7}),mh=new T.MeshStandardMaterial({color:0x6b4a35,metalness:.6,roughness:.55});M.tubos=[];for(const[x,y,r]of[[-AN+.14,2.95,.05],[-AN+.12,2.78,.03],[AN-.13,3.02,.045]])for(let i=0;i<NP;i++){const t=new T.Mesh(new T.CylinderGeometry(r,r,PA,10),mh);t.rotation.x=Math.PI/2;const p0=V(x,y,Z0-PA*(i+.5));t.position.copy(p0);t.castShadow=true;sc.add(t);M.tubos.push({t,p0,cae:0})}
 // bombillos que titilan
 const vid=new T.SphereGeometry(.052,14,10);for(let i=0;i<9;i++){const z=Z0-3-i*4.3,x=(i%2?.35:-.3),g=new T.Group(),lar=R(.35,.6);const ca=new T.Mesh(new T.CylinderGeometry(.006,.006,lar,5),mc);ca.position.y=-lar/2;const so=new T.Mesh(new T.CylinderGeometry(.024,.028,.07,10),mc);so.position.y=-lar;const m=new T.MeshBasicMaterial({color:0xffd9a0});const b=new T.Mesh(vid,m);b.position.y=-lar-.07;const ha=new T.Sprite(new T.SpriteMaterial({map:lienzo(x=>{const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,200,120,.8)');g.addColorStop(.2,'rgba(255,170,80,.25)');g.addColorStop(1,'rgba(255,150,60,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));ha.scale.setScalar(.9);ha.position.y=-lar-.07;g.add(ca,so,b,ha);g.position.set(x,AL,z);sc.add(g);bom.push({g,m,ha,x,z,y:AL-lar-.07,i:1,vivo:true,t:R(3),mala:i%3==1?1:.35,bal:R(6)})}
 // motos, cajas CLAP y bombonas que salen volando
 M.moto=norma(await glb('moto.glb'),1.85,'x');M.caja=norma(await glb('caja.glb'),.46,'x');
 const mb=new T.MeshStandardMaterial({color:0x3f6a7d,roughness:.5,metalness:.5}),pf=[[0,0],[.15,0],[.165,.05],[.165,.62],[.13,.74],[.05,.79],[.05,.83],[.09,.84],[.09,.92],[0,.92]].map(p=>new T.Vector2(...p));const bg=new T.LatheGeometry(pf,24);bg.translate(0,-.46,0);M.bombona=new T.Group();M.bombona.add(new T.Mesh(bg,mb));M.bombona.userData.s=V(.33,.92,.33);sombra(M.bombona);
 const pro=(o,x,z,ry,m,alto=0)=>props.push({o,p:V(x,o.userData.s.y/2+alto,z),ry,m});
 pro(M.moto,1.72,-3.2,1.52,60);pro(M.moto,-1.74,-14.2,-1.62,60);pro(M.bombona,-2.05,3.6,0,14);pro(M.bombona,-2.02,3.2,1,14);pro(M.bombona,2.05,-9.2,0,14);pro(M.bombona,2.0,-19.6,0,14);
 for(const[x,z]of[[1.95,2.2],[-1.95,-6.6],[1.95,-12.6]]){pro(M.caja,x,z,.2,6);pro(M.caja,x-Math.sign(x)*.02,z+.03,-.15,6,M.caja.userData.s.y+.005);pro(M.caja,x,z-.55,.5,6)}
 const pm=new T.PMREMGenerator(ren),e2=new T.Scene();e2.add(panorama.clone());sc.environment=pm.fromScene(e2,0,.1,300).texture;sc.environmentIntensity=.22}
function ponProps(){for(const p of props)suelta(p.o.clone(),cajaS(p.o,.94),p.m,p.p,new T.Quaternion().setFromEuler(new T.Euler(0,p.ry,0)),V(),V(),{prop:true,quieto:true,ad:.35,choca(v){if(v>1.5)toca(p.m>20?'golpe':p.m>10?'botella':'caja',{v:cl(v/8,.2,.9),r:p.m>10?.55:R(.8,1)})}})}
function luces(dt){// titileo: cada bombillo tiene su carácter
 for(const b of bom){if(!b.vivo){b.i=0;if(b.g.visible&&paneles.some(p=>p.roto&&p.tipo=='techo'&&Math.abs(p.c.z-b.z)<=PA/2))b.g.visible=false;continue}b.t-=dt;if(b.t<0){b.on=!b.on;b.t=b.on?R(.02,.13)*(R()<.25?5:1):R(.8,5)*(1.3-b.mala);if(b.on&&Math.abs(b.z-J.p.z)<7&&R()<.6)toca('chispas',{v:.35*b.mala,at:R(0,2),d:.35,x:(b.x-J.p.x)/3})}const ob=b.on?R(0,.25):1-.12*R()*b.mala;b.i+=(ob*(1-.75*E.apa)-b.i)*Math.min(1,dt*38);const v=.12+b.i*1.5;b.m.color.setRGB(v*1.5,v*1.12,v*.62);b.ha.material.opacity=b.i*.85;b.bal+=dt*1.6;b.am=(b.am||.03)*Math.exp(-dt*.25);b.g.rotation.z=Math.sin(b.bal)*Math.max(.02,b.am);b.g.rotation.x=Math.cos(b.bal*.83)*Math.max(.015,b.am)}
 const L=bom.filter(b=>b.vivo).sort((a,b)=>Math.abs(a.z-(J.p.z*.45+E.root.position.z*.55))-Math.abs(b.z-(J.p.z*.45+E.root.position.z*.55)));pl.forEach((l,i)=>{const b=L[i];if(b){l.position.set(b.x+Math.sin(b.g.rotation.z)*.5,b.y,b.z);l.intensity=b.i*4.6}else l.intensity=0});
 const ro=paneles.filter(p=>p.roto).length/paneles.length;E.ro=ro;luna.intensity+=(ro*3.4-luna.intensity)*Math.min(1,dt);hemi.intensity=.2+ro*.75;sc.fog.density=.052-.028*Math.min(1,ro*1.6);
 lin.position.copy(cam.position).add(_a.set(.12,.1,.7).applyQuaternion(cam.quaternion));lin.target.position.copy(cam.position).add(_a.set(0,-.02,-4).applyQuaternion(cam.quaternion));lin.intensity=6*(1-.22*E.apa*(R()<.3?1:.4));
 brasa.position.copy(E.root.position).add(_a.set(0,1.7,0));_b.set(Math.sin(E.root.rotation.y),0,Math.cos(E.root.rotation.y));brasa.position.addScaledVector(_b,.75);brasa.intensity=E.br*2.1;
 for(const t of M.tubos){if(t.cae==1){t.v-=9.8*dt;t.t.position.y+=t.v*dt;t.t.rotation.z+=t.g*dt;t.t.rotation.x+=t.g*.12*dt;if(t.t.position.y<.06){t.t.position.y=.06;t.t.rotation.x=Math.PI/2;t.cae=2}}}}

// ---------- el Comandante
const E={apa:0,br:.5};const SP=20,hueso={};
const defs=[['Spine02','Spine',.34,.55,75,8,.35],['Spine','neck',.31,.7,80,8,.4],['neck','Head',.13,1.6,95,9,.4],['Head','head_end',.165,4.5,95,8,.7],
 ['LeftArm','LeftForeArm',.13,1.9,62,6.5,1],['LeftForeArm','LeftHand',.11,3,62,6.5,1],['LeftHand','LeftHand_End',.08,6,70,7,.9],['RightArm','RightForeArm',.13,1.9,62,6.5,1],['RightForeArm','RightHand',.11,3,62,6.5,1],['RightHand','RightHand_End',.08,6,70,7,.9],
 ['LeftUpLeg','LeftLeg',.17,1,78,7.5,.6],['LeftLeg','LeftFoot',.13,1.8,65,6.5,.9],['LeftFoot','LeftToe_end',.09,4,80,7,.6],['RightUpLeg','RightLeg',.17,1,78,7.5,.6],['RightLeg','RightFoot',.13,1.8,65,6.5,.9],['RightFoot','RightToe_end',.09,4,80,7,.6]];
const VER=V(.118,2.205,.13),BOC=V(-.012,2.0,.25);let uni;
async function persona(){
 const g=await glb('mortadelo.glb');E.root=new T.Group();E.root.add(g.scene);sc.add(E.root);sombra(g.scene);g.scene.traverse(o=>{if(o.isBone)hueso[o.name]=o;if(o.isSkinnedMesh){E.mesh=o;o.frustumCulled=false}});
 E.mix=new T.AnimationMixer(g.scene);E.ac={};E.rm={};for(const a of g.animations){const t=a.tracks.find(t=>t.name=='Hips.position'),n=t.times.length,k=a.name=='caer'?.36:a.name=='parar'?1:0;if(k)E.rm[a.name]={t:t.times.slice(),z:Float32Array.from(t.times,(_,i)=>t.values[i*3+2]*k)};for(let i=0;i<n;i++){t.values[i*3]=k?-.015:-.015+(t.values[i*3]+.015)*(a.name=='caminar'?.3:.6);t.values[i*3+2]=k?-.03:-.03+(t.values[i*3+2]+.03)*(a.name=='caminar'?1:.75)}E.ac[a.name]=E.mix.clipAction(a)}
 uni={uSp:{value:Array.from({length:SP},()=>new T.Vector4(0,-9,0,.001))},uBo:{value:0},uBr:{value:.6},uVe:{value:0}};
 const m=E.mesh.material;m.envMapIntensity=1;m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vB;uniform float uBo;').replace('#include <begin_vertex>',`#include <begin_vertex>
vB=position;{float j=smoothstep(2.012,1.992,position.y)*smoothstep(.0,.12,position.z)*smoothstep(1.84,1.93,position.y)*smoothstep(.2,.13,abs(position.x));float an=uBo*.42*j;vec2 h=vec2(2.05,.02),r=vec2(position.y,position.z)-h;transformed.y=h.x+r.x*cos(an)-r.y*sin(an);transformed.z=h.y+r.x*sin(an)+r.y*cos(an);
float up=smoothstep(2.0,2.02,position.y)*smoothstep(2.1,2.04,position.y)*smoothstep(.16,.24,position.z)*smoothstep(.1,.05,abs(position.x));transformed.y+=uBo*.012*up;}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vB;uniform vec4 uSp[${SP}];uniform float uBo,uBr,uVe;float mg=0.;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
  .replace('#include <map_fragment>',`#include <map_fragment>
vec3 bas=diffuseColor.rgb;{float a=n3(vB*42.),b=n3(vB*105.);for(int i=0;i<${SP};i++){vec4 s=uSp[i];vec3 d=vB-s.xyz;if(dot(d,d)>.12)continue;float q=length(d)/s.w+(a-.5)*.75+(b-.5)*.25;float k=smoothstep(1.,.86,q);
 if(d.y<0.){float dr=length(d.xz)+abs(n3(vec3(vB.xz*60.,s.x*9.))-.5)*.025;k=max(k,smoothstep(.02,.008,dr)*smoothstep(-s.w*(2.2+2.*h3(s.xyz*9.)),-s.w*1.2,d.y));}
 k=max(k,smoothstep(.93,.97,n3(vB*80.+s.xyz*20.))*smoothstep(s.w*2.4,s.w,length(d)));mg=max(mg,k);}
vec3 pulpa=mix(vec3(.80,.27,.006),vec3(.95,.52,.03),n3(vB*30.+4.));pulpa*=.55+.5*a+.15*b;diffuseColor.rgb=mix(diffuseColor.rgb,pulpa,mg*.93);
float bo=uBo*smoothstep(1.986,1.996,vB.y)*smoothstep(2.018,2.008,vB.y)*smoothstep(.17,.2,vB.z)*smoothstep(.075,.055,abs(vB.x+.012));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.004,.002),min(1.,bo*3.));}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.2,mg);')
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{float br=smoothstep(.28,.62,bas.r-bas.b)*(1.-mg);float oj=smoothstep(2.05,2.07,vB.y)*smoothstep(2.16,2.13,vB.y)*smoothstep(.16,.2,vB.z)*smoothstep(.55,.9,bas.r);totalEmissiveRadiance+=vec3(1.,.27,.04)*br*uBr*2.2+vec3(1.,.55,.12)*oj*(1.2+uBr*2.5);
float ve=smoothstep(.105,.05,distance(vB,vec3(.118,2.205,.13)))*smoothstep(.12,.3,bas.r-bas.g+.1);totalEmissiveRadiance+=vec3(1.,.03,.02)*ve*uVe*1.6;}`)};
 const p=E.mesh.geometry.attributes.position,si=E.mesh.geometry.attributes.skinIndex,sw=E.mesh.geometry.attributes.skinWeight,sk=E.mesh.skeleton;E.vh={};for(let i=0;i<p.count;i++){let b=0,w=0;for(let k=0;k<4;k++){const x=sw.getComponent(i,k);if(x>w){w=x;b=si.getComponent(i,k)}}(E.vh[sk.bones[b].name]??=[]).push(i)}
 E.inv={};sk.bones.forEach((b,i)=>E.inv[b.name]=sk.boneInverses[i]);E.res=defs.map(d=>({n:d[0],f:d[1],r:d[2],ii:d[3],k:d[4],c:d[5],mx:d[6],b:hueso[d[0]],e:hueso[d[1]],th:V(),w:V()}));E.rp=Object.fromEntries(E.res.map(r=>[r.n,r]));
 M.boina=norma(await glb('boina.glb'),.5,'x');M.boina.traverse(m=>{if(m.isMesh){m.material.metalness=0;m.material.metalnessMap=null;m.material.roughness=1;m.material.color.set(0xa89c9c)}});
 E.verL=VER.clone().applyMatrix4(E.inv.Head);E.bocL=BOC.clone().applyMatrix4(E.inv.Head);
 M.ver=new T.Sprite(new T.SpriteMaterial({map:lienzo(x=>{const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,70,40,.75)');g.addColorStop(.35,'rgba(255,30,20,.25)');g.addColorStop(1,'rgba(255,0,0,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));M.ver.scale.setScalar(.42);M.ver.position.copy(E.verL).add(V(.02,.02,.05));hueso.Head.add(M.ver)}
const BOI=[V(.0,2.205,.12),new T.Euler(.72,0,-.12)];
function cuelga(o,h,p,e){const m=new T.Matrix4().compose(p,new T.Quaternion().setFromEuler(e),V(1,1,1)).premultiply(E.inv[h]);m.decompose(o.position,o.quaternion,o.scale);hueso[h].add(o)}
function pon(n,{fade=.25,from=0,sp=1,loop=true}={}){const a=E.ac[n];if(E.cur===a&&loop)return;a.reset();a.setLoop(loop?T.LoopRepeat:T.LoopOnce,1/0);a.clampWhenFinished=true;a.time=from;a.setEffectiveTimeScale(sp);a.setEffectiveWeight(1);a.play();if(E.cur&&E.cur!==a)E.cur.crossFadeTo(a,fade,false);E.cur=a}
const dist=()=>Math.hypot(E.root.position.x-J.p.x,E.root.position.z-J.p.z);
const VMAX=700;
function reset(){[...cuer].forEach(quita);reparaTodo();ponProps();ondas.forEach(o=>o.m.visible=false);ondas.length=0;M.boina.removeFromParent();M.boina.scale.set(1,1,1);E.res.forEach(r=>{r.th.set(0,0,0);r.w.set(0,0,0)});uni.uSp.value.forEach(s=>s.set(0,-9,0,.001));uni.uBo.value=0;uni.uVe.value=0;E.isp=0;cuelga(M.boina,'Head',...BOI);
 Object.assign(E,{boina:true,agarre:100,vida:VMAX,st:'',t:0,em:V(),vel:V(),pa:null,cdC:7,cdM:1,cdE:12,ago:0,apa:0,br:.55,brO:.55,lk:0,baja:1,can:0,vert:0,arc:0,emi:0,luz:0,ro:0,bz:0,fin:0,nCan:0,canto1:0,ab:0,lev:0,pre:0,caida:0,let:''});M.ver.material.opacity=0;
 for(const b of bom){b.vivo=true;b.g.visible=true;b.m.visible=true;b.g.children[2].visible=true;b.am=.03}for(const t of M.tubos){t.t.position.copy(t.p0);t.t.rotation.set(Math.PI/2,0,0);t.cae=0}
 E.root.position.set(0,0,-13);E.root.rotation.set(0,0,0);E.mix.stopAllAction();E.cur=null;pon('caminar',{fade:0});E.st='camina';calla();luna.intensity=0;
 Object.assign(J,{yaw:0,pit:.02,gv:0,fin:false,sac:0,sacv:0,fase:null,kick:-1,puño:-1,arma:'mango',n:{piedra:8,botella:5},rol:0,lento:0});J.p.set(0,1.6,3);J.v.set(0,0,0);J.iz.visible=false;elige('mango');bugs.length=0;dec.forEach(d=>d.visible=false);gor.forEach(g=>g.on=0);man.length=0;$('boi').classList.remove('cae');$('sub').style.opacity=0;
 const h=location.hash.slice(1);if(h=='cancion'){E.cdC=.6;E.root.position.z=-7}if(h=='nota'){E.cdC=.1;E.salta=8.2;E.root.position.z=-6}if(h=='verruga'){E.agarre=12;E.root.position.z=-3;E.cdC=14}if(h=='final'){E.agarre=8;E.vida=30;E.root.position.z=-3;E.cdC=14}}

// ---------- jugador
const J={p:V(0,1.6,3),yaw:0,pit:0,gv:0,v:V(),sac:0,sacv:0,kick:-1,puño:-1,jug:false,rol:0,arma:'mango',n:{}};
const vm=new T.Group(),lv=new T.Group();cam.add(vm,lv);
const ARM={mango:{v:18,m:.35,r:.052,d:7,b:11},piedra:{v:20,m:.8,r:.06,d:11,b:15},botella:{v:17,m:.5,r:.05,d:14,b:17}};
async function manos(){
 M.mango=norma(await glb('mango.glb'),.125);
 const gp=new T.IcosahedronGeometry(.046,5),P=gp.attributes.position;for(let i=0;i<P.count;i++){_a.fromBufferAttribute(P,i);const k=1+.14*Math.sin(_a.x*70+1)*Math.cos(_a.y*62)+.1*Math.sin(_a.z*95+_a.x*40)+.018*Math.sin(_a.x*420)*Math.sin(_a.y*390)*Math.sin(_a.z*450);P.setXYZ(i,_a.x*k*1.15,_a.y*k*.85,_a.z*k)}gp.computeVertexNormals();M.piedra=new T.Group();M.piedra.add(new T.Mesh(gp,new T.MeshStandardMaterial({color:0x8a7d70,roughness:1,map:M.tPiso,bumpMap:M.tPiso,bumpScale:3})));
 const pf=[[0,0],[.033,0],[.036,.012],[.036,.125],[.03,.15],[.014,.178],[.0135,.225],[.016,.23],[.016,.242],[0,.242]].map(p=>new T.Vector2(...p)),bg=new T.LatheGeometry(pf,20);bg.translate(0,-.12,0);M.botella=new T.Group();M.botella.add(new T.Mesh(bg,new T.MeshStandardMaterial({color:0x2f5a24,roughness:.08,metalness:.1,transparent:true,opacity:.86})));const et=new T.Mesh(new T.CylinderGeometry(.0365,.0365,.055,20,1,true),new T.MeshStandardMaterial({color:0xd8c48a,roughness:.9}));et.position.y=-.05;M.botella.add(et);
 sombra(M.piedra);sombra(M.botella);
 const b=norma(await glb('brazo.glb'),.46,'x');const X=V(-.3,.42,-.86).normalize(),Z=V(-.62,.66,.42);Z.addScaledVector(X,-Z.dot(X)).normalize();const Y=V().crossVectors(X,Z),m=new T.Matrix4().makeBasis(X,Y,Z),g=new T.Group();g.matrixAutoUpdate=false;g.matrix.copy(m);g.add(b);vm.add(g);J.gm=g;
 const br=new T.Mesh(new T.CylinderGeometry(.052,.043,.36,20),new T.MeshStandardMaterial({color:0x5c341c,roughness:.8}));br.rotation.z=Math.PI/2;br.position.set(-.36,-.055,0);g.add(br);const mg=new T.Mesh(new T.CylinderGeometry(.075,.068,.2,20,1,true),new T.MeshStandardMaterial({color:0x35383c,roughness:1,side:2}));mg.rotation.z=Math.PI/2;mg.position.set(-.5,-.055,0);g.add(mg);
 J.hand=new T.Group();J.hand.position.set(.135,.052,.062);J.hand.userData.mg=1;g.add(J.hand);J.ob={};for(const k of['mango','piedra','botella']){const o=M[k].clone();o.traverse(q=>{q.castShadow=false;if(q.isMesh){q.material=q.material.clone();q.material.color.multiplyScalar(.5)}});o.rotation.set(.3,.2,k=='botella'?.35:1.2);if(k=='botella')o.position.set(.0,.04,0);J.hand.add(o);J.ob[k]=o}
 b.traverse(o=>{if(o.isMesh){o.castShadow=false;o.material.metalness=0;o.material.metalnessMap=null;o.material.color.set(0x7d6250)}});
 const b2=g.clone(),e=new T.Group();e.add(b2);J.iz=e;e.scale.x=-1;b2.children.forEach(c=>{if(c.userData.mg)c.visible=false});b2.matrixAutoUpdate=false;b2.matrix.copy(m);e.visible=false;cam.add(e);
 const p=norma(await glb('pierna.glb'),.85);p.traverse(o=>{if(o.isMesh)o.castShadow=false});const q=new T.Group();q.add(p);q.rotation.set(-1.28,0,0);lv.add(q);lv.visible=false}
function elige(k){if(k!='mango'&&!(J.n[k]>0))return;J.arma=k;pintaArmas()}
function pintaArmas(){for(const k in J.ob)J.ob[k].visible=k==J.arma;for(const k of['mango','piedra','botella']){const e=$('w_'+k);e.classList.toggle('si',k==J.arma);e.disabled=k!='mango'&&!J.n[k];if(k!='mango')e.lastChild.textContent=J.n[k]}}
const man=[];
function rayo(x,y){const n=new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),rc=new T.Raycaster();rc.setFromCamera(n,cam);return rc.ray}
function blanco(x,y){const r=rayo(x,y),o=r.origin.clone(),d=r.direction.clone();
 if(!E.boina&&!/cae|muere/.test(E.st)){const v=verruga(),k=v.clone().sub(o).dot(d);if(k>0&&o.clone().addScaledVector(d,k).distanceTo(v)<.13+.012*k)return{b:hueso.Head,l:E.verL.clone(),p:v}}
 const h=barre(o,o.clone().addScaledVector(d,40),.03);if(h){const b=/boina|verruga/.test(h.n)?hueso.Head:hueso[h.n];return{b,l:b.worldToLocal(h.p.clone()),p:h.p}}
 let t=30;if(d.y<0)t=Math.min(t,-o.y/d.y);if(Math.abs(d.x)>1e-3)t=Math.min(t,((d.x>0?AN:-AN)-o.x)/d.x);return{p:o.addScaledVector(d,t)}}
function arma(){if(!J.jug||J.fin||J.fase)return false;J.fase='atras';J.ft=0;J.pw=0;J.soltar=false;return true}
function lanza(x,y,pw=0){if(J.fase!='atras'&&!arma())return;J.tiro=blanco(x,y);J.pw=pw;J.soltar=true}
function sale(){const k=J.arma,A=ARM[k],de=J.hand.getWorldPosition(V()),q0=J.tiro,a=q0.b?q0.b.localToWorld(q0.l.clone()):q0.p.clone(),v=A.v+17*J.pw,t=Math.max(.05,a.distanceTo(de)/v);if(q0.b)a.addScaledVector(E.vel,t);const ve=a.clone().sub(de).divideScalar(t);ve.y+=4.91*t;
 toca('aire',{v:.5+.5*J.pw,r:1.05-.25*J.pw});const o=suelta(M[k].clone(),k=='botella'?new C.Box(new C.Vec3(.036,.11,.036)):new C.Sphere(A.r),A.m,de,J.hand.getWorldQuaternion(new T.Quaternion()),ve,V(R(-22,-14),R(-4,4),R(-3,3)),{tiro:k,pw:J.pw,choca(vv,e){if(vv<4||o.roto)return;o.roto=true;const c=e.contact,p=V(o.b.position.x,o.b.position.y,o.b.position.z),N=V(c.ni.x,c.ni.y,c.ni.z);if(e.body===c.bi)N.negate();N.negate();if(k=='mango'){if(e.body.mass==0){calca(p.clone().addScaledVector(N,-.045),N,R(.28,.42),tMan);chorrito(p,N.multiplyScalar(2),10,0)}toca('splat',{v:.5,r:R(.95,1.15)})}else if(k=='piedra'){toca('golpe',{v:.5,r:1.5});chorrito(p,N.multiplyScalar(1.5),6,2);o.roto=false;o.toc=true}else vidrios(o,p,N)}});o.b.linearDamping=.02;man.push(o);if(k!='mango'){J.n[k]--;if(!J.n[k])J.arma='mango';pintaArmas()}}
function vidrios(o,p,N){toca('botella',{v:1,r:R(1.1,1.3)});chorrito(p,N.clone().multiplyScalar(2.4),26,1);o.muere=true}

// ---------- golpes: contra qué parte del cuerpo pega cada cosa
const verruga=()=>hueso.Head.localToWorld(E.verL.clone());
function seg(p,q,a,b){_u.subVectors(q,p);_w.subVectors(b,a);_d.subVectors(p,a);const A=_u.dot(_u),B=_u.dot(_w),Cc=_w.dot(_w),D=_u.dot(_d),e=_w.dot(_d),den=A*Cc-B*B;let s=den>1e-9?cl((B*e-Cc*D)/den,0,1):0,t=Cc>1e-9?(B*s+e)/Cc:0;t=cl(t,0,1);s=A>1e-9?cl((B*t-D)/A,0,1):0;return{s,d:p.clone().addScaledVector(_u,s).distanceTo(a.clone().addScaledVector(_w,t))}}
function barre(p,q,r){let be=null;const L=p.distanceTo(q)||1;const pr=(n,a,b,rr)=>{const h=seg(p,q,a,b);if(h.d<rr+r){const s=h.s-Math.sqrt(Math.max(0,(rr+r)**2-h.d*h.d))/L*.8;if(!be||s<be.s)be={n,s,p:p.clone().lerp(q,cl(s,0,1))}}};
 for(const o of E.res)pr(o.n,o.b.getWorldPosition(_a).clone(),o.e.getWorldPosition(_b).clone(),o.r);if(be){if(E.boina){const c=M.boina.getWorldPosition(V());if(be.n=='Head'&&be.p.y>c.y-.1)be.n='boina'}else if(/Head|neck|Spine$|Shoulder/.test(be.n)&&seg(p,q,verruga(),verruga()).d<.115+r)be.n='verruga'}else if(E.boina){const c=M.boina.getWorldPosition(V());pr('boina',c.clone().add(V(-.12,.02,0)),c.clone().add(V(.12,.02,0)),.12)}
 return be}
const CAD={Head:['neck','Spine'],neck:['Spine'],Spine:['Spine02'],Spine02:[],LeftHand:['LeftForeArm','LeftArm','Spine'],LeftForeArm:['LeftArm','Spine'],LeftArm:['Spine'],RightHand:['RightForeArm','RightArm','Spine'],RightForeArm:['RightArm','Spine'],RightArm:['Spine'],LeftFoot:['LeftLeg'],LeftLeg:['LeftUpLeg'],LeftUpLeg:['Spine02'],RightFoot:['RightLeg'],RightLeg:['RightUpLeg'],RightUpLeg:['Spine02']};
function empuje(n,p,Jv,g=1){let f=g;for(const k of[n,...CAD[n]]){const r=E.rp[k],jo=r.b.getWorldPosition(V()),br=p.clone().sub(jo).addScaledVector(r.e.getWorldPosition(_b).sub(jo),.4);r.w.add(br.cross(Jv).multiplyScalar(r.ii*f*1.9));f*=.55}E.em.x+=Jv.x*.03*g;E.em.z+=Jv.z*.03*g}
function mancha(n,p,dir,r){const cand=n=='Spine02'||n=='Spine'?['Spine02','Spine01','Spine','Hips','LeftShoulder','RightShoulder']:[n.replace('Foot','ToeBase'),n];let me=1e9,mi=-1;const at=E.mesh.geometry.attributes.position;for(const c of cand){if(!E.vh[c])continue;const M4=new T.Matrix4().copy(E.inv[c]).invert().multiply(new T.Matrix4().copy(hueso[c].matrixWorld).invert()),o=p.clone().addScaledVector(dir,-.3).applyMatrix4(M4),d=p.clone().applyMatrix4(M4).sub(o).normalize();for(const i of E.vh[c]){_a.fromBufferAttribute(at,i).sub(o);const t=_a.dot(d),l=Math.sqrt(Math.max(0,_a.lengthSq()-t*t)),s=l*3+t;if(s<me){me=s;mi=i}}}if(mi>=0){_a.fromBufferAttribute(at,mi);uni.uSp.value[E.isp++%SP].set(_a.x,_a.y,_a.z,r)}}
function golpea(o,h){const v=V(o.b.velocity.x,o.b.velocity.y,o.b.velocity.z),d=v.clone().normalize(),k=o.tiro;o.roto=o.toc=true;const n=h.n=='verruga'||h.n=='boina'?'Head':h.n;
 if(k=='mango'){toca('splat',{v:1,r:R(.9,1.1),x:h.p.x/4});chorrito(h.p,d.clone().multiplyScalar(-2.2).add(V(0,1.2,0)),16,0);if(h.n!='boina')mancha(n,h.p,d,/Spine/.test(n)?R(.1,.14):n=='Head'?.06:R(.07,.09));o.mesh.scale.set(1.1,.72,1.05)}
 else if(k=='piedra'){toca('golpe',{v:1,r:1.15});chorrito(h.p,d.clone().multiplyScalar(-2),12,3)}else{vidrios(o,h.p,d.clone().negate());chorrito(h.p,d.clone().multiplyScalar(-2),8,3)}
 o.b.velocity.set(-v.x*.14+R(-.6,.6),R(.2,1.2),-v.z*.14);o.b.position.set(h.p.x-d.x*.06,h.p.y,h.p.z-d.z*.06);dale(h.n,h.p,d,v.clone().multiplyScalar(k=='mango'?.35:.45),k,o.pw)}
const BASE={patada:[9,8],puño:[6,10]};
function dale(n,p,d,Jv,k,pw=0){if(/muere/.test(E.st))return;const A=ARM[k],dñ=(A?A.d:BASE[k][0])*(1+pw*.9),bo=(A?A.b:BASE[k][1])*(1+pw*.8),duro=pw>.55;if(duro)J.sacv+=2;empuje(n=='verruga'||n=='boina'?'Head':n,p,Jv,/cae|sube/.test(E.st)?.5:1);
 if(n=='boina'){afloja(bo*(E.st=='cansado'?1.5:1),Jv);baja(dñ*.35);return}
 // cortar la nota final: un golpe fuerte en la cabeza cuando está tomando aire
 if(E.st=='nota'&&!E.solto&&duro&&/Head|neck|verruga/.test(n)){calla(.03);aviso('¡Le cortaste la nota!',2.2);habla('dolor',1.2,{d:1.3});if(E.boina)afloja(38,Jv);baja(dñ*1.6);irA('cansado');J.lento=.6;return}
 if(E.boina){if(n=='Head')afloja(bo*.7,Jv);baja(dñ*.4);if(R()<.3&&!/canta|nota/.test(E.st)&&vozN=='')habla('dolor',.6,{at:R()<.5?0:1.4,d:1.1});return}
 if(n=='verruga'){E.vert++;baja(dñ*2.6);chorrito(p,d.clone().multiplyScalar(-2.5).add(V(0,1,0)),20,4);enjambre(p,8);E.dolV=1;if(!/canta|nota/.test(E.st))habla('dolor',1.1,{at:R()<.5?0:1.4,d:1.2});aviso(duro?'¡Durísimo en la verruga!':'¡En la verruga!');if(E.vida>0&&(E.vert%4==0||duro&&E.vert%2==0)&&!/nota|cae|sube/.test(E.st)){calla(.05);cae(Jv)}return}
 baja(dñ);if(R()<.35&&vozN=='')habla('dolor',.7,{at:R()<.5?0:1.4,d:1.1})}
function baja(x){E.vida=Math.max(0,E.vida-x);$('vj').firstChild.style.width=E.vida/VMAX*100+'%';if(E.vida<=0&&E.st!='muere'){if(E.boina){E.vida=1;return}irA('muere')}}
function afloja(k,Jv){if(!E.boina)return;E.agarre-=k;if(E.agarre<=0){tumba(Jv);return}M.boina.rotateZ(.004*k*(Jv.x<0?1:-1));M.boina.rotateX(-.003*k);M.boina.position.y+=.0004*k;aviso(E.agarre<40?'¡Ya casi se le cae la boina!':'Se le aflojó la boina')}
function tumba(Jv){E.boina=false;M.boina.updateWorldMatrix(true,false);const p=M.boina.getWorldPosition(V()),q=M.boina.getWorldQuaternion(new T.Quaternion());M.boina.removeFromParent();M.boina.position.set(0,0,0);M.boina.quaternion.identity();M.boina.scale.set(1,1,1);const w=new T.Group();w.add(M.boina);const s=M.boina.userData.s;suelta(w,new C.Box(new C.Vec3(s.x*.42,s.y*.3,s.z*.42)),.15,p.add(V(0,.08,0)),q,V(cl(Jv.x*.4,-3,3)+R(-.5,.5),2.8,cl(Jv.z*.3,-4,4)),V(R(1,2),R(8,12),R(-1,1)),{ad:.3});enjambre(p,24);J.lento=1.3;aviso('¡Le tumbaste la boina! Dale en la verruga',3.2);calla(.05);irA('rabia')}
function cae(Jv){irA('cae');E.root.rotation.y=Math.atan2(-Jv.x,-Jv.z);E.r0=E.root.position.clone();E.piso=0;toca('golpe',{v:1.2,r:.7});J.sacv+=2}

// ---------- la onda de la nota final
const ondas=[],esf=new T.SphereGeometry(1,48,32);
const mOn=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},o:{value:1}},vertexShader:'varying vec3 n,p,e;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);e=-normalize(m.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*m;}',
 fragmentShader:'varying vec3 n,p,e;uniform float t,o;float h(vec3 q){q=fract(q*.3183+.1);q*=17.;return fract(q.x*q.y*q.z*(q.x+q.y+q.z));}float v(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){float f=pow(1.-abs(dot(n,e)),1.6);float r=.5+.5*sin(p.y*46.+t*50.);float a=v(p*7.+t*2.);float k=f*(.35+.65*a)*(.55+.45*r)+.05;gl_FragColor=vec4(mix(vec3(1.,.34,.06),vec3(1.,.85,.55),f*a),k*o);}'});
function boca(){const b=hueso.Head;b.updateWorldMatrix(true,false);return b.localToWorld(E.bocL.clone())}
function onda(k){const m=new T.Mesh(esf,mOn.clone());m.position.copy(boca());m.renderOrder=5;sc.add(m);ondas.push({m,r:.2,max:(E.nCan>1?[6.5,11,17]:[4.5,7.5,11.5])[k],k,o:m.position.clone(),t:0});toca('boom',{v:1.3-.1*k,r:.85+.08*k});J.sacv+=5+3*k;J.gol=.09+.03*k;E.fl=1}
function cubierto(o){for(const c of columnas){if(c.roto)continue;const dx=J.p.x-o.x,dz=J.p.z-o.z,L=dx*dx+dz*dz,t=cl(((c.x-o.x)*dx+(c.z-o.z)*dz)/L,0,1);if(t<1&&Math.hypot(o.x+dx*t-c.x,o.z+dz*t-c.z)<.46&&Math.hypot(J.p.x-c.x,J.p.z-c.z)<2.6)return c}return null}
function mueveOndas(dt){for(const o of[...ondas]){o.t+=dt;const r0=o.r;o.r+=(15+o.k*2)*dt;const vi=1-o.r/o.max;o.m.scale.setScalar(o.r);o.m.material.uniforms.t.value=o.t;o.m.material.uniforms.o.value=cl(vi*1.6,0,1)*.95;const fu=4+7*Math.max(0,vi);
  const pega=p=>{const d=Math.hypot(p.x-o.o.x,p.y-o.o.y,p.z-o.o.z);return d<=o.r&&d>r0-.6&&d<o.max};let n=0;
  for(const p of paneles)if(!p.roto&&pega(p.c)&&(p.tipo=='pared'||o.k>0)&&!(p.tipo=='pared'&&o.k==0&&R()<.35)){rompe(p,o.o,fu);if(n++<2)toca(R()<.5?'derrumbe1':'derrumbe2',{v:lejosP(p.c),r:R(.8,1.1),x:(p.c.x-J.p.x)/4});if(R()<.3)J.n.piedra=Math.min(12,J.n.piedra+1)}
  if(n)pintaArmas();for(const c of columnas)if(!c.roto&&o.k==2&&pega(c.c)){if(cubierto(o.o)===c){c.pend=.35}else if(o.r<5.2){rompe(c,o.o,fu*.7);toca('derrumbe1',{v:lejosP(c.c)})}}
  for(const b of bom)if(b.vivo&&pega(_a.set(b.x,b.y,b.z))){if(o.k>0||R()<.6){b.vivo=false;b.g.children[2].visible=false;b.ha.material.opacity=0;chispea(V(b.x,b.y,b.z),18);toca('botella',{v:.5,r:R(1.6,2)});toca('chispas',{v:.8,at:R(2),d:.5})}b.am=.9}
  for(const t of M.tubos)if(!t.cae&&o.k>0&&pega(t.t.position)){t.cae=1;t.v=R(0,2);t.g=R(-2,2)}
  for(const c of cuer)if(!c.tiro&&c.on!=o&&pega(c.b.position)){c.on=o;const d=_a.set(c.b.position.x-o.o.x,0,c.b.position.z-o.o.z).normalize(),k=fu*R(.7,1.1)*(c.b.mass>40?.7:1);c.b.wakeUp();c.b.velocity.set(d.x*k,R(2,4.5),d.z*k);c.b.angularVelocity.set(R(-6,6),R(-6,6),R(-6,6))}
  if(!o.pj&&o.r>=J.p.distanceTo(o.o)){o.pj=1;if(o.r<o.max){const c=cubierto(o.o);J.sacv+=8;if(c){aviso('¡La columna te salvó!',1.6);polvo(c.c.clone(),3,1)}else{const d=J.p.clone().sub(o.o).setY(0).normalize();J.v.addScaledVector(d,9);daño(17+o.k*5,10)}}}
  if(o.r>o.max){sc.remove(o.m);o.m.material.dispose();ondas.splice(ondas.indexOf(o),1)}}
 for(const c of columnas)if(c.pend>0){c.pend-=dt;if(c.pend<=0){rompe(c,E.root.position.clone().setY(1.5),3);toca('derrumbe2',{v:1})}}}
const lejosP=p=>cl(5/(p.distanceTo(J.p)+2),.15,1);

// ---------- partículas
const tMan=lienzo(x=>{const g=(px,py,r)=>{const q=x.createRadialGradient(px,py,0,px,py,r);q.addColorStop(0,'rgba(255,190,40,1)');q.addColorStop(.75,'rgba(238,146,14,.97)');q.addColorStop(1,'rgba(214,116,6,0)');x.fillStyle=q;x.beginPath();x.arc(px,py,r,0,7);x.fill()};g(128,128,54);for(let i=0;i<70;i++){const a=R(6.28),d=R(30,118);g(128+Math.cos(a)*d,128+Math.sin(a)*d,R(2,17)*(1.25-d/118))}});
const tVo=lienzo(x=>{for(let i=0;i<34;i++){const a=R(6.28),d=R(66);x.fillStyle=`rgba(${60+R(30)|0},${50+R(26)|0},${14+R(14)|0},.42)`;x.beginPath();x.ellipse(128+Math.cos(a)*d,128+Math.sin(a)*d,R(12,44),R(10,34),a,0,7);x.fill()}});
const dec=[];let idc=0;for(let i=0;i<24;i++){const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({map:tMan,transparent:true,depthWrite:false,roughness:.18,polygonOffset:true,polygonOffsetFactor:-2-i*.1}));m.visible=false;sc.add(m);dec.push(m)}
function calca(p,n,s,t){if(Math.abs(n.x)>.5&&paneles.some(k=>k.roto&&k.lado==Math.sign(p.x)&&Math.abs(k.c.z-p.z)<PA/2))return;const m=dec[idc++%dec.length];m.material.map=t;m.position.copy(p).addScaledVector(n,.006+R(.004));m.quaternion.setFromUnitVectors(V(0,0,1),n);m.rotateZ(R(6.28));m.scale.setScalar(s);m.visible=true;m.userData.pared=Math.abs(n.x)>.5?Math.sign(p.x):0}
const PU=150,pul=[],iPu=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xffffff,roughness:.2}),PU);iPu.frustumCulled=false;sc.add(iPu);for(let i=0;i<PU;i++)pul.push({p:V(0,-9,0),v:V(),s:0,on:0,e:V(1,1,1),c:0});let ipu=0;const COL=[0xd97a08,0x4a8a3a,0x8d857a,0x2a1712,0x7a1208].map(c=>new T.Color(c));
function chorrito(p,v,n,c){for(let i=0;i<n;i++){const q=pul[ipu++%PU];q.p.copy(p);q.v.copy(v).multiplyScalar(R(.3,1.1)).add(V(R(-1.9,1.9),R(-.6,2),R(-1.9,1.9)));q.s=R(.004,c==1?.015:.012);q.on=1;q.c=c;q.e.set(R(.6,1.5),c==1?.25:R(.5,1),R(.7,1.6))}}
const NC=160,ch=[],gC=new T.BufferGeometry(),pC=new Float32Array(NC*3),cC=new Float32Array(NC*3);gC.setAttribute('position',new T.BufferAttribute(pC,3));gC.setAttribute('color',new T.BufferAttribute(cC,3));const PC=new T.Points(gC,new T.PointsMaterial({size:.05,map:lienzo(x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.3,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)},64,64),vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));PC.frustumCulled=false;sc.add(PC);for(let i=0;i<NC;i++)ch.push({p:V(0,-9,0),v:V(),t:9,l:1});let ich=0;
function chispea(p,n,v=2.6){for(let i=0;i<n;i++){const c=ch[ich++%NC];c.p.copy(p);c.v.set(R(-1,1),R(-.3,1),R(-1,1)).multiplyScalar(R(.4,1)*v);c.t=0;c.l=R(.4,1.1);c.g=6}}
const geoG=()=>{const P=[],ad=(g,x,y,z,sx,sy,sz)=>{g.scale(sx,sy,sz);g.translate(x,y,z);P.push(g.index?g.toNonIndexed():g)};ad(new T.IcosahedronGeometry(1,1),0,.35,-.25,.42,.36,.75);ad(new T.IcosahedronGeometry(1,1),0,.33,.55,.28,.26,.33);ad(new T.CylinderGeometry(.05,.09,.55,5).rotateX(1.9),0,.22,1.0,1,1,1);for(const s of[-1,1])for(let i=0;i<3;i++)ad(new T.CylinderGeometry(.03,.03,.7,3).rotateZ(s*1.1),s*.5,.18,-.4+i*.4,1,1,1);const n=P.reduce((a,g)=>a+g.attributes.position.count,0),pa=new Float32Array(n*3),na=new Float32Array(n*3);let o=0;P.forEach(g=>{pa.set(g.attributes.position.array,o);na.set(g.attributes.normal.array,o);o+=g.attributes.position.array.length});const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pa,3));g.setAttribute('normal',new T.BufferAttribute(na,3));return g};
const NG=700,gor=[],iGo=new T.InstancedMesh(geoG(),new T.MeshStandardMaterial({color:0x3a1e10,roughness:.3}),NG);iGo.frustumCulled=false;sc.add(iGo);for(let i=0;i<NG;i++)gor.push({p:V(0,-9,0),v:V(),a:0,s:0,on:0,t:0,sp:1});let igo=0;
function enjambre(p,n){for(let i=0;i<n;i++){const g=gor[igo++%NG];g.p.copy(p).add(V(R(-.1,.1),R(-.05,.1),R(-.1,.1)));g.v.set(R(-1.3,1.3),R(.3,2.4),R(-1.1,1.4));g.a=R(6.28);g.s=R(.009,.015);g.on=1;g.t=0;g.sp=R(.35,1.1)}}
const tPo=lienzo(x=>{const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(150,138,122,.6)');g.addColorStop(1,'rgba(150,138,122,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}),pol=[];for(let i=0;i<46;i++){const q=new T.Sprite(new T.SpriteMaterial({map:tPo,color:0x6b645b,transparent:true,depthWrite:false,opacity:0}));q.visible=false;sc.add(q);pol.push({q,t:99,v:V(),l:1,s:1})}let ipo=0;
function polvo(p,n,s=1){for(let i=0;i<n;i++){const o=pol[ipo++%pol.length];o.t=0;o.l=R(1.6,3.2);o.s=s;o.q.visible=true;o.q.position.copy(p).add(V(R(-.7,.7),R(-1.2,.8),R(-.7,.7)));o.q.material.rotation=R(6);o.v.set(R(-1.2,1.2),R(-.1,.5),R(-1.2,1.2))}}
const mt4=new T.Matrix4(),eu=new T.Euler(),ce=V();
function particulas(dt){pul.forEach((q,i)=>{if(q.on==1){q.v.y-=9.8*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<.006){q.p.y=.005;q.on=2;q.e.y=.35}}q.on?mt4.compose(q.p,q1.identity(),ce.copy(q.e).multiplyScalar(q.s)):mt4.makeTranslation(0,-9,0);iPu.setMatrixAt(i,mt4);iPu.setColorAt(i,COL[q.c])});iPu.instanceMatrix.needsUpdate=true;iPu.instanceColor.needsUpdate=true;
 ch.forEach((c,i)=>{c.t+=dt;if(c.t<c.l){c.v.y-=c.g*dt;c.p.addScaledVector(c.v,dt);if(c.p.y<.01){c.p.y=.01;c.v.y*=-.4}}const k=c.t<c.l?1-c.t/c.l:0;pC[i*3]=c.p.x;pC[i*3+1]=k?c.p.y:-9;pC[i*3+2]=c.p.z;cC[i*3]=k*2;cC[i*3+1]=k*k*1.1;cC[i*3+2]=k*k*k*.5});gC.attributes.position.needsUpdate=gC.attributes.color.needsUpdate=true;
 gor.forEach((g,i)=>{if(g.on){g.t+=dt;if(g.on==1){g.v.y-=9.8*dt;g.p.addScaledVector(g.v,dt);if(g.p.y<.002){g.p.y=.002;g.on=2;g.a=R(6.28)}}else{g.a+=(Math.sin(g.t*7+i)*1.4+R(-2,2))*dt;const v=g.sp*(Math.sin(g.t*3+i*2)>-.5?1:.05);g.p.x+=Math.sin(g.a)*v*dt;g.p.z+=Math.cos(g.a)*v*dt;if(g.t>9){g.s*=1-dt;if(g.t>13)g.on=0}}}if(g.on)mt4.compose(g.p,q1.setFromEuler(eu.set(0,g.a+Math.sin(g.t*30+i)*.08,0)),ce.setScalar(Math.max(g.s,1e-4)));else mt4.makeTranslation(0,-9,0);iGo.setMatrixAt(i,mt4)});iGo.instanceMatrix.needsUpdate=true;
 for(const o of pol){if(o.t>o.l){o.q.visible=false;continue}o.t+=dt;o.q.position.addScaledVector(o.v,dt);o.v.multiplyScalar(Math.exp(-1.6*dt));o.q.scale.setScalar((.7+o.t*1.1)*o.s);o.q.material.opacity=.5*sm(0,.15,o.t)*(1-o.t/o.l)}
 for(const m of dec)if(m.visible&&m.userData.pared&&paneles.some(p=>p.roto&&p.lado==m.userData.pared&&Math.abs(p.c.z-m.position.z)<PA/2))m.visible=false}
// gorgojos caminando por la pantalla
const bugs=[],bx=$('bugs').getContext('2d');function invade(n){for(let i=0;i<n;i++)bugs.push({x:innerWidth*R(.1,.9),y:innerHeight*R(.1,.85),a:R(6.28),s:R(9,20),t:0,l:R(3,6)});if(bugs.length>60)bugs.splice(0,bugs.length-60)}
function pantalla(dt){bx.clearRect(0,0,innerWidth,innerHeight);for(const b of bugs){b.t+=dt;b.a+=(R(-6,6)+Math.sin(b.t*5)*2)*dt;b.x+=Math.cos(b.a)*b.s*3.2*dt;b.y+=Math.sin(b.a)*b.s*3.2*dt;bx.save();bx.translate(b.x,b.y);bx.rotate(b.a);const s=b.s*cl((b.l-b.t)*2,0,1);bx.strokeStyle='#1d0e06';bx.lineWidth=s*.09;for(const q of[-1,1])for(let i=0;i<3;i++){const w=Math.sin(b.t*26+i*2+q)*.18;bx.beginPath();bx.moveTo((i-1)*s*.3,0);bx.lineTo(((i-1)*.42+w)*s,q*s*.42);bx.lineTo(((i-1)*.55+w)*s,q*s*.68);bx.stroke()}const g=bx.createLinearGradient(0,-s*.35,0,s*.35);g.addColorStop(0,'#2a1408');g.addColorStop(.4,'#7a4420');g.addColorStop(1,'#1c0c05');bx.fillStyle=g;bx.beginPath();bx.ellipse(-s*.15,0,s*.58,s*.33,0,0,7);bx.fill();bx.beginPath();bx.ellipse(s*.5,0,s*.26,s*.22,0,0,7);bx.fill();bx.lineWidth=s*.12;bx.beginPath();bx.moveTo(s*.7,0);bx.quadraticCurveTo(s*.95,s*.02,s*1.12,s*.12);bx.stroke();bx.restore()}for(let i=bugs.length;i--;)if(bugs[i].t>bugs[i].l)bugs.splice(i,1)}
function daño(n,k){if(J.fin)return;J.gv=Math.min(100,J.gv+n);J.sacv+=6;J.rol=R(-.12,.12);J.cal=2.5;toca('golpe',{v:1.1,r:.8});if(k){invade(k);toca('bichos',{v:.5,d:3,at:5})}if(J.gv>=100){J.fin=true;$('boi').classList.add('cae');habla('risa',1.2);fin('Te gorgorizaste','Mortadelo te puso la boina. En la nota final, escóndete detrás de una columna.',1500)}}
let ta;function aviso(t,s=1.6){$('msg').textContent=t;$('msg').style.opacity=1;clearTimeout(ta);ta=setTimeout(()=>$('msg').style.opacity=0,s*1000)}
function fin(a,b,ms){setTimeout(()=>{if(!J.fin)return;$('ft').textContent=a;$('fp').textContent=b;$('fin').style.opacity=1;$('fin').style.pointerEvents='auto';document.body.classList.remove('on')},ms)}

// ---------- cerebro del Comandante
const NOTA=9.72,LET=[[0,'♪ Te quito la caaasa… ♪'],[2.9,'♪ te quito el faroool… ♪'],[5.6,'♪ te quito los mangooos… ♪'],[8.1,'♪ ¡y hasta eeel…! ♪'],[9.7,'♪ ¡¡SOOOOOOOOL!! ♪']];
function irA(s){E.st=s;E.t=0;E.hecho=0;
 if(s=='camina')pon('caminar',{fade:.35});
 if(s=='golpe'){pon('golpe',{fade:.15,loop:false,sp:E.boina?.85:1.05})}
 if(s=='patada')pon('patada',{fade:.15,loop:false,sp:E.boina?.8:1});
 if(s=='canta'){pon('caminar',{fade:.4});habla('cancion',1.5,E.salta?{at:E.salta}:undefined);E.can=E.salta||0;E.salta=0;if(!E.canto1){E.canto1=1;aviso('Está cantando. Busca una columna antes de la nota final.',3.5)}}
 if(s=='nota'){pon('grito',{fade:.3,loop:false,sp:1.5});E.solto=0;E.nCan++;aviso('¡Viene la nota final! ¡Detrás de una columna!',2.4)}
 if(s=='cansado'){pon('cabeza',{fade:.4,loop:false,sp:.9})}
 if(s=='rabia'){pon('grito',{fade:.2,loop:false});habla('miboina',1.6)}
 if(s=='rie'){pon('caminar',{fade:.3});habla('risa',1.2)}
 if(s=='carga'){pon('caminar',{fade:.25});toca('dolor',{v:lejos(.9),r:.7,d:1.2})}
 if(s=='embiste'){pon('caminar',{fade:.12});E.dir=E.root.rotation.y}
 if(s=='cae')pon('caer',{from:.86,fade:.07,loop:false});if(s=='sube')pon('parar',{from:3.6,fade:.35,loop:false,sp:1.6});
 if(s=='muere'){calla(.05);pon('grito',{from:.4,fade:.3,loop:false,sp:.8});habla('dolor',1.4,{d:1.4});J.lento=1.2;E.arc=0;E.emi=0;aviso('¡Se le está saliendo el gorgovirus!',4)}}
function mira(dt,x,z,v=2.2){const a=Math.atan2(x-E.root.position.x,z-E.root.position.z);let d=a-E.root.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));E.root.rotation.y+=cl(d,-v*dt,v*dt);return Math.abs(d)}
function anda(dt,v){const p=E.root.position,a=E.root.rotation.y;p.x+=Math.sin(a)*v*dt;p.z+=Math.cos(a)*v*dt;const f=(E.cur.time/5.5*4)%1;if(E.cur===E.ac.caminar){const k=Math.floor(E.cur.time/(5.5/4)+.5);if(k!=E.pie){E.pie=k;const c=lejos(1);toca('paso',{v:.8*c,r:R(.85,1)});J.sacv+=.55*c;for(const b of bom)if(Math.abs(b.z-p.z)<4)b.am=Math.min(.16,(b.am||0)+.035)}}}
function rmz(n,t){const r=E.rm[n];let i=0;while(i<r.t.length-2&&r.t[i+1]<t)i++;const k=cl((t-r.t[i])/(r.t[i+1]-r.t[i]),0,1);return r.z[i]+(r.z[i+1]-r.z[i])*k}
function piensa(dt){E.t+=dt;vozT+=dt;if(vozN&&son[vozN]&&vozT>son[vozN].duration)vozN='';const p=E.root.position,D=dist(),F2=!E.boina;E.cdC-=dt;E.cdM-=dt;E.cdE-=dt;E.brO=F2?1:.55;E.apa+=((/canta|nota/.test(E.st)?.55+.45*volumen():0)-E.apa)*Math.min(1,dt*9);
 const ang=J.p;if(J.fin&&!/muere/.test(E.st)){if(!/camina|rie/.test(E.st))irA('camina');E.cur.setEffectiveTimeScale(.5);return}
 if(E.st=='camina'){const v=F2?1.25:.85;const a=mira(dt,ang.x,ang.z);E.cur.setEffectiveTimeScale(v*1.15);if(D>1.55&&a<1.2)anda(dt,v);if(E.cdC<0&&D<15)irA('canta');else if(D<2.15&&E.cdM<0&&a<.5)irA(R()<.6?'golpe':'patada');else if(F2&&E.cdE<0&&D>3.5&&D<10)irA('carga')}
 else if(E.st=='golpe'||E.st=='patada'){const im=E.st=='golpe'?.62:.52,al=E.st=='golpe'?2.45:2.6;if(E.cur.time<im*.8)mira(dt,ang.x,ang.z,3);if(!E.hecho&&E.cur.time>im){E.hecho=1;toca('aire',{v:1,r:.6});const a=Math.atan2(J.p.x-p.x,J.p.z-p.z)-E.root.rotation.y;if(D<al&&Math.cos(a)>.72){daño(E.st=='golpe'?16:20,5);_a.set(J.p.x-p.x,0,J.p.z-p.z).normalize();J.v.addScaledVector(_a,E.st=='golpe'?6:9)}}if(E.cur.time>(E.st=='golpe'?1.5:1.25)){E.cdM=F2?R(.5,1.2):R(1.1,2);irA('camina')}}
 else if(E.st=='canta'){E.can+=dt;const v=F2?.95:.7;mira(dt,ang.x,ang.z,1.8);E.cur.setEffectiveTimeScale(v*1.25);if(D>2.1)anda(dt,v);if(D<1.9&&E.cdM<0){E.cdM=2.2;daño(9,3);_a.set(J.p.x-p.x,0,J.p.z-p.z).normalize();J.v.addScaledVector(_a,6);E.rp.RightArm.w.x-=9}E.brO=.8+1.2*volumen();if(E.can>NOTA-1.15)irA('nota');letra()}
 else if(E.st=='nota'){E.can+=dt;letra();mira(dt,ang.x,ang.z,1);E.brO=2.4+R(.6);const k=E.can-NOTA,ti=E.cur.time;E.cur.setEffectiveTimeScale(k<-.05?(ti>1.55?.02:1.5):k<2.3?(ti<2.42?4:.02):1);if(k<0)J.sacv+=R(-.5,.5);if(E.solto<3&&k>E.solto*.72){if(E.solto==0)J.lento=.55;onda(E.solto);E.solto++}if(k>0&&k<2.4){J.sacv+=R(-1.6,1.6);if(R()<.3)polvo(V(R(-2,2),R(1,3),p.z+R(-3,6)),1)}if(k>2.6)irA('cansado')}
 else if(E.st=='cansado'){if(!E.hecho){E.hecho=1;$('sub').style.opacity=0;aviso('¡Se quedó sin aire! ¡Dale ahora!',2.4)}E.brO=.3;if(E.t>3.7){E.cdC=F2?R(9,12):R(11,15);E.cdM=.6;irA('camina')}}
 else if(E.st=='rabia'){E.brO=2;mira(dt,ang.x,ang.z,1.5);if(E.t>2.9){E.cdC=Math.max(E.cdC,5);E.cdE=6;irA('camina')}}
 else if(E.st=='carga'){mira(dt,ang.x,ang.z,3.2);E.cur.setEffectiveTimeScale(.35);E.brO=2;J.sacv+=R(-.2,.2);if(!E.hecho){E.hecho=1;aviso('¡Va a embestir! ¡Quítate!',1.3)}if(E.t>1.15)irA('embiste')}
 else if(E.st=='embiste'){E.cur.setEffectiveTimeScale(3.6);let d=Math.atan2(ang.x-p.x,ang.z-p.z)-E.root.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<.7&&E.t<.7)E.root.rotation.y+=cl(d,-.7*dt,.7*dt);anda(dt,6.2);if(D<1.35&&!E.hecho){E.hecho=1;daño(26,8);_a.set(Math.sin(E.root.rotation.y),0,Math.cos(E.root.rotation.y));J.v.addScaledVector(_a,10);E.cdE=R(9,13);irA('camina');return}
  const c=columnas.find(c=>!c.roto&&Math.hypot(c.x-p.x,c.z-p.z)<.95);if(c||Math.abs(p.x)>1.55||E.t>1.7||p.z>Z0-1.4||p.z<Z1+1.4){E.cdE=R(9,13);if(c||Math.abs(p.x)>1.55){const o=p.clone().setY(1.4);if(c)rompe(c,o,6);for(const q of paneles)if(q.tipo=='pared'&&q.lado==Math.sign(p.x)&&Math.abs(q.c.z-p.z)<1.6&&!c)rompe(q,o,6);toca('derrumbe2',{v:1.1});J.sacv+=6;aviso('¡Se estrelló!',1.6);irA('cansado');E.hecho=1}else irA('camina')}}
 else if(E.st=='cae'){const t=E.cur.time,z=rmz('caer',t)-rmz('caer',.86),a=E.root.rotation.y;p.set(cl(E.r0.x+Math.sin(a)*z,-1.6,1.6),0,E.r0.z+Math.cos(a)*z);if(!E.piso&&t>1.28){E.piso=1;toca('caida',{v:1.7,r:.8});toca('boom',{v:.5,r:1.3});J.sacv+=5;polvo(hueso.Spine.getWorldPosition(V()).setY(.2),8,1)}if(E.t>3.1){E.r0=p.clone();irA('sube')}}
 else if(E.st=='sube'){const z=rmz('parar',E.cur.time)-rmz('parar',3.6),a=E.root.rotation.y;p.set(cl(E.r0.x+Math.sin(a)*z,-1.6,1.6),0,E.r0.z+Math.cos(a)*z);if(E.cur.time>7.4){E.cdM=.5;irA('camina')}}
 else if(E.st=='muere')muere(dt)}
function letra(){let t='';for(const[s,x]of LET)if(E.can>=s)t=x;if(t!=E.let){E.let=t;$('sub').textContent=t;$('sub').style.opacity=1}}
// derrota: vomita el gorgovirus en cuatro arcadas y se desploma de rodillas
const ARC=[[1.1,.6,110],[2.2,.6,130],[3.3,.75,170],[4.6,.7,150]];
function muere(dt){const t=E.t;mira(dt,J.p.x,J.p.z,.5);E.brO=Math.max(0,1.6-t*.28);if(E.cur.time>1.7&&!E.lev)E.cur.setEffectiveTimeScale(.015);
 if(E.arc<4&&t>ARC[E.arc][0]){const a=ARC[E.arc],k=(t-a[0])/a[1];if(!E.pre){E.pre=1;toca('chorro',{v:1,r:R(.75,.9)});toca('bichos',{v:.8,d:1.8,at:R(2,20)});if(E.arc%2==0)toca('arcada',{v:1.1,r:.75});const r=E.root.rotation.y,ej=V(Math.cos(r),0,-Math.sin(r));E.rp.Spine.w.addScaledVector(ej,4);E.rp.Head.w.addScaledVector(ej,5)}E.emi+=a[2]/a[1]*dt;const m=boca(),d=V(0,-.25,1).transformDirection(E.inv.Head).transformDirection(hueso.Head.matrixWorld);while(E.emi>1){E.emi--;const g=gor[igo++%NG];g.p.copy(m).add(V(R(-.03,.03),R(-.02,.02),R(-.03,.03)));g.v.copy(d).multiplyScalar(R(1.6,2.8)).add(V(R(-.4,.4),R(-.3,.4),R(-.4,.4)));g.a=R(6.28);g.s=R(.012,.02);g.on=1;g.t=R(-6,-1);g.sp=R(.15,.8)}if(k>=1){E.arc++;E.pre=0;calca(m.clone().addScaledVector(d.setY(0),.35).setY(.006),V(0,1,0),.5+E.arc*.12,tVo)}}
 if(t>6.2&&!E.hecho){E.hecho=1;J.fin=true;toca('suspiro',{v:1,r:.7});E.lev=1;const r=E.root.rotation.y;cae(V(-Math.sin(r)*4,0,-Math.cos(r)*4));E.st='muere';E.t=6.3;E.caida=1;fin('¡Tumbaste a Mortadelo!','Se le salió todo el gorgovirus. Le quitaste la boina y el barrio puede dormir.',4200)}
 if(E.caida){const p=E.root.position,z=rmz('caer',E.cur.time)-rmz('caer',.86),a=E.root.rotation.y;p.set(cl(E.r0.x+Math.sin(a)*z*.6,-1.6,1.6),0,E.r0.z+Math.cos(a)*z*.6);if(!E.piso&&E.cur.time>1.28){E.piso=1;toca('caida',{v:1.7,r:.7});toca('boom',{v:.6,r:1.2});J.sacv+=5;polvo(hueso.Spine.getWorldPosition(V()).setY(.2),10,1.2)}}}

// ---------- cuerpo del Comandante: animación + golpes + mirada
function gira(b,q){b.getWorldQuaternion(q1);q1.premultiply(q);b.parent.getWorldQuaternion(q2).invert();b.quaternion.copy(q2.multiply(q1))}
function cuerpo(dt){E.lim??=Object.values(hueso).map(b=>({b,q:b.quaternion.clone(),p:b.position.clone()}));for(const l of E.lim){l.b.quaternion.copy(l.q);l.b.position.copy(l.p)}E.mix.update(dt);for(const l of E.lim){l.q.copy(l.b.quaternion);l.p.copy(l.b.position)}
 const p=E.root.position;p.x+=E.em.x*dt*3;p.z+=E.em.z*dt*3;E.em.multiplyScalar(Math.exp(-4.5*dt));if(E.st!='embiste')for(const c of columnas)if(!c.roto){const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz);if(d<.98){p.x+=(dx/d||1)*(.98-d);p.z+=dz/d*(.98-d);p.x-=Math.sign(c.x)*dt*.7}}p.x=cl(p.x,-1.62,1.62);p.z=cl(p.z,Z1+1.2,Z0-1.2);if(E.pa&&dt>0)E.vel.lerp(_b.subVectors(p,E.pa).divideScalar(dt),.3);E.pa=p.clone();
 E.root.updateMatrixWorld(true);const ry=E.root.rotation.y,ej=V(Math.cos(ry),0,-Math.sin(ry)),fr=V(Math.sin(ry),0,Math.cos(ry));
 // canta: se mece y mueve los brazos como director
 E.bz+=((E.st=='canta'?1:0)-E.bz)*Math.min(1,dt*4);if(E.bz>.02){const v=volumen(),t=ahora;gira(hueso.Spine02,q3.setFromAxisAngle(fr,Math.sin(t*2.3)*.12*E.bz));E.root.updateMatrixWorld(true);for(const[l,g]of[['Left',1],['Right',-1]]){const s=Math.sin(t*2.3+(g>0?0:1.6)),D=(x,y,z)=>V(x,y,z).normalize().applyAxisAngle(V(0,1,0),ry);dirige(hueso[l+'Arm'],D(.75*g,-.35+.35*s,.45),E.bz*.85);dirige(hueso[l+'ForeArm'],D(.12*g,.35+.45*s+.2*v,.8),E.bz*.85)}}
 // nota final: se abre de brazos y suelta el grito
 E.ab+=((E.st=='nota'&&E.can>NOTA-.05&&E.can<NOTA+2.4?1:0)-E.ab)*Math.min(1,dt*(E.st=='nota'?14:5));if(E.ab>.02){gira(hueso.Spine02,q3.setFromAxisAngle(ej,-.16*E.ab));E.root.updateMatrixWorld(true);for(const[l,g]of[['Left',1],['Right',-1]]){const D=(x,y,z)=>V(x,y,z).normalize().applyAxisAngle(V(0,1,0),ry),v=R(-.05,.05);dirige(hueso[l+'Arm'],D(.95*g,.12+v,.12),E.ab);dirige(hueso[l+'ForeArm'],D(.75*g,.5+v,.42),E.ab)}}
 // cabeza: con la boina va agachada y tapada; sin ella te mira de frente
 const ag=/cae|sube|muere/.test(E.st)?0:E.boina?(E.st=='nota'?(E.can>NOTA-.05?-.22:.3):.36):0;E.baja+=(ag-E.baja)*Math.min(1,dt*3.5);const lk=!E.boina&&/camina|canta|golpe|patada|carga|rabia|embiste|nota/.test(E.st)?(E.st=='nota'||E.st=='rabia'?.8:.75):0;E.lk+=(lk-E.lk)*Math.min(1,dt*4);
 if(E.lk>.02)for(const[n,w]of[['neck',.45],['Head',.9]]){const b=hueso[n];b.updateWorldMatrix(true,false);const f=V(0,0,1).transformDirection(E.inv[n]).applyQuaternion(b.getWorldQuaternion(q1)).normalize(),d=cam.position.clone().sub(b.getWorldPosition(_a)).normalize();if(d.dot(fr)<.2)continue;q2.setFromUnitVectors(f,d);gira(b,q3.identity().slerp(q2,w*E.lk))}
 if(Math.abs(E.baja)>.01){const b=hueso.Head;b.updateWorldMatrix(true,false);const f=V(0,0,1).transformDirection(E.inv.Head).applyQuaternion(b.getWorldQuaternion(q1)).normalize();const cur=Math.atan2(-f.y,Math.hypot(f.x,f.z));gira(b,q3.setFromAxisAngle(ej,(E.baja-cur)*Math.min(1,Math.abs(E.baja)*3)))}
 hueso.Head.rotateZ(Math.sin(ahora*1.1)*.06);
 const n=Math.max(1,Math.ceil(dt/.008)),s=dt/n;for(const r of E.res){for(let i=0;i<n;i++){r.w.addScaledVector(r.th,-r.k*s).multiplyScalar(Math.exp(-r.c*s));r.th.addScaledVector(r.w,s)}const l=r.th.length();if(l>r.mx){r.th.multiplyScalar(r.mx/l);r.w.multiplyScalar(.6)}if(l>.002){r.b.updateWorldMatrix(true,false);gira(r.b,q3.setFromAxisAngle(_a.copy(r.th).normalize(),Math.min(l,r.mx)))}}
 const bo=E.st=='nota'?(E.can>NOTA-.05?1:.45*sm(0,.6,E.t)):E.st=='muere'?(E.t<6?.9:.3):E.st=='cansado'?.35+.15*Math.sin(ahora*7):volumen()*.85;uni.uBo.value+=(bo-uni.uBo.value)*Math.min(1,dt*22);E.br+=(E.brO*(1+.12*Math.sin(ahora*5))-E.br)*Math.min(1,dt*6);uni.uBr.value=E.br;E.dolV=Math.max(0,(E.dolV||0)-dt*2.5);const ve=!E.boina&&E.st!='muere'?.55+.45*Math.sin(ahora*6)+E.dolV*2:0;uni.uVe.value=ve;M.ver.material.opacity=cl(ve*.55,0,1);
 if(E.br>1&&R()<E.br*.12){const c=ch[ich++%NC];c.p.copy(p).add(V(R(-.5,.5),R(.8,2.2),R(-.4,.4)));c.v.set(R(-.3,.3),R(.5,1.2),R(-.3,.3));c.t=0;c.l=R(.8,1.6);c.g=-.4}
 E.root.updateMatrixWorld(true)}
function dirige(b,d,w){b.updateWorldMatrix(true,false);b.getWorldQuaternion(q1);_a.set(0,1,0).applyQuaternion(q1);q2.setFromUnitVectors(_a,d);gira(b,q3.identity().slerp(q2,w))}

// ---------- jugador: brazo, golpes y movimiento
function patada(){if(!J.jug||J.fin||J.kick>=0)return;J.kick=0;J.kh=0;toca('aire',{v:.6,r:.7})}
function puño(){if(!J.jug||J.fin||J.puño>=0)return;J.puño=0;J.ph=0;toca('aire',{v:.5,r:1.2})}
function cerca(k,fu,al){const d=V(-Math.sin(J.yaw),0,-Math.cos(J.yaw)),o=J.p.clone();o.y=al;const dy=k=='puño'?Math.sin(cl(J.pit,-.5,.6))*1.2:0;const h=barre(o,o.clone().addScaledVector(d,2.05).add(V(0,dy,0)),.16);if(!h)return;toca('golpe',{v:1,r:k=='puño'?1.25:1});dale(h.n,h.p,d,d.clone().multiplyScalar(fu),k,0);J.sacv+=2}
const tec={},joy={x:0,y:0};
const PO={r:[[0,0,0],[-.3,.42,-.86],[-.62,.66,.42]],g:[[-.03,.02,.12],[-.45,.62,-.4],[-.3,.35,.8]],a:[[.13,.47,.40],[.22,.93,.28],[-.05,.25,-.96]],s:[[-.03,.46,-.02],[-.08,.52,-.85],[-.12,-.82,-.5]],f:[[-.27,.02,-.02],[-.6,-.5,-.62],[-.25,-.55,.78]],b:[[-.05,-.32,.05],[-.3,.3,-.9],[-.62,.66,.42]]};
const _X=V(),_Z=V(),_Y=V(),PZ={p:V(),X:V(),Z:V()};function mez(A,B,k,o){k=cl(k,0,1);for(let i=0;i<3;i++)o.p.setComponent(i,A[0][i]+(B[0][i]-A[0][i])*k);o.X.set(...A[1]).normalize().lerp(_X.set(...B[1]).normalize(),k).normalize();o.Z.set(...A[2]).normalize().lerp(_Z.set(...B[2]).normalize(),k)}
function lanzando(dt){let A=PO.r,B=PO.r,k=0;const c={y:0,r:0,p:0};if(J.fase=='atras'){J.ft+=dt;const t=J.ft;if(t<.12){B=PO.g;k=sm(0,.12,t)}else{A=PO.g;B=PO.a;k=sm(.12,.3,t)}const w=sm(0,.3,t);c.y=-.075*w;c.r=-.035*w;c.p=.035*w;if(J.soltar&&t>.3){J.fase='latigo';J.ft=0;J.salio=0}}
 else if(J.fase=='latigo'){J.ft+=dt;const t=J.ft;if(t<.085){A=PO.a;B=PO.s;k=(t/.085)**1.6}else if(t<.24){A=PO.s;B=PO.f;k=sm(.085,.24,t)}else if(t<.42){A=PO.f;B=PO.b;k=sm(.24,.42,t)}else{A=PO.b;k=sm(.42,.68,t)}if(t>=.078&&!J.salio){J.salio=1;J.hand.updateWorldMatrix(true,false);sale();J.hand.visible=false}if(t>.42)J.hand.visible=true;const w=1-sm(0,.1,t),q=sm(.03,.13,t)*(1-sm(.22,.6,t))*(1+.6*J.pw);c.y=-.075*w+.07*q;c.r=-.035*w+.05*q;c.p=.035*w-.06*q;if(t>.62)J.fase=null}else J.hand.visible=true;
 mez(A,B,k,PZ);if(J.fase=='atras'&&J.ft>.3){const h=J.carga||0;PZ.p.x+=Math.sin(ahora*47)*.004*h;PZ.p.y+=Math.sin(ahora*53)*.004*h}PZ.Z.addScaledVector(PZ.X,-PZ.Z.dot(PZ.X)).normalize();_Y.crossVectors(PZ.X,PZ.Z);J.gm.matrix.makeBasis(PZ.X,_Y,PZ.Z);J.gm.matrixWorldNeedsUpdate=true;return c}
function jugador(dt){let x=joy.x+(tec.KeyD||tec.ArrowRight?1:0)-(tec.KeyA||tec.ArrowLeft?1:0),z=joy.y+(tec.KeyS||tec.ArrowDown?1:0)-(tec.KeyW||tec.ArrowUp?1:0);const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}if(J.fin||!J.jug)x=z=0;const s=Math.sin(J.yaw),c=Math.cos(J.yaw),ve=3.1;J.v.x+=((x*c+z*s)*ve-J.v.x)*Math.min(1,dt*6);J.v.z+=((z*c-x*s)*ve-J.v.z)*Math.min(1,dt*6);J.p.x+=J.v.x*dt;J.p.z+=J.v.z*dt;
 for(const k of columnas)if(!k.roto){const m=k.l/2+.32,dx=J.p.x-k.x,dz=J.p.z-k.z;if(Math.abs(dx)<m&&Math.abs(dz)<m){if(m-Math.abs(dx)<m-Math.abs(dz))J.p.x=k.x+Math.sign(dx||1)*m;else J.p.z=k.z+Math.sign(dz||1)*m}}
 const D=dist();if(D<1.15&&!/cae|muere/.test(E.st)){const k=(1.15-D)/Math.max(D,.01);J.p.x+=(J.p.x-E.root.position.x)*k;J.p.z+=(J.p.z-E.root.position.z)*k}J.p.x=cl(J.p.x,-AN+.38,AN-.38);J.p.z=cl(J.p.z,Z1+.6,Z0-.6);
 J.sacv=cl(J.sacv,-14,14);J.sacv+=(-J.sac*130-J.sacv*12)*dt;J.sac+=J.sacv*dt;J.rol*=Math.exp(-4*dt);J.cal=Math.max(0,(J.cal||0)-dt);if(!J.fin&&!J.cal)J.gv=Math.max(0,J.gv-2.2*dt);J.gol=(J.gol||0)*Math.exp(-7*dt);const fv=fov0*(1+J.gol);if(Math.abs(fv-cam.fov)>.02){cam.fov=fv;cam.updateProjectionMatrix()}
 const sp=Math.hypot(J.v.x,J.v.z);J.cam=(J.cam||0)+Math.min(sp,3.4)*dt*3.1;const t=ahora;cam.position.set(J.p.x,1.6+Math.sin(J.cam*2)*.022*Math.min(1,sp)+Math.sin(t*1.3)*.005,J.p.z);cam.rotation.set(J.pit+J.sac*.18,J.yaw+Math.sin(J.cam)*.004+J.sac*.05,J.rol+Math.sin(J.cam)*.004+J.sac*.07);
 const vert=innerWidth<innerHeight,bx0=vert?.175:.34;let px=bx0,py=vert?-.36:-.375,pz=vert?-.62:-.6,rx=0;py+=Math.sin(J.cam*2)*.008+Math.sin(t*1.3)*.003;px+=Math.sin(J.cam)*.006;const cj=lanzando(dt);px+=PZ.p.x*(vert?.8:1);py+=PZ.p.y;pz+=PZ.p.z;cam.rotation.y+=cj.y;cam.rotation.z+=cj.r;cam.rotation.x+=cj.p;
 J.iz.visible=J.puño>=0;if(J.puño>=0){J.puño+=dt;const a=J.puño,k=sm(0,.1,a)*(1-sm(.16,.42,a));J.iz.position.set(-bx0+k*(bx0-.03),-.6+k*.34,-.34-k*.36);J.iz.rotation.set(-k*.35,-k*.25,0);if(a>.09&&!J.ph){J.ph=1;cerca('puño',7,1.55)}if(a>.45)J.puño=-1}
 cam.updateMatrixWorld(true);vm.position.set(px,py,pz);vm.rotation.set(rx,0,0);
 if(J.kick>=0){J.kick+=dt;const a=J.kick,k=sm(0,.16,a)*(1-sm(.24,.5,a));lv.visible=true;lv.position.set(.1,-1.05+k*.6,-.05-k*.5);lv.rotation.x=.9-k*.95;if(a>.15&&!J.kh){J.kh=1;cerca('patada',11,.8)}if(a>.52){J.kick=-1;lv.visible=false}}else lv.visible=false;
 $('barra').firstChild.style.width=J.gv+'%';$('rojo').style.opacity=J.gv/115}
function objetos(dt){const n=Math.max(1,Math.ceil(dt/.0067));for(let i=0;i<n;i++){W.step(dt/n);for(const o of[...man]){if(o.toc||o.roto)continue;const p=o.b.position,c=V(p.x,p.y,p.z),h=barre(o.prev,c,.05);if(h)golpea(o,h);else for(const k of columnas)if(!k.roto&&!o.roto&&Math.abs(c.x-k.x)<k.l/2+.05&&Math.abs(c.z-k.z)<k.l/2+.05){const N=V(o.prev.x-k.x,0,o.prev.z-k.z);Math.abs(N.x)>Math.abs(N.z)?N.set(Math.sign(N.x),0,0):N.set(0,0,Math.sign(N.z));o.b.velocity.set(p.x&&N.x*1.5,1,N.z*1.5);o.roto=o.toc=true;if(o.tiro=='mango'){chorrito(o.prev,N.multiplyScalar(2),12,0);toca('splat',{v:.6})}else if(o.tiro=='botella')vidrios(o,o.prev.clone(),N);else toca('golpe',{v:.6,r:1.5});o.b.position.set(o.prev.x,o.prev.y,o.prev.z);break}o.prev.copy(c)}}
 for(const o of[...cuer]){o.t+=dt;o.mesh.position.copy(o.b.position);o.mesh.quaternion.copy(o.b.quaternion);if(o.muere||o.tiro&&o.t>9)quita(o)}}
let ahora=0;
function paso(dt){ahora+=dt;cargaT(dt);if(J.lento>0){J.lento-=dt;dt*=.35}if(J.jug)piensa(dt);else{E.root.position.set(.12,0,-1.35);E.root.rotation.y=.06;E.cur.setEffectiveTimeScale(.0001);E.cur.time=1.05;J.p.z=3;E.apa=.15}cuerpo(dt);jugador(dt);mueveOndas(dt);escombros(dt);objetos(dt);luces(dt);particulas(dt);pantalla(dt)}

// ---------- controles
const pt=new Map(),cv=$('c'),ani=$('ani');let car=null;
function cargaT(dt){if(!car)return;car.t+=dt;if(!car.on&&car.t>.17&&car.m<12){if(arma())car.on=true}if(car.on){J.carga=sm(.17,1.05,car.t);ani.style.opacity=1;ani.style.transform=`translate(${car.x-44}px,${car.y-44}px)`;ani.style.background=`conic-gradient(${J.carga>.6?'#ff5a1f':'#ffc83c'} ${J.carga*360}deg,rgba(20,12,6,.45) 0)`}}
cv.addEventListener('pointerdown',e=>{pt.set(e.pointerId,{x:e.clientX,y:e.clientY,m:0});if(!car)car={id:e.pointerId,x:e.clientX,y:e.clientY,t:0,m:0,on:false};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.m+=Math.hypot(dx,dy);if(car&&car.id==e.pointerId){car.x=p.x;car.y=p.y;car.m=p.m;if(car.on)return}if(p.m>12&&J.jug&&!J.fin){J.yaw+=dx*.0052;J.pit=cl(J.pit+dy*.0045,-1,.8)}});
const up=e=>{pt.delete(e.pointerId);if(car&&car.id==e.pointerId){const c=car;car=null;ani.style.opacity=0;if(e.type!='pointerup'){if(c.on)J.fase=null;return}if(c.on)lanza(c.x,c.y,J.carga);else if(c.m<=14)lanza(c.x,c.y,0)}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
{const j=$('joy'),k=j.firstElementChild;let id=null;const mv=e=>{if(e.pointerId!==id)return;const r=j.getBoundingClientRect();let x=(e.clientX-r.left-52)/40,y=(e.clientY-r.top-52)/40;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;k.style.transform=`translate(${x*30}px,${y*30}px)`};j.addEventListener('pointerdown',e=>{id=e.pointerId;j.setPointerCapture(id);mv(e)});j.addEventListener('pointermove',mv);const f=()=>{id=null;joy.x=joy.y=0;k.style.transform=''};j.addEventListener('pointerup',f);j.addEventListener('pointercancel',f)}
$('pat').addEventListener('pointerdown',patada);$('pun').addEventListener('pointerdown',puño);for(const k of['mango','piedra','botella'])$('w_'+k).addEventListener('pointerdown',()=>elige(k));
addEventListener('keydown',e=>{tec[e.code]=1;if(e.code=='KeyF')patada();if(e.code=='KeyE')puño();if(e.code=='Digit1')elige('mango');if(e.code=='Digit2')elige('piedra');if(e.code=='Digit3')elige('botella')});addEventListener('keyup',e=>tec[e.code]=0);addEventListener('contextmenu',e=>e.preventDefault());
function empieza(){reset();J.jug=true;document.body.classList.add('on');$('ini').style.opacity=0;$('ini').style.pointerEvents='none';$('fin').style.opacity=0;$('fin').style.pointerEvents='none';$('vj').firstChild.style.width='100%';if(!location.hash)setTimeout(()=>J.jug&&E.st=='camina'&&habla('risa',1.2),900);aviso('Túmbale la boina: ahí esconde su punto débil.',4.5)}
$('go').onclick=()=>{audio();empieza()};$('otra').onclick=empieza;
(async()=>{try{await Promise.all([...F.map(async f=>blob[f]=await trae(f)),paquete()]);await mundo();await persona();await manos();reset();J.jug=false;paso(.016);ren.compile(sc,cam);$('go').disabled=false;$('go').textContent='Pelear';window.G={E,J,M,T,V,W,paso,lanza,irA,empieza,ren,sc,cam,uni,hueso,cuelga,cuer,BOI,patada,puño,arma,elige,onda,paneles,columnas,bom,tumba,baja,verruga,lin,pl,cubierto,pinta:()=>ren.render(sc,cam)};
 if(!TEST){let u=performance.now();const lo=n=>{requestAnimationFrame(lo);const dt=Math.min(.05,(n-u)/1000);u=n;if(document.hidden)return;paso(Math.max(.001,dt));ren.render(sc,cam)};requestAnimationFrame(lo)}}catch(e){console.error(e);$('go').textContent='No cargó. Recarga la página.'}})();
