import {AMAN,TEPI,SINGGAH,terdekat,rumahBaru,Singgah,P} from './liar';
import {sfx} from './sfx';
import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone as klonTulang} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type {Bagian} from './bangun';
import {cariPasangan,tepiAir,lokal,dindingKandang} from './logika';
export type Hewan={j:string,x:number,z:number,jinak:number,ikut:number,hx:number,hz:number,lapar:number,haus:number,sehat:number,senang:number,hasil:number,darah:number,mati:number,kawin?:number,anak?:number,beli?:number};
type Isi=Record<string,number>;
// nama,warna,warna2,panjang,tebal,kaki,leher,telinga,ekor,ciri
const J:Record<string,[string,string,string,number,number,number,number,number,number,string]>={
 ayam:['Ayam','#f1e9da','#c9a878',.36,.16,.16,.14,0,.16,'unggas'],bebek:['Bebek','#f4f1e4','#d8d2bd',.42,.17,.1,.14,0,.1,'unggas'],
 sapi:['Sapi','#eee8dc','#2c241e',1.4,.45,.6,.3,.13,.5,'tanduk'],kambing:['Kambing','#b59a78','#6e553d',.9,.26,.45,.28,.14,.16,'tanduk'],domba:['Domba','#ece5d3','#d5ccb6',.9,.33,.32,.14,.12,.14,'wol'],
 babi:['Babi','#e8a29a','#c97e78',.9,.33,.24,.06,.12,.18,''],anjing:['Anjing','#a8713f','#5a3a22',.7,.2,.34,.2,.13,.32,''],kucing:['Kucing','#8a8a86','#46464a',.46,.13,.2,.1,.09,.36,''],kelinci:['Kelinci','#d9cbb8','#a8967e',.32,.14,.08,.06,.26,.07,''],
 rusa:['Rusa','#a5672f','#e8d5b0',1.2,.3,.75,.5,.17,.16,'tanduk'],babihutan:['Babi Hutan','#4a3a2c','#241a12',1,.36,.3,.06,.12,.2,'taring'],kelinciliar:['Kelinci Liar','#8f7357','#5f4a36',.32,.14,.08,.06,.26,.07,''],burung:['Burung','#3f6fa8','#e8b23a',.28,.11,.08,.08,0,.18,'unggas'],kuda:['Kuda','#8a5a34','#4a2f1a',1.9,.42,.95,.55,.15,.55,''],musang:['Musang','#c46a2a','#f0e2cc',.75,.2,.3,.22,.15,.5,''],labalaba:['Laba-laba','#3a2c22','#171008',.7,.3,.28,.05,0,0,'']};
const LIAR=['rusa','babihutan','kelinciliar','burung','labalaba'];
const HASIL:Record<string,[string,string,number]>={ayam:['telur','Ambil Telur',60],bebek:['telur','Ambil Telur',70],sapi:['susu','Perah Susu',90],kambing:['susu','Perah Susu',80],domba:['wol','Cukur Wol',100]};
const LOOT:Record<string,Isi>={rusa:{daging:3,kulit:2,tulang:2},babihutan:{daging:4,kulit:1,tulang:2},kelinciliar:{daging:1,kulit:1},burung:{daging:1,bulu:3},labalaba:{sutra:2}};
const b=(n:string,d:string,w:string,i:string,bb=.3)=>({n,d,b:bb,w,i});
export const BARANG_HEWAN={telur:b('Telur','Masak dulu di api unggun.','#f1e3c4','M12 3c4 0 7 7 7 11a7 7 0 01-14 0c0-4 3-11 7-11z'),susu:b('Susu','Masak dulu di api unggun.','#f4f4ee','M8 3h8v4l2 3v11H6V10l2-3z',1),
 wol:b('Wol','Bahan dari domba.','#ece5d3','M6 9a5 5 0 0110-2 5 5 0 012 10 6 6 0 01-11 0 4 4 0 01-1-8z'),daging:b('Daging Mentah','Berisiko bila dimakan mentah.','#c4453c','M5 6q9-6 15 3t-6 11T5 6z',1),
 kulit:b('Kulit','Hasil berburu.','#9a6b42','M5 3l7 3 7-3-2 7 3 9-8-3-8 3 3-9z'),tulang:b('Tulang','Hasil berburu.','#e8e0cc','M4 6a3 3 0 015-2l9 11a3 3 0 11-3 5L6 9a3 3 0 01-2-3z'),bulu:b('Bulu','Untuk anak panah.','#7fa8d0','M5 21L19 3q2 10-8 14z'),
 tombak:b('Tombak','Senjata jarak dekat.','#cfcbc0','M20 3l-8 3 2 2L3 19l2 2 11-11 2 2z',2),busur:b('Busur','Senjata jarak jauh, perlu panah.','#b07a46','M6 3q14 9 0 18l-1-1V4z',1),sutra:b('Benang Sutra','Hasil laba-laba, bahan tali kuat.','#e8e4da','M5 19q7-14 14 0M5 5q7 14 14 0',.1),panah:b('Panah','Amunisi busur.','#d8bd78','M3 20l12-12-2-3 8-2-2 8-3-2L4 21z',.1)};
export const RESEP_HEWAN:[string,Isi][]=[['tombak',{kayu:3,batu:1,tali:1}],['busur',{kayu:3,tali:2}],['panah',{kayu:1,batu:1}]];
export function pasangHewan(o:{pusat:()=>P[],S:()=>{air:number},sumur:()=>boolean,siap:(k:string)=>boolean,scene:THREE.Scene,pos:()=>{x:number,y:number,z:number},yaw:()=>number,tinggi:(x:number,z:number)=>number,data:()=>Hewan[],bangun:()=>Bagian[],jam:()=>number,isi:()=>Isi,ubah:(k:string,n:number)=>void,info:(t:string)=>void,suara:()=>void}){
 const simpan=()=>dispatchEvent(new Event('fs-simpan')),isi=(k:string)=>o.isi()[k]||0;
 function kulit(a:string,c:string){const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d')!;g.fillStyle=a;g.fillRect(0,0,64,64);
  g.fillStyle=c;for(let i=0;i<7;i++){g.beginPath();g.ellipse(Math.random()*64,Math.random()*64,4+Math.random()*9,3+Math.random()*7,i,0,7);g.fill()}
  for(let i=0;i<300;i++){g.fillStyle=i%2?'#0002':'#fff2';g.fillRect(Math.random()*64,Math.random()*64,1,4)}const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,roughness:.95})}
 const polos=(c:string)=>new THREE.MeshStandardMaterial({color:c,roughness:.9}),hitam=polos('#17120e'),jingga=polos('#e8a02a'),gading=polos('#e8dfc4'),merah=polos('#c0332b');
 const bola=new THREE.SphereGeometry(1,12,9),tabung=new THREE.CylinderGeometry(1,.75,1,8),kerucut=new THREE.ConeGeometry(1,1,7);
 const mats:Record<string,THREE.Material>={};
 // Model GLB beranimasi sama persis dengan Simulator Pemburu Hantu (Quaternius CC0; kelinci Kenney Cube Pets CC0)
 const GLB:Record<string,[string,number,Record<string,string>]>={
  bebek:['bebek',0.6,{diam:'idle',jalan:'walk',lari:'run',makan:'eat',tidur:'sleep'}],
  kambing:['kambing',1.05,{diam:'idle',jalan:'walk',lari:'run',makan:'eat',tidur:'sleep'}],
  domba:['domba',1,{diam:'Idle',jalan:'Walk',lari:'Run',makan:'Idle_Eating',tidur:'Idle'}],
  babi:['babi',0.9,{diam:'Idle',jalan:'Walk',lari:'Run',makan:'Idle_Eating',tidur:'Idle'}],
  anjing:['anjing',0.8,{diam:'Idle',jalan:'Walk',lari:'Gallop',makan:'Eating',tidur:'Idle_2_HeadLow'}],
  kucing:['kucing',0.45,{diam:'Idle',jalan:'Walk',lari:'Walk',makan:'Idle',tidur:'Idle'}],
  babihutan:['babi',1.05,{diam:'Idle',jalan:'Walk',lari:'Run',makan:'Idle_Eating',tidur:'Idle'}],
  burung:['burung',0.35,{diam:'Idle',jalan:'Walk',lari:'Walk',makan:'Idle',tidur:'Idle'}],
  ayam:['ayam',.68,{diam:'Idle',jalan:'Run',lari:'Run',makan:'Idle_Peck',tidur:'Idle'}],
  kelinci:['kelinci',.58,{diam:'idle',jalan:'walk',lari:'run',makan:'eat',tidur:'sleep'}],
  kelinciliar:['kelinci',.58,{diam:'idle',jalan:'walk',lari:'run',makan:'eat',tidur:'sleep'}],
  sapi:['sapi',1.55,{diam:'Idle',jalan:'Walk',lari:'Gallop',makan:'Eating',tidur:'Idle_Headlow'}],
  rusa:['rusa',1.75,{diam:'Idle',jalan:'Walk',lari:'Gallop',makan:'Eating',tidur:'Idle_Headlow'}],
  kuda:['kuda',1.95,{diam:'Idle',jalan:'Walk',lari:'Gallop',makan:'Eating',tidur:'Idle_Headlow'}],
  musang:['musang',.78,{diam:'Idle',jalan:'Walk',lari:'Gallop',makan:'Eating',tidur:'Idle_2_HeadLow'}],
  labalaba:['laba-laba',.55,{diam:'Spider_Idle',jalan:'Spider_Walk',lari:'Spider_Walk',makan:'Spider_Idle',tidur:'Spider_Idle',serang:'Spider_Attack'}]};

 // Bake ala Simulator Pemburu Hantu: warna material -> vertex color, 1 mesh per skeleton
 const matBake=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:0}); // PBR: warna asli GLB, tidak plastik
 function bakeGeo(mesh:any){const geo=mesh.geometry,mats=Array.isArray(mesh.material)?mesh.material:[mesh.material],grup=geo.groups?.length?geo.groups:[{start:0,count:Infinity,materialIndex:0}],bagian:any[]=[];
  for(const g of grup){const mat=mats[g.materialIndex||0]||mats[0],part=geo.clone();
   if(part.index&&g.count!==Infinity)part.setIndex(Array.from(part.index.array.slice(g.start,g.start+g.count)));
   part.clearGroups();const pos=part.attributes.position,col=new Float32Array(pos.count*3),dasar=mat?.color?mat.color.clone():new THREE.Color('#ffffff'),vc=part.attributes.color;
   for(let i=0;i<pos.count;i++){const r=vc?vc.getX(i):1,gg=vc?vc.getY(i):1,bb=vc?vc.getZ(i):1;col.set([dasar.r*r,dasar.g*gg,dasar.b*bb],i*3)}
   part.setAttribute('color',new THREE.BufferAttribute(col,3));
   for(const k of Object.keys(part.attributes))if(!['position','normal','uv','color','skinIndex','skinWeight'].includes(k))part.deleteAttribute(k);
   if(!part.attributes.normal)part.computeVertexNormals();
   if(!part.attributes.uv)part.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(pos.count*2),2));
   bagian.push(part)}
  const gabung=bagian.length===1?bagian[0]:mergeGeometries(bagian,false),keluar=gabung||bagian[0];keluar.clearGroups();return keluar}
 function bakeScene(scene:any,animasi:any[]=[]){const meshes:any[]=[];scene.traverse((o:any)=>{if(o.isMesh)meshes.push(o)});
  const pisah=animasi.length>0&&meshes.length>3&&!meshes.some(m=>m.isSkinnedMesh);
  if(meshes.length<=1||pisah){for(const m of meshes){m.geometry=bakeGeo(m);m.material=matBake;m.castShadow=m.receiveShadow=true;m.frustumCulled=false}return scene}
  scene.updateMatrixWorld(true);const rootInv=new THREE.Matrix4().copy(scene.matrixWorld).invert(),grup=new Map<any,any[]>();
  for(const m of meshes){const k=m.isSkinnedMesh?m.skeleton:'statis';if(!grup.has(k))grup.set(k,[]);grup.get(k)!.push(m)}
  for(const[k,daftar]of grup){const bagian=daftar.map((m:any)=>{const g=bakeGeo(m);
    if(k==='statis'){g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(rootInv,m.matrixWorld));g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight')}return g});
   const geo=bagian.length===1?bagian[0]:mergeGeometries(bagian,false);if(!geo)continue;geo.clearGroups();
   let gabung:any;if(k==='statis')gabung=new THREE.Mesh(geo,matBake);else{gabung=new THREE.SkinnedMesh(geo,matBake);gabung.bind(k,daftar[0].bindMatrix)}
   gabung.castShadow=gabung.receiveShadow=true;gabung.frustumCulled=false;
   daftar.forEach((m:any)=>m.parent?.remove(m));scene.add(gabung)}
  return scene}
 const muatGLB=new Map<string,Promise<any>>(),pemuatan=new GLTFLoader();
 const ambilGLB=(n:string)=>{if(!muatGLB.has(n))muatGLB.set(n,new Promise(r=>pemuatan.load(`assets/animals/${n}.glb`,g=>{g.scene.traverse((o:any)=>{if(!o.isMesh)return;const b=o.geometry.clone();b.deleteAttribute('normal');o.geometry=mergeVertices(b);o.geometry.computeVertexNormals();for(const m of [o.material].flat()){m.roughness=.95;m.metalness=0;m.color.multiplyScalar(.82)}});bakeScene(g.scene,g.animations||[]);r(g)},undefined,e=>{console.error('GLB gagal',n,e);r(null)})));return muatGLB.get(n)!};
 function model(j:string){const[,w,w2,p,r,k,l,tl,ek,ciri]=J[j],m=mats[j]??=kulit(w,ciri==='wol'||ciri==='unggas'?w:w2),g=new THREE.Group(),badan=new THREE.Group(),kepala=new THREE.Group(),kaki:THREE.Group[]=[],unggas=ciri==='unggas';g.add(badan);
  const t=(ke:THREE.Object3D,geo:THREE.BufferGeometry,mt:THREE.Material,x:number,y:number,z:number,sx:number,sy:number,sz:number)=>{const s=new THREE.Mesh(geo,mt);s.position.set(x,y,z);s.scale.set(sx,sy,sz);s.castShadow=true;ke.add(s);return s};
  t(badan,bola,m,0,k+r,0,r,r,p/2);if(ciri==='wol')for(let i=0;i<22;i++)t(badan,bola,m,Math.cos(i*2.4)*r*.75,k+r+Math.sin(i*2.4)*r*.7,(i/22-.5)*p*.8,r*.4,r*.4,r*.4);
  for(const[x,z]of unggas?[[-1,0],[1,0]]:[[-1,-1],[1,-1],[-1,1],[1,1]]){const q=new THREE.Group();q.position.set(x*r*.55,k+r*.4,z*p*.3);t(q,tabung,unggas?jingga:m,0,-(k+r*.4)/2,0,r*.2,k+r*.4,r*.2);badan.add(q);kaki.push(q)}
  const hr=r*(unggas?.6:.65);kepala.position.set(0,k+r*1.4,p*.42);badan.add(kepala);t(kepala,tabung,m,0,l/2,l*.2,hr*.55,l+.02,hr*.55).rotation.x=.4;t(kepala,bola,m,0,l,l*.45,hr,hr,hr*1.1);
  for(const x of[-1,1]){t(kepala,bola,hitam,x*hr*.75,l+hr*.3,l*.45+hr*.65,hr*.14,hr*.14,hr*.14);if(tl)t(kepala,kerucut,m,x*hr*.7,l+hr*.7+tl/2,l*.4,hr*.28,tl,hr*.16).rotation.z=-x*.4;
   if(ciri==='tanduk')t(kepala,kerucut,gading,x*hr*.4,l+hr+(j==='rusa'?.18:.07),l*.4,.03,j==='rusa'?.4:.16,.03).rotation.z=-x*.5;if(ciri==='taring')t(kepala,kerucut,gading,x*hr*.5,l-hr*.4,l*.45+hr*1.4,.03,.14,.03);
   if(unggas)t(badan,bola,mats[j+'s']??=polos(w2),x*r*.9,k+r*1.05,-p*.05,r*.2,r*.55,p*.34)}
  t(kepala,unggas?kerucut:bola,unggas?jingga:m,0,l-hr*.2,l*.45+hr*1.1,hr*.45,unggas?hr:hr*.4,j==='bebek'?hr*.2:hr*.45).rotation.x=unggas?1.57:0;if(j==='ayam')t(kepala,bola,merah,0,l+hr,l*.45,hr*.2,hr*.45,hr*.6);
  t(badan,bola,m,0,k+r*1.4,-p/2,r*.18,r*.18,ek).rotation.x=.6;return{g,badan,kepala,kaki}}
 type Rupa=ReturnType<typeof model>&{tinggi?:number,terbangSisa?:number,sayap?:THREE.Group,air?:[number,number]|null,cariAir?:number,a:number,f:number,w:number,aksi:number,makan:number,mixer?:THREE.AnimationMixer,klip?:THREE.AnimationClip[],singgah?:Singgah,anim?:string,aksiAnim?:THREE.AnimationAction};const rupa=new Map<Hewan,Rupa>();
 const terbang=(h:Hewan)=>(rupa.get(h)?.tinggi??0)>1.5;
 // tujuan hewan jinak yang tidak sedang diajak: kandang saat malam, air saat haus
 function tujuanSendiri(h:Hewan,r:Rupa,dt:number):[number,number,string]|null{
  const jarak=(p:Bagian)=>Math.hypot(p[1]-h.x,p[3]-h.z),malam=o.jam()<6||o.jam()>18;
  const kandang=o.bangun().filter(p=>(p[0]==='kandangbesar'||(p[0]==='kandang'&&(h.j==='ayam'||h.j==='bebek')))&&jarak(p)<40).sort((a,b)=>jarak(a)-jarak(b))[0];
  if(h.haus<60){r.cariAir=(r.cariAir??0)-dt;const sumur=o.bangun().find(p=>p[0]==='sumur'&&jarak(p)<40);
   const k=kandang?.[0]==='kandangbesar'?kandang:undefined;if(k)return lewatGerbang(h,k,'minum');
   if(sumur)return[sumur[1]+1.1,sumur[3],'minum'];
   if(r.cariAir<=0){r.cariAir=15;r.air=tepiAir(h.x,h.z,o.tinggi)}if(r.air)return[r.air[0],r.air[1],'minum']}
  if(malam&&kandang)return kandang[0]==='kandangbesar'?lewatGerbang(h,kandang,'tidur'):[kandang[1],kandang[3]+1,'tidur'];
  return null}
 function lewatGerbang(h:Hewan,p:Bagian,guna:string):[number,number,string]{const[lx,lz]=lokal(h.x,h.z,p[1],p[3],p[4]),a=p[4]*Math.PI/2,ke=(x:number,z:number,g:string):[number,number,string]=>[p[1]+x*Math.cos(a)+z*Math.sin(a),p[3]-x*Math.sin(a)+z*Math.cos(a),g];
  if(Math.max(Math.abs(lx),Math.abs(lz))<1.8)return guna==='minum'?ke(-1.2,-.8,guna):ke(.4,-.2,guna);
  if(lz>2&&Math.abs(lx)<.5)return ke(0,1.2,'jalan');if(lz>2)return ke(0,2.8,'jalan');
  if(Math.abs(lx)>2.2)return ke(Math.sign(lx)*2.8,2.8,'jalan');return ke(lx<0?-2.8:2.8,lz,'jalan')}
 function sayap(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:'#4a6f96',roughness:.8,side:THREE.DoubleSide});
  for(const x of[-1,1]){const sisi=new THREE.Group(),b=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0,.07),new THREE.Vector2(x*.34,.02),new THREE.Vector2(x*.26,-.08),new THREE.Vector2(0,-.07)])).rotateX(Math.PI/2),m);sisi.add(b);sisi.userData.x=x;g.add(sisi)}
  g.position.y=.22;return g}
 function awal(){const z=o.pos().z;Object.keys(J).flatMap(j=>Array<string>(LIAR.includes(j)?2:1).fill(j)).forEach((j,i)=>{
   let x=((i*7)%23)-11,hz=j==='kuda'?z-20:j==='musang'?z-16:j==='labalaba'?z-34-(i%2)*8:LIAR.includes(j)?z-28-(i%5)*6:z-6-(i%4)*3;if(j==='kuda')x=9;if(j==='musang')x=-9;if(j==='labalaba')x=i%2?13:-13;for(let n=0;n<60&&o.tinggi(x,hz)<.8;n++)hz-=1;
   o.data().push({j,x,z:hz,jinak:0,ikut:0,hx:x,hz,lapar:60,haus:60,sehat:100,senang:50,hasil:0,darah:j==='rusa'||j==='babihutan'?100:40,mati:0})})}
 let ac:AudioContext|undefined;
 function suaraHewan(f:number,n=2){const j=Object.keys(suaraJenis).find(k=>suaraJenis[k]===f);if(j&&sfx('hewan-'+j))return;ac??=new AudioContext();for(let i=0;i<n;i++){const s=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.18;s.type='sawtooth';s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(f*.6,t+.12);g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);s.connect(g).connect(ac.destination);s.start(t);s.stop(t+.15)}}
 const suaraJenis:Record<string,number>={anjing:260,kucing:700,ayam:520,bebek:330,sapi:110,kambing:380,domba:300,babi:170,kelinci:900,kuda:90,musang:620,labalaba:1200};
 const hud=document.getElementById('hud')!,css=document.createElement('style');
 css.textContent=`#hp{position:fixed;top:48px;bottom:70px;left:50%;transform:translateX(-50%);width:min(660px,90vw);display:none;overflow:auto;padding:10px;z-index:2;pointer-events:auto;background:#08202aee;border:1px solid #f29a2e;border-radius:10px;font-size:13px}#hp p{margin:6px 0}#hp button{min-height:40px}#hp button:disabled{opacity:.42;filter:grayscale(.5)}#hp .aksi{display:flex;flex-wrap:wrap;gap:5px;align-items:center}#hp .aksi button{padding:4px 10px}#hp .aksi span{flex:1 0 100%}#ah{position:fixed;right:20px;bottom:275px;min-height:48px;pointer-events:auto;display:none}`;document.head.append(css);
 const panel=document.createElement('div'),ah=document.createElement('button'),buka=document.createElement('button');panel.id='hp';ah.id='ah';buka.textContent='Hewan';hud.append(panel,ah);document.getElementById('atas')!.append(buka);
 let aksi:(()=>void)|null=null,segar=0,jeda=0,kawinCek=5;
 let kabar='';
 const lapor=(t:string)=>{kabar=t;o.info(t);isiPanel()};
 const ternak=()=>o.data().filter(h=>h.jinak&&!h.mati);
 const nm=(h:Hewan)=>(h.anak!>0?'Anak ':'')+J[h.j][0];
 function panggil(l:Hewan[]){if(!l.length)return lapor('Belum ada hewan jinak');const q=o.pos();l.forEach((h,i)=>{h.ikut=1;if(Math.hypot(h.x-q.x,h.z-q.z)>20){cari:for(const r of [8,5,12,3,16])for(let k=0;k<16;k++){const a=i*1.3+k*.393,x=q.x+Math.cos(a)*r,z=q.z+Math.sin(a)*r;if(o.tinggi(x,z)>.3){h.x=x;h.z=z;break cari}}}suaraHewan(suaraJenis[h.j],1)});simpan();lapor(`${l.length} hewan datang menghampirimu`)}
 function diam(l:Hewan[]){if(!l.length)return lapor('Belum ada hewan jinak');for(const h of l){h.ikut=0;h.hx=h.x;h.hz=h.z}simpan();lapor(`${l.length} hewan diam di tempat`)}
 function makanSemua(l:Hewan[]){if(!l.length)return lapor('Belum ada hewan jinak');let n=0,kenyang=0;const kurang:string[]=[];
  for(const h of l){if(h.lapar>=95){kenyang++;continue}const f=pakan(h.j);if(!f){kurang.push(nm(h));continue}o.ubah(f,-1);h.lapar=Math.min(100,h.lapar+35);h.senang=Math.min(100,h.senang+15);const r=rupa.get(h);if(r)r.makan=2.5;n++}
  if(n)simpan();lapor(`Diberi makan: ${n}${kenyang?`, sudah kenyang: ${kenyang}`:''}${kurang.length?`. Pakan kurang untuk ${kurang.join(', ')}`:''}`)}
 function minumSemua(l:Hewan[]){if(!l.length)return lapor('Belum ada hewan jinak');const haus=l.filter(h=>h.haus<95);if(!haus.length)return lapor('Tidak ada hewan yang haus');
  if(!o.siap('ember'))return lapor('Ember harus ada di panel bawah dan dipilih');const S=o.S();if(!S.air)return lapor('Ember kosong. Ketuk Isi Ember');
  let n=0;for(const h of haus){if(!S.air)break;S.air--;h.haus=100;n++}simpan();lapor(`Diberi minum: ${n}. Sisa air ${S.air}${n<haus.length?`, ${haus.length-n} masih haus`:''}`)}
 function isiEmber(){if(!o.siap('ember'))return lapor('Ember harus ada di panel bawah dan dipilih');const S=o.S();if(S.air>=5)return lapor('Ember sudah penuh');
  if(o.sumur())S.air=5;else if(isi('botol_isi')){o.ubah('botol_isi',-1);o.ubah('botol',1);S.air=Math.min(5,S.air+2)}else return lapor('Perlu di dekat sumur atau punya Botol Air (isi)');simpan();lapor(`Air ember ${S.air}/5`)}
 function ambil(l:Hewan[],barang:string){const cocok=l.filter(h=>HASIL[h.j]?.[0]===barang),nama=(BARANG_HEWAN as any)[barang].n;
  if(!cocok.length)return lapor(`Belum punya hewan jinak penghasil ${nama}`);const siapAmbil=cocok.filter(h=>h.hasil>=1);
  if(!siapAmbil.length)return lapor(`${nama} belum siap (${Math.max(...cocok.map(h=>h.hasil*100|0))}%)`);
  if(barang==='susu'&&!o.siap('ember'))return lapor('Memerah susu perlu Ember di panel bawah dan dipilih');
  for(const h of siapAmbil){o.ubah(barang,1);h.hasil=0}o.suara();simpan();lapor(`Masuk tas: ${nama} ${siapAmbil.length}`)}
 function isiPanel(){const gulir=panel.scrollTop;panel.innerHTML='';
  const tbl=(t:string,f:()=>void,ke:Element,mati=false)=>{const x=document.createElement('button');x.textContent=t;x.disabled=mati;x.onclick=f;ke.append(x);return x};
  const blok=(html='',kelas='aksi')=>{const d=document.createElement('div');d.className=kelas;d.innerHTML=html;panel.append(d);return d};
  tbl('Tutup',()=>{panel.style.display='none';kabar=''},panel);panel.insertAdjacentHTML('beforeend','<h3>Hewan Ternak</h3>');const l=ternak();
  blok(`${l.length} hewan jinak · Air ember ${o.S().air}/5${kabar?`<br><b>${kabar}</b>`:''}`,'kabar');
  const u=blok(),adaEmber=isi('ember')>0,air=o.S().air,siapHasil=(b:string)=>l.some(h=>HASIL[h.j]?.[0]===b&&h.hasil>=1);
  for(const [t,f,mati] of [['Panggil Semua Hewan',()=>panggil(ternak()),!l.length],['Suruh Diam Semua',()=>diam(ternak()),!l.some(h=>h.ikut)],
   ['Beri Makan Semua',()=>makanSemua(ternak()),!l.some(h=>h.lapar<95&&pakan(h.j))],
   ['Beri Minum Semua',()=>minumSemua(ternak()),!l.some(h=>h.haus<95)||!adaEmber||!air],
   ['Isi Ember',isiEmber,!adaEmber||air>=5||(!o.sumur()&&!isi('botol_isi'))],
   ['Perah Susu',()=>ambil(ternak(),'susu'),!siapHasil('susu')||!adaEmber],
   ['Ambil Telur',()=>ambil(ternak(),'telur'),!siapHasil('telur')],
   ['Ambil Wol',()=>ambil(ternak(),'wol'),!siapHasil('wol')]] as [string,()=>void,boolean][])tbl(t,f,u,mati);
  if(!l.length)blok('Dekati hewan sambil membawa jagung, wortel, atau serat untuk menjinakkannya.','kabar');
  for(const h of l){const d=blok(`<span><b>${nm(h)}</b> · Lapar ${h.lapar|0} · Haus ${h.haus|0} · Sehat ${h.sehat|0} · Senang ${h.senang|0} · ${HASIL[h.j]?(h.hasil>=1?'Hasil siap':`Hasil ${h.hasil*100|0}%`):'Teman'} · ${h.ikut?'Mengikuti':'Diam'}</span>`);
   tbl(h.ikut?'Diam':'Panggil',()=>h.ikut?diam([h]):panggil([h]),d);tbl('Makan',()=>makanSemua([h]),d,h.lapar>=95||!pakan(h.j));tbl('Minum',()=>minumSemua([h]),d,h.haus>=95||!adaEmber||!air);if(h.j==='anjing'||h.j==='kucing'){const p=h as any;d.insertAdjacentHTML('beforeend',`<span>Level ${p.lv||1} · Darah ${Math.ceil(h.darah)} · ${p.tempur?'Siaga tempur':h.ikut?'Ikut':'Diam'}</span>`);
    for(const[n,t,i]of[['Serang',1,1],['Ikut',0,1],['Diam',0,0]] as const)tbl('Perintah '+n,()=>{p.tempur=t;h.ikut=i;p.sibuk='';if(!i){h.hx=h.x;h.hz=h.z}simpan();lapor(`${nm(h)}: ${n}`)},d)}const P=HASIL[h.j];if(P)tbl(P[0]==='wol'?'Ambil Wol':P[1],()=>ambil([h],P[0]),d,h.hasil<1||(P[0]==='susu'&&!adaEmber))}
  panel.scrollTop=gulir}
 buka.onclick=()=>{kabar='';panel.style.display=panel.style.display==='block'?'none':'block';isiPanel()};
 ah.onclick=()=>aksi?.();addEventListener('keydown',e=>{if(e.code==='KeyH'&&hud.style.display!=='none')aksi?.()});
 const pakan=(j:string)=>(j==='kuda'?['wortel','jagung']:j==='musang'?['daging','telur']:j==='anjing'||j==='kucing'?['daging','nila','sarden','lele','mas']:['pakan','jagung','wortel','serat']).find(isi);
 const panahG=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.7,5).rotateX(Math.PI/2),gading);panahG.visible=false;o.scene.add(panahG);const tujuan=new THREE.Vector3();
 function serang(h:Hewan,d:number,jauh:boolean,kuat=35){jeda=.8;if(jauh){o.ubah('panah',-1);panahG.position.set(o.pos().x,o.pos().y+.5,o.pos().z);tujuan.set(h.x,o.tinggi(h.x,h.z)+.5+(rupa.get(h)?.tinggi??0),h.z);panahG.lookAt(tujuan);panahG.visible=true}
  o.suara();h.darah-=jauh?35:kuat;rupa.get(h)!.aksi=3;
  if(h.darah<=0){h.mati=90;dispatchEvent(new CustomEvent('fs-buru',{detail:h.j}));const hasil={...LOOT[h.j]};if(isi('pisau'))for(const k of['daging','kulit'])if(hasil[k])hasil[k]++;for(const[k,n]of Object.entries(hasil))o.ubah(k,n);o.info(`${J[h.j][0]} didapat: ${Object.entries(hasil).map(([k,n])=>`${(BARANG_HEWAN as any)[k].n} ${n}`).join(', ')}`);simpan()}else o.info(`${J[h.j][0]} terluka (${d|0} m)`)}
 function cari():[string,()=>void]|null{const t=o.pos(),hidup=o.data().filter(h=>!h.mati).map(h=>({h,d:Math.hypot(h.x-t.x,h.z-t.z)})).sort((a,b)=>a.d-b.d);
  const dekat=hidup.find(a=>!LIAR.includes(a.h.j)&&a.d<2.2);
  const jangkau=isi('tombak')?2.8:2,incar=(isi('tombak')||isi('pisau'))&&hidup.find(a=>LIAR.includes(a.h.j)&&a.d<jangkau&&!terbang(a.h));
  if(dekat&&!(incar&&incar.d<dekat.d)){const h=dekat.h,n=J[h.j][0],f=pakan(h.j);const beri=()=>{o.ubah(f!,-1);h.lapar=Math.min(100,h.lapar+35);h.senang=Math.min(100,h.senang+15);suaraHewan(suaraJenis[h.j]);rupa.get(h)!.makan=2.5;
     if(!h.jinak){h.jinak=h.ikut=1;o.info(n+' sekarang jinak dan mengikutimu')}simpan()};
   if(!h.jinak)return f?['Jinakkan '+n,beri]:[n+': perlu pakan',()=>o.info('Siapkan pakan di tas')];
   const P=HASIL[h.j];if(P&&h.hasil>=1)return[P[1],()=>ambil([h],P[0])];
   if(h.lapar<75&&f)return['Beri Pakan '+n,beri];if(h.haus<75&&isi('ember'))return['Beri Air '+n,()=>minumSemua([h])];
   return[(h.ikut?'Suruh Diam: ':'Ajak Ikut: ')+n,()=>{h.ikut=h.ikut?0:1;h.hx=h.x;h.hz=h.z;suaraHewan(suaraJenis[h.j]);simpan()}]}
  if(jeda>0)return null;const mangsa=hidup.filter(a=>LIAR.includes(a.h.j));
  const tmb=(isi('tombak')||isi('pisau'))&&mangsa.find(a=>a.d<2.8&&!terbang(a.h));if(tmb)return['Tusuk '+J[tmb.h.j][0],()=>{const k=isi('tombak')?'tombak':'pisau';if(o.siap(k))serang(tmb.h,tmb.d,false,k==='tombak'?45:22)}];
  if(isi('busur')&&isi('panah')){const s=mangsa.find(a=>a.d<18&&((a.h.x-t.x)*-Math.sin(o.yaw())+(a.h.z-t.z)*-Math.cos(o.yaw()))/a.d>.96);if(s)return['Panah '+J[s.h.j][0],()=>{if(o.siap('busur'))serang(s.h,s.d,true)}]}
  return null}
 const terhalang=(x:number,z:number)=>o.bangun().some(p=>{if(p[0]==='kandangbesar')return dindingKandang(...lokal(x,z,p[1],p[3],p[4]));if(!['dinding','jendela','pagar','pintu'].includes(p[0])||(p[0]==='pintu'&&p[5]))return false;const ex=p[1]+Math.sin(p[4]*1.5708),ez=p[3]+Math.cos(p[4]*1.5708),dx=Math.abs(x-ex),dz=Math.abs(z-ez);return p[4]%2?dx<.3&&dz<1:dz<.3&&dx<1});
 let baruMuat=true,sudahMain=false;
 return{uji:{data:o.data,aksi:()=>aksi?.(),label:()=>ah.textContent,rupa:()=>[ ...rupa.entries()].map(([h,r])=>{const k=new THREE.Box3().setFromObject(r.g);return{j:h.j,x:h.x,z:h.z,vis:r.g.visible,gpos:r.g.position.toArray(),anak:r.g.children.length,badanVis:r.badan.visible,anim:r.anim,min:k.min.toArray().map(n=>+n.toFixed(2)),max:k.max.toArray().map(n=>+n.toFixed(2))}})},
  muat(){baruMuat=true;rupa.forEach(r=>r.g.removeFromParent());rupa.clear();panel.style.display='none';panahG.visible=false},
  tick(dt:number,main:boolean){if(sudahMain)baruMuat=false;sudahMain=main;if(!o.data().length&&main)awal();
   if(main&&o.data().length&&!o.data().some(h=>h.j==='kuda')){const z=o.pos().z;for(const[j,x,dz]of[['kuda',9,-20],['musang',-9,-16],['labalaba',13,-34],['labalaba',-13,-42]]as[string,number,number][]){let hz=z+dz;for(let n=0;n<60&&o.tinggi(x,hz)<.8;n++)hz-=1;o.data().push({j,x,z:hz,jinak:0,ikut:0,hx:x,hz,lapar:60,haus:60,sehat:100,senang:50,hasil:0,darah:40,mati:0})}}const t=o.pos();if(main)jeda-=dt;
   if(panahG.visible){panahG.position.lerp(tujuan,Math.min(1,dt*14));if(panahG.position.distanceTo(tujuan)<.2)panahG.visible=false}
   const pusat=[...o.pusat(),...o.bangun().map(p=>({x:p[1],z:p[3]}))];
   for(const h of o.data()){let r=rupa.get(h);if(!r){r={...model(h.j),a:Math.random()*6,f:0,w:0,aksi:0,makan:0};rupa.set(h,r);o.scene.add(r.g);
     const gb=GLB[h.j];if(gb)ambilGLB(gb[0]).then(g=>{if(!g||rupa.get(h)!==r)return;const dalam=klonTulang(g.scene);dalam.traverse((m:any)=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;if(h.j==='babihutan'){m.material=matBake.clone();m.material.color=new THREE.Color('#7a5638')}}});
      const kotak=new THREE.Box3().setFromObject(dalam),ukuran=kotak.getSize(new THREE.Vector3());dalam.scale.setScalar(gb[1]/Math.max(ukuran.y,.001));
      const k2=new THREE.Box3().setFromObject(dalam);dalam.position.set(-(k2.min.x+k2.max.x)/2,-k2.min.y,-(k2.min.z+k2.max.z)/2);
      dalam.updateMatrixWorld(true);dalam.traverse((m:any)=>{if(!m.isMesh)return;if(m.isSkinnedMesh){m.computeBoundingSphere();m.boundingSphere.radius*=2}m.frustumCulled=true});
      r!.badan.visible=false;r!.g.add(dalam);r!.mixer=new THREE.AnimationMixer(dalam);r!.klip=g.animations;r!.anim=''}).catch(e=>console.error('pasang GLB gagal',h.j,e))}
    if(main&&h.mati){h.mati=Math.max(0,h.mati-dt);if(!h.mati){h.darah=h.j==='rusa'||h.j==='babihutan'?100:40;h.x=h.hx;h.z=h.hz}}
    r.g.visible=!h.mati&&Math.hypot(h.x-t.x,h.z-t.z)<60;if(!main||h.mati)continue;
    if(main&&!h.jinak&&terdekat(h.hx,h.hz,pusat).d<AMAN){const q=rumahBaru(h,pusat,o.data(),o.tinggi);if(q){h.hx=q.x;h.hz=q.z;
      // pindah langsung hanya bila jauh dari pandangan pemain; selain itu ia berjalan pergi
      if(baruMuat||Math.hypot(t.x-h.x,t.z-h.z)>35){h.x=q.x;h.z=q.z}}}
    const liar=LIAR.includes(h.j),d=Math.hypot(t.x-h.x,t.z-h.z),tidur=!liar&&!h.ikut&&(o.jam()<5||o.jam()>20);
    if(h.jinak){h.lapar=Math.max(0,h.lapar-dt*.15);h.haus=Math.max(0,h.haus-dt*.18);const kurang=!h.lapar||!h.haus;h.sehat=Math.max(1,Math.min(100,h.sehat+(kurang?-.3:.2)*dt));h.senang=Math.max(0,h.senang-(kurang?.4:.05)*dt);
     if(h.kawin!>0)h.kawin!-=dt;if(h.anak!>0){h.anak=Math.max(0,h.anak!-dt)}
     if(HASIL[h.j]&&!h.anak&&h.lapar>30&&h.haus>30){const besar=o.bangun().some(p=>p[0]==='kandangbesar'&&Math.hypot(p[1]-h.x,p[3]-h.z)<4),kandang=o.bangun().some(p=>p[0]==='kandang'&&Math.hypot(p[1]-h.x,p[3]-h.z)<4);h.hasil=Math.min(1,h.hasil+dt/HASIL[h.j][2]*(besar?2:kandang?1.5:1))}}
    let v=0,diKandang=false;r.w-=dt;r.aksi-=dt;if((h as any).tgg!=null)r.a=(h as any).arah;
    if(liar&&(d<6||r.aksi>0)){r.a=Math.atan2(h.x-t.x,h.z-t.z);v=r.aksi>0?4.5:3}
    else if((h as any).sibuk){r.a=(h as any).arah;v=(h as any).sibuk==='lari'?4:0}
    else if(h.ikut){if(d>3.4){r.a=Math.atan2(t.x-h.x,t.z-h.z);v=Math.min(6,d)}if(h.j==='anjing'&&r.w<0){r.w=12+Math.random()*10;suaraHewan(260)}}
    else if(h.jinak&&(h as any).tgg==null&&(()=>{const s=tujuanSendiri(h,r!,dt);if(!s)return false;const[sx,sz,guna]=s,ds=Math.hypot(sx-h.x,sz-h.z);
      if(ds>(guna==='jalan'?.15:.7)){r!.a=Math.atan2(sx-h.x,sz-h.z);v=Math.min(1.2,ds/dt)}else if(guna==='minum'){h.haus=Math.min(100,h.haus+25*dt);r!.makan=Math.max(r!.makan,1);if(h.haus>=99){h.hx=h.x;h.hz=h.z}}else if(guna==='tidur'){diKandang=true;h.hx=h.x;h.hz=h.z}return true})()){}
    else if(!h.jinak&&(()=>{const n=terdekat(h.x,h.z,pusat),ke=(x:number,z:number,laju:number)=>{r!.a=Math.atan2(x-h.x,z-h.z);v=laju};
      let k=r!.singgah;
      if(!k&&main&&n.d<90&&Math.random()<dt/240&&![...rupa.values()].some(x=>x.singgah)){const m=terdekat(h.x,h.z,pusat).p,a=Math.atan2(h.x-m.x,h.z-m.z);k=r!.singgah={x:m.x+Math.sin(a)*SINGGAH,z:m.z+Math.cos(a)*SINGGAH,sisa:4+Math.random()*4,batas:60}}
      if(k){k.batas-=dt;if(k.batas<0||k.sisa<0)r!.singgah=undefined;else{if(Math.hypot(k.x-h.x,k.z-h.z)>1.5&&n.d>TEPI)ke(k.x,k.z,.8);else k.sisa-=dt;return true}}
      // terlalu dekat kemah, atau jauh dari wilayahnya: pulang
      const jauh=Math.hypot(h.x-h.hx,h.z-h.hz);if(n.d<TEPI){ke(h.hx,h.hz,1.6);return true}if(jauh>14){ke(h.hx,h.hz,.8);return true}return false})()){}
    else if(!tidur){if(r.w<0){r.w=2+Math.random()*5;r.f=Math.random()<.5?1:0;r.a=Math.hypot(h.x-h.hx,h.z-h.hz)>(h.jinak?3:10)?Math.atan2(h.hx-h.x,h.hz-h.z):Math.random()*6.28}v=r.f?.5:0}
    if(v){const x=h.x+Math.sin(r.a)*v*dt,z=h.z+Math.cos(r.a)*v*dt;if(o.tinggi(x,z)>.3&&!terhalang(x,z)){h.x=x;h.z=z}else r.a+=2}
    if(h.ikut&&d<2.8&&d>.01){const x=h.x+(h.x-t.x)/d*2*dt,z=h.z+(h.z-t.z)/d*2*dt;if(o.tinggi(x,z)>.3){h.x=x;h.z=z}}
    if(h.ikut)for(const g of o.data()){if(g===h||!g.ikut||g.mati)continue;const e=Math.hypot(h.x-g.x,h.z-g.z);if(e>.01&&e<1.5){const x=h.x+(h.x-g.x)/e*dt,z=h.z+(h.z-g.z)/e*dt;if(o.tinggi(x,z)>.3){h.x=x;h.z=z}}}
    if(h.j==='burung'){if(main&&(r.terbangSisa??0)<=0&&((!h.jinak&&d<7)||Math.random()<dt/20))r.terbangSisa=6+Math.random()*6;
     r.terbangSisa=Math.max(0,(r.terbangSisa??0)-dt);const naik=r.terbangSisa>1.5&&!(h.jinak&&d<2.5);const y=THREE.MathUtils.damp(r.tinggi??0,naik?3.5:0,1.6,dt) as number;r.tinggi=y;
     if(y>.15){r.a+=dt*.7;const x=h.x+Math.sin(r.a)*2.4*dt,z=h.z+Math.cos(r.a)*2.4*dt;if(o.tinggi(x,z)>.3){h.x=x;h.z=z}else r.a+=Math.PI;v=0;if(!r.sayap){r.sayap=sayap();r.g.add(r.sayap)}}
     if(r.sayap){r.sayap.visible=y>.15;r.sayap.children.forEach(c=>c.rotation.z=c.userData.x*Math.sin(performance.now()/55)*.9)}}
    const lelap=tidur||diKandang;r.g.scale.setScalar(h.anak!>0?1-.45*h.anak!/180:1);
    r.g.position.set(h.x,o.tinggi(h.x,h.z)+(r.tinggi??0),h.z);r.g.rotation.y=r.a;r.badan.position.y=lelap?-J[h.j][5]*.8:0;
    r.makan-=dt;
    if(r.mixer&&r.klip){const gb=GLB[h.j],keadaan=h.j==='labalaba'&&d<1.6?'serang':r.makan>0?'makan':lelap?'tidur':((h as any).tgg??v)>1.6?'lari':((h as any).tgg??v)>0?'jalan':'diam',nama=gb[2][keadaan]||gb[2].diam;
     if(r.anim!==nama){const klip=r.klip.find(c=>c.name===nama||c.name.endsWith('|'+nama));if(klip){const baru=r.mixer.clipAction(klip);baru.reset().setLoop(THREE.LoopRepeat,Infinity).fadeIn(.25).play();if(r.aksiAnim&&r.aksiAnim!==baru)r.aksiAnim.fadeOut(.25);r.aksiAnim=baru;r.anim=nama}}
     r.g.visible=d<75;if(d<40)r.mixer.update(Math.min(dt,.05))}
    if(r.mixer)continue;const s=performance.now()*.004*(2+v);r.kaki.forEach((q,i)=>q.rotation.x=v?Math.sin(s*2+(i===1||i===2?3.14:0))*.6:0);
    r.kepala.rotation.x=lelap?.5:!v&&Math.sin(s*.3+h.hx)>0?.9+Math.sin(s*2)*.1:0}
   if(main&&(kawinCek-=dt)<0){kawinCek=5;const s=cariPasangan(o.data());if(s){const[a,b]=s;a.kawin=b.kawin=420;const x=(a.x+b.x)/2,z=(a.z+b.z)/2;
     o.data().push({j:a.j,x,z,jinak:1,ikut:0,hx:x,hz:z,lapar:80,haus:80,sehat:100,senang:70,hasil:0,darah:40,mati:0,anak:180,beli:1});o.info(`${J[a.j][0]} beranak`);suaraHewan(suaraJenis[a.j]*1.5);dispatchEvent(new Event('fs-anak'));simpan()}}
   const a=main?cari():null;aksi=a?.[1]??null;ah.style.display=a?'block':'none';if(a&&ah.textContent!==a[0]+'')ah.textContent=a[0]+'';
   if(panel.style.display==='block'&&(segar-=dt)<0){segar=1;isiPanel()}}}}
