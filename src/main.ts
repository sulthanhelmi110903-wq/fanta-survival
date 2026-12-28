import {ahli,kendara} from './ahli';
import {hitung,pasangAset} from './aset';
import {pasangSfx,sfxUlang} from './sfx';
import {mutuTekstur} from './tekstur';
import {tumpang,laut,gelombang} from './tumpang';
import '@fontsource/barlow-semi-condensed/500.css';
import '@fontsource/barlow-semi-condensed/700.css';
import * as THREE from 'three';
import {Sky} from 'three/examples/jsm/objects/Sky.js';
import RAPIER from '@dimforge/rapier3d-compat';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {pasangSurvival} from './survival';
import {pasangUI,setelan} from './ui';
import {buatDunia,tinggi} from './world';
import {pasangKabutTinggi,pasangGumpalan} from './kabut';
import {pasangUltimate} from './ultimate';
import {FXAAShader} from 'three/examples/jsm/shaders/FXAAShader.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
pasangKabutTinggi();
const $=(id:string)=>document.getElementById(id)!;
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.75;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(renderer.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.1,1500);
scene.fog=new THREE.FogExp2('#b9cfd0',.0042);
const arah=new THREE.Vector3(.6,.55,.4).normalize();
const langit=new Sky();langit.scale.setScalar(1000);const su=langit.material.uniforms;su.sunPosition.value.copy(arah);su.turbidity.value=2.5;su.rayleigh.value=1.4;su.mieCoefficient.value=.002;
const env=new THREE.Scene();env.add(langit);scene.environment=new THREE.PMREMGenerator(renderer).fromScene(env).texture;scene.environmentIntensity=.45;scene.add(langit);
const surya=new THREE.DirectionalLight('#ffe0b0',2.6);surya.castShadow=true;surya.shadow.bias=-.0004;surya.shadow.normalBias=.04;
Object.assign(surya.shadow.camera,{left:-35,right:35,top:35,bottom:-35,far:160});
scene.add(surya,surya.target,new THREE.HemisphereLight('#bfe0ff','#6b5a3a',.45));
// karakter prosedural (diganti GLB Blender nanti)
const orang=new THREE.Group(),anggota:THREE.Group[]=[];
const kain=(c:string)=>new THREE.MeshStandardMaterial({color:c,roughness:.9});
const bag=(r:number,l:number,c:string,y:number,parent:THREE.Object3D=orang,x=0)=>{const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,4,10),kain(c));m.position.set(x,y,0);m.castShadow=true;parent.add(m);return m};
bag(.24,.4,'#b4572b',.2);bag(.17,.04,'#c98d63',.72);bag(.18,.02,'#2d1d12',.82);
for(const [x,y,c,l] of [[-.14,-.1,'#34495a',.6],[.14,-.1,'#34495a',.6],[-.34,.45,'#c98d63',.48],[.34,.45,'#c98d63',.48]] as const){const g=new THREE.Group();g.position.set(x,y,0);bag(.09,l,c,-l/2-.05,g);orang.add(g);anggota.push(g)}
scene.add(orang);
const dunia=buatDunia(scene),gumpalan=pasangGumpalan(scene,tinggi);
const lengan=new THREE.Mesh(new THREE.CapsuleGeometry(.055,.4,4,10),kain('#c98d63'));lengan.position.set(.3,-.32,-.55);lengan.rotation.set(-1.15,0,.3);cam.add(lengan);scene.add(cam);
const debuG=new THREE.BufferGeometry(),dArr=new Float32Array(900);for(let i=0;i<900;i++)dArr[i]=(Math.random()-.5)*(i%3===1?8:40);
debuG.setAttribute('position',new THREE.BufferAttribute(dArr,3));
const debu=new THREE.Points(debuG,new THREE.PointsMaterial({color:'#ffe9b8',size:.05,transparent:true,opacity:.7,depthWrite:false}));scene.add(debu);
const tier=['Rendah','Sedang','Tinggi','Ultra'];let q=1;try{q=+(localStorage.getItem('fs-gfx')??1)}catch{}
const komposer=new EffectComposer(renderer);komposer.addPass(new RenderPass(scene,cam));const bloom=new UnrealBloomPass(new THREE.Vector2(512,256),.1,.3,2.5);komposer.addPass(bloom);const fxaa=new ShaderPass(FXAAShader);komposer.addPass(fxaa);komposer.addPass(new OutputPass());
function ukuran(){renderer.setSize(innerWidth,innerHeight);komposer.setPixelRatio(renderer.getPixelRatio());komposer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
let bayangLalu:boolean|undefined;
function grafis(){renderer.setPixelRatio(Math.min(devicePixelRatio,[.7,1,1.5,2][q])*setelan.skala);renderer.shadowMap.enabled=q>0;
  renderer.toneMappingExposure=[.7,.68,.66,.64][q];(scene.fog as THREE.FogExp2).density=[.0048,.0034,.0028,.0024][q];bloom.strength=[0,0,.08,.12][q];bloom.enabled=bloom.strength>0;(scene.fog as THREE.FogExp2).density/=setelan.jarak;renderer.shadowMap.enabled=q>0&&setelan.bayang>0;
  const j=[20,28,40,50][q];Object.assign(surya.shadow.camera,{left:-j,right:j,top:j,bottom:-j});surya.shadow.camera.updateProjectionMatrix();
  surya.shadow.mapSize.setScalar([512,1024,2048,4096][q]*(setelan.bayang===1?.5:1));surya.shadow.map?.dispose();surya.shadow.map=null;
  dunia.rumput.count=Math.min([900,2000,3500,5000][q],dunia.rumput.instanceMatrix.count);debuG.setDrawRange(0,[60,120,220,300][q]);
  const bayangKini=renderer.shadowMap.enabled;if(bayangKini!==bayangLalu){bayangLalu=bayangKini;scene.traverse(o=>{const m=(o as THREE.Mesh).material as THREE.Material|undefined;if(m)m.needsUpdate=true})}
  mutuTekstur(setelan.tekstur??q);fxaa.enabled=setelan.aa!==false;scene.environmentIntensity=[.3,.45,.6,.75][q];surya.shadow.radius=[2,4,6,8][q];
  $('gfx').textContent='Grafis: '+tier[q];try{localStorage.setItem('fs-gfx',''+q)}catch{}ukuran()}
addEventListener('resize',ukuran);grafis();
// suara: file CC0 di public/assets/audio, prosedural hanya cadangan
const BERKAS={ombak:'amb-ombak.ogg',angin:'amb-angin.ogg',burung:'amb-burung-tropis.ogg',rumput:'sfx-langkah-rumput.ogg',pasir:'sfx-langkah-kerikil.ogg',renang:'sfx-renang.ogg'};
type Nama=keyof typeof BERKAS;const buf:Partial<Record<Nama,AudioBuffer>>={};
let ambienG:GainNode,efekG:GainNode,ac:AudioContext|undefined,induk:GainNode,derau:AudioBuffer,waktuBurung=3,senyap=false;
function putar(b:AudioBuffer,vol:number,dur?:number,lp=20000,loop=false){const s=ac!.createBufferSource(),f=ac!.createBiquadFilter(),g=ac!.createGain();s.buffer=b;s.loop=loop;f.frequency.value=lp;g.gain.value=vol;
  if(dur){g.gain.setValueAtTime(vol,ac!.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac!.currentTime+dur)}s.playbackRate.value=loop?1:.9+Math.random()*.2;s.connect(f).connect(g).connect(loop?ambienG:efekG);s.start(0,0,dur)}
function bunyi(n:Nama,vol:number){if(!ac)return;const b=buf[n];if(b)putar(b,vol*4,.5);else putar(derau,vol,.2,n==='pasir'?2500:700)}
async function audio(){ac=new AudioContext();induk=ac.createGain();induk.connect(ac.destination);induk.gain.value=senyap?0:setelan.induk;ambienG=ac.createGain();efekG=ac.createGain();ambienG.gain.value=setelan.ambien;efekG.gain.value=setelan.efek;ambienG.connect(induk);efekG.connect(induk);pasangSfx(ac,efekG,ambienG);
  derau=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=derau.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  await Promise.all((Object.keys(BERKAS) as Nama[]).map(async n=>{try{buf[n]=await ac!.decodeAudioData(await(await fetch('/assets/audio/'+BERKAS[n])).arrayBuffer())}catch{console.warn('suara cadangan:',n)}}));
  if(buf.ombak)putar(buf.ombak,.4,undefined,20000,true);else putar(derau,.08,undefined,500,true);
  if(buf.angin)putar(buf.angin,.15,undefined,20000,true);else putar(derau,.012,undefined,1400,true)}
// input
let ditahan=false,diMenu=true,bolehLari=false;
let mixer:THREE.AnimationMixer|undefined,sekarang="";const aksi:Record<string,THREE.AnimationAction>={};
const tombol:Record<string,boolean>={};let jx=0,jy=0,yaw=.8,pitch=-.25,lari=false,lompat=false,idJoy=-1,idLihat=-1,lx=0,ly=0;
const gantiLari=()=>{lari=!lari;$('lari').style.background=lari?'#b4572b':''};
addEventListener('keydown',e=>{tombol[e.code]=true;if(e.code==='Space')lompat=true});
addEventListener('keyup',e=>tombol[e.code]=false);
const tekan=(id:string,f:()=>void)=>$(id).addEventListener('pointerdown',e=>{e.stopPropagation();f()});
tekan('sua',()=>{senyap=!senyap;if(ac)induk.gain.value=senyap?0:setelan.induk;$('sua').textContent='Suara: '+(senyap?'Mati':'Nyala')});tekan('lari',gantiLari);tekan('lompat',()=>lompat=true);tekan('gfx',()=>{q=setelan.gfx=(q+1)%4;grafis()});
function joy(e:PointerEvent){const r=$('joy').getBoundingClientRect();let x=(e.clientX-r.left-65)/50,y=(e.clientY-r.top-65)/50;const l=Math.max(1,Math.hypot(x,y));jx=x/l;jy=y/l;$('knob').style.transform=`translate(${jx*40}px,${jy*40}px)`}
$('joy').addEventListener('pointerdown',e=>{idJoy=e.pointerId;joy(e)});
renderer.domElement.addEventListener('pointerdown',e=>{idLihat=e.pointerId;lx=e.clientX;ly=e.clientY});
addEventListener('pointermove',e=>{if(e.pointerId===idJoy)joy(e);if(e.pointerId===idLihat){yaw-=(e.clientX-lx)*.006*setelan.sensi;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-ly)*.005*setelan.sensi,-1.2,.9);lx=e.clientX;ly=e.clientY}});
const lepas=(e:PointerEvent)=>{if(e.pointerId===idJoy){idJoy=-1;jx=jy=0;$('knob').style.transform=''}if(e.pointerId===idLihat)idLihat=-1};
addEventListener('pointerup',lepas);addEventListener('pointercancel',lepas);
// fisika
await RAPIER.init();
const fisika=new RAPIER.World({x:0,y:-9.81,z:0});
fisika.createCollider(RAPIER.ColliderDesc.trimesh(new Float32Array(dunia.geo.attributes.position.array),new Uint32Array(dunia.geo.index!.array)));
const m4=new THREE.Matrix4(),pos=new THREE.Vector3();
for(let i=0;i<dunia.palem[0].count;i++){dunia.palem[0].getMatrixAt(i,m4);pos.setFromMatrixPosition(m4);fisika.createCollider(RAPIER.ColliderDesc.cylinder(3,.32).setTranslation(pos.x,pos.y+3,pos.z))}
let mulaiZ=110;while(tinggi(0,mulaiZ)<.7)mulaiZ-=.5;const mulaiX=0;yaw=0;
const raft=new THREE.Group();raft.position.set(4,tinggi(4,mulaiZ)+.2,mulaiZ);scene.add(raft);
const kayu=new THREE.MeshStandardMaterial({color:'#8a6440',map:dunia.tex,normalMap:dunia.nor,roughness:.9});
for(let i=0;i<8;i++){const l=new THREE.Mesh(new THREE.CylinderGeometry(.19,.21,3+Math.random()*.4,10).rotateX(Math.PI/2),kayu);l.position.x=(i-3.5)*.4;l.castShadow=l.receiveShadow=true;raft.add(l)}
fisika.createCollider(RAPIER.ColliderDesc.cuboid(1.6,.2,1.6).setTranslation(4,raft.position.y,mulaiZ));
const api=new THREE.Group();api.position.set(-3,tinggi(-3,mulaiZ-2),mulaiZ-2);scene.add(api);
for(let i=0;i<3;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.18-i*.04,.6+i*.2,7),new THREE.MeshStandardMaterial({color:'#000',emissive:['#ff4a10','#ff9a20','#ffe27a'][i],emissiveIntensity:2+i}));f.position.y=.35+i*.05;api.add(f);
  const k=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,1,6).rotateZ(Math.PI/2),kayu);k.rotation.y=i*2.1;k.position.y=.08;api.add(k)}
const cahayaApi=new THREE.PointLight('#ff8a30',8,14);cahayaApi.position.y=.8;api.add(cahayaApi);
// api unggun: lidah api, bara, dan asap dari sprite lembut (menggantikan kerucut polos)
const lembut=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d')!,r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.45,'#fff8');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const sprit=(n:number,warna:string,tambah:boolean)=>Array.from({length:n},(_,i)=>{const p=new THREE.Sprite(new THREE.SpriteMaterial({map:lembut,color:warna,transparent:true,depthWrite:false,blending:tambah?THREE.AdditiveBlending:THREE.NormalBlending}));p.userData.f=i/n;api.add(p);return p});
const lidah=sprit(14,'#ff7a18',true),inti=sprit(6,'#ffd46a',true),bara=sprit(10,'#ffb040',true),asap=sprit(10,'#77726c',false);
api.children.forEach(c=>{if((c as THREE.Mesh).geometry?.type==='ConeGeometry')c.visible=false});
function nyala(w:number){const atur=(l:THREE.Sprite[],laju:number,tinggiN:number,lebar:number,besar:(u:number)=>number,pekat:number)=>l.forEach((p,i)=>{const u=(w*laju+p.userData.f)%1,a=i*2.4;
  p.position.set(Math.sin(a+w*2)*lebar*(1-u*.5)+u*u*tinggiN*.12,.15+u*tinggiN,Math.cos(a*1.7+w*1.6)*lebar);p.scale.setScalar(besar(u));p.material.opacity=Math.sin(Math.PI*u)*pekat});
  atur(lidah,1.3,.95,.16,u=>.55*(1-u*.7),.8);atur(inti,1.7,.45,.07,u=>.34*(1-u*.6),.9);atur(bara,.55,2.2,.28,()=>.045,1);atur(asap,.22,3.4,.12,u=>.3+u*1.4,.3)}
const bp0=dunia.batu.geometry.attributes.position.array as Float32Array,q0=new THREE.Quaternion(),s0=new THREE.Vector3();
for(let i=0;i<dunia.batu.count;i++){dunia.batu.getMatrixAt(i,m4);m4.decompose(pos,q0,s0);const h=RAPIER.ColliderDesc.convexHull(bp0.map(v=>v*s0.x));if(h)fisika.createCollider(h.setTranslation(pos.x,pos.y,pos.z).setRotation(q0))}
const badan=fisika.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(mulaiX,tinggi(mulaiX,mulaiZ)+2,mulaiZ));
const kapsul=fisika.createCollider(RAPIER.ColliderDesc.capsule(.55,.35),badan);
const kc=fisika.createCharacterController(.03);kc.enableAutostep(.4,.2,true);kc.enableSnapToGround(.3);kc.setMaxSlopeClimbAngle(.9);
let vy=0,fase=0,main=false,darat=false,akum=0;const jam=new THREE.Clock(),dt=1/60;
function langkah(){
  let x=jx+(tombol.KeyD?1:0)-(tombol.KeyA?1:0),z=jy+(tombol.KeyS?1:0)-(tombol.KeyW?1:0);const n=Math.max(1,Math.hypot(x,z));x/=n;z/=n;
  const k=laut.kapal;
  if(tumpang.p&&k){
    const h=k.h-x*1.1*dt;k.v+=(-z*(z<0?4.5:2)*(1+.2*ahli.layar)-k.v)*Math.min(1,dt*1.5);
    const nx=THREE.MathUtils.clamp(k.x+Math.sin(h)*k.v*dt,-400,400),nz=THREE.MathUtils.clamp(k.z+Math.cos(h)*k.v*dt,-400,400);
    // dangkal = titik tertinggi dasar di buritan, tengah, haluan; boleh bergerak bila cukup dalam atau tidak makin dangkal
    const dangkal=(a:number,b:number,c:number)=>Math.max(...[-2.2,0,2.2].map(s=>tinggi(a+Math.sin(c)*s,b+Math.cos(c)*s)));
    const d1=dangkal(nx,nz,h),kena=[-2.2,0,2.2].some(s=>Math.abs(nx+Math.sin(h)*s-12)<2.1&&nz+Math.cos(h)*s>laut.dermaga-1&&nz+Math.cos(h)*s<laut.dermaga+16);
    if((d1<-.35||d1<=dangkal(k.x,k.z,k.h))&&!kena){yaw+=h-k.h;k.h=h;k.x=nx;k.z=nz}else k.v=0;
    tumpang.p.x=k.x;tumpang.p.z=k.z;}
  if(tumpang.p){badan.setNextKinematicTranslation(tumpang.p);fisika.step();vy=0;lompat=false;return}
  const t=badan.translation(),renang=t.y<.1;
  const v=(renang?2.5*(1+.2*ahli.layar):kendara.aktif?6.5:surv.tunggang()?(bolehLari?12:8):bolehLari?7:3.8),dx=(x*Math.cos(yaw)+z*Math.sin(yaw))*v,dz=(z*Math.cos(yaw)-x*Math.sin(yaw))*v;
  if(renang){vy+=((-.1-t.y)*8-vy*4)*dt;if(lompat)vy=3}else{vy-=14*dt;if(darat)vy=lompat?5.5:Math.max(vy,-1)}
  lompat=false;
  if(vy>0)kc.disableSnapToGround();else kc.enableSnapToGround(.3);
  kc.computeColliderMovement(kapsul,{x:dx*dt,y:vy*dt,z:dz*dt});const m=kc.computedMovement();darat=kc.computedGrounded();
  const lim=(a:number)=>THREE.MathUtils.clamp(a,-400,400);
  badan.setNextKinematicTranslation({x:lim(t.x+m.x),y:t.y+m.y,z:lim(t.z+m.z)});fisika.step();
  const gerak=Math.hypot(dx,dz);
  if(gerak>.2){const sebelum=Math.sin(fase);fase+=gerak*dt*2.2;const a=Math.atan2(dx,dz)-orang.rotation.y;orang.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*.2;
    if(sebelum*Math.sin(fase)<0&&(darat||renang))bunyi(renang?'renang':t.y<2.9?'pasir':'rumput',.1)}
  const s=Math.sin(fase)*Math.min(1,gerak/4);anggota.forEach((g,i)=>g.rotation.x=renang?Math.sin(fase+i*3)*1.4:darat?s*(i===0||i===3?1:-1):-.5)}
let hg:GainNode|undefined,akhir=0,infoLalu='',infoJam=0,menuLalu:boolean|undefined;const kepalaV=new THREE.Vector3(),lihatV=new THREE.Vector3(),eulerV=new THREE.Euler();
function hujanSuara(v:number){if(!ac)return;if(sfxUlang('amb-hujan',v*4))return;if(!hg){const s=ac.createBufferSource(),f=ac.createBiquadFilter();hg=ac.createGain();s.buffer=derau;s.loop=true;f.frequency.value=3500;s.connect(f).connect(hg).connect(ambienG);s.start()}hg.gain.value=v}
function gambar(){
  const kini=performance.now();if(setelan.fps&&kini-akhir<1000/setelan.fps-2)return;akhir=kini;
  const d=Math.min(jam.getDelta(),.1),w=jam.elapsedTime;
  bolehLari=surv.tick(d,main&&!ditahan,diMenu,(lari||!!tombol.ShiftLeft)&&(!!jx||!!jy||!!tombol.KeyW||!!tombol.KeyA||!!tombol.KeyS||!!tombol.KeyD));
  su.rayleigh.value=diMenu?3.2:1.4;su.turbidity.value=diMenu?8:2.5;if(diMenu){surya.color.set('#ff9a52');(scene.fog as THREE.FogExp2).color.set('#d9967a')}
  if(main&&!ditahan){akum+=d;while(akum>=dt){langkah();akum-=dt}}
  const t=badan.translation();orang.position.set(t.x,t.y,t.z);orang.visible=diMenu;if(diMenu){orang.position.set(raft.position.x-2.4,tinggi(raft.position.x-2.4,raft.position.z+1)+.95,raft.position.z+1);orang.rotation.y=2.6}dunia.uT.value=w;if(!diMenu)dunia.rapat(cam.position.x,cam.position.z,[0,9,13,16][q]);laut.waktu=w;gumpalan(w,[0,6,11,16][q]);
  const kepala=kepalaV.set(t.x,t.y+(surv.tunggang()?1.9:kendara.aktif?1.15:.75)+Math.sin(w*1.7)*.012+Math.abs(Math.sin(fase))*.05,t.z);
  const lihat=lihatV.set(0,0,-1).applyEuler(eulerV.set(pitch,yaw,0,'YXZ'));
  if(diMenu){const r=raft.position;cam.position.set(r.x-10+Math.sin(w*.04)*1.5,r.y+2.5+Math.sin(w*.06)*.25,r.z+7+Math.cos(w*.033)*1.5);cam.lookAt(r.x+1+Math.sin(w*.025),r.y+1.9,r.z-4)}else{cam.position.copy(kepala);cam.lookAt(kepala.add(lihat))}
  lengan.visible=!diMenu;if(menuLalu!==diMenu){menuLalu=diMenu;document.body.classList.toggle('di-menu',diMenu)}lengan.position.y=-.32+Math.abs(Math.sin(fase))*.025;
  surya.position.set(t.x,t.y,t.z).addScaledVector(arah,70);surya.target.position.set(t.x,t.y,t.z);
  debu.position.set(t.x+Math.sin(w*.2),t.y+1+Math.sin(w*.5)*.4,t.z);debu.rotation.y=w*.02;
  if(buf.burung&&(waktuBurung-=d)<0){putar(buf.burung,.3,4);waktuBurung=5+Math.random()*8}
  if(mixer&&diMenu){const n=t.y<.1?'Swim':!darat&&main?'Jump':Math.hypot(jx,jy)>.1||tombol.KeyW||tombol.KeyA||tombol.KeyS||tombol.KeyD?(lari?'Run':'Walk'):'Idle';if(n!==sekarang&&aksi[n]){aksi[sekarang]?.fadeOut(.2);aksi[n].reset().fadeIn(.2).play();sekarang=n}mixer.update(d)}
  cahayaApi.intensity=7+Math.sin(w*13)*1.5+Math.random();
  if(main&&w-infoJam>.25){infoJam=w;const teks=`X ${t.x.toFixed(0)}, Z ${t.z.toFixed(0)} · ${t.y<.1?'Berenang':t.y<2.9?'Pantai':t.y<9?'Hutan':'Bukit'}`;if(teks!==infoLalu){infoLalu=teks;$('info').textContent=teks}}
  tickUltimate(w,d,diMenu);nyala(w);dunia.rimbaMenu.visible=diMenu;if(diMenu)dunia.isiRimba(raft.position.x,raft.position.z);if(q>1||setelan.aa)komposer.render();else renderer.render(scene,cam)}
let total=0,selesai=0,puncakMuat=0;
const muat=async(p:string)=>{total++;let hitung=false;const tandai=()=>{if(!hitung){hitung=true;selesai++}};
 try{return await Promise.race([new GLTFLoader().loadAsync('/assets/'+p+'.glb'),
  new Promise<null>(ok=>setTimeout(()=>{console.warn('GLB timeout, dilewati:',p);ok(null)},8000))])}
 catch{console.warn('GLB belum ada:',p);return null}finally{tandai()}};
if((import.meta as any).env.DEV)(window as any).__laut={laut,tumpang};
if((import.meta as any).env.DEV)(window as any).__tp=(x:number,y:number,z:number)=>{badan.setTranslation({x,y,z},true);badan.setNextKinematicTranslation({x,y,z});vy=0};
const bayang=(o:THREE.Object3D)=>o.traverse(c=>{c.castShadow=c.receiveShadow=true});
muat('characters/pemain').then(g=>{if(!g)return;orang.children.forEach(c=>c.visible=false);g.scene.position.y=-.9;bayang(g.scene);orang.add(g.scene);mixer=new THREE.AnimationMixer(g.scene);for(const c of g.animations)aksi[c.name]=mixer.clipAction(c)});
for(const [p,t] of [['buildings/raft',raft],['buildings/gubuk',null]] as const)muat(p).then(g=>{if(!g)return;bayang(g.scene);if(t){if(t.userData.t8)return;t.children.forEach(c=>c.visible=false);g.scene.position.y=-.2;t.add(g.scene)}else{g.scene.position.set(-9,tinggi(-9,mulaiZ-8),mulaiZ-8);scene.add(g.scene);fisika.createCollider(RAPIER.ColliderDesc.cuboid(1.6,1.5,1.6).setTranslation(-9,g.scene.position.y+1.5,mulaiZ-8))}});
async function ganti(nama:string,asal:THREE.InstancedMesh[]){const v=await Promise.all([1,2,3].map(i=>muat(`environment/${nama}_${i}`)));if(v.some(g=>!g))return;const n=asal[0].count,mm=new THREE.Matrix4();
  v.forEach((g,j)=>{g!.scene.updateMatrixWorld(true);g!.scene.traverse(o=>{const s=o as THREE.Mesh;if(!s.isMesh)return;const im=new THREE.InstancedMesh(s.geometry.clone().applyMatrix4(s.matrixWorld),s.material,Math.ceil(n/3));let k=0;for(let i=j;i<n;i+=3){asal[0].getMatrixAt(i,mm);im.setMatrixAt(k++,mm)}im.count=k;bayang(im);scene.add(im)})});
  asal.forEach(a=>a.visible=false)}
ganti('palem',dunia.palem);ganti('batu',[dunia.batu]);
renderer.setAnimationLoop(gambar);
pasangAset('raft',raft,[[0,-.2,0]]);

const tickUltimate=pasangUltimate(scene,cam,tinggi);
const surv=pasangSurvival({fisika,cam,scene,orang,palem:dunia.palem[0],batu:dunia.batu,raft:raft.position,pos:()=>badan.translation(),pindah:(p:{x:number,y:number,z:number})=>{badan.setTranslation(p,true);badan.setNextKinematicTranslation(p);vy=0},yaw:()=>yaw,tinggi,surya,hujanSuara,arah,langit:su.sunPosition,kabut:(scene.fog as THREE.FogExp2).color,
  tabrakan:(x,z,a)=>fisika.forEachCollider(c=>{const t=c.translation();if(Math.abs(t.x-x)<.05&&Math.abs(t.z-z)<.05)c.setEnabled(a)}),
  jeda:j=>{main=!j;jx=jy=0},hidup:()=>{const p={x:mulaiX,y:tinggi(mulaiX,mulaiZ)+2,z:mulaiZ};badan.setTranslation(p,true);badan.setNextKinematicTranslation(p);vy=0},suara:()=>bunyi('pasir',.25)});
pasangUI({
  tahan:t=>{ditahan=t;jx=jy=0;idJoy=idLihat=-1;lompat=false;$('knob').style.transform='';if(t)ac?.suspend();else if(main||diMenu)ac?.resume()},kemajuan:()=>{const k=(selesai+hitung.selesai)/Math.max(1,total+hitung.total);puncakMuat=Math.max(puncakMuat,Math.min(1,k));return puncakMuat},aset:()=>`${selesai+hitung.selesai}/${total+hitung.total} aset`,
  mulai:v=>{tumpang.p=tumpang.darat=null;laut.ulang=true;const p=v?.pos.length?v.pos:[mulaiX,tinggi(mulaiX,mulaiZ)+2,mulaiZ];badan.setTranslation({x:p[0],y:p[1],z:p[2]},true);badan.setNextKinematicTranslation({x:p[0],y:p[1],z:p[2]});yaw=v?.yaw??0;vy=0;try{surv.muat(v?.ekstra)}catch(e){console.warn('Save rusak, mulai bersih:',e);try{surv.muat(undefined)}catch{}}if(v?.pos.length&&p[1]<tinggi(p[0],p[2])+.5){badan.setTranslation({x:p[0],y:tinggi(p[0],p[2])+1.2,z:p[2]},true);badan.setNextKinematicTranslation({x:p[0],y:tinggi(p[0],p[2])+1.2,z:p[2]})}diMenu=false;main=true;$('hud').style.display='block';if(!ac)audio();else ac.resume()},
  jeda:j=>{main=!j;jx=jy=0;for(const k in tombol)tombol[k]=false;if(j)ac?.suspend();else ac?.resume()},
  menu:()=>{main=false;diMenu=true;$('hud').style.display='none';ac?.suspend()},
  potret:()=>{const t=tumpang.darat??badan.translation();let foto='';try{renderer.render(scene,cam);const c=document.createElement('canvas');c.width=96;c.height=54;c.getContext('2d')!.drawImage(renderer.domElement,0,0,96,54);foto=c.toDataURL('image/jpeg',.45);if(foto.length>28000)foto=''}catch{}const bulat=(n:number)=>Math.round(n*1000)/1000;return{ekstra:surv.data(),pos:[bulat(t.x),bulat(t.y),bulat(t.z)],yaw:bulat(yaw),foto}},
  terapkan:v=>{q=v.gfx;grafis();document.body.dataset.gfx=String(q);serbuk.geometry.setDrawRange(0,[0,60,140,220][q]);if(ac){induk.gain.value=senyap?0:v.induk;ambienG.gain.value=v.ambien;efekG.gain.value=v.efek}}});

// Partikel serbuk dan kunang-kunang di sekitar kamera.
const acakD=Float32Array.from({length:660},(_,i)=>(Math.random()-.5)*(i%3===1?5:28));
const serbuk=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(acakD.slice(),3)),new THREE.PointsMaterial({color:'#ffd98a',size:.06,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending}));
serbuk.frustumCulled=false;serbuk.geometry.setDrawRange(0,60);scene.add(serbuk);
(function gerakDebu(t:number){requestAnimationFrame(gerakDebu);if(document.hidden||t-(gerakDebu as any).lalu<33)return;(gerakDebu as any).lalu=t;const p=serbuk.geometry.attributes.position as THREE.BufferAttribute,n=Math.min(p.count,serbuk.geometry.drawRange.count);for(let i=0;i<n;i++)p.setXYZ(i,acakD[i*3]+Math.sin(t/1900+i)*.8,acakD[i*3+1]+Math.sin(t/1300+i*2)*.4,acakD[i*3+2]+Math.cos(t/2300+i)*.8);p.needsUpdate=true;serbuk.position.copy(cam.position)})(0);
// Semua tombol aksi kontekstual dikumpulkan di kiri minimap agar tidak pernah tertutup.
const konteks=document.createElement('div');konteks.id='konteks';$('hud').append(konteks);
for(const id of ['ak','ah','pk','pt','fx','naik','duduk','kapal','jl']){const e=document.getElementById(id);if(e)konteks.append(e)}
import('./tekstur').then(t=>t.pasangTekstur(scene));
// Partikel bulat lembut (bukan kotak).
{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d')!,r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#fff');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,32,32);(serbuk.material as THREE.PointsMaterial).map=new THREE.CanvasTexture(c)}
